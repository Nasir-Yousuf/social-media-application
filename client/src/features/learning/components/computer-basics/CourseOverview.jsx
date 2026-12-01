import React, { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  CheckCircle2,
  Award,
  Layers,
  ArrowRight,
  Clock,
  Cpu,
  ChevronDown,
  ChevronUp,
  Search,
} from "lucide-react";
import {
  COMPUTER_BASICS_LESSONS,
  COMPUTER_BASICS_MODULES,
  getComputerBasicsModuleForLesson,
} from "../../data/computerBasicsCurriculum";

export const CourseOverview = ({ progress = {}, lang = "both" }) => {
  const completedSet = useMemo(
    () => new Set(progress.completedLessons || []),
    [progress.completedLessons],
  );

  const completedCount = COMPUTER_BASICS_LESSONS.filter((l) =>
    completedSet.has(l.id),
  ).length;
  const totalLessons = COMPUTER_BASICS_LESSONS.length;
  const totalXp = totalLessons * 25;
  const percent = Math.round((completedCount / Math.max(1, totalLessons)) * 100);

  // Find next uncompleted lesson, or default to first
  const nextLesson =
    COMPUTER_BASICS_LESSONS.find((l) => !completedSet.has(l.id)) ||
    COMPUTER_BASICS_LESSONS[0];
  const activeModule = getComputerBasicsModuleForLesson(nextLesson?.id);

  const [searchQuery, setSearchQuery] = useState("");
  const [expandedModules, setExpandedModules] = useState(() => {
    const initial = {};
    COMPUTER_BASICS_MODULES.forEach((mod) => {
      // Open active module + newly added modules (7+) by default
      initial[mod.id] = mod.id === activeModule?.id || mod.number >= 7 || COMPUTER_BASICS_MODULES.length <= 2;
    });
    return initial;
  });

  const toggleModule = (modId) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const allExpanded = COMPUTER_BASICS_MODULES.every((m) => expandedModules[m.id]);
  const handleToggleAll = () => {
    const nextState = !allExpanded;
    const updated = {};
    COMPUTER_BASICS_MODULES.forEach((m) => {
      updated[m.id] = nextState;
    });
    setExpandedModules(updated);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  return (
    <div className="space-y-8 font-sans">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-neutral-900 via-[#101b2b] to-[#0c1420] text-white border border-neutral-800 shadow-lg">
        {/* Ambient glow */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-72 h-72 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Cpu className="w-3.5 h-3.5" />
              <span>
                Web-101 · Computer &amp; Web Fundamentals · {COMPUTER_BASICS_MODULES.length} Modules
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Computer Hardware, Software &amp; Web Fundamentals
            </h1>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              {lang === "bn"
                ? "কম্পিউটার কীভাবে কাজ করে, ৫টি কার্যকরী ইউনিট, সিপিইউ, মেমোরি, ইনপুট/আউটপুট, অপারেটিং সিস্টেম এবং ইন্টারনেট ও ওয়েবের সম্পূর্ণ মৌলিক কোর্স।"
                : lang === "both"
                  ? "Master computer systems from first principles: CPU architecture, memory hierarchy, I/O, operating systems, the Internet & WWW through stories, analogies, and live animations. (ইন্টারেক্টিভ অ্যানিমেশন, উপমা ও অনুশীলনসহ সম্পূর্ণ কোর্স)"
                  : "Master computer systems from first principles: CPU architecture, memory hierarchy, I/O, operating systems, the Internet & WWW through stories, analogies, and live animations."}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-neutral-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                {totalLessons} Structured Lessons
              </span>
              <span className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-sky-400" />
                {COMPUTER_BASICS_MODULES.length} Interactive Modules
              </span>
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-400" />
                {totalXp} Total Course XP
              </span>
            </div>
          </div>

          {/* Progress Card & Action */}
          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 shrink-0 w-full sm:w-72 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Course Progress</span>
              <span className="text-emerald-400 font-mono">
                {completedCount} / {totalLessons} ({percent}%)
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>

            <NavLink
              to={`/learn/computer-basics/${nextLesson.id}`}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-colors shadow-xs shadow-emerald-500/20"
            >
              <span>
                {percent > 0 ? "Continue Learning" : "Start Lesson 1"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </NavLink>
          </div>
        </div>
      </div>

      {/* Course Curriculum Header & Controls */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-neutral-900 dark:text-neutral-100">
              {lang === "bn"
                ? `কোর্সের পাঠক্রম (${totalLessons}টি লেসন)`
                : `Course Curriculum (${totalLessons} Lessons)`}
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Explore each module step by step with first-principles stories, analogies, and interactive animations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lessons..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <button
              type="button"
              onClick={handleToggleAll}
              className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] text-xs font-bold text-neutral-600 dark:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors cursor-pointer shrink-0"
            >
              {allExpanded ? "Collapse All" : "Expand All"}
            </button>
          </div>
        </div>

        {/* Grouped Module Sections */}
        <div className="space-y-5">
          {COMPUTER_BASICS_MODULES.map((mod) => {
            const matchingLessons = normalizedQuery
              ? mod.lessons.filter(
                  (l) =>
                    l.title?.en?.toLowerCase().includes(normalizedQuery) ||
                    l.title?.bn?.toLowerCase().includes(normalizedQuery) ||
                    l.subtitle?.en?.toLowerCase().includes(normalizedQuery) ||
                    l.subtitle?.bn?.toLowerCase().includes(normalizedQuery),
                )
              : mod.lessons;

            if (normalizedQuery && matchingLessons.length === 0) {
              return null;
            }

            const modCompleted = mod.lessons.filter((l) =>
              completedSet.has(l.id),
            ).length;
            const modPercent = Math.round(
              (modCompleted / Math.max(1, mod.lessons.length)) * 100,
            );
            const isExpanded = normalizedQuery ? true : !!expandedModules[mod.id];

            return (
              <div
                key={mod.id}
                className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white/70 dark:bg-[#10141d] overflow-hidden shadow-2xs"
              >
                {/* Module Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleModule(mod.id)}
                  className="w-full p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-neutral-50/80 dark:hover:bg-neutral-900/40 transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        Module {mod.number} · {mod.lessons.length} Lessons
                      </span>
                      {modPercent === 100 && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                          Completed ✓
                        </span>
                      )}
                      {mod.number >= 7 && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30">
                          New Module
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100">
                      {lang === "bn"
                        ? mod.title.bn
                        : lang === "both"
                          ? `${mod.title.en} (${mod.title.bn})`
                          : mod.title.en}
                    </h3>

                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {lang === "bn" ? mod.subtitle.bn : mod.subtitle.en}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="w-28 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-neutral-500 dark:text-neutral-400">
                        <span>Progress</span>
                        <span className="font-mono text-emerald-600 dark:text-emerald-400">
                          {modCompleted}/{mod.lessons.length}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${modPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </div>
                  </div>
                </button>

                {/* Module Lesson Grid */}
                {isExpanded && (
                  <div className="p-5 pt-2 border-t border-neutral-100 dark:border-neutral-800/80 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {matchingLessons.map((lesson) => {
                      const isCompleted = completedSet.has(lesson.id);
                      const isSignatureLesson =
                        lesson.id === "cb-how-a-computer-works" ||
                        lesson.isSignature;

                      return (
                        <NavLink
                          key={lesson.id}
                          to={`/learn/computer-basics/${lesson.id}`}
                          className={`group relative rounded-2xl border p-5 transition-all flex flex-col justify-between hover:shadow-md ${
                            isCompleted
                              ? "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/20 dark:bg-emerald-950/10"
                              : isSignatureLesson
                                ? "border-sky-300 dark:border-sky-800 bg-sky-50/20 dark:bg-sky-950/10 ring-1 ring-sky-400/30"
                                : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] hover:border-neutral-300 dark:hover:border-neutral-700"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                                Lesson {lesson.order}
                              </span>

                              <div className="flex items-center gap-2">
                                {isSignatureLesson && (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-sky-500 text-white shadow-xs">
                                    Interactive Lab ★
                                  </span>
                                )}

                                {isCompleted ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5 rounded-full">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Done</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                                    <Clock className="w-3 h-3" />
                                    <span>{lesson.estimatedMinutes}m</span>
                                  </span>
                                )}
                              </div>
                            </div>

                            <h4 className="text-base font-black text-neutral-900 dark:text-neutral-100 group-hover:text-sky-500 transition-colors">
                              {lang === "bn"
                                ? lesson.title.bn
                                : lang === "both"
                                  ? `${lesson.title.en} (${lesson.title.bn})`
                                  : lesson.title.en}
                            </h4>

                            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed">
                              {lang === "bn"
                                ? lesson.subtitle.bn
                                : lesson.subtitle.en}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between text-xs font-bold text-neutral-500 dark:text-neutral-400">
                            <span>Level: {lesson.difficulty}</span>
                            <span className="inline-flex items-center gap-1 text-sky-500 group-hover:translate-x-0.5 transition-transform">
                              <span>
                                {isCompleted ? "Review Lesson" : "Open Lesson"}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CourseOverview;
