import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Pin, Plus, Trash2, X } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { NoticeCategory } from '../types/school';

const CATEGORIES: ('All' | NoticeCategory)[] = [
  'All',
  'Event',
  'Exam',
  'Fees',
  'Holiday',
  'General',
];

const CATEGORY_COLORS: Record<NoticeCategory, string> = {
  Event: 'text-pink-600 dark:text-pink-400',
  Exam: 'text-purple-600 dark:text-purple-400',
  Fees: 'text-orange-600 dark:text-amber-400',
  Holiday: 'text-teal-600 dark:text-teal-400',
  General: 'text-blue-600 dark:text-sky-400',
};

export function NoticesView() {
  const {
    notices,
    userProfile,
    publishNotice,
    togglePinNotice,
    deleteNotice,
    pendingOpenNoticeCompose,
    consumeOpenNoticeCompose,
  } = useSchool();
  const role = userProfile?.role ?? 'parent';
  const canPublish = role === 'admin' || role === 'principal' || role === 'teacher';
  const canDelete = role === 'admin' || role === 'principal';

  const [categoryFilter, setCategoryFilter] = useState<'All' | NoticeCategory>('All');
  const [isComposeOpen, setIsComposeOpen] = useState(false);

  useEffect(() => {
    if (pendingOpenNoticeCompose) {
      if (canPublish) {
        setIsComposeOpen(true);
      }
      consumeOpenNoticeCompose();
    }
  }, [pendingOpenNoticeCompose, canPublish, consumeOpenNoticeCompose]);

  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState('All classes & parents');
  const [category, setCategory] = useState<NoticeCategory>('General');
  const [body, setBody] = useState('');
  const [pinned, setPinned] = useState(false);

  const visibleNotices = useMemo(() => {
    const filtered =
      categoryFilter === 'All'
        ? notices
        : notices.filter((n) => n.category === categoryFilter);
    return [...filtered].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [notices, categoryFilter]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    await publishNotice({
      title,
      audience,
      category,
      body,
      pinned,
    });
    setTitle('');
    setAudience('All classes & parents');
    setCategory('General');
    setBody('');
    setPinned(false);
    setIsComposeOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Module Hero Header: Pink -> Rose */}
      <div className="vp-card p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#FB7185] to-[#F97316] text-white grid place-items-center shrink-0 shadow-md shadow-pink-500/20">
            <Bell className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              School notice board
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Official circulars and announcements sent to parents and faculty
            </p>
          </div>
        </div>

        {canPublish && (
          <button
            type="button"
            onClick={() => setIsComposeOpen(true)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7185] to-[#F97316] hover:brightness-110 text-white text-sm font-semibold shadow-sm shadow-pink-500/25 transition-all whitespace-nowrap w-full sm:w-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Publish notice</span>
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 vp-scroll-x pb-0.5 max-w-full">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              categoryFilter === cat
                ? 'bg-gradient-to-r from-[#FB7185] to-[#F97316] text-white shadow-xs'
                : 'vp-glass border border-slate-200/80 dark:border-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Notices Feed */}
      <div className="vp-card divide-y divide-slate-200/60 dark:divide-slate-800 shadow-sm overflow-hidden">
        {visibleNotices.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No notices in {categoryFilter}
            </p>
            <button
              type="button"
              onClick={() => setCategoryFilter('All')}
              className="mt-3 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Show all notices
            </button>
          </div>
        ) : (
          visibleNotices.map((notice) => (
            <article
              key={notice.id}
              className="p-4 sm:p-6 flex flex-col gap-2 hover:bg-pink-50/25 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                    <span className={`font-semibold ${CATEGORY_COLORS[notice.category]}`}>
                      {notice.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{notice.audience}</span>
                    <span aria-hidden="true">·</span>
                    <span>{notice.dateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{notice.publishedBy}</span>
                    {notice.pinned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-orange-600 dark:text-amber-400">
                          Pinned
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mt-1">
                    {notice.title}
                  </h2>
                </div>

                {canPublish && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => void togglePinNotice(notice.id)}
                      aria-label={notice.pinned ? 'Unpin notice' : 'Pin notice'}
                      className={`p-2 rounded-xl transition-colors cursor-pointer ${
                        notice.pinned
                          ? 'text-orange-600 dark:text-amber-400 bg-orange-50 dark:bg-orange-950/40'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Pin className="w-4 h-4" />
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void deleteNotice(notice.id)}
                        aria-label="Delete notice"
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {notice.body}
              </p>
            </article>
          ))
        )}
      </div>

      {/* Compose Notice Modal */}
      {isComposeOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsComposeOpen(false)}
        >
          <form
            onSubmit={handlePublish}
            onClick={(e) => e.stopPropagation()}
            className="vp-modal max-w-lg w-full max-h-[90dvh] vp-scroll p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Publish school notice
              </h2>
              <button
                type="button"
                onClick={() => setIsComposeOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Parent–Teacher Meeting on 19 Dec"
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NoticeCategory)}
                    className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Audience
                  </label>
                  <input
                    type="text"
                    required
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Circular message
                </label>
                <textarea
                  rows={4}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write clear instructions for parents, students, or staff..."
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="rounded border-slate-300 text-pink-600 focus:ring-pink-500"
                />
                <span>Pin notice to top of board</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsComposeOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FB7185] to-[#F97316] text-white text-xs font-semibold cursor-pointer"
              >
                Publish circular
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
