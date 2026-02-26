'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Question } from '@/lib/types';
import QuestionEditor from '@/components/QuestionEditor';

function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

export default function EditPage() {
  const { formId } = useParams<{ formId: string }>();
  const router = useRouter();
  const [editToken, setEditToken] = useState<string | null>(null);
  const [tokenInput, setTokenInput] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [status, setStatus] = useState<string>('active');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [needsAuth, setNeedsAuth] = useState(false);

  const fetchForm = useCallback(async (token: string) => {
    try {
      const res = await fetch(`/api/forms/${formId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401) {
          setNeedsAuth(true);
          setError('編集トークンが正しくありません');
        } else {
          setError(data.error || 'フォームの取得に失敗しました');
        }
        return;
      }

      if (!data.editToken) {
        setNeedsAuth(true);
        setError('編集トークンが正しくありません');
        return;
      }

      setTitle(data.title);
      setDescription(data.description || '');
      setQuestions(data.questions);
      setStatus(data.status);
      setNeedsAuth(false);
      setError('');
    } catch {
      setError('通信エラーが発生しました');
    } finally {
      setLoading(false);
    }
  }, [formId]);

  useEffect(() => {
    const token = localStorage.getItem(`snapform_edit_${formId}`);
    if (token) {
      setEditToken(token);
      fetchForm(token);
    } else {
      setNeedsAuth(true);
      setLoading(false);
    }
  }, [formId, fetchForm]);

  const handleTokenSubmit = () => {
    const token = tokenInput.trim();
    if (!token) return;
    setEditToken(token);
    localStorage.setItem(`snapform_edit_${formId}`, token);
    setLoading(true);
    setError('');
    fetchForm(token);
  };

  const addQuestion = () => {
    setQuestions([...questions, { id: generateId(), type: 'text', label: '', required: false }]);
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

  const handleSave = async () => {
    if (!editToken) return;
    setError('');
    setSuccess('');

    if (!title.trim()) {
      setError('タイトルを入力してください');
      return;
    }
    if (questions.length === 0) {
      setError('質問を1つ以上追加してください');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/forms/${formId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${editToken}`,
        },
        body: JSON.stringify({ title: title.trim(), description: description.trim(), questions }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || '保存に失敗しました');
        return;
      }
      setSuccess('保存しました');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('通信エラーが発生しました');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!editToken) return;
    const newStatus = status === 'active' ? 'closed' : 'active';
    try {
      const res = await fetch(`/api/forms/${formId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${editToken}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setStatus(newStatus);
        setSuccess(newStatus === 'closed' ? '受付を終了しました' : '受付を再開しました');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch {
      setError('ステータスの変更に失敗しました');
    }
  };

  const handleDelete = async () => {
    if (!editToken) return;
    if (!confirm('このフォームを削除しますか？この操作は取り消せません。')) return;

    try {
      const res = await fetch(`/api/forms/${formId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${editToken}` },
      });
      if (res.ok) {
        localStorage.removeItem(`snapform_edit_${formId}`);
        router.push('/');
      }
    } catch {
      setError('削除に失敗しました');
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-500">
        読み込み中...
      </div>
    );
  }

  if (needsAuth) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <h1 className="text-xl font-bold text-gray-900 mb-4 text-center">編集トークンを入力</h1>
        <p className="text-sm text-gray-600 mb-4 text-center">
          フォームを編集するには、作成時に表示された編集トークンが必要です。
        </p>
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}
        <input
          type="text"
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          placeholder="編集トークンを入力"
          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 mb-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          onKeyDown={(e) => e.key === 'Enter' && handleTokenSubmit()}
        />
        <button
          onClick={handleTokenSubmit}
          className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          確認
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">フォームを編集</h1>
        <div className="flex items-center gap-3">
          <Link
            href={`/forms/${formId}/results`}
            className="text-sm text-blue-600 hover:underline"
          >
            回答結果を見る
          </Link>
          <span className={`text-xs px-2 py-1 rounded-full ${
            status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
          }`}>
            {status === 'active' ? '受付中' : '受付終了'}
          </span>
        </div>
      </div>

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
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">説明文</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Questions */}
      <div className="mb-6">
        <h2 className="text-sm font-medium text-gray-700 mb-3">質問一覧</h2>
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
      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          {success}
        </div>
      )}

      <div className="flex gap-3 mb-6">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {saving ? '保存中...' : '変更を保存'}
        </button>
        <button
          onClick={handleToggleStatus}
          className={`px-6 py-3 rounded-lg font-medium transition-colors ${
            status === 'active'
              ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
              : 'bg-green-100 text-green-700 hover:bg-green-200'
          }`}
        >
          {status === 'active' ? '受付終了' : '受付再開'}
        </button>
      </div>

      <button
        onClick={handleDelete}
        className="w-full text-red-600 text-sm hover:text-red-800 font-medium py-2"
      >
        フォームを削除する
      </button>
    </div>
  );
}
