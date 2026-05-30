"use client";

import { useMemo } from "react";
import { money } from "../../constants/finance";

export default function NotificationsPanel({ recurring = [], onSnooze, onMarkPaid, onClear }) {
  const now = new Date();
  const soon = useMemo(() => {
    return (recurring || []).filter(item => {
      if (!item.nextDate) return false;
      const d = new Date(item.nextDate);
      const days = Math.ceil((d - now) / (1000 * 60 * 60 * 24));
      return days >= 0 && days <= 3;
    }).map(item => {
      const d = new Date(item.nextDate);
      const days = Math.ceil((d - now) / (1000 * 60 * 60 * 24));
      return { ...item, dueIn: days };
    });
  }, [recurring]);

  return (
    <div className="min-h-full bg-[#F7F8F4] p-4 pb-24 font-sans text-[#18191A] sm:p-6 lg:p-7">
      <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-md">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h2 className="mb-3 text-sm font-bold">Notifications</h2>
            <p className="text-xs text-[#52534E] mb-4">Reminders for recurring payments due within 3 days.</p>
          </div>
          <div className="shrink-0">
            <button onClick={() => onClear && onClear()} className="text-xs px-3 py-1 rounded bg-[#F7F8F4] border border-black/10">Clear all</button>
          </div>
        </div>

        {soon.length ? (
          <div className="divide-y">
            {soon.map(item => (
              <div key={item.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-semibold">{item.title}</div>
                  <div className="text-xs text-[#52534E]">Next due: {item.nextDate} ({item.dueIn} day{item.dueIn !== 1 ? 's' : ''})</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onMarkPaid && onMarkPaid(item.id)} className="px-3 py-1 rounded bg-growise-green text-white text-sm">Mark paid</button>
                  <button onClick={() => onSnooze && onSnooze(item.id)} className="px-3 py-1 rounded border text-sm">Snooze</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-sm text-[#52534E]">No recurring payments due within 3 days.</div>
        )}
      </div>
    </div>
  );
}
