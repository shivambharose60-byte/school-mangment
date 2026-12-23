import React, { useMemo, useState } from 'react';
import { Bus, KeyRound, Loader2, Plus, Search, UserCheck, Users, X } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { SCHOOL_CLASSES } from '../data/schoolData';
import { Student } from '../types/school';
import { EmptyState, StatusBadge } from './BrandAssets';

const AVATAR_GRADIENTS = [
  'from-[#2563EB] to-[#7C3AED]',
  'from-[#7C3AED] to-[#EC4899]',
  'from-emerald-500 to-green-600',
  'from-amber-400 to-amber-600',
  'from-sky-400 to-[#0EA5E9]',
];

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function StudentsView() {
  const {
    students,
    feeRecords,
    transportRoutes,
    metrics,
    userProfile,
    addStudent,
    provisionStudentLogin,
  } = useSchool();

  const canManageStudents =
    userProfile?.role === 'admin' || userProfile?.role === 'principal';

  const [query, setQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const selectedStudent = useMemo<Student | null>(
    () => (selectedStudentId ? students.find((s) => s.id === selectedStudentId) ?? null : null),
    [students, selectedStudentId]
  );

  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('22');
  const [className, setClassName] = useState<string>(SCHOOL_CLASSES[0]);
  const [gender, setGender] = useState<'Male' | 'Female'>('Female');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('+91 98220 ');
  const [busRouteId, setBusRouteId] = useState<string>('');
  const [formError, setFormError] = useState('');
  const [savingStudent, setSavingStudent] = useState(false);

  const [loginPassword, setLoginPassword] = useState('');
  const [creatingLogin, setCreatingLogin] = useState(false);

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students
      .filter((s) => (selectedClass === 'All' ? true : s.className === selectedClass))
      .filter((s) => {
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q) ||
          s.guardianName.toLowerCase().includes(q) ||
          String(s.rollNo).includes(q) ||
          s.className.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.className.localeCompare(b.className) || a.rollNo - b.rollNo);
  }, [students, selectedClass, query]);

  const getRouteName = (routeId: string | null) => {
    if (!routeId) return 'Self / Parent drop';
    const found = transportRoutes.find((r) => r.id === routeId);
    return found ? `${found.code} · ${found.name}` : 'Assigned';
  };

  const getStudentFeeStatus = (studentId: string) => {
    const rec = feeRecords.find((f) => f.studentId === studentId);
    return rec ? rec.status : 'No Record';
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !guardianName.trim() || !guardianPhone.trim()) {
      setFormError('Please fill in student name, guardian name, and phone number.');
      return;
    }
    const parsedRoll = Number(rollNo);
    if (!Number.isFinite(parsedRoll) || parsedRoll < 1) {
      setFormError('Please enter a valid roll number.');
      return;
    }

    setSavingStudent(true);
    try {
      await addStudent({
        name,
        rollNo: parsedRoll,
        className,
        gender,
        guardianName,
        guardianPhone,
        busRouteId: busRouteId || null,
      });

      setName('');
      setGuardianName('');
      setGuardianPhone('+91 98220 ');
      setBusRouteId('');
      setFormError('');
      setIsAddOpen(false);
    } finally {
      setSavingStudent(false);
    }
  };

  const handleCreateStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || loginPassword.length < 6) return;
    setCreatingLogin(true);
    try {
      await provisionStudentLogin(selectedStudent, loginPassword);
      setLoginPassword('');
    } finally {
      setCreatingLogin(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Module Hero Header */}
      <div className="vp-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#4F46E5] text-white grid place-items-center shrink-0 shadow-lg shadow-blue-500/25">
            <Users className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Student directory
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
              {metrics.totalStudents.toLocaleString('en-IN')} enrolled across all divisions · Showing{' '}
              {filteredStudents.length} active records
            </p>
          </div>
        </div>
        {canManageStudents && (
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl vp-btn-primary text-sm font-semibold whitespace-nowrap w-full sm:w-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New admission</span>
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="vp-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#2563EB] dark:text-blue-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by student ID, name, guardian, or roll..."
            className="w-full vp-input pl-10 pr-3.5 py-2.5 text-sm rounded-xl"
          />
        </div>

        <div className="flex items-center gap-1.5 vp-scroll-x pb-0.5 max-w-full">
          {['All', ...SCHOOL_CLASSES].map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => setSelectedClass(cls)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                selectedClass === cls
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white shadow-md shadow-blue-500/25'
                  : 'bg-[#F6F7FB] dark:bg-[#0B1020]/65 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {cls === 'All' ? 'All Classes' : cls.replace('Class ', '')}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="vp-card overflow-hidden">
        {filteredStudents.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students match your current filters"
            description="Try clearing the search query or switching the class filter."
            actionLabel="Clear filters"
            onAction={() => {
              setQuery('');
              setSelectedClass('All');
            }}
            accentClass="from-[#2563EB] to-[#4F46E5]"
          />
        ) : (
          <div className="overflow-x-auto vp-scroll">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-[#F6F7FB]/80 dark:bg-[#0B1020]/55">
                  <th className="py-3.5 px-4 w-32">Student ID</th>
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Class</th>
                  <th className="py-3.5 px-4 text-right">Attendance</th>
                  <th className="py-3.5 px-4">Fee Status</th>
                  <th className="py-3.5 px-4">Guardian Contact</th>
                  <th className="py-3.5 px-4 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {filteredStudents.map((student, idx) => {
                  const feeStatus = getStudentFeeStatus(student.id);
                  const avatarGrad = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
                  return (
                    <tr
                      key={student.id}
                      onClick={() => setSelectedStudentId(student.id)}
                      className="hover:bg-blue-500/5 dark:hover:bg-violet-500/8 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-mono-num text-xs font-bold text-[#2563EB] dark:text-blue-400 whitespace-nowrap">
                        {student.studentCode}
                        <span className="block text-[11px] font-medium text-slate-400">
                          Roll #{String(student.rollNo).padStart(2, '0')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarGrad} text-white text-xs font-bold grid place-items-center shrink-0 shadow-sm`}
                          >
                            {getInitials(student.name)}
                          </span>
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {student.name}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {student.gender} · Today: {student.todayAttendance}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge tone="violet">{student.className}</StatusBadge>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num font-bold text-slate-900 dark:text-white">
                        {student.attendanceRate.toFixed(1)}%
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge
                          tone={
                            feeStatus === 'Paid'
                              ? 'green'
                              : feeStatus === 'Pending'
                              ? 'amber'
                              : feeStatus === 'Overdue'
                              ? 'coral'
                              : 'slate'
                          }
                        >
                          {feeStatus}
                        </StatusBadge>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-800 dark:text-slate-200 text-xs font-semibold">
                          {student.guardianName}
                        </div>
                        <div className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                          {student.guardianPhone}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStudentId(student.id);
                          }}
                          className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Student Profile Modal */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-profile-title"
          onClick={() => setSelectedStudentId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="vp-modal max-w-lg w-full max-h-[90dvh] vp-scroll p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white font-display font-bold text-sm grid place-items-center shrink-0 shadow-md shadow-blue-500/25">
                  {getInitials(selectedStudent.name)}
                </span>
                <div>
                  <p className="text-xs font-mono-num font-bold text-[#2563EB] dark:text-blue-400">
                    {selectedStudent.studentCode} · {selectedStudent.className} · Roll #
                    {selectedStudent.rollNo}
                  </p>
                  <h2
                    id="student-profile-title"
                    className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5"
                  >
                    {selectedStudent.name}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudentId(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close student profile"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-200/70 dark:border-slate-800 text-sm">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Guardian</div>
                <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selectedStudent.guardianName}
                </div>
                <div className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                  {selectedStudent.guardianPhone}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Admission Date</div>
                <div className="font-mono-num font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selectedStudent.admissionDate}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Gender: {selectedStudent.gender}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Attendance</span>
                </div>
                <div className="font-mono-num font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedStudent.attendanceRate.toFixed(1)}% overall
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Today: {selectedStudent.todayAttendance}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Bus className="w-3.5 h-3.5 text-[#0EA5E9]" />
                  <span>Transport</span>
                </div>
                <div className="font-semibold text-slate-900 dark:text-white mt-0.5 text-xs leading-relaxed">
                  {getRouteName(selectedStudent.busRouteId)}
                </div>
              </div>
            </div>

            {canManageStudents && (
              <form
                onSubmit={handleCreateStudentLogin}
                className="p-4 rounded-2xl bg-[#F6F7FB] dark:bg-[#0B1020]/65 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Student ID Login Credentials</span>
                  </span>
                  <StatusBadge tone={selectedStudent.hasAccount ? 'green' : 'amber'}>
                    {selectedStudent.hasAccount ? 'Active' : 'Not Set'}
                  </StatusBadge>
                </div>
                {!selectedStudent.hasAccount && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="password"
                      minLength={6}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Set initial password (min 6 chars)"
                      className="flex-1 min-w-0 vp-input px-3 py-2 text-xs rounded-xl"
                    />
                    <button
                      type="submit"
                      disabled={creatingLogin}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl vp-btn-primary text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      {creatingLogin && <Loader2 className="w-3 h-3 animate-spin" />}
                      <span>Enable ID</span>
                    </button>
                  </div>
                )}
              </form>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedStudentId(null)}
                className="px-5 py-2.5 rounded-xl vp-btn-primary text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Admission Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-student-title"
          onClick={() => setIsAddOpen(false)}
        >
          <form
            onSubmit={handleAddSubmit}
            onClick={(e) => e.stopPropagation()}
            className="vp-modal max-w-lg w-full max-h-[90dvh] vp-scroll p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2
                id="add-student-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                New student admission
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                aria-label="Close form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{formError}</p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Student full name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Siddharth Kulkarni"
                  className="w-full vp-input px-3.5 py-2.5 text-sm rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Class &amp; Division
                </label>
                <select
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="w-full vp-input px-3.5 py-2.5 text-sm rounded-xl"
                >
                  {SCHOOL_CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Roll number
                </label>
                <input
                  type="number"
                  min={1}
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  className="w-full vp-input px-3.5 py-2.5 text-sm font-mono-num rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}
                  className="w-full vp-input px-3.5 py-2.5 text-sm rounded-xl"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Bus route (optional)
                </label>
                <select
                  value={busRouteId}
                  onChange={(e) => setBusRouteId(e.target.value)}
                  className="w-full vp-input px-3.5 py-2.5 text-sm rounded-xl"
                >
                  <option value="">Self / Parent drop</option>
                  {transportRoutes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.code} · {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Guardian name
                </label>
                <input
                  type="text"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="Parent / Guardian"
                  className="w-full vp-input px-3.5 py-2.5 text-sm rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Guardian phone
                </label>
                <input
                  type="text"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  className="w-full vp-input px-3.5 py-2.5 text-sm font-mono-num rounded-xl"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingStudent}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl vp-btn-primary text-xs font-semibold cursor-pointer"
              >
                {savingStudent && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save admission</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
