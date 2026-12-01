import React from 'react';
import {
  CheckCircle2,
  Sparkles,
  Clock,
  Award,
  Layers,
  BookOpen,
} from 'lucide-react';
import {
  COMPUTER_BASICS_LESSONS,
  getComputerBasicsModuleForLesson,
} from '../../data/computerBasicsCurriculum';
import ComputerArchitectureDiagram from './ComputerArchitectureDiagram';
import HardwareSoftwareChart from './HardwareSoftwareChart';
import MemoryHierarchyVisualizer from './MemoryHierarchyVisualizer';
import ElectricalVsElectronicComparator from './ElectricalVsElectronicComparator';
import ComputerBasicsQuiz from './ComputerBasicsQuiz';
import IPOMachineSimulator from './IPOMachineSimulator';
import SpeedRaceSimulator from './SpeedRaceSimulator';
import FiveUnitsHubVisualizer from './FiveUnitsHubVisualizer';
import DeskVsBookshelfSimulator from './DeskVsBookshelfSimulator';
import GuiVsCliInteractiveConsole from './GuiVsCliInteractiveConsole';
import SystemFeedbackLoopSimulator from './SystemFeedbackLoopSimulator';
import EducationalContentRenderer from './EducationalContentRenderer';

// Interactive Simulators for Modules 2, 3, 4, 5, 6
import CpuInternalsLab from './CpuInternalsLab';
import CpuBusSystemSimulator from './CpuBusSystemSimulator';
import BusStandardsAndPortsLab from './BusStandardsAndPortsLab';
import CpuSpeedMetricsLab from './CpuSpeedMetricsLab';
import RiscVsCiscComparator from './RiscVsCiscComparator';
import MemoryUnitsLadderSimulator from './MemoryUnitsLadderSimulator';
import RamVsRomDeepDiveLab from './RamVsRomDeepDiveLab';
import CacheAndRegistersLab from './CacheAndRegistersLab';
import CpuMemoryCycleSimulator from './CpuMemoryCycleSimulator';
import KeyboardInterruptSimulator from './KeyboardInterruptSimulator';
import MouseAndPointingLab from './MouseAndPointingLab';
import OpticalRecognitionLab from './OpticalRecognitionLab';
import SpeechAndMultimediaLab from './SpeechAndMultimediaLab';
import HardVsSoftCopyLab from './HardVsSoftCopyLab';
import PrintSpoolerSimulator from './PrintSpoolerSimulator';
import DisplayTechComparator from './DisplayTechComparator';
import AudioOutputDacLab from './AudioOutputDacLab';
import OsCoreAndLineageLab from './OsCoreAndLineageLab';
import OsSchedulerAndDefragSimulator from './OsSchedulerAndDefragSimulator';

// Interactive Simulators for Module 7 (Internet & WWW)
import InternetVsWebTopologySimulator from './InternetVsWebTopologySimulator';
import TcpIpAndDnsSimulator from './TcpIpAndDnsSimulator';
import WebsiteJourneySimulator from './WebsiteJourneySimulator';
import WebFileAndWorkflowSimulator from './WebFileAndWorkflowSimulator';
import InternetWebQuiz from './InternetWebQuiz';

// Interactive Simulators for Module 8 (Overview of Cryptography)
import CipherPipelineAnimator from './CipherPipelineAnimator';
import ClassicalCiphersPlayground from './ClassicalCiphersPlayground';
import StreamXorAndBlockSimulator from './StreamXorAndBlockSimulator';
import SymmetricVsAsymmetricPadlockLab from './SymmetricVsAsymmetricPadlockLab';
import CryptosystemsAndHybridLab from './CryptosystemsAndHybridLab';
import CryptographyQuiz from './CryptographyQuiz';

// Interactive Simulators for Module 9 (Network Security Basics)
import NetworkSecurityModelSimulator from './NetworkSecurityModelSimulator';
import CiaVsDadTriadSimulator from './CiaVsDadTriadSimulator';
import SecurityAttackLabSimulator from './SecurityAttackLabSimulator';
import NetworkSecurityQuiz from './NetworkSecurityQuiz';

// Interactive Simulators for Module 10 (Digital Signature & Cryptographic Hash Function)
import DigitalSignaturePipelineLab from './DigitalSignaturePipelineLab';
import HashAvalancheAndTableLab from './HashAvalancheAndTableLab';
import HashMathAndPasswordVaultLab from './HashMathAndPasswordVaultLab';
import MacVsHashAuthSimulator from './MacVsHashAuthSimulator';
import HashAndSignatureQuiz from './HashAndSignatureQuiz';

