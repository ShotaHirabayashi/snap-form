import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { FormRow, Question } from '@/lib/types';

function getEditToken(request: NextRequest): string | null {
  const auth = request.headers.get('Authorization');
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7);
  }
  return null;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await params;
    const db = getDb();
    const form = db.prepare(
      'SELECT * FROM forms WHERE public_id = ? AND is_deleted = 0'
    ).get(formId) as FormRow | undefined;

    if (!form) {
      return NextResponse.json({ error: 'フォームが見つかりません' }, { status: 404 });
    }

    const editToken = getEditToken(request);
    const isAuthed = editToken && editToken === form.edit_token;

    const response: Record<string, unknown> = {
      publicId: form.public_id,
      title: form.title,
      description: form.description,
      questions: JSON.parse(form.questions) as Question[],
      status: form.status,
      createdAt: form.created_at,
    };

    if (isAuthed) {
      response.editToken = form.edit_token;
      response.updatedAt = form.updated_at;
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('Form fetch error:', error);
    return NextResponse.json({ error: 'フォームの取得に失敗しました' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await params;
    const editToken = getEditToken(request);
    if (!editToken) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }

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

    const body = await request.json();
    const { title, description, questions } = body as {
      title: string;
      description: string;
      questions: Question[];
    };

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'タイトルは必須です' }, { status: 400 });
    }

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json({ error: '質問を1つ以上追加してください' }, { status: 400 });
    }

    db.prepare(
      `UPDATE forms SET title = ?, description = ?, questions = ?, updated_at = datetime('now')
       WHERE public_id = ?`
    ).run(title.trim(), (description || '').trim(), JSON.stringify(questions), formId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Form update error:', error);
    return NextResponse.json({ error: 'フォームの更新に失敗しました' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await params;
    const editToken = getEditToken(request);
    if (!editToken) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }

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

    db.prepare(
      `UPDATE forms SET is_deleted = 1, updated_at = datetime('now') WHERE public_id = ?`
    ).run(formId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Form delete error:', error);
    return NextResponse.json({ error: 'フォームの削除に失敗しました' }, { status: 500 });
  }
}
