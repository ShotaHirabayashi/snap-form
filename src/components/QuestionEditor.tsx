'use client';

import { Question, QuestionType } from '@/lib/types';

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'text', label: 'テキスト（短文）' },
  { value: 'textarea', label: 'テキスト（長文）' },
  { value: 'radio', label: 'ラジオボタン（単一選択）' },
  { value: 'checkbox', label: 'チェックボックス（複数選択）' },
  { value: 'select', label: 'ドロップダウン' },
  { value: 'number', label: '数値' },
  { value: 'date', label: '日付' },
];

const CHOICE_TYPES: QuestionType[] = ['radio', 'checkbox', 'select'];

interface Props {
  question: Question;
  index: number;
  total: number;
  onChange: (index: number, question: Question) => void;
  onRemove: (index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
}

export default function QuestionEditor({
  question,
  index,
  total,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
}: Props) {
  const needsOptions = CHOICE_TYPES.includes(question.type);

  const updateField = <K extends keyof Question>(key: K, value: Question[K]) => {
    const updated = { ...question, [key]: value };
    // Add default options when switching to a choice type
    if (key === 'type' && CHOICE_TYPES.includes(value as QuestionType) && !updated.options?.length) {
      updated.options = ['選択肢1', '選択肢2'];
    }
    onChange(index, updated);
  };

  const updateOption = (optIndex: number, value: string) => {
    const options = [...(question.options || [])];
    options[optIndex] = value;
    onChange(index, { ...question, options });
  };

  const addOption = () => {
    const options = [...(question.options || [])];
    options.push(`選択肢${options.length + 1}`);
    onChange(index, { ...question, options });
  };

  const removeOption = (optIndex: number) => {
    const options = (question.options || []).filter((_, i) => i !== optIndex);
    onChange(index, { ...question, options });
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-500">質問 {index + 1}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMoveUp(index)}
            disabled={index === 0}
            className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
            title="上に移動"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onMoveDown(index)}
            disabled={index === total - 1}
            className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
            title="下に移動"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="p-1 text-red-400 hover:text-red-600 ml-2"
            title="削除"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">質問タイプ</label>
          <select
            value={question.type}
            onChange={(e) => updateField('type', e.target.value as QuestionType)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {QUESTION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ラベル</label>
          <input
            type="text"
            value={question.label}
            onChange={(e) => updateField('label', e.target.value)}
            placeholder="質問文を入力"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {!needsOptions && (
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">プレースホルダー</label>
          <input
            type="text"
            value={question.placeholder || ''}
            onChange={(e) => updateField('placeholder', e.target.value)}
            placeholder="入力例を記載"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      )}

      {needsOptions && (
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-2">選択肢</label>
          <div className="space-y-2">
            {(question.options || []).map((opt, optIdx) => (
              <div key={optIdx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => updateOption(optIdx, e.target.value)}
                  className="flex-1 border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => removeOption(optIdx)}
                  disabled={(question.options || []).length <= 1}
                  className="p-1 text-red-400 hover:text-red-600 disabled:opacity-30"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addOption}
            className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            + 選択肢を追加
          </button>
        </div>
      )}

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={question.required}
          onChange={(e) => updateField('required', e.target.checked)}
          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <span className="text-sm text-gray-700">必須項目</span>
      </label>
    </div>
  );
}