// Interactive Simulators for Module 11 (Traditional Substitution Ciphers)
import AdditiveModuloWheelLab from './AdditiveModuloWheelLab';
import MultiplicativeAffineLab from './MultiplicativeAffineLab';
import PolyalphabeticStreamLab from './PolyalphabeticStreamLab';
import PlayfairGridAnimator from './PlayfairGridAnimator';
import OtpAndHillMatrixLab from './OtpAndHillMatrixLab';
import ClassicalSubstitutionQuiz from './ClassicalSubstitutionQuiz';

const SIMULATOR_REGISTRY = {
  'lesson1-suite': () => (
    <div className="space-y-6">
      <IPOMachineSimulator />
      <SpeedRaceSimulator />
    </div>
  ),
  'lesson2-suite': ({ lang }) => <FiveUnitsHubVisualizer lang={lang} />,
  'architecture-diagram-simulation': ({ lang, lesson, onLessonCompleted }) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
          <Layers className="w-5 h-5 text-sky-500" />
          <span>Interactive Functional Block Diagram &amp; Guided Simulation</span>
        </h2>
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400">
          Signature Simulation
        </span>
      </div>
      <ComputerArchitectureDiagram
        lang={lang}
        onSimulationComplete={() => {
          if (onLessonCompleted) onLessonCompleted(lesson.id);
        }}
      />
    </div>
  ),
  'lesson4-suite': () => (
    <div className="space-y-6">
      <SystemFeedbackLoopSimulator />
      <HardwareSoftwareChart />
    </div>
  ),
  'lesson5-suite': () => (
    <div className="space-y-6">
      <DeskVsBookshelfSimulator />
      <MemoryHierarchyVisualizer />
    </div>
  ),
  'lesson6-suite': () => <GuiVsCliInteractiveConsole />,
  'lesson7-suite': () => <ElectricalVsElectronicComparator />,
  'module1-revision-quiz': ({ lesson, onLessonCompleted }) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          <span>Module 1 Foundations Assessment &amp; Drills</span>
        </h2>
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
          Module 1 Checkpoint
        </span>
      </div>
      <ComputerBasicsQuiz
        scope="module1"
        onComplete={() => {
          if (onLessonCompleted) onLessonCompleted(lesson.id);
        }}
      />
    </div>
  ),
  'lesson9-suite': ({ lang }) => <CpuInternalsLab lang={lang} />,
  'lesson10-suite': ({ lang }) => <RiscVsCiscComparator lang={lang} />,
  'lesson11-suite': ({ lang }) => <CpuBusSystemSimulator lang={lang} />,
  'lesson12-suite': ({ lang }) => <BusStandardsAndPortsLab lang={lang} />,
  'lesson13-suite': ({ lang }) => <CpuSpeedMetricsLab lang={lang} />,
  'lesson14-suite': ({ lang }) => <MemoryUnitsLadderSimulator lang={lang} />,
  'lesson15-suite': () => <MemoryHierarchyVisualizer />,
  'lesson16-suite': ({ lang }) => <RamVsRomDeepDiveLab lang={lang} />,
  'lesson17-suite': ({ lang }) => <CacheAndRegistersLab lang={lang} />,
  'lesson18-suite': ({ lang }) => <CpuMemoryCycleSimulator lang={lang} />,
  'lesson19-suite': ({ lang }) => <KeyboardInterruptSimulator lang={lang} />,
  'lesson20-suite': ({ lang }) => <MouseAndPointingLab lang={lang} />,
  'lesson21-suite': ({ lang }) => <OpticalRecognitionLab lang={lang} />,
  'lesson22-suite': ({ lang }) => <SpeechAndMultimediaLab lang={lang} />,
  'lesson23-suite': ({ lang }) => <HardVsSoftCopyLab lang={lang} />,
  'lesson24-suite': ({ lang }) => <PrintSpoolerSimulator lang={lang} />,
  'lesson25-suite': ({ lang }) => <DisplayTechComparator lang={lang} />,
  'lesson26-suite': ({ lang }) => <AudioOutputDacLab lang={lang} />,
  'lesson27-suite': ({ lang }) => <OsCoreAndLineageLab lang={lang} initialTab="roles" />,
  'lesson28-suite': ({ lang }) => <OsSchedulerAndDefragSimulator lang={lang} initialTab="scheduling" />,
  'lesson29-suite': ({ lang }) => <OsCoreAndLineageLab lang={lang} initialTab="lineage" />,
  'lesson30-suite': ({ lang }) => <OsCoreAndLineageLab lang={lang} initialTab="kernel" />,
  'lesson31-suite': ({ lang }) => <OsSchedulerAndDefragSimulator lang={lang} initialTab="defrag" />,
  'module7-internet-web': ({ lang, lesson }) => (
    <InternetVsWebTopologySimulator
      lang={lang}
      initialTab={lesson.id === 'cb-world-wide-web-vs-internet' ? 'highway' : 'arpanet'}
    />
  ),
  'module7-tcpip-dns': ({ lang, lesson }) => (
    <TcpIpAndDnsSimulator
      lang={lang}
      initialTab={lesson.id === 'cb-protocols-tcpip-and-ip-addresses' ? 'tcpip' : 'dns'}
    />
  ),
  'module7-website-journey': ({ lang }) => <WebsiteJourneySimulator lang={lang} />,
  'module7-files-workflow': ({ lang, lesson }) => (
    <WebFileAndWorkflowSimulator
      lang={lang}
      initialTab={lesson.id === 'cb-how-websites-work-http-workflow' ? 'workflow' : 'files'}
    />
  ),
  'module7-quiz': ({ lesson, onLessonCompleted }) => (
    <InternetWebQuiz
      onComplete={() => {
        if (onLessonCompleted) onLessonCompleted(lesson.id);
      }}
    />
  ),
  'module8-cipher-pipeline': ({ lang }) => <CipherPipelineAnimator lang={lang} />,
  'module8-classical-ciphers': ({ lang }) => <ClassicalCiphersPlayground lang={lang} />,
  'module8-stream-block': ({ lang }) => <StreamXorAndBlockSimulator lang={lang} />,
  'module8-padlock-exchange': ({ lang }) => <SymmetricVsAsymmetricPadlockLab lang={lang} />,
  'module8-cryptosystems': ({ lang }) => <CryptosystemsAndHybridLab lang={lang} />,
  'module8-quiz': ({ lesson, onLessonCompleted }) => (
    <CryptographyQuiz
      onComplete={() => {
        if (onLessonCompleted) onLessonCompleted(lesson.id);
      }}
    />
  ),
  'module9-security-model': ({ lang }) => <NetworkSecurityModelSimulator lang={lang} />,
  'module9-cia-dad': ({ lang }) => <CiaVsDadTriadSimulator lang={lang} />,
  'module9-attack-lab': ({ lang }) => <SecurityAttackLabSimulator lang={lang} />,
  'module9-quiz': ({ lesson, onLessonCompleted }) => (
    <NetworkSecurityQuiz
      onComplete={() => {
        if (onLessonCompleted) onLessonCompleted(lesson.id);
      }}
    />
  ),
  'module10-signature-studio': ({ lang }) => <DigitalSignaturePipelineLab lang={lang} />,
  'module10-hash-avalanche': ({ lang }) => <HashAvalancheAndTableLab lang={lang} />,
  'module10-hash-methods': ({ lang }) => <HashMathAndPasswordVaultLab lang={lang} />,
  'module10-mac-comparator': ({ lang }) => <MacVsHashAuthSimulator lang={lang} />,
  'module10-quiz': ({ lesson, onLessonCompleted }) => (
    <HashAndSignatureQuiz
      onComplete={() => {
        if (onLessonCompleted) onLessonCompleted(lesson.id);
      }}
    />
  ),
  'module11-additive-lab': ({ lang }) => <AdditiveModuloWheelLab lang={lang} />,
  'module11-multiplicative-affine': ({ lang }) => <MultiplicativeAffineLab lang={lang} />,
  'module11-autokey-vigenere': ({ lang }) => <PolyalphabeticStreamLab lang={lang} />,
  'module11-playfair-grid': ({ lang }) => <PlayfairGridAnimator lang={lang} />,
  'module11-otp-hill': ({ lang }) => <OtpAndHillMatrixLab lang={lang} />,
  'module11-quiz': ({ lesson, onLessonCompleted }) => (
    <ClassicalSubstitutionQuiz
      onComplete={() => {
        if (onLessonCompleted) onLessonCompleted(lesson.id);
      }}
    />
  ),
  'comprehensive-quiz-and-drills': ({ lesson, onLessonCompleted }) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          <span>Exam Revision Center &amp; Practice Assessment</span>
        </h2>
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
          Interactive Quiz
        </span>
      </div>
      <ComputerBasicsQuiz
        onComplete={() => {
          if (onLessonCompleted) onLessonCompleted(lesson.id);
        }}
      />
    </div>
  ),
};

