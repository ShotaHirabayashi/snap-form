import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { FormRow, ResponseRow } from '@/lib/types';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ formId: string; responseId: string }> }
) {
  try {
    const { formId, responseId } = await params;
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

    const responseIdNum = parseInt(responseId);
    const response = db.prepare(
      'SELECT * FROM responses WHERE id = ? AND form_id = ?'
    ).get(responseIdNum, form.id) as ResponseRow | undefined;

    if (!response) {
      return NextResponse.json({ error: '回答が見つかりません' }, { status: 404 });
    }

    db.prepare('DELETE FROM responses WHERE id = ?').run(responseIdNum);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Response delete error:', error);
    return NextResponse.json({ error: '回答の削除に失敗しました' }, { status: 500 });
  }
}
