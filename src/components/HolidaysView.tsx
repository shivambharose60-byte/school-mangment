import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { getISTSnapshot } from '../utils/istTime';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function HolidaysView() {
  const { holidays, userProfile, declareHoliday, deleteHoliday } = useSchool();
  const canManage = userProfile?.role === 'admin' || userProfile?.role === 'principal';

  const [viewMonth, setViewMonth] = useState(() => {
    const snap = getISTSnapshot();
    return new Date(snap.year, snap.monthIndex, 1);
  });
  const [isDeclareOpen, setIsDeclareOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => getISTSnapshot().isoDate);
  const [endDate, setEndDate] = useState(() => getISTSnapshot().isoDate);
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);
  const [targetAudience, setTargetAudience] = useState('All Students, Parents & Teachers');
  const [sendNotification, setSendNotification] = useState(true);

  const sortedHolidays = useMemo(
    () => [...holidays].sort((a, b) => a.date.localeCompare(b.date)),
    [holidays]
  );

  const emergencyHolidays = useMemo(
    () => sortedHolidays.filter((h) => h.isEmergency),
    [sortedHolidays]
  );

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ day: number | null; iso: string }> = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null, iso: '' });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({ day: d, iso: `${year}-${mm}-${dd}` });
    }
    return cells;
  }, [viewMonth]);

  const getHolidaysForDate = (iso: string) => {
    if (!iso) return [];
    return holidays.filter((h) => iso >= h.date && iso <= (h.endDate || h.date));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reason.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      await declareHoliday({
        title,
        date,
        endDate: endDate || date,
        reason,
        description,
        isEmergency,
        targetAudience,
        sendNotification,
      });
      setTitle('');
      setReason('');
      setDescription('');
      setIsEmergency(false);
      setIsDeclareOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="vp-card p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#F5B942] to-[#FB7185] text-white grid place-items-center shrink-0 shadow-md shadow-amber-500/20">
            <CalendarDays className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              School Holidays & Academic Calendar
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Official school closures, seasonal breaks & instant campus announcements
            </p>
          </div>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setIsDeclareOpen(true)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F5B942] to-[#FB7185] hover:brightness-110 text-white text-sm font-semibold shadow-sm shadow-rose-500/20 whitespace-nowrap w-full sm:w-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Declare Holiday / Closure</span>
          </button>
        )}
      </div>

      {/* Emergency School Closure Callout */}
      {emergencyHolidays.length > 0 && (
        <div className="rounded-2xl p-5 bg-gradient-to-r from-rose-600 to-orange-600 text-white shadow-lg shadow-rose-500/20 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4" />
            <span>Emergency School Closure Announcements</span>
          </div>
          {emergencyHolidays.map((eh) => (
            <div
              key={eh.id}
              className="p-3 rounded-xl bg-white/15 backdrop-blur-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div>
                <div className="font-bold text-sm">{eh.title}</div>
                <div className="text-rose-50 mt-0.5">
                  {eh.date}
                  {eh.endDate && eh.endDate !== eh.date ? ` to ${eh.endDate}` : ''} · {eh.reason} —{' '}
                  {eh.description}
                </div>
              </div>
              {canManage && (
                <button
                  type="button"
                  onClick={() => deleteHoliday(eh.id)}
                  className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-semibold self-start cursor-pointer"
                >
                  Dismiss
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Calendar & Holiday List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Monthly School Calendar */}
        <div className="lg:col-span-3 vp-card p-3.5 sm:p-6 shadow-sm space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
              {viewMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
                }
                className="w-9 h-9 grid place-items-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
                }
                className="w-9 h-9 grid place-items-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">
                <span className="sm:hidden">{w.slice(0, 2)}</span>
                <span className="hidden sm:inline">{w}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {calendarDays.map((cell, idx) => {
              if (!cell.day) {
                return <div key={`empty-${idx}`} className="min-h-[2.75rem] sm:h-16 rounded-xl bg-transparent" />;
              }
              const dayHolidays = getHolidaysForDate(cell.iso);
              const hasEmergency = dayHolidays.some((h) => h.isEmergency);
              const isSunday = idx % 7 === 0;
              return (
                <div
                  key={cell.iso}
                  title={dayHolidays.length > 0 ? dayHolidays.map((h) => h.title).join(', ') : undefined}
                  className={`min-h-[2.75rem] sm:h-16 rounded-xl p-1 sm:p-1.5 border text-left flex flex-col justify-between transition-colors overflow-hidden ${
                    hasEmergency
                      ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700'
                      : dayHolidays.length > 0
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700'
                      : isSunday
                      ? 'bg-slate-100/70 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800'
                      : 'bg-white/60 dark:bg-slate-800/30 border-slate-200/70 dark:border-slate-800'
                  }`}
                >
                  <span
                    className={`text-xs font-mono-num font-semibold ${
                      hasEmergency
                        ? 'text-rose-700 dark:text-rose-300'
                        : dayHolidays.length > 0
                        ? 'text-amber-700 dark:text-amber-300'
                        : isSunday
                        ? 'text-slate-400'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {cell.day}
                  </span>
                  {dayHolidays.length > 0 && (
                    <>
                      <span
                        className={`sm:hidden w-2 h-2 rounded-full self-center mb-0.5 ${
                          hasEmergency ? 'bg-rose-600' : 'bg-amber-500'
                        }`}
                      />
                      <span
                        className={`hidden sm:block text-[10px] font-semibold truncate px-1 py-0.5 rounded ${
                          hasEmergency
                            ? 'bg-rose-600 text-white'
                            : 'bg-amber-500 text-white'
                        }`}
                        title={dayHolidays[0].title}
                      >
                        {dayHolidays[0].title}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Declared Holidays List */}
        <div className="lg:col-span-2 vp-card divide-y divide-slate-200/60 dark:divide-slate-800 shadow-sm overflow-hidden">
          <div className="p-5 bg-slate-50/70 dark:bg-slate-800/40">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Declared Holidays ({sortedHolidays.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Synced with notifications & AI School Assistant
            </p>
          </div>

          {sortedHolidays.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No school holidays declared yet.
            </div>
          ) : (
            sortedHolidays.map((h) => (
              <div key={h.id} className="p-5 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[11px] font-mono-num font-bold ${
                          h.isEmergency
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {h.date}
                        {h.endDate && h.endDate !== h.date ? ` → ${h.endDate}` : ''}
                      </span>
                      {h.isEmergency && (
                        <span className="px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-[10px] font-bold">
                          EMERGENCY
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mt-1">
                      {h.title}
                    </h3>
                  </div>

                  {canManage && (
                    <button
                      type="button"
                      onClick={() => deleteHoliday(h.id)}
                      aria-label="Delete holiday"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Reason: {h.reason}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {h.description}
                </p>
                <div className="text-[11px] text-slate-400 pt-1">
                  Audience: {h.targetAudience} · Declared by {h.declaredBy}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Declare Holiday Modal */}
      {isDeclareOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsDeclareOpen(false);
          }}
        >
          <form
            onSubmit={handleSubmit}
            className="vp-modal max-w-lg w-full p-6 space-y-4 shadow-xl max-h-[90dvh] vp-scroll"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Declare School Holiday or Closure
              </h2>
              <button
                type="button"
                onClick={() => setIsDeclareOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Holiday / Announcement Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Heavy Rain Advisory Closure / Republic Day"
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      if (!endDate || endDate < e.target.value) setEndDate(e.target.value);
                    }}
                    className="w-full px-3 py-2 text-sm font-mono-num rounded-xl vp-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    min={date}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-num rounded-xl vp-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Reason
                </label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Weather Alert / National Holiday / Campus Event"
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Description & Instructions
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide instructions regarding classes, exams, or transport..."
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Target Audience
                </label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2.5 text-xs font-medium text-rose-700 dark:text-rose-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isEmergency}
                    onChange={(e) => setIsEmergency(e.target.checked)}
                    className="rounded border-rose-300 text-rose-600"
                  />
                  <span>Mark as Emergency School Closure Announcement (site-wide alert banner)</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendNotification}
                    onChange={(e) => setSendNotification(e.target.checked)}
                    className="rounded border-slate-300 text-amber-600"
                  />
                  <span className="flex items-center gap-1">
                    <BellRing className="w-3.5 h-3.5 text-amber-500" />
                    Send instant notification to all Students, Parents & Teachers
                  </span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDeclareOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#F5B942] to-[#FB7185] text-white text-xs font-semibold cursor-pointer"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Publish Holiday</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
