import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { FormRow, ResponseRow, Question } from '@/lib/types';

function escapeCsvValue(value: string): string {
  // CSV injection protection
  if (/^[=+\-@\t\r]/.test(value)) {
    value = "'" + value;
  }
  // Standard CSV escaping
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return value;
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

    const questions = JSON.parse(form.questions) as Question[];
    const responses = db.prepare(
      'SELECT * FROM responses WHERE form_id = ? ORDER BY created_at ASC'
    ).all(form.id) as ResponseRow[];

    // Build CSV
    const headers = ['回答ID', '回答日時', ...questions.map((q) => q.label)];
    const headerRow = headers.map(escapeCsvValue).join(',');

    const dataRows = responses.map((r) => {
      const answers = JSON.parse(r.answers) as Record<string, unknown>;
      const row = [
        String(r.id),
        r.created_at,
        ...questions.map((q) => {
          const val = answers[q.id];
          if (val === undefined || val === null) return '';
          if (Array.isArray(val)) return val.join('; ');
          return String(val);
        }),
      ];
      return row.map(escapeCsvValue).join(',');
    });

    const csv = '\uFEFF' + [headerRow, ...dataRows].join('\n'); // BOM for Excel

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${form.title}_responses.csv"`,
      },
    });
  } catch (error) {
    console.error('CSV export error:', error);
    return NextResponse.json({ error: 'CSV出力に失敗しました' }, { status: 500 });
  }
}
