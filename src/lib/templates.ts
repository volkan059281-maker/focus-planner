import type { Key } from '../i18n';

export interface Template {
  id: 'exam' | 'book' | 'cert';
  total: number;
  /** Bugünden hedef tarihe kadar gün sayısı */
  days: number;
  rest: number[];
  title: Key;
  name: Key;
  desc: Key;
  unit: Key;
}

export const TEMPLATES: Template[] = [
  { id: 'exam', total: 18, days: 21, rest: [0], title: 'tplExamTitle', name: 'tplExamName', desc: 'tplExamDesc', unit: 'tplExamUnit' },
  { id: 'book', total: 20, days: 28, rest: [], title: 'tplBookTitle', name: 'tplBookName', desc: 'tplBookDesc', unit: 'tplBookUnit' },
  { id: 'cert', total: 12, days: 42, rest: [0], title: 'tplCertTitle', name: 'tplCertName', desc: 'tplCertDesc', unit: 'tplCertUnit' },
];
