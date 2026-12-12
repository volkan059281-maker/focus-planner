export type Lang = 'tr' | 'en';
export type Theme = 'light' | 'dark';
export type TaskType = 'study' | 'review' | 'final';
export type Difficulty = 'hard' | 'medium' | 'easy';

export interface Goal {
  id: string;
  name: string;
  /** YYYY-MM-DD */
  targetDate: string;
  /** YYYY-MM-DD, planın başladığı gün */
  startDate: string;
  total: number;
  unit: string;
  /** 0 = Pazar … 6 = Cumartesi */
  restDays: number[];
  color: number;
  /** Örnek plan ile yüklenen hedef (tek tıkla temizlenebilir) */
  sample?: boolean;
  dailyMinutes?: number;
  minutesPerUnit?: number;
}

export interface Task {
  id: string;
  goalId: string;
  /** YYYY-MM-DD */
  date: string;
  type: TaskType;
  /** Kapsanan birim numaraları (1..total). Final görevinde boş. */
  units: number[];
  done: boolean;
  /** Tekrar görevleri için: kaynak çalışma görevi */
  parentId?: string;
  /** Tekrar görevleri için: 3 / 7 / 21 */
  offset?: number;
  /** Tamamlandığı gün (YYYY-MM-DD); ısı haritası ve seri için */
  doneAt?: string;
  /** Tamamlayınca verilen zorluk geri bildirimi */
  difficulty?: Difficulty;
}

/** Tamamlanan bir odak oturumu */
export interface Session {
  id: string;
  goalId: string;
  taskId: string;
  /** YYYY-MM-DD */
  date: string;
  minutes: number;
}
