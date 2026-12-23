import React, { useEffect, useState } from 'react';
import { Check, Loader2, Shield, Users, X } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { UserProfile, UserRole } from '../types/school';

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'admin', label: 'Admin' },
  { value: 'principal', label: 'Principal' },
  { value: 'teacher', label: 'Teacher' },
  { value: 'parent', label: 'Parent' },
  { value: 'student', label: 'Student' },
];

export function RoleAccessModal({ onClose }: { onClose: () => void }) {
  const { allUsers, students, teachers, userProfile, updateUserRoleAndAccess } = useSchool();
  const [selectedUserId, setSelectedUserId] = useState<string>(allUsers[0]?.uid ?? '');
  const [role, setRole] = useState<UserRole>('parent');
  const [authorizedStudentIds, setAuthorizedStudentIds] = useState<string[]>([]);
  const [linkedStudentId, setLinkedStudentId] = useState('');
  const [linkedTeacherId, setLinkedTeacherId] = useState('');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const selectedUser: UserProfile | undefined = allUsers.find((u) => u.uid === selectedUserId) ?? allUsers[0];

  useEffect(() => {
    if (!selectedUser) return;
    setSelectedUserId(selectedUser.uid);
    setRole(selectedUser.role);
    setAuthorizedStudentIds(selectedUser.authorizedStudentIds || []);
    setLinkedStudentId(selectedUser.linkedStudentId || '');
    setLinkedTeacherId(selectedUser.linkedTeacherId || '');
    setActive(selectedUser.active);
  }, [selectedUser?.uid]);

  const toggleAuthorizedChild = (studentId: string) => {
    setAuthorizedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : prev.length >= 10
        ? prev
        : [...prev, studentId]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSaving(true);
    try {
      await updateUserRoleAndAccess(selectedUser.uid, {
        role,
        authorizedStudentIds: role === 'student' && linkedStudentId ? [linkedStudentId] : authorizedStudentIds,
        linkedStudentId: role === 'student' ? linkedStudentId : '',
        linkedTeacherId: role === 'teacher' ? linkedTeacherId : '',
        active,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="vp-modal max-w-3xl w-full max-h-[90dvh] overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] via-[#7C3AED] to-[#EC4899] text-white grid place-items-center shadow-md shadow-violet-500/25">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Role Permissions & Parent-Child Access
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Assign user roles and authorize children visible to Parent accounts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 flex-1 min-h-0 overflow-hidden">
          {/* Users List */}
          <div className="md:col-span-2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 vp-scroll max-h-56 md:max-h-none min-h-0">
            {allUsers.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No registered user accounts found yet.
              </div>
            ) : (
              allUsers.map((u) => {
              const isSelected = selectedUser?.uid === u.uid;
              return (
                <button
                  key={u.uid}
                  type="button"
                  onClick={() => setSelectedUserId(u.uid)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80 dark:bg-blue-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {u.displayName}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {u.role}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 mt-1 truncate">
                    {u.uid === userProfile?.uid ? 'Current session' : `UID: ${u.uid.slice(0, 14)}...`}
                  </div>
                </button>
              );
            })
            )}
          </div>

          {/* Editor Panel */}
          <form onSubmit={handleSave} className="md:col-span-3 p-6 space-y-4 vp-scroll min-h-0">
            {!selectedUser ? (
              <p className="text-xs text-slate-500">Select a user account to manage permissions.</p>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {selectedUser.displayName}
                    </h3>
                    <p className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                      {selectedUser.uid}
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={(e) => setActive(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600"
                    />
                    <span>Active</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Assigned Role
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {ROLES.map((r) => (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setRole(r.value)}
                        className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          role === r.value
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white border-transparent'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                {role === 'teacher' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Link Faculty Record
                    </label>
                    <select
                      value={linkedTeacherId}
                      onChange={(e) => setLinkedTeacherId(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                    >
                      <option value="">General Faculty</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.subject})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {role === 'student' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Linked Student Record
                    </label>
                    <select
                      value={linkedStudentId}
                      onChange={(e) => setLinkedStudentId(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                    >
                      <option value="">Select Student...</option>
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.studentCode} · {s.name} ({s.className})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {role === 'parent' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-600" />
                        <span>Authorized Children (max 10)</span>
                      </label>
                      <span className="text-[11px] font-mono-num text-[#2563EB] dark:text-violet-300">
                        {authorizedStudentIds.length} linked
                      </span>
                    </div>
                    <div className="max-h-48 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
                      {students.map((st) => {
                        const checked = authorizedStudentIds.includes(st.id);
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => toggleAuthorizedChild(st.id)}
                            className={`w-full px-3 py-2 flex items-center justify-between text-xs text-left transition-colors cursor-pointer ${
                              checked
                                ? 'bg-blue-50/70 dark:bg-blue-950/30 text-blue-800 dark:text-blue-200'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                          >
                            <div>
                              <span className="font-semibold">{st.name}</span>
                              <span className="text-slate-500 dark:text-slate-400 ml-2">
                                {st.className} · Guardian: {st.guardianName}
                              </span>
                            </div>
                            <span
                              className={`w-5 h-5 rounded-md grid place-items-center ${
                                checked
                                  ? 'bg-blue-600 text-white'
                                  : 'border border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {checked && <Check className="w-3 h-3" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl vp-btn-primary disabled:opacity-60 text-xs font-semibold cursor-pointer"
                  >
                    {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Permissions</span>
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
