import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Languages, Loader2, Send, Sparkles, User as UserIcon } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';

type AssistantLang = 'auto' | 'en' | 'hi' | 'mr';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const STARTER_PROMPTS: Record<AssistantLang, string[]> = {
  auto: [
    'What are the upcoming school holidays in December?',
    'शाळेची वेळ आणि आजची उपस्थिती सांगा.',
    'यूनिट टेस्ट II की परीक्षा समय-सारणी और फीस की अंतिम तिथि क्या है?',
  ],
  en: [
    'What are the school timings and upcoming holidays?',
    'Summarize my pending fees and Unit Test II exam schedule.',
    'What homework is assigned this week and which bus routes are active?',
  ],
  hi: [
    'स्कूल का समय और आने वाली छुट्टियां क्या हैं?',
    'यूनिट टेस्ट II की समय-सारणी और गृहकार्य (homework) बताइए।',
    'मेरी फीस की स्थिति और स्कूल बस रूट की जानकारी दीजिए।',
  ],
  mr: [
    'शाळेची वेळ आणि डिसेंबरमधील सुट्ट्यांची यादी सांगा.',
    'युनिट टेस्ट II वेळापत्रक आणि गृहपाठ (homework) काय आहे?',
    'फी भरण्याची स्थिती आणि स्कूल बस मार्ग यांची माहिती द्या.',
  ],
};

export function AssistantView() {
  const {
    userProfile,
    students,
    feeRecords,
    examSchedule,
    examScores,
    holidays,
    homework,
    notices,
    transportRoutes,
    getIdToken,
  } = useSchool();

  const [language, setLanguage] = useState<AssistantLang>('auto');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Namaste ${userProfile?.displayName || 'User'}! I am the Vidya Prime AI School Assistant. Ask me anything in English, हिन्दी (Hindi), or मराठी (Marathi) about school timings, holidays, fees, attendance, exams, bus routes, or homework.`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, loading]);

  const liveSchoolContext = useMemo(() => {
    return {
      currentUser: {
        displayName: userProfile?.displayName,
        role: userProfile?.role,
      },
      authorizedStudents: students.map((s) => ({
        studentCode: s.studentCode,
        name: s.name,
        className: s.className,
        rollNo: s.rollNo,
        todayAttendance: s.todayAttendance,
        attendanceRate: s.attendanceRate,
        busRouteId: s.busRouteId,
      })),
      fees: feeRecords.map((f) => ({
        studentName: f.studentName,
        className: f.className,
        term: f.term,
        amount: f.amount,
        dueDate: f.dueDate,
        status: f.status,
        paidDate: f.paidDate,
        receiptNo: f.receiptNo,
      })),
      holidays: holidays.map((h) => ({
        title: h.title,
        date: h.date,
        endDate: h.endDate,
        reason: h.reason,
        isEmergency: h.isEmergency,
        description: h.description,
      })),
      examSchedule,
      examScores: examScores.map((sc) => ({
        studentName: sc.studentName,
        className: sc.className,
        examName: sc.examName,
        mathematics: sc.mathematics,
        science: sc.science,
        english: sc.english,
        socialStudies: sc.socialStudies,
      })),
      homework,
      notices: notices.slice(0, 10).map((n) => ({
        title: n.title,
        category: n.category,
        audience: n.audience,
        dateLabel: n.dateLabel,
        body: n.body,
      })),
      busRoutes: transportRoutes.map((b) => ({
        code: b.code,
        name: b.name,
        busNumber: b.busNumber,
        status: b.status,
        departureTime: b.departureTime,
        etaSchool: b.etaSchool,
        delayMinutes: b.delayMinutes,
        driverName: b.driverName,
        conductorName: b.conductorName,
      })),
    };
  }, [
    userProfile,
    students,
    feeRecords,
    holidays,
    examSchedule,
    examScores,
    homework,
    notices,
    transportRoutes,
  ]);

  const sendMessage = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setErrorMsg('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const token = await getIdToken();
      const resp = await fetch('/api/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: trimmed,
          language,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          schoolContext: liveSchoolContext,
        }),
      });
      const data = (await resp.json()) as { reply?: string; error?: string };
      if (!resp.ok) {
        throw new Error(data.error || 'AI Assistant could not respond.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply || 'No response received.',
        },
      ]);
      setTimeout(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
      }, 60);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Assistant request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="vp-card p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563EB] via-[#7C3AED] to-[#EC4899] text-white grid place-items-center shrink-0 shadow-lg shadow-violet-500/25">
            <Bot className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              AI School Assistant
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Grounded in live school data · Marathi, Hindi & English support
            </p>
          </div>
        </div>

        {/* Language Selector */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/90 rounded-xl self-start sm:self-auto vp-scroll-x max-w-full">
          <Languages className="w-3.5 h-3.5 text-[#2563EB] dark:text-violet-400 ml-1.5 mr-0.5 shrink-0" />
          {(
            [
              { id: 'auto', label: 'Auto' },
              { id: 'en', label: 'English' },
              { id: 'hi', label: 'हिन्दी' },
              { id: 'mr', label: 'मराठी' },
            ] as const
          ).map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLanguage(l.id)}
              className={`px-2.5 sm:px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                language === l.id
                  ? 'vp-btn-primary shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Workspace */}
      <div className="vp-card shadow-sm overflow-hidden flex flex-col h-[62dvh] min-h-[420px] max-h-[600px]">
        {/* Starter Chips */}
        <div className="px-3.5 sm:px-4 py-3 border-b border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center gap-2 vp-scroll-x">
          <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-pink-400 shrink-0" />
          {STARTER_PROMPTS[language].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Messages Feed */}
        <div ref={scrollRef} className="flex-1 min-h-0 vp-scroll p-5 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <span
                  className={`w-8 h-8 rounded-xl grid place-items-center shrink-0 text-white ${
                    isUser
                      ? 'bg-gradient-to-br from-[#2563EB] to-[#7C3AED]'
                      : 'bg-gradient-to-br from-[#7C3AED] to-[#EC4899]'
                  }`}
                >
                  {isUser ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </span>
                <div
                  className={`max-w-[88%] sm:max-w-[80%] rounded-[20px] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words shadow-sm ${
                    isUser
                      ? 'bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#EC4899] text-white'
                      : 'bg-white dark:bg-[#0B1020]/75 border border-slate-200/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#7C3AED] dark:text-violet-300">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Checking live school records...</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-3 sm:p-4 border-t border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask in English, हिन्दी, or मराठी..."
            className="flex-1 min-w-0 vp-input px-4 py-2.5 text-sm rounded-xl"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="inline-flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] px-4 py-2.5 rounded-xl vp-btn-primary disabled:opacity-50 text-sm font-semibold shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
}
