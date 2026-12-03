import React, { useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  History,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { RecordType, SavedRecord } from '../types/vaani';

interface SavedRecordsStripProps {
  records: SavedRecord[];
  speakingId: string | null;
  onSpeak: (id: string, text: string) => void;
  onDelete: (id: string) => void;
  onExportCSV: () => void;
}

const STRIP_FILTERS: Array<{ id: 'ALL' | RecordType; label: string }> = [
  { id: 'ALL', label: 'All' },
  { id: 'Galla', label: 'Galla' },
  { id: 'Khata', label: 'Khata' },
  { id: 'Patti', label: 'Patti' },
  { id: 'Diary', label: 'Diary' },
  { id: 'Expense', label: 'Expenses' },
];

export const SavedRecordsStrip: React.FC<SavedRecordsStripProps> = ({
  records,
  speakingId,
  onSpeak,
  onDelete,
  onExportCSV,
}) => {
  const [filter, setFilter] = useState<'ALL' | RecordType>('ALL');

  const latestFive = useMemo(() => {
    const filtered = filter === 'ALL' ? records : records.filter((r) => r.type === filter);
    return filtered.slice(0, 5);
  }, [records, filter]);

  return (
    <section
      aria-label="Latest Saved Records Strip"
      className="rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-xs sm:px-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#0F5132]" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
            Live Saved-Records Strip (Latest 5 across Galla, Khata, Patti, Diary &amp; Expenses)
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STRIP_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                filter === f.id
                  ? 'bg-[#0F5132] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onExportCSV}
            disabled={records.length === 0}
            className="ml-1 inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white disabled:opacity-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-3 w-3" />
            CSV
          </button>
        </div>
      </div>

      {latestFive.length === 0 ? (
        <p className="py-3 text-center text-xs text-slate-500">
          No entries in this category yet. Speak a sale, expense, khata, or field diary activity above.
        </p>
      ) : (
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {latestFive.map((rec) => {
            const speakKey = `strip-${rec.id}`;
            const isSpeaking = speakingId === speakKey;
            const summarySpeech = `${rec.type} entry: ${rec.cropOrItem}${rec.partyName ? ` with ${rec.partyName}` : ''}, rupees ${rec.netPayable} at ${rec.marketLocation}.`;

            return (
              <div
                key={rec.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/70 p-2.5 transition-all hover:border-[#0F5132]/40 hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        rec.type === 'Expense'
                          ? 'bg-rose-100 text-rose-700'
                          : rec.type === 'Khata'
                            ? 'bg-amber-100 text-amber-800'
                            : rec.type === 'Diary'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-emerald-100 text-[#0F5132]'
                      }`}
                    >
                      {rec.type}
                    </span>
                    <span
                      className={`text-xs font-extrabold ${
                        rec.type === 'Expense' ? 'text-rose-700' : 'text-[#0F5132]'
                      }`}
                    >
                      {rec.type === 'Expense' ? '-' : ''}₹{rec.netPayable.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-xs font-bold text-slate-900" title={rec.cropOrItem}>
                    {rec.cropOrItem}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {rec.partyName ? `${rec.partyName} · ` : ''}
                    {rec.marketLocation}
                  </p>
                </div>

                <div className="mt-2 flex items-center justify-between border-t border-slate-200/70 pt-1.5">
                  <span className="text-[10px] text-slate-400">
                    {new Date(rec.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSpeak(speakKey, summarySpeech)}
                      aria-label="Speak entry"
                      className={`rounded p-1 cursor-pointer ${
                        isSpeaking
                          ? 'bg-red-600 text-white'
                          : 'text-slate-500 hover:bg-emerald-50 hover:text-[#0F5132]'
                      }`}
                    >
                      {isSpeaking ? (
                        <Square className="h-3 w-3 fill-current" />
                      ) : (
                        <Volume2 className="h-3 w-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(rec.id)}
                      aria-label="Delete entry"
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
