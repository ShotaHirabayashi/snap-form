import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { FormRow } from '@/lib/types';

export async function PATCH(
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

    const body = await request.json();
    const { status } = body as { status: string };

    if (!['active', 'closed'].includes(status)) {
      return NextResponse.json({ error: 'ステータスが不正です' }, { status: 400 });
    }

    db.prepare(
      `UPDATE forms SET status = ?, updated_at = datetime('now') WHERE public_id = ?`
    ).run(status, formId);

    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error('Status update error:', error);
    return NextResponse.json({ error: 'ステータスの更新に失敗しました' }, { status: 500 });
  }
}
