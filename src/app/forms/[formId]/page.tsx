'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Question } from '@/lib/types';
import FormRenderer from '@/components/FormRenderer';

interface FormData {
  publicId: string;
  title: string;
  description: string;
  questions: Question[];
  status: string;
}

export default function FormPage() {
  const { formId } = useParams<{ formId: string }>();
  const [form, setForm] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    async function fetchForm() {
      try {
        const res = await fetch(`/api/forms/${formId}`);
        if (!res.ok) {
          const data = await res.json();
          setError(data.error || 'フォームが見つかりません');
          return;
        }
        const data = await res.json();
        setForm(data);
      } catch {
        setError('通信エラーが発生しました');
      } finally {
        setLoading(false);
      }
    }
    fetchForm();
  }, [formId]);

  const handleSubmit = async (payload: Record<string, unknown>) => {
    const res = await fetch(`/api/forms/${formId}/responses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || '送信に失敗しました');
    }

    setSubmitted(true);
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-gray-500">
        読み込み中...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-red-600 mb-4">{error}</div>
        <Link href="/" className="text-blue-600 hover:underline">トップページに戻る</Link>
      </div>
    );
  }

  if (!form) return null;

  if (form.status === 'closed') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{form.title}</h1>
        <p className="text-gray-600 mb-4">このフォームは受付を終了しています。</p>
        <Link href="/" className="text-blue-600 hover:underline">トップページに戻る</Link>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">回答を送信しました</h2>
        <p className="text-gray-600 mb-6">ご協力ありがとうございました。</p>
        <Link href="/" className="text-blue-600 hover:underline">SnapFormでフォームを作成する</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{form.title}</h1>
        {form.description && (
          <p className="text-gray-600 mb-6">{form.description}</p>
        )}
        <FormRenderer questions={form.questions} onSubmit={handleSubmit} />
      </div>

      <div className="text-center text-sm text-gray-400">
        <Link href="/" className="hover:text-blue-500 transition-colors">
          Powered by SnapForm
        </Link>
      </div>
    </div>
  );
}
