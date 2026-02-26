'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Question } from '@/lib/types';
import { templates } from '@/lib/templates';
import QuestionEditor from '@/components/QuestionEditor';

function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-500">読み込み中...</div>}>
      <CreatePageInner />
    </Suspense>
  );
}

function CreatePageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const applyTemplate = useCallback((templateKey: string) => {
    const tmpl = templates.find((t) => t.key === templateKey);
    if (tmpl) {
      setTitle(tmpl.title);
      setDescription(tmpl.formDescription);
      setQuestions(tmpl.questions.map((q) => ({ ...q, id: generateId() })));
      setSelectedTemplate(templateKey);
    }
  }, []);

  useEffect(() => {
    const template = searchParams.get('template');
    if (template) {
      applyTemplate(template);
    }
  }, [searchParams, applyTemplate]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: generateId(),
        type: 'text',
        label: '',
        required: false,
      },
    ]);
  };

  const updateQuestion = (index: number, question: Question) => {
    const updated = [...questions];
    updated[index] = question;
    setQuestions(updated);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= questions.length) return;
    const updated = [...questions];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setQuestions(updated);
  };

  const handleSubmit = async () => {
    setError('');

    if (!title.trim()) {
      setError('フォームタイトルを入力してください');
      return;
    }
    if (questions.length === 0) {
      setError('質問を1つ以上追加してください');
      return;
    }
    for (const q of questions) {
      if (!q.label.trim()) {
        setError('全ての質問にラベルを入力してください');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), description: description.trim(), questions }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'エラーが発生しました');
        return;
      }

      // Save editToken to localStorage
      localStorage.setItem(`snapform_edit_${data.publicId}`, data.editToken);
      router.push(`/forms/${data.publicId}/complete`);
    } catch {
      setError('通信エラーが発生しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">フォームを作成</h1>

      {/* Template Selection */}
      <div className="mb-8">
        <h2 className="text-sm font-medium text-gray-700 mb-3">テンプレートから始める</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {templates.map((t) => (
            <button
              key={t.key}
              onClick={() => applyTemplate(t.key)}
              className={`border rounded-lg p-3 text-center text-sm transition-all ${
                selectedTemplate === t.key
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-blue-300 text-gray-700'
              }`}
            >
              <div className="text-2xl mb-1">{t.icon}</div>
              <div className="font-medium">{t.name}</div>
            </button>
          ))}
        </div>
      </div>

      <hr className="mb-8 border-gray-200" />

      {/* Form Title & Description */}
      <div className="space-y-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            フォームタイトル <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例: 社員旅行アンケート"
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">説明文</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="フォームの説明を入力（任意）"
            rows={2}
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Questions */}
      <div className="mb-6">
        <h2 className="text-sm font-medium text-gray-700 mb-3">質問一覧</h2>
        {questions.length === 0 ? (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center text-gray-500">
            質問を追加してフォームを作成してください
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, i) => (
              <QuestionEditor
                key={q.id}
                question={q}
                index={i}
                total={questions.length}
                onChange={updateQuestion}
                onRemove={removeQuestion}
                onMoveUp={(idx) => moveQuestion(idx, 'up')}
                onMoveDown={(idx) => moveQuestion(idx, 'down')}
              />
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={addQuestion}
        className="w-full border-2 border-dashed border-gray-300 rounded-lg py-3 text-gray-600 font-medium hover:border-blue-400 hover:text-blue-600 transition-colors mb-8"
      >
        + 質問を追加
      </button>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium text-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
      >
        {isSubmitting ? '作成中...' : 'フォームを作成する'}
      </button>
    </div>
  );
}
