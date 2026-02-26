import { NextRequest, NextResponse } from 'next/server';
import { getDb, generatePublicId, generateEditToken } from '@/lib/db';
import { Question } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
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

    for (const q of questions) {
      if (!q.label || !q.label.trim()) {
        return NextResponse.json({ error: '全ての質問にラベルを設定してください' }, { status: 400 });
      }
      if (['radio', 'checkbox', 'select'].includes(q.type)) {
        if (!q.options || q.options.length < 1) {
          return NextResponse.json(
            { error: `質問「${q.label}」に選択肢を追加してください` },
            { status: 400 }
          );
        }
      }
    }

    const db = getDb();
    const publicId = generatePublicId();
    const editToken = generateEditToken();

    db.prepare(
      `INSERT INTO forms (public_id, edit_token, title, description, questions)
       VALUES (?, ?, ?, ?, ?)`
    ).run(publicId, editToken, title.trim(), (description || '').trim(), JSON.stringify(questions));

    return NextResponse.json({ publicId, editToken }, { status: 201 });
  } catch (error) {
    console.error('Form creation error:', error);
    return NextResponse.json({ error: 'フォームの作成に失敗しました' }, { status: 500 });
  }
}
