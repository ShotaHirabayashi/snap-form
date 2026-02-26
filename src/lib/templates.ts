import { Question } from './types';

export interface FormTemplate {
  key: string;
  name: string;
  description: string;
  icon: string;
  title: string;
  formDescription: string;
  questions: Question[];
}

export const templates: FormTemplate[] = [
  {
    key: 'survey',
    name: 'アンケート',
    description: '汎用的なアンケートテンプレート',
    icon: '📋',
    title: 'アンケート',
    formDescription: 'ご意見をお聞かせください',
    questions: [
      { id: '1', type: 'text', label: 'お名前', required: true, placeholder: '山田太郎' },
      { id: '2', type: 'radio', label: '性別', required: false, options: ['男性', '女性', 'その他', '回答しない'] },
      { id: '3', type: 'select', label: '年代', required: false, options: ['10代', '20代', '30代', '40代', '50代', '60代以上'] },
      { id: '4', type: 'textarea', label: 'ご意見・ご感想', required: false, placeholder: '自由にお書きください' },
    ],
  },
  {
    key: 'rsvp',
    name: '出欠確認',
    description: 'イベントの出欠を確認',
    icon: '🗓️',
    title: '出欠確認',
    formDescription: '出欠をお知らせください',
    questions: [
      { id: '1', type: 'text', label: 'お名前', required: true, placeholder: '山田太郎' },
      { id: '2', type: 'radio', label: '出欠', required: true, options: ['出席', '欠席', '未定'] },
      { id: '3', type: 'number', label: '同伴者数', required: false, placeholder: '0' },
      { id: '4', type: 'textarea', label: 'メッセージ', required: false, placeholder: 'ひとことお願いします' },
    ],
  },
  {
    key: 'poll',
    name: '投票',
    description: 'シンプルな投票フォーム',
    icon: '🗳️',
    title: '投票',
    formDescription: '投票にご参加ください',
    questions: [
      { id: '1', type: 'text', label: 'お名前（任意）', required: false },
      { id: '2', type: 'radio', label: '選択してください', required: true, options: ['選択肢A', '選択肢B', '選択肢C'] },
      { id: '3', type: 'textarea', label: 'コメント', required: false, placeholder: '理由があればお書きください' },
    ],
  },
  {
    key: 'satisfaction',
    name: '満足度調査',
    description: 'サービスの満足度を調査',
    icon: '⭐',
    title: '満足度調査',
    formDescription: 'サービスの満足度をお聞かせください',
    questions: [
      { id: '1', type: 'text', label: 'お名前', required: false, placeholder: '任意' },
      { id: '2', type: 'radio', label: '総合満足度', required: true, options: ['とても満足', '満足', 'ふつう', 'やや不満', '不満'] },
      { id: '3', type: 'radio', label: '再利用意向', required: true, options: ['ぜひ利用したい', '機会があれば', 'あまり利用したくない', '利用しない'] },
      { id: '4', type: 'textarea', label: '改善点やご要望', required: false, placeholder: '具体的にお書きください' },
    ],
  },
];
