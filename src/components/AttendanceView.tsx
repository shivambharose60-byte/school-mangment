import React, { useMemo, useState } from 'react';
import { CheckCheck, CheckSquare, Download } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { SCHOOL_CLASSES } from '../data/schoolData';
import { AttendanceStatus } from '../types/school';
import { useISTClock } from '../utils/istTime';
import { EmptyState } from './BrandAssets';

const STATUS_OPTIONS: AttendanceStatus[] = ['Present', 'Late', 'Absent'];

export function AttendanceView() {
  const { students, updateStudentAttendance, markClassAllPresent, metrics } = useSchool();
  const ist = useISTClock();
  const [selectedClass, setSelectedClass] = useState<string>(SCHOOL_CLASSES[0]);

  const classStudents = useMemo(() => {
    return students
      .filter((s) => s.className === selectedClass)
      .sort((a, b) => a.rollNo - b.rollNo);
  }, [students, selectedClass]);

  const classStats = useMemo(() => {
    const total = classStudents.length;
    const present = classStudents.filter((s) => s.todayAttendance === 'Present').length;
    const late = classStudents.filter((s) => s.todayAttendance === 'Late').length;
    const absent = classStudents.filter((s) => s.todayAttendance === 'Absent').length;
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    const presentPct = total > 0 ? (present / total) * 100 : 0;
    const latePct = total > 0 ? (late / total) * 100 : 0;
    const absentPct = total > 0 ? (absent / total) * 100 : 0;
    return { total, present, late, absent, rate, presentPct, latePct, absentPct };
  }, [classStudents]);

  const handleExportCsv = () => {
    const header = ['Roll No', 'Student Name', 'Class', 'Date', 'Status'];
    const rows = classStudents.map((s) => [
      String(s.rollNo),
      `"${s.name}"`,
      `"${s.className}"`,
      ist.isoDate,
      s.todayAttendance,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance-${selectedClass.toLowerCase().replace(/\s+/g, '-')}-${ist.isoDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Module Hero Header: Attendance GREEN */}
      <div className="vp-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 text-white grid place-items-center shrink-0 shadow-lg shadow-emerald-500/25">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Daily attendance register
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
              School-wide attendance today: {metrics.presentTodayPercent}% (
              {metrics.presentTodayCount.toLocaleString('en-IN')} present)
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            disabled={classStudents.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/8 hover:bg-emerald-500/15 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-all whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            disabled={classStudents.length === 0}
            onClick={() => void markClassAllPresent(selectedClass)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 vp-btn-lift disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-lg shadow-emerald-500/25 whitespace-nowrap cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark all present</span>
          </button>
        </div>
      </div>

      {/* Class Selector, Ratio Bar & Summary */}
      <div className="vp-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 vp-scroll-x pb-0.5 max-w-full">
            {SCHOOL_CLASSES.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setSelectedClass(cls)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedClass === cls
                    ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-md shadow-emerald-500/25'
                    : 'bg-[#F6F7FB] dark:bg-[#0B1020]/65 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-5 text-xs font-semibold tabular-nums flex-wrap">
            <span className="text-emerald-700 dark:text-emerald-400">
              Present: <strong className="font-mono-num">{classStats.present}</strong>
            </span>
            <span className="text-amber-700 dark:text-[#F5B942]">
              Late: <strong className="font-mono-num">{classStats.late}</strong>
            </span>
            <span className="text-rose-600 dark:text-rose-400">
              Absent: <strong className="font-mono-num">{classStats.absent}</strong>
            </span>
            <span className="text-slate-900 dark:text-white">
              Rate: <strong className="font-mono-num">{classStats.rate}%</strong>
            </span>
          </div>
        </div>

        {/* Proportion bar */}
        <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-[#0B1020]/80 overflow-hidden flex">
          <div
            style={{ width: `${classStats.presentPct}%` }}
            className="h-full bg-gradient-to-r from-emerald-500 to-green-600 transition-all duration-300"
          />
          <div
            style={{ width: `${classStats.latePct}%` }}
            className="h-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-300"
          />
          <div
            style={{ width: `${classStats.absentPct}%` }}
            className="h-full bg-gradient-to-r from-rose-500 to-[#EC4899] transition-all duration-300"
          />
        </div>
      </div>

      {/* Roll Call Table */}
      <div className="vp-card overflow-hidden">
        {classStudents.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title={`No students enrolled in ${selectedClass}`}
            description="Select another division above or admit a student in the Students directory."
            accentClass="from-emerald-500 to-green-600"
          />
        ) : (
          <div className="overflow-x-auto vp-scroll">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-[#F6F7FB]/80 dark:bg-[#0B1020]/55">
                  <th className="py-3.5 px-4 w-20">Roll</th>
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4 text-right">Term Average</th>
                  <th className="py-3.5 px-4 text-right">Today&apos;s Status ({ist.shortDateLabel})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {classStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-emerald-500/5 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono-num text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      #{String(student.rollNo).padStart(2, '0')}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 text-white text-xs font-bold grid place-items-center shrink-0">
                          {student.name.slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {student.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Guardian: {student.guardianName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-slate-800 dark:text-slate-200 font-semibold">
                      {student.attendanceRate.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div
                        role="group"
                        aria-label={`Attendance status for ${student.name}`}
                        className="inline-flex items-center gap-1 p-1 bg-[#F6F7FB] dark:bg-[#0B1020]/70 border border-slate-200/70 dark:border-slate-800 rounded-xl"
                      >
                        {STATUS_OPTIONS.map((status) => {
                          const active = student.todayAttendance === status;
                          let activeClasses =
                            'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs';
                          if (active && status === 'Present') {
                            activeClasses =
                              'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-sm';
                          } else if (active && status === 'Late') {
                            activeClasses =
                              'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold shadow-sm';
                          } else if (active && status === 'Absent') {
                            activeClasses =
                              'bg-gradient-to-r from-rose-500 to-[#EC4899] text-white shadow-sm';
                          }
                          return (
                            <button
                              key={status}
                              type="button"
                              onClick={() => updateStudentAttendance(student.id, status)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                                active
                                  ? activeClasses
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                              }`}
                            >
                              {status}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
