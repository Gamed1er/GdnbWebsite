'use client';

import { Clock, Star, Flame } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { ui } from '@/lib/i18n';

export type SortMode = 'latest' | 'recommended' | 'popular';

interface Sortable {
  created_at: string;
  recommend_score: number;
  views?: number;
  downloads?: number;
}

// 熱門：有下載數（MC 地圖）以下載為主、觀看為次；其他以觀看數排序
function popularity(p: Sortable): [number, number] {
  return p.downloads !== undefined ? [p.downloads, p.views ?? 0] : [p.views ?? 0, 0];
}

export function sortPosts<T extends Sortable>(items: T[], mode: SortMode): T[] {
  const byDate = (a: T, b: T) => b.created_at.localeCompare(a.created_at);
  return [...items].sort((a, b) => {
    if (mode === 'recommended') {
      return (b.recommend_score ?? 0) - (a.recommend_score ?? 0) || byDate(a, b);
    }
    if (mode === 'popular') {
      const [a1, a2] = popularity(a);
      const [b1, b2] = popularity(b);
      return b1 - a1 || b2 - a2 || byDate(a, b);
    }
    return byDate(a, b);
  });
}

export default function SortTabs({ value, onChange }: { value: SortMode; onChange: (m: SortMode) => void }) {
  const { lang } = useLang();
  const c = ui[lang].common;
  const tabs: { mode: SortMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'latest', label: c.sortLatest, icon: <Clock size={14} /> },
    { mode: 'recommended', label: c.sortRecommended, icon: <Star size={14} /> },
    { mode: 'popular', label: c.sortPopular, icon: <Flame size={14} /> },
  ];

  return (
    <div style={{ display: 'inline-flex', gap: '4px', padding: '4px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', flexShrink: 0 }}>
      {tabs.map(({ mode, label, icon }) => {
        const active = value === mode;
        return (
          <button
            key={mode}
            onClick={() => onChange(mode)}
            style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              padding: '6px 14px', borderRadius: '7px', border: 'none',
              background: active ? 'rgba(59,130,246,0.2)' : 'transparent',
              color: active ? 'var(--accent-blue-light)' : 'var(--text-secondary)',
              fontSize: '0.85rem', fontWeight: active ? 600 : 400,
              cursor: 'pointer', transition: 'all 0.15s',
            }}
          >
            {icon}{label}
          </button>
        );
      })}
    </div>
  );
}
