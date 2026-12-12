import type { Goal, Task } from '../types';
import type { Stats } from '../lib/stats';
import { addDays, diffDays } from '../lib/date';
import { useI18n } from '../i18n';
export default function Dashboard({goals,tasks,stats,today}:{goals:Goal[];tasks:Task[];stats:Stats;today:string}) {
 const {lang}=useI18n(); const tr=lang==='tr'; const next=goals.filter(g=>g.targetDate>=today).sort((a,b)=>a.targetDate.localeCompare(b.targetDate))[0];
 const days=Array.from({length:7},(_,i)=>addDays(today,i-6)); const mins=days.map(d=>stats.activity.get(d)?.minutes??0); const max=Math.max(1,...mins);
 const metrics=[[tr?'En yakın hedef':'Next deadline',next?`${diffDays(today,next.targetDate)} ${tr?'gün':'days'}`:'—'],[tr?'Bekleyen tekrar':'Pending reviews',tasks.filter(t=>!t.done&&t.type==='review'&&t.date<=today).length],[tr?'Bugünkü görev':'Tasks today',tasks.filter(t=>!t.done&&t.date===today).length],[tr?'Son 7 gün (dk)':'Last 7 days (min)',mins.reduce((a,b)=>a+b,0)]];
 return <section className="card space-y-4 p-4"><h2 className="font-display text-lg font-semibold">{tr?'Çalışma panelin':'Your study dashboard'}</h2><div className="grid grid-cols-2 gap-3">{metrics.map(([label,value])=><div key={label} className="rounded-xl border border-paper-300 p-3 dark:border-ink-700"><p className="muted text-xs">{label}</p><p className="text-xl font-semibold">{value}</p></div>)}</div><h3 className="text-sm font-medium">{tr?'Son 7 gün odak süresi':'Focus time over the last 7 days'}</h3><div className="grid grid-cols-7 gap-2">{days.map((d,i)=><div key={d} className="text-center text-xs"><div>{mins[i]}</div><div className="flex h-16 items-end justify-center"><div className="w-full rounded bg-sage-500" style={{height:`${mins[i]/max*100}%`}}/></div><div>{d.slice(5)}</div></div>)}</div></section>;
}
