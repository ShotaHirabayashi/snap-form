'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Question } from '@/lib/types';

interface FormData {
  title: string;
  description: string;
  questions: Question[];
  status: string;
}

interface ResponseItem {
  id: number;
  answers: Record<string, unknown>;
  createdAt: string;
}

interface ResponsesData {
  responses: ResponseItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function ResultsPage() {
  const { formId } = useParams<{ formId: string }>();
  const [editToken, setEditToken] = useState<string | null>(null);
  const [tokenInput, setTokenInput] = useState('');
  const [form, setForm] = useState<FormData | null>(null);
  const [data, setData] = useState<ResponsesData | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [needsAuth, setNeedsAuth] = useState(false);

  const fetchData = useCallback(async (token: string, pageNum: number) => {
    try {
      const [formRes, responsesRes] = await Promise.all([
        fetch(`/api/forms/${formId}`),
        fetch(`/api/forms/${formId}/responses?page=${pageNum}&limit=20`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (responsesRes.status === 401) {
        setNeedsAuth(true);
        setError('編集トークンが正しくありません');
        return;
      }

      if (!formRes.ok || !responsesRes.ok) {
        setError('データの取得に失敗しました');
        return;
      }

      const formData = await formRes.json();
      const responsesData = await responsesRes.json();

      setForm(formData);
      setData(responsesData);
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
      fetchData(token, 1);
    } else {
      setNeedsAuth(true);
      setLoading(false);
    }
  }, [formId, fetchData]);

  const handleTokenSubmit = () => {
    const token = tokenInput.trim();
    if (!token) return;
    setEditToken(token);
    localStorage.setItem(`snapform_edit_${formId}`, token);
    setLoading(true);
    setError('');
    fetchData(token, 1);
  };

  const handlePageChange = (newPage: number) => {
    if (!editToken) return;
    setPage(newPage);
    setLoading(true);
    fetchData(editToken, newPage);
  };

  const handleDeleteResponse = async (responseId: number) => {
    if (!editToken) return;
    if (!confirm('この回答を削除しますか？')) return;

    try {
      const res = await fetch(`/api/forms/${formId}/responses/${responseId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${editToken}` },
      });
      if (res.ok) {
        fetchData(editToken, page);
      }
    } catch {
      setError('削除に失敗しました');
    }
  };

  const handleExportCsv = async () => {
    if (!editToken) return;
    try {
      const res = await fetch(`/api/forms/${formId}/responses/csv`, {
        headers: { Authorization: `Bearer ${editToken}` },
      });
      if (!res.ok) {
        setError('CSV出力に失敗しました');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${form?.title || 'responses'}_responses.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('CSV出力に失敗しました');
    }
  };

  const formatAnswer = (value: unknown): string => {
    if (value === undefined || value === null || value === '') return '-';
    if (Array.isArray(value)) return value.join(', ');
    return String(value);
  };

  // Aggregate stats for radio/select questions
  const getAggregation = (question: Question): Record<string, number> | null => {
    if (!data || !['radio', 'select'].includes(question.type)) return null;
    const counts: Record<string, number> = {};
    for (const opt of question.options || []) {
      counts[opt] = 0;
    }
    for (const r of data.responses) {
      const val = r.answers[question.id];
      if (typeof val === 'string' && val in counts) {
        counts[val]++;
      }
    }
    return counts;
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-gray-500">
        読み込み中...
      </div>
    );
  }

  if (needsAuth) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <h1 className="text-xl font-bold text-gray-900 mb-4 text-center">編集トークンを入力</h1>
        <p className="text-sm text-gray-600 mb-4 text-center">
          回答結果を閲覧するには、作成時に表示された編集トークンが必要です。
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

  if (!form || !data) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{form.title} - 回答結果</h1>
          <p className="text-sm text-gray-500 mt-1">全 {data.total} 件の回答</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/forms/${formId}/edit`}
            className="text-sm text-blue-600 hover:underline"
          >
            フォームを編集
          </Link>
          <button
            onClick={handleExportCsv}
            className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
          >
            CSV出力
          </button>
        </div>
      </div>

      {/* Aggregation for radio/select questions */}
      {form.questions.filter((q) => ['radio', 'select'].includes(q.type)).length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {form.questions.map((q) => {
            const agg = getAggregation(q);
            if (!agg) return null;
            const total = Object.values(agg).reduce((a, b) => a + b, 0);
            return (
              <div key={q.id} className="bg-white border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-700 mb-3">{q.label}</h3>
                <div className="space-y-2">
                  {Object.entries(agg).map(([option, count]) => {
                    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                    return (
                      <div key={option}>
                        <div className="flex justify-between text-sm mb-0.5">
                          <span className="text-gray-700">{option}</span>
                          <span className="text-gray-500">{count}件 ({pct}%)</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Response Table */}
      {data.responses.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center text-gray-500">
          まだ回答がありません
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
                  {form.questions.map((q) => (
                    <th key={q.id} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                      {q.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">日時</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.responses.map((r, i) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">
                      {(data.page - 1) * data.limit + i + 1}
                    </td>
                    {form.questions.map((q) => (
                      <td key={q.id} className="px-4 py-3 text-gray-800 max-w-[200px] truncate">
                        {formatAnswer(r.answers[q.id])}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">
                      {new Date(r.createdAt + 'Z').toLocaleString('ja-JP')}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDeleteResponse(r.id)}
                        className="text-red-500 hover:text-red-700 text-xs"
                      >
                        削除
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data.totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className="text-sm text-blue-600 hover:underline disabled:text-gray-400 disabled:no-underline"
              >
                前のページ
              </button>
              <span className="text-sm text-gray-500">
                {data.page} / {data.totalPages}
              </span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= data.totalPages}
                className="text-sm text-blue-600 hover:underline disabled:text-gray-400 disabled:no-underline"
              >
                次のページ
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
