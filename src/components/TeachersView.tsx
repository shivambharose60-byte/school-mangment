import React, { useMemo, useState } from 'react';
import { BookOpen, Mail, Phone, Plus, Search, X } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { SCHOOL_CLASSES } from '../data/schoolData';
import { Teacher, TeacherStatus } from '../types/school';
import { EmptyState, StatusBadge } from './BrandAssets';

const DEPARTMENTS: ('All' | Teacher['department'])[] = [
  'All',
  'Mathematics',
  'Science',
  'Languages',
  'Humanities',
  'Computer Science',
];

const DEPT_GRADIENTS: Record<Teacher['department'], string> = {
  Mathematics: 'from-[#2563EB] to-indigo-600',
  Science: 'from-emerald-500 to-green-600',
  Languages: 'from-[#EC4899] to-rose-500',
  Humanities: 'from-amber-400 to-amber-600',
  'Computer Science': 'from-[#7C3AED] to-purple-600',
};

const TEACHER_STATUSES: TeacherStatus[] = ['On Campus', 'In Class', 'On Leave'];

function getInitials(name: string) {
  return name
    .replace(/^(Dr\.|Prof\.)\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function TeachersView() {
  const { teachers, userProfile, addTeacher, updateTeacherStatus } = useSchool();
  const canManageFaculty =
    userProfile?.role === 'admin' || userProfile?.role === 'principal';
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState<'All' | Teacher['department']>('All');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [department, setDepartment] = useState<Teacher['department']>('Science');
  const [classTeacherOf, setClassTeacherOf] = useState('');
  const [qualification, setQualification] = useState('M.Sc., B.Ed.');
  const [experienceYears, setExperienceYears] = useState('6');
  const [phone, setPhone] = useState('+91 98220 ');
  const [email, setEmail] = useState('');

  const filteredTeachers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return teachers
      .filter((t) => (deptFilter === 'All' ? true : t.department === deptFilter))
      .filter((t) => {
        if (!q) return true;
        return (
          t.name.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.employeeCode.toLowerCase().includes(q)
        );
      });
  }, [teachers, deptFilter, query]);

  const activeOnCampus = useMemo(
    () => teachers.filter((t) => t.status !== 'On Leave').length,
    [teachers]
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim()) return;
    await addTeacher({
      name,
      subject,
      department,
      classTeacherOf: classTeacherOf || null,
      qualification,
      experienceYears: Number(experienceYears) || 5,
      phone,
      email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '.')}@vidyaprime.edu.in`,
    });
    setName('');
    setSubject('');
    setClassTeacherOf('');
    setEmail('');
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Module Hero Header */}
      <div className="vp-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#7C3AED] text-white grid place-items-center shrink-0 shadow-lg shadow-violet-500/25">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Faculty &amp; teachers
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
              {teachers.length} academic staff · {activeOnCampus} active on campus today
            </p>
          </div>
        </div>

        {canManageFaculty && (
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#7C3AED] vp-btn-lift text-white text-sm font-semibold shadow-lg shadow-violet-500/25 whitespace-nowrap w-full sm:w-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add faculty</span>
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="vp-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#7C3AED] dark:text-violet-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search faculty by name, subject, or ID..."
            className="w-full vp-input pl-10 pr-3.5 py-2.5 text-sm rounded-xl"
          />
        </div>

        <div className="flex items-center gap-1.5 vp-scroll-x pb-0.5 max-w-full">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDeptFilter(dept)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                deptFilter === dept
                  ? 'bg-gradient-to-r from-[#6366F1] to-[#7C3AED] text-white shadow-md shadow-violet-500/25'
                  : 'bg-[#F6F7FB] dark:bg-[#0B1020]/65 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Faculty Grid */}
      {filteredTeachers.length === 0 ? (
        <div className="vp-card">
          <EmptyState
            icon={BookOpen}
            title="No teachers match your search"
            description="Try resetting your department filter or search query."
            actionLabel="Reset filters"
            onAction={() => {
              setQuery('');
              setDeptFilter('All');
            }}
            accentClass="from-[#6366F1] to-[#7C3AED]"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTeachers.map((teacher) => {
            const grad = DEPT_GRADIENTS[teacher.department];
            return (
              <div
                key={teacher.id}
                className="vp-card vp-card-hover p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${grad} text-white font-display font-bold text-sm grid place-items-center shrink-0 shadow-md`}
                    >
                      {getInitials(teacher.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-mono-num font-bold text-[#7C3AED] dark:text-violet-400">
                        {teacher.employeeCode} · {teacher.department}
                      </div>
                      <h2 className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
                        {teacher.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {teacher.subject} · {teacher.qualification}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-3 border-y border-slate-200/70 dark:border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Class Teacher</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {teacher.classTeacherOf ?? 'Subject Specialist'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Load &amp; Exp.</span>
                    <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                      {teacher.classesPerWeek} hrs/wk · {teacher.experienceYears} yrs
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-mono-num min-w-0">
                    <Phone className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                    <span className="truncate">{teacher.phone}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 min-w-0">
                    <Mail className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                    <span className="truncate">{teacher.email}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Availability
                  </span>
                  {canManageFaculty || userProfile?.linkedTeacherId === teacher.id ? (
                    <div className="inline-flex items-center gap-1 p-1 bg-[#F6F7FB] dark:bg-[#0B1020]/70 border border-slate-200/70 dark:border-slate-800 rounded-xl vp-scroll-x max-w-full">
                      {TEACHER_STATUSES.map((status) => {
                        const active = teacher.status === status;
                        let activeClass = 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white';
                        if (active && status === 'On Campus') {
                          activeClass = 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-sm';
                        } else if (active && status === 'In Class') {
                          activeClass = 'bg-gradient-to-r from-[#6366F1] to-[#7C3AED] text-white shadow-sm';
                        } else if (active && status === 'On Leave') {
                          activeClass = 'bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 font-bold shadow-sm';
                        }
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => updateTeacherStatus(teacher.id, status)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                              active
                                ? activeClass
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                            }`}
                          >
                            {status}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <StatusBadge
                      tone={
                        teacher.status === 'On Campus'
                          ? 'green'
                          : teacher.status === 'In Class'
                          ? 'violet'
                          : 'amber'
                      }
                    >
                      {teacher.status}
                    </StatusBadge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Faculty Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsAddOpen(false)}
        >
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="vp-modal max-w-lg w-full max-h-[90dvh] vp-scroll p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Add faculty member
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Prof. Nitin Kulkarni"
                  className="w-full vp-input px-3.5 py-2.5 text-sm rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Department
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as Teacher['department'])}
                  className="w-full vp-input px-3.5 py-2.5 text-sm rounded-xl"
                >
                  {DEPARTMENTS.filter((d) => d !== 'All').map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Primary subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Chemistry"
                  className="w-full vp-input px-3.5 py-2.5 text-sm rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Class teacher (optional)
                </label>
                <select
                  value={classTeacherOf}
                  onChange={(e) => setClassTeacherOf(e.target.value)}
                  className="w-full vp-input px-3.5 py-2.5 text-sm rounded-xl"
                >
                  <option value="">Subject Specialist</option>
                  {SCHOOL_CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Years of experience
                </label>
                <input
                  type="number"
                  min={1}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="w-full vp-input px-3.5 py-2.5 text-sm font-mono-num rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Qualification
                </label>
                <input
                  type="text"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="w-full vp-input px-3.5 py-2.5 text-sm rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full vp-input px-3.5 py-2.5 text-sm font-mono-num rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@vidyaprime.edu.in"
                  className="w-full vp-input px-3.5 py-2.5 text-sm rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#7C3AED] vp-btn-lift text-white text-xs font-semibold cursor-pointer"
              >
                Save faculty
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
