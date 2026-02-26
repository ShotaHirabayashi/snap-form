'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function CompletePage() {
  const { formId } = useParams<{ formId: string }>();
  const [editToken, setEditToken] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
    const token = localStorage.getItem(`snapform_edit_${formId}`);
    setEditToken(token);
  }, [formId]);

  const shareUrl = `${origin}/forms/${formId}`;
  const editUrl = `${origin}/forms/${formId}/edit`;
  const resultsUrl = `${origin}/forms/${formId}/results`;

  const copyToClipboard = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">フォームを作成しました！</h1>
        <p className="text-gray-600">以下のURLを共有してフォームを使い始めましょう。</p>
      </div>

      <div className="space-y-4 mb-8">
        {/* Share URL */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            共有URL（回答者に送るURL）
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-800"
            />
            <button
              onClick={() => copyToClipboard(shareUrl, 'share')}
              className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              {copied === 'share' ? 'コピー済み!' : 'コピー'}
            </button>
          </div>
        </div>

        {/* Edit URL */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            編集ページ
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={editUrl}
              className="flex-1 bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-800"
            />
            <Link
              href={`/forms/${formId}/edit`}
              className="bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700 transition-colors whitespace-nowrap"
            >
              開く
            </Link>
          </div>
        </div>

        {/* Results URL */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            回答結果ページ
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={resultsUrl}
              className="flex-1 bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-800"
            />
            <Link
              href={`/forms/${formId}/results`}
              className="bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 transition-colors whitespace-nowrap"
            >
              開く
            </Link>
          </div>
        </div>
      </div>

      {/* Warning */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8">
        <div className="flex gap-2">
          <span className="text-amber-600 text-lg">⚠️</span>
          <div>
            <p className="text-sm font-medium text-amber-800 mb-1">重要: 編集トークンについて</p>
            <p className="text-sm text-amber-700">
              このフォームの編集・結果閲覧には編集トークンが必要です。
              トークンはこのブラウザに保存されていますが、別のブラウザやデバイスからはアクセスできません。
              必要に応じて以下のトークンを安全な場所に保管してください。
            </p>
            {editToken && (
              <div className="mt-2 flex gap-2">
                <code className="flex-1 bg-amber-100 px-3 py-1.5 rounded text-xs text-amber-900 break-all">
                  {editToken}
                </code>
                <button
                  onClick={() => copyToClipboard(editToken, 'token')}
                  className="text-sm text-amber-700 hover:text-amber-900 font-medium whitespace-nowrap"
                >
                  {copied === 'token' ? 'コピー済み!' : 'コピー'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/create"
          className="text-blue-600 hover:underline text-sm"
        >
          別のフォームを作成する
        </Link>
      </div>
    </div>
  );
}
