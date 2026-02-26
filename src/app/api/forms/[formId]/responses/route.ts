import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { FormRow, ResponseRow, Question } from '@/lib/types';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await params;

    // Rate limiting
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || request.headers.get('x-real-ip')
      || 'unknown';
    const rateCheck = checkRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: '送信回数の上限に達しました。しばらくしてからお試しください。' },
        { status: 429 }
      );
    }

    const db = getDb();
    const form = db.prepare(
      'SELECT * FROM forms WHERE public_id = ? AND is_deleted = 0'
    ).get(formId) as FormRow | undefined;

    if (!form) {
      return NextResponse.json({ error: 'フォームが見つかりません' }, { status: 404 });
    }

    if (form.status === 'closed') {
      return NextResponse.json({ error: 'このフォームは受付を終了しています' }, { status: 403 });
    }

    const body = await request.json();
    const { answers, _honeypot } = body as {
      answers: Record<string, unknown>;
      _honeypot?: string;
    };

    // Honeypot check
    if (_honeypot) {
      // Silently accept but don't save (bot detected)
      return NextResponse.json({ id: -1 }, { status: 201 });
    }

    // Validate required fields
    const questions = JSON.parse(form.questions) as Question[];
    for (const q of questions) {
      if (q.required) {
        const answer = answers[q.id];
        if (answer === undefined || answer === null || answer === '') {
          return NextResponse.json(
            { error: `「${q.label}」は必須項目です` },
            { status: 400 }
          );
        }
        if (Array.isArray(answer) && answer.length === 0) {
          return NextResponse.json(
            { error: `「${q.label}」は必須項目です` },
            { status: 400 }
          );
        }
      }
    }

    const result = db.prepare(
      'INSERT INTO responses (form_id, answers, ip_address) VALUES (?, ?, ?)'
    ).run(form.id, JSON.stringify(answers), ip);

    return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
  } catch (error) {
    console.error('Response submission error:', error);
    return NextResponse.json({ error: '回答の送信に失敗しました' }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await params;
    const auth = request.headers.get('Authorization');
    if (!auth || !auth.startsWith('Bearer ')) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }
    const editToken = auth.slice(7);

    const db = getDb();
    const form = db.prepare(
      'SELECT * FROM forms WHERE public_id = ? AND is_deleted = 0'
    ).get(formId) as FormRow | undefined;

    if (!form) {
      return NextResponse.json({ error: 'フォームが見つかりません' }, { status: 404 });
    }

    if (form.edit_token !== editToken) {
      return NextResponse.json({ error: '権限がありません' }, { status: 401 });
    }

    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '20')));
    const offset = (page - 1) * limit;

    const total = (db.prepare(
      'SELECT COUNT(*) as count FROM responses WHERE form_id = ?'
    ).get(form.id) as { count: number }).count;

    const responses = db.prepare(
      'SELECT * FROM responses WHERE form_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
    ).all(form.id, limit, offset) as ResponseRow[];

    const formattedResponses = responses.map((r) => ({
      id: r.id,
      answers: JSON.parse(r.answers),
      createdAt: r.created_at,
    }));

    return NextResponse.json({
      responses: formattedResponses,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Responses fetch error:', error);
    return NextResponse.json({ error: '回答の取得に失敗しました' }, { status: 500 });
  }
}
