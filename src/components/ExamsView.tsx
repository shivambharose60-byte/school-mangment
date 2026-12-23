import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Calendar, ClipboardList, Plus, X } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { SCHOOL_CLASSES } from '../data/schoolData';
import { addDaysToIsoDate, getISTSnapshot, useISTClock } from '../utils/istTime';

type ExamTab = 'gradebook' | 'timetable' | 'homework';

const PAPER_GRADIENTS = [
  'from-[#2563EB] to-[#7C3AED]',
  'from-teal-500 to-emerald-500',
  'from-[#7C3AED] to-purple-600',
  'from-orange-500 to-amber-500',
];

export function ExamsView() {
  const {
    examScores,
    examSchedule,
    homework,
    userProfile,
    updateExamScore,
    addExamSchedule,
    addHomework,
  } = useSchool();

  const role = userProfile?.role ?? 'parent';
  const canEditMarks = role === 'admin' || role === 'principal' || role === 'teacher';
  const canAddSchedule = role === 'admin' || role === 'principal' || role === 'teacher';

  const ist = useISTClock();
  const [tab, setTab] = useState<ExamTab>('gradebook');
  const [classFilter, setClassFilter] = useState<string>(canEditMarks ? 'Class 10-A' : 'All');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isAddHwOpen, setIsAddHwOpen] = useState(false);

  const [subject, setSubject] = useState('');
  const [classGroup, setClassGroup] = useState('Class 6 to 10');
  const [date, setDate] = useState(() => addDaysToIsoDate(getISTSnapshot().isoDate, 7));
  const [timeSlot, setTimeSlot] = useState('09:00 AM – 10:30 AM');
  const [room, setRoom] = useState('Block A · Rooms 101–108');
  const [maxMarks, setMaxMarks] = useState('50');

  // Homework form
  const [hwClass, setHwClass] = useState<string>(SCHOOL_CLASSES[0]);
  const [hwSubject, setHwSubject] = useState('');
  const [hwTitle, setHwTitle] = useState('');
  const [hwDesc, setHwDesc] = useState('');
  const [hwDue, setHwDue] = useState(() => addDaysToIsoDate(getISTSnapshot().isoDate, 3));

  const rankedScores = useMemo(() => {
    return examScores
      .filter((s) => (classFilter === 'All' ? true : s.className === classFilter))
      .map((s) => {
        const total = s.mathematics + s.science + s.english + s.socialStudies;
        const pct = Math.round((total / 200) * 100);
        return { ...s, total, pct };
      })
      .sort((a, b) => b.pct - a.pct || a.rollNo - b.rollNo);
  }, [examScores, classFilter]);

  const classSubjectAverages = useMemo(() => {
    if (rankedScores.length === 0) return [];
    const n = rankedScores.length;
    const avg = (key: 'mathematics' | 'science' | 'english' | 'socialStudies') =>
      Math.round((rankedScores.reduce((acc, s) => acc + s[key], 0) / (n * 50)) * 100);
    return [
      { label: 'Mathematics', pct: avg('mathematics'), gradient: 'from-[#2563EB] to-[#7C3AED]' },
      { label: 'Science', pct: avg('science'), gradient: 'from-teal-500 to-emerald-500' },
      { label: 'English', pct: avg('english'), gradient: 'from-[#7C3AED] to-purple-600' },
      { label: 'Social Studies', pct: avg('socialStudies'), gradient: 'from-orange-500 to-amber-500' },
    ];
  }, [rankedScores]);

  const handleAddPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    await addExamSchedule({
      examName: 'Unit Test II',
      classGroup,
      subject: subject.trim(),
      date,
      timeSlot,
      room,
      maxMarks: Number(maxMarks) || 50,
    });
    setSubject('');
    setIsAddOpen(false);
  };

  const handleAddHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwSubject.trim() || !hwTitle.trim() || !hwDesc.trim()) return;
    await addHomework({
      className: hwClass,
      subject: hwSubject,
      title: hwTitle,
      description: hwDesc,
      dueDate: hwDue,
    });
    setHwSubject('');
    setHwTitle('');
    setHwDesc('');
    setIsAddHwOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Module Hero Header: Purple -> Pink */}
      <div className="vp-card p-4 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#7C3AED] to-purple-600 text-white grid place-items-center shrink-0 shadow-md shadow-purple-500/20">
            <ClipboardList className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Exams, results, timetable & homework
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Unit Test II ({ist.monthYearLabel}) ·{' '}
              {canEditMarks
                ? 'Edit marks inline to recalculate class rankings'
                : 'View exam results, timetable & assigned homework'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap max-w-full">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/90 rounded-xl vp-scroll-x max-w-full">
            <button
              type="button"
              onClick={() => setTab('gradebook')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                tab === 'gradebook'
                  ? 'bg-gradient-to-r from-[#7C3AED] to-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Results & ranks
            </button>
            <button
              type="button"
              onClick={() => setTab('timetable')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                tab === 'timetable'
                  ? 'bg-gradient-to-r from-[#7C3AED] to-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Timetable ({examSchedule.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('homework')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                tab === 'homework'
                  ? 'bg-gradient-to-r from-[#7C3AED] to-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Homework ({homework.length})
            </button>
          </div>
          {tab === 'timetable' && canAddSchedule && (
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-purple-600 hover:brightness-110 text-white text-xs font-semibold shadow-sm shadow-purple-500/20 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add paper</span>
            </button>
          )}
          {tab === 'homework' && canAddSchedule && (
            <button
              type="button"
              onClick={() => setIsAddHwOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-purple-600 hover:brightness-110 text-white text-xs font-semibold shadow-sm shadow-purple-500/20 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Assign homework</span>
            </button>
          )}
        </div>
      </div>

      {tab === 'gradebook' && (
        <>
          {/* Class Filter */}
          <div className="flex items-center gap-1.5 vp-scroll-x pb-0.5 max-w-full">
            {['All', 'Class 10-A', 'Class 10-B', 'Class 9-A'].map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setClassFilter(cls)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  classFilter === cls
                    ? 'bg-gradient-to-r from-[#7C3AED] to-purple-600 text-white shadow-xs'
                    : 'vp-glass border border-slate-200/80 dark:border-slate-800/80 text-slate-600 dark:text-slate-300'
                }`}
              >
                {cls === 'All' ? 'All Evaluated Classes' : cls}
              </button>
            ))}
          </div>

          {/* Live Subject Averages Strip */}
          {classSubjectAverages.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {classSubjectAverages.map((item) => (
                <div
                  key={item.label}
                  className="vp-card p-4 shadow-sm space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-400">
                      {item.label} avg
                    </span>
                    <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                      {item.pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${item.pct}%` }}
                      className={`h-full rounded-full bg-gradient-to-r ${item.gradient} transition-all duration-300`}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Gradebook Table */}
          <div className="vp-card overflow-hidden shadow-sm">
            {rankedScores.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No exam results available for your selected filter yet.
              </div>
            ) : (
              <div className="overflow-x-auto vp-scroll">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-800/50">
                      <th className="py-3.5 px-4 w-16">Rank</th>
                      <th className="py-3.5 px-4">Student</th>
                      <th className="py-3.5 px-4 text-right">Math /50</th>
                      <th className="py-3.5 px-4 text-right">Science /50</th>
                      <th className="py-3.5 px-4 text-right">English /50</th>
                      <th className="py-3.5 px-4 text-right">Social /50</th>
                      <th className="py-3.5 px-4 text-right">Total /200</th>
                      <th className="py-3.5 px-4 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                    {rankedScores.map((sc, idx) => (
                      <tr
                        key={sc.id}
                        className="hover:bg-purple-50/35 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono-num text-xs font-bold text-purple-600 dark:text-pink-400">
                          #{idx + 1}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-900 dark:text-white">
                            {sc.studentName}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {sc.className} · Roll #{sc.rollNo}
                          </div>
                        </td>
                        {(
                          [
                            ['mathematics', sc.mathematics],
                            ['science', sc.science],
                            ['english', sc.english],
                            ['socialStudies', sc.socialStudies],
                          ] as const
                        ).map(([field, val]) => (
                          <td key={field} className="py-3.5 px-4 text-right">
                            {canEditMarks ? (
                              <input
                                type="number"
                                min={0}
                                max={50}
                                value={val}
                                onChange={(e) =>
                                  void updateExamScore(sc.id, field, Number(e.target.value))
                                }
                                aria-label={`${sc.studentName} ${field} marks`}
                                className="w-16 text-right font-mono-num text-xs font-semibold px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                              />
                            ) : (
                              <span className="font-mono-num text-xs font-semibold text-slate-800 dark:text-slate-200">
                                {val}
                              </span>
                            )}
                          </td>
                        ))}
                        <td className="py-3.5 px-4 text-right font-mono-num font-medium text-slate-700 dark:text-slate-300">
                          {sc.total}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num font-bold text-teal-600 dark:text-teal-400">
                          {sc.pct}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'timetable' && (
        <div className="vp-card divide-y divide-slate-200/60 dark:divide-slate-800 shadow-sm overflow-hidden">
          {examSchedule.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No exam papers scheduled yet.
            </div>
          ) : (
            examSchedule.map((item, idx) => (
            <div
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-purple-50/30 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${
                    PAPER_GRADIENTS[idx % PAPER_GRADIENTS.length]
                  } text-white grid place-items-center shrink-0 shadow-xs`}
                >
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {item.subject}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                    <span className="font-medium text-purple-600 dark:text-pink-400">
                      {item.examName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.classGroup}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.room}</span>
                  </div>
                </div>
              </div>
              <div className="sm:text-right text-xs tabular-nums">
                <div className="font-mono-num font-semibold text-slate-900 dark:text-white">
                  {item.date}
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                  {item.timeSlot} · Max {item.maxMarks} marks
                </div>
              </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'homework' && (
        <div className="vp-card divide-y divide-slate-200/60 dark:divide-slate-800 shadow-sm overflow-hidden">
          {homework.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No homework assignments posted yet.
            </div>
          ) : (
            homework.map((hw) => (
              <div key={hw.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-purple-600 text-white grid place-items-center shrink-0">
                    <BookOpenCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-purple-600 dark:text-pink-400">
                      {hw.className} · {hw.subject}
                    </div>
                    <div className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {hw.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {hw.description}
                    </p>
                  </div>
                </div>
                <div className="sm:text-right text-xs shrink-0">
                  <div className="font-mono-num font-semibold text-slate-900 dark:text-white">
                    Due: {hw.dueDate}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">{hw.assignedBy}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add Paper Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddOpen(false);
          }}
        >
          <form
            onSubmit={handleAddPaper}
            className="vp-modal max-w-md w-full p-6 space-y-4 shadow-xl max-h-[90dvh] vp-scroll"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Schedule exam paper
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Marathi / Hindi"
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-num rounded-xl vp-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Max marks
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-num rounded-xl vp-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Class group
                </label>
                <input
                  type="text"
                  value={classGroup}
                  onChange={(e) => setClassGroup(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Time slot
                  </label>
                  <input
                    type="text"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl vp-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Room block
                  </label>
                  <input
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl vp-input"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-purple-600 text-white text-xs font-semibold cursor-pointer"
              >
                Add to timetable
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Homework Modal */}
      {isAddHwOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddHwOpen(false);
          }}
        >
          <form
            onSubmit={handleAddHomework}
            className="vp-modal max-w-md w-full p-6 space-y-4 shadow-xl max-h-[90dvh] vp-scroll"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Assign Class Homework
              </h2>
              <button
                type="button"
                onClick={() => setIsAddHwOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Class
                  </label>
                  <select
                    value={hwClass}
                    onChange={(e) => setHwClass(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                  >
                    {SCHOOL_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    required
                    value={hwDue}
                    onChange={(e) => setHwDue(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-num rounded-xl vp-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={hwSubject}
                  onChange={(e) => setHwSubject(e.target.value)}
                  placeholder="e.g. Mathematics"
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Assignment Title
                </label>
                <input
                  type="text"
                  required
                  value={hwTitle}
                  onChange={(e) => setHwTitle(e.target.value)}
                  placeholder="e.g. Chapter 6 Practice Problems"
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Instructions
                </label>
                <textarea
                  rows={3}
                  required
                  value={hwDesc}
                  onChange={(e) => setHwDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddHwOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-purple-600 text-white text-xs font-semibold cursor-pointer"
              >
                Publish Homework
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