export const LessonContent = ({
  lesson,
  lang = 'both',
  onLessonCompleted,
}) => {
  if (!lesson) return null;

  const totalLessons = COMPUTER_BASICS_LESSONS.length;
  const lessonModule = getComputerBasicsModuleForLesson(lesson.id);
  const simulatorKeys = Array.isArray(lesson.interactiveTypes)
    ? lesson.interactiveTypes
    : lesson.interactiveType
      ? [lesson.interactiveType]
      : [];

  return (
    <div className="space-y-8 font-sans">
      {/* Lesson Header Banner */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-neutral-900 via-[#101827] to-[#0d1624] text-white border border-neutral-800 shadow-md relative overflow-hidden">
        {/* Glow accents */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-56 h-56 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-56 h-56 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              {lessonModule ? `Module ${lessonModule.number}` : 'Web-101'} · Lesson {lesson.order} of {totalLessons}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-neutral-300">
              {lesson.difficulty}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
              <Clock className="w-3.5 h-3.5" />
              <span>{lesson.estimatedMinutes} mins read &amp; interact</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {lang === 'bn'
              ? lesson.title?.bn
              : lang === 'both'
                ? `${lesson.title?.en} (${lesson.title?.bn})`
                : lesson.title?.en}
          </h1>

          <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
            {lang === 'bn'
              ? lesson.subtitle?.bn
              : lang === 'both'
                ? `${lesson.subtitle?.en} · ${lesson.subtitle?.bn}`
                : lesson.subtitle?.en}
          </p>
        </div>
      </div>

      {/* Key Takeaways Card */}
      {((lesson.keyTakeaways && lesson.keyTakeaways.length > 0) ||
        (lesson.keyTakeawaysBn && lesson.keyTakeawaysBn.length > 0)) && (
        <div className="rounded-3xl border border-emerald-500/20 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <span>Key Takeaways / মূল শিক্ষণীয় বিষয়সমূহ</span>
          </div>

          {lang === 'both' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              {/* English List */}
              <ul className="space-y-2 text-neutral-700 dark:text-neutral-300">
                <li className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 border-b border-sky-500/20 pb-1">
                  🇺🇸 English Summary
                </li>
                {lesson.keyTakeaways?.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* Bangla List */}
              <ul className="space-y-2 text-neutral-700 dark:text-neutral-300">
                <li className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 border-b border-emerald-500/20 pb-1">
                  🇧🇩 সারসংক্ষেপ (বাংলা)
                </li>
                {(lesson.keyTakeawaysBn || lesson.keyTakeaways)?.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ul className="space-y-2 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300">
              {(lang === 'bn' && lesson.keyTakeawaysBn
                ? lesson.keyTakeawaysBn
                : lesson.keyTakeaways
              ).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* ========================================================
          INTERACTIVE ANIMATIONS & SUITES (EXTENSIBLE REGISTRY)
         ======================================================== */}
      {simulatorKeys.length > 0 && (
        <div className="space-y-6">
          {simulatorKeys.map((simKey) => {
            const renderSim = SIMULATOR_REGISTRY[simKey];
            if (!renderSim) return null;
            return (
              <React.Fragment key={`${lesson.id}-${simKey}`}>
                {renderSim({ lang, lesson, onLessonCompleted })}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* ========================================================
          CLEAN, BITE-SIZED EDUCATIONAL EXPLANATIONS
         ======================================================== */}
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-1 border-b border-neutral-200/60 dark:border-neutral-800">
          <h3 className="text-xs font-black uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-500" />
            <span>Study Guide &amp; Clear Explanations / সহজ ভাষায় বিস্তারিত ব্যাখ্যা</span>
          </h3>
          <span className="text-[11px] font-bold text-neutral-400">
            {lang === 'bn' ? 'বাংলা সংস্করণ' : lang === 'both' ? 'দ্বিভাষিক সংস্করণ (Bilingual)' : 'English Edition'}
          </span>
        </div>

        {lesson.contentSections?.map((section, sIdx) => (
          <div
            key={sIdx}
            className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12161f] p-5 sm:p-7 shadow-xs space-y-4"
          >
            {/* Section Header */}
            <div className="pb-3 border-b border-neutral-100 dark:border-neutral-800/80">
              <h4 className="text-base sm:text-lg font-black text-neutral-900 dark:text-neutral-100">
                {lang === 'bn'
                  ? section.headingBn || section.heading
                  : lang === 'both'
                    ? `${section.heading} ${section.headingBn ? `· ${section.headingBn}` : ''}`
                    : section.heading}
              </h4>
            </div>

            {/* 1. English-Only Mode */}
            {lang === 'en' && (
              <EducationalContentRenderer content={section.bodyEn} />
            )}

            {/* 2. Bangla-Only Mode */}
            {lang === 'bn' && (
              <EducationalContentRenderer content={section.bodyBn || section.bodyEn} />
            )}

            {/* 3. Both (Bilingual Mode) */}
            {lang === 'both' && (
              <div className="space-y-5">
                {/* English Content Box */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                      🇺🇸 English Explanation
                    </span>
                  </div>
                  <EducationalContentRenderer content={section.bodyEn} />
                </div>

                {/* Bangla Content Box */}
                {section.bodyBn && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50/90 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800/80 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                        🇧🇩 সহজ বাংলায় সম্পূর্ণ ব্যাখ্যা (Bangla Guide)
                      </span>
                    </div>
                    <EducationalContentRenderer content={section.bodyBn} />
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LessonContent;
