'use client';

import { useState } from 'react';
import { Question } from '@/lib/types';

interface Props {
  questions: Question[];
  onSubmit: (answers: Record<string, unknown>) => Promise<void>;
  disabled?: boolean;
}

export default function FormRenderer({ questions, onSubmit, disabled }: Props) {
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateAnswer = (questionId: string, value: unknown) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  };

  const toggleCheckbox = (questionId: string, option: string) => {
    const current = (answers[questionId] as string[]) || [];
    const next = current.includes(option)
      ? current.filter((v) => v !== option)
      : [...current, option];
    updateAnswer(questionId, next);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    for (const q of questions) {
      if (q.required) {
        const val = answers[q.id];
        if (val === undefined || val === null || val === '') {
          newErrors[q.id] = 'この項目は必須です';
        } else if (Array.isArray(val) && val.length === 0) {
          newErrors[q.id] = 'この項目は必須です';
        }
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      await onSubmit({ answers, _honeypot: honeypot });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Honeypot field - hidden from users */}
      <div className="absolute opacity-0 pointer-events-none" aria-hidden="true" tabIndex={-1}>
        <input
          type="text"
          name="website"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {questions.map((q) => (
        <div key={q.id}>
          <label className="block text-sm font-medium text-gray-800 mb-2">
            {q.label}
            {q.required && <span className="text-red-500 ml-1">*</span>}
          </label>

          {q.type === 'text' && (
            <input
              type="text"
              value={(answers[q.id] as string) || ''}
              onChange={(e) => updateAnswer(q.id, e.target.value)}
              placeholder={q.placeholder}
              disabled={disabled}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
            />
          )}

          {q.type === 'textarea' && (
            <textarea
              value={(answers[q.id] as string) || ''}
              onChange={(e) => updateAnswer(q.id, e.target.value)}
              placeholder={q.placeholder}
              disabled={disabled}
              rows={4}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
            />
          )}

          {q.type === 'number' && (
            <input
              type="number"
              value={(answers[q.id] as string) || ''}
              onChange={(e) => updateAnswer(q.id, e.target.value)}
              placeholder={q.placeholder}
              disabled={disabled}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
            />
          )}

          {q.type === 'date' && (
            <input
              type="date"
              value={(answers[q.id] as string) || ''}
              onChange={(e) => updateAnswer(q.id, e.target.value)}
              disabled={disabled}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
            />
          )}

          {q.type === 'select' && (
            <select
              value={(answers[q.id] as string) || ''}
              onChange={(e) => updateAnswer(q.id, e.target.value)}
              disabled={disabled}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
            >
              <option value="">選択してください</option>
              {(q.options || []).map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          )}

          {q.type === 'radio' && (
            <div className="space-y-2">
              {(q.options || []).map((opt) => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={`q_${q.id}`}
                    value={opt}
                    checked={answers[q.id] === opt}
                    onChange={() => updateAnswer(q.id, opt)}
                    disabled={disabled}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{opt}</span>
                </label>
              ))}
            </div>
          )}

          {q.type === 'checkbox' && (
            <div className="space-y-2">
              {(q.options || []).map((opt) => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={((answers[q.id] as string[]) || []).includes(opt)}
                    onChange={() => toggleCheckbox(q.id, opt)}
                    disabled={disabled}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{opt}</span>
                </label>
              ))}
            </div>
          )}

          {errors[q.id] && (
            <p className="mt-1 text-sm text-red-600">{errors[q.id]}</p>
          )}
        </div>
      ))}

      <button
        type="submit"
        disabled={disabled || isSubmitting}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isSubmitting ? '送信中...' : '回答を送信'}
      </button>
    </form>
  );
}
