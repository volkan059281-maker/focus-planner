import type { Key } from '../i18n';

export interface Template {
  id: 'exam' | 'book' | 'cert' | 'yks' | 'kpss' | 'ales' | 'law';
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
  { id: 'yks', total: 40, days: 90, rest: [0], title: 'tplyksTitle', name: 'tplyksTitle', desc: 'tplyksDesc', unit: 'tplExamUnit' },
  { id: 'kpss', total: 30, days: 60, rest: [0], title: 'tplkpssTitle', name: 'tplkpssTitle', desc: 'tplkpssDesc', unit: 'tplExamUnit' },
  { id: 'ales', total: 20, days: 45, rest: [0], title: 'tplalesTitle', name: 'tplalesTitle', desc: 'tplalesDesc', unit: 'tplExamUnit' },
  { id: 'law', total: 18, days: 30, rest: [0], title: 'tpllawTitle', name: 'tpllawTitle', desc: 'tpllawDesc', unit: 'tplExamUnit' },

  { id: 'exam', total: 18, days: 21, rest: [0], title: 'tplExamTitle', name: 'tplExamName', desc: 'tplExamDesc', unit: 'tplExamUnit' },
  { id: 'book', total: 20, days: 28, rest: [], title: 'tplBookTitle', name: 'tplBookName', desc: 'tplBookDesc', unit: 'tplBookUnit' },
  { id: 'cert', total: 12, days: 42, rest: [0], title: 'tplCertTitle', name: 'tplCertName', desc: 'tplCertDesc', unit: 'tplCertUnit' },
];
