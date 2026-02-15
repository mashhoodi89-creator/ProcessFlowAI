import React, { useState, useMemo, useEffect, useRef } from 'react';
import { generateThinkingText, generateSpeech, generateWithSearch, generateText } from '../services/geminiService';
import { 
  UserProfile,
  ModelType
} from '../types';
import { 
  FileText, 
  Loader2, 
  Volume2, 
  Sparkles, 
  Check, 
  Plus, 
  Minus, 
  ChevronRight, 
  ArrowLeft,
  ListTodo,
  Wand2, 
  X,
  Workflow,
  FileDown,
  Image as ImageIcon,
  Bookmark,
  Download,
  Lightbulb,
  ShieldCheck,
  Medal,
  AlertTriangle,
  Settings2,
  Copy,
  FileCode,
  RefreshCw
} from 'lucide-react';
import { base64ToUint8Array, decodeAudioData } from '../utils/audioUtils';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// Declare mermaid global
declare const mermaid: any;

interface ProcessMinerProps {
  onVisualize: (prompt: string) => void;
  userProfile: UserProfile;
}

enum MinerStep {
  SETUP = 'setup',
  INPUT = 'input',
  RESULT = 'result',
  COMPARE = 'compare'
}

type SupportedLanguage = 'en' | 'de' | 'fr' | 'es' | 'ar' | 'fa';

interface AppError {
  message: string;
  type: 'API' | 'STORAGE' | 'NETWORK' | 'UNKNOWN';
  suggestion?: string;
  retryAction?: () => void;
}

interface BookletVersion {
  id: string;
  content: string;
  timestamp: number;
}

interface SavedBooklet {
  id: string;
  title: string;
  content: string;
  timestamp: number;
  versions: BookletVersion[];
}

interface AISuggestion {
  id: string;
  title: string;
  description: string;
  prompt: string;
  icon: 'KPI' | 'APQC' | 'OPTIMIZE';
}

interface APQCGrounding {
  text: string;
  sources: Array<{ title: string; uri: string }>;
}

interface BestPractice {
  title: string;
  description: string;
  impact: 'High' | 'Medium';
}

const STORAGE_KEY = 'processflow_miner_progress_v4';

const TRANSLATIONS: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    inventory: 'Process Inventory',
    subtitle: 'How many business processes would you like to document and map to APQC frameworks today?',
    configBtn: 'Configure Processes',
    continueBtn: 'Continue Project',
    libraryBtn: 'Library',
    newProject: 'New Project',
    backSetup: 'Back to Setup',
    step2: 'Step 2: Process Description',
    procLabel: 'Business Process #',
    procPlaceholder: 'Describe what happens from start to finish...',
    analyzeBtn: 'Analyze {n} Processes',
    reanalyzeBtn: 'Re-Analyze Processes',
    backEdit: 'Back to Edit',
    saveLibrary: 'Save to Library',
    updateLibrary: 'Update Version',
    saved: 'Saved',
    refine: 'Refine',
    visualize: 'Visualize',
    architecting: 'Architecting Portfolio...',
    mappingMsg: 'Mapping multiple flows to APQC frameworks and checking for synergies.',
    refineTitle: 'Refine Analysis',
    selectSection: 'Select Section',
    refineInstructions: 'Refinement Instructions',
    refinePlaceholder: 'e.g., "Expand KPIs with more financial metrics"...',
    apply: 'Apply',
    gapTitle: 'AI Gap Analysis',
    expertAuditor: 'Expert Auditor at work...',
    identifyingMsg: 'Identifying cross-process synergies and performance gaps.',
    runCompare: 'Run Comparison',
    savedAnalyses: 'Saved Comparisons',
    bookletLib: 'Booklet Library',
    saving: 'Saving...',
    workSaved: 'Work saved',
    exportPdf: 'Export PDF',
    exportPng: 'Export PNG',
    history: 'History',
    revert: 'Revert',
    reverted: 'Reverted',
    vLatest: 'Latest Version',
    vEntry: 'Version {n}',
    editInMiner: 'Edit in Miner',
    forkProject: 'Fork as new project',
    smartSuggestions: 'Smart Suggestions',
    loadingSuggestions: 'Analyzing for improvements...',
    applySuggestion: 'Apply AI Suggestion',
    apqcGroundingTitle: 'Verified APQC Mappings',
    searchingAPQC: 'Searching APQC PCF Database...',
    sources: 'Grounding Sources',
    bestPractices: 'Customized Best Practices',
    loadingPractices: 'Tailoring recommendations...',
    viewXml: 'Flow Diagram',
    noXml: 'No flow logic generated yet',
    xmlCopied: 'Diagram code copied',
    copyXml: 'Copy Diagram Code',
    errTitle: 'Attention Required',
    errRecovery: 'Suggestions for recovery',
    errRetry: 'Retry Operation',
    errReview: 'Review Process Description',
    exportOptions: 'Export Settings',
    scopeBookletOnly: 'Booklet Only',
    scopeFullReport: 'Full Report (+Insights)',
    exporting: 'Processing Export...',
    selectScope: 'Select Content to Export',
    feedbackSaved: 'Feedback logged',
    exportDiagram: 'Export Diagram',
    exportSvg: 'Download SVG',
    exportPngDiagram: 'Download PNG',
    exportMmd: 'Download .mmd Code',
    retry: 'Retry',
    errorAux: 'Analysis failed for this section.'
  },
  de: { inventory: 'Prozess-Inventar', subtitle: 'Wie viele Geschäftsprozesse?', configBtn: 'Konfigurieren', continueBtn: 'Fortfahren', libraryBtn: 'Bibliothek', newProject: 'Neues Projekt', backSetup: 'Zurück', step2: 'Schritt 2', procLabel: 'Prozess #', procPlaceholder: 'Beschreibung...', analyzeBtn: '{n} analysieren', reanalyzeBtn: 'Erneut analysieren', backEdit: 'Zurück', saveLibrary: 'Speichern', updateLibrary: 'Version aktualisieren', saved: 'Gespeichert', refine: 'Verfeinern', visualize: 'Visualisieren', architecting: 'Portfoliogestaltung...', mappingMsg: 'Mapping läuft...', refineTitle: 'Verfeinern', selectSection: 'Sektion wählen', refineInstructions: 'Anweisungen', refinePlaceholder: 'z.B. KPIs...', apply: 'Anwenden', gapTitle: 'KI-Lücken-Analyse', expertAuditor: 'Auditor...', identifyingMsg: 'Synergien...', runCompare: 'Vergleich starten', savedAnalyses: 'Vergleiche', bookletLib: 'Bibliothek', saving: 'Wird gespeichert...', workSaved: 'Gespeichert', exportPdf: 'PDF', exportPng: 'PNG', history: 'Verlauf', revert: 'Wiederherstellen', reverted: 'Wiederhergestellt', vLatest: 'Aktuell', vEntry: 'Version {n}', editInMiner: 'Bearbeiten', forkProject: 'Kopieren', smartSuggestions: 'Smarte Vorschläge', loadingSuggestions: 'Analysiere...', applySuggestion: 'Anwenden', apqcGroundingTitle: 'Verifizierte APQC Mappings', searchingAPQC: 'Suche...', sources: 'Quellen', bestPractices: 'Best Practices', loadingPractices: 'Empfehlungen...', viewXml: 'Flow Diagramm', noXml: 'Kein Flow generiert', xmlCopied: 'Diagramm kopiert', copyXml: 'Diagramm kopieren', errTitle: 'Achtung', errRecovery: 'Wiederherstellungsvorschläge', errRetry: 'Wiederholen', errReview: 'Beschreibung prüfen', exportOptions: 'Export-Optionen', scopeBookletOnly: 'Nur Booklet', scopeFullReport: 'Vollständiger Bericht', exporting: 'Exportiere...', selectScope: 'Inhalt wählen', feedbackSaved: 'Feedback gespeichert', exportDiagram: 'Diagramm exportieren', exportSvg: 'SVG herunterladen', exportPngDiagram: 'PNG herunterladen', exportMmd: '.mmd Code herunterladen', retry: 'Wiederholen', errorAux: 'Analyse fehlgeschlagen.' },
  fr: { inventory: 'Inventaire', subtitle: 'Combien de processus?', configBtn: 'Configurer', continueBtn: 'Continuer', libraryBtn: 'Bibliothèque', newProject: 'Nouveau', backSetup: 'Configuration', step2: 'Étape 2', procLabel: 'Processus #', procPlaceholder: 'Description...', analyzeBtn: 'Analyser {n}', reanalyzeBtn: 'Ré-analyser', backEdit: 'Retour', saveLibrary: 'Sauvegarder', updateLibrary: 'Mettre à jour', saved: 'Enregistré', refine: 'Affiner', visualize: 'Visualiser', architecting: 'Architecture...', mappingMsg: 'Mappage...', refineTitle: 'Affiner', selectSection: 'Section', refineInstructions: 'Instructions', refinePlaceholder: 'ex: KPIs...', apply: 'Appliquer', gapTitle: 'Analyse d\'écart IA', expertAuditor: 'Auditeur...', identifyingMsg: 'Synergies...', runCompare: 'Comparer', savedAnalyses: 'Comparaisons', bookletLib: 'Bibliothèque', saving: 'Enregistrement...', workSaved: 'Sauvegardé', exportPdf: 'PDF', exportPng: 'PNG', history: 'Historique', revert: 'Restaurer', reverted: 'Restauré', vLatest: 'Dernière', vEntry: 'Version {n}', editInMiner: 'Éditer', forkProject: 'Cloner', smartSuggestions: 'Suggestions IA', loadingSuggestions: 'Analyse...', applySuggestion: 'Appliquer', apqcGroundingTitle: 'Mappages APQC', searchingAPQC: 'Recherche...', sources: 'Sources', bestPractices: 'Meilleures Pratiques', loadingPractices: 'Personnalisation...', viewXml: 'Diagramme de flux', noXml: 'Aucun diagramme généré', xmlCopied: 'Diagramme copié', copyXml: 'Copier le diagramme', errTitle: 'Attention Requise', errRecovery: 'Suggestions de récupération', errRetry: 'Réessayer', errReview: 'Vérifier la description', exportOptions: 'Options d\'export', scopeBookletOnly: 'Booklet uniquement', scopeFullReport: 'Rapport complet', exporting: 'Export en cours...', selectScope: 'Sélectionner le contenu', feedbackSaved: 'Commentaire enregistré', exportDiagram: 'Exporter le diagramme', exportSvg: 'Télécharger SVG', exportPngDiagram: 'Télécharger PNG', exportMmd: 'Télécharger Code .mmd', retry: 'Réessayer', errorAux: 'Échec de l\'analyse.' },
  es: { inventory: 'Inventario', subtitle: '¿Cuántos procesos?', configBtn: 'Configurar', continueBtn: 'Continuer', libraryBtn: 'Biblioteca', newProject: 'Nuevo', backSetup: 'Volver', step2: 'Paso 2', procLabel: 'Proceso #', procPlaceholder: 'Descripción...', analyzeBtn: 'Analizar {n}', reanalyzeBtn: 'Re-analizar', backEdit: 'Volver', saveLibrary: 'Guardar', updateLibrary: 'Actualizar', saved: 'Guardado', refine: 'Refinar', visualize: 'Visualizar', architecting: 'Arquitectura...', mappingMsg: 'Mapeando...', refineTitle: 'Refinar', selectSection: 'Sección', refineInstructions: 'Instrucciones', refinePlaceholder: 'ej. KPIs...', apply: 'Aplicar', gapTitle: 'Análisis de brechas', expertAuditor: 'Auditor...', identifyingMsg: 'Sinerگias...', runCompare: 'Comparar', savedAnalyses: 'Comparaciones', bookletLib: 'Biblioteca', saving: 'Guardando...', workSaved: 'Guardado', exportPdf: 'PDF', exportPng: 'PNG', history: 'Historial', revert: 'Revertir', reverted: 'Revertido', vLatest: 'Última', vEntry: 'Versión {n}', editInMiner: 'Editar', forkProject: 'Copiar', smartSuggestions: 'Sugerencias IA', loadingSuggestions: 'Analizando...', applySuggestion: 'Aplicar', apqcGroundingTitle: 'Mapeos APQC', searchingAPQC: 'Buscando...', sources: 'Fuentes', bestPractices: 'Mejores Prácticas', loadingPractices: 'Personalizando...', viewXml: 'Diagrama de flujo', noXml: 'No se generó diagrama', xmlCopied: 'Diagrama copiado', copyXml: 'Copiar diagrama', errTitle: 'Atención', errRecovery: 'Sugerencias de recuperación', errRetry: 'Reintentار', errReview: 'Revisar descripción', exportOptions: 'Opciones de exportación', scopeBookletOnly: 'Solo Booklet', scopeFullReport: 'Informe completo', exporting: 'Exportando...', selectScope: 'Seleccionar contenido', feedbackSaved: 'Feedback guardado', exportDiagram: 'Exportar diagrama', exportSvg: 'Descargar SVG', exportPngDiagram: 'Descargar PNG', exportMmd: 'Descargar Código .mmd', retry: 'Reintentar', errorAux: 'Fallo el análisis.' },
  ar: { inventory: 'جرد العمليات', subtitle: 'كم عدد العمليات؟', configBtn: 'تكوين', continueBtn: 'متابعة', libraryBtn: 'المكتبة', newProject: 'جديد', backSetup: 'رجوع', step2: 'الخطوة 2', procLabel: 'العملية #', procPlaceholder: 'الوصف...', analyzeBtn: 'تحليل {n}', reanalyzeBtn: 'إعادة تحليل', backEdit: 'رجوع', saveLibrary: 'حفظ', updateLibrary: 'تحديث', saved: 'تم الحفظ', refine: 'تحسين', visualize: 'تصور', architecting: 'هندسة...', mappingMsg: 'ربط...', refineTitle: 'تحسين', selectSection: 'القسم', refineInstructions: 'تعليمات', refinePlaceholder: 'مثال KPIs...', apply: 'تطبيق', gapTitle: 'تحليل الفجوات', expertAuditor: 'مدقق...', identifyingMsg: 'تآزر...', runCompare: 'مقارنة', savedAnalyses: 'مقارنات', bookletLib: 'المكتبة', saving: 'جاري الحفظ...', workSaved: 'تم الحفظ', exportPdf: 'PDF', exportPng: 'PNG', history: 'السجل', revert: 'استعادة', reverted: 'تمت الاستعادة', vLatest: 'الأحدث', vEntry: 'نسخة {n}', editInMiner: 'تعديل', forkProject: 'نسخ', smartSuggestions: 'اقتراحات ذكية', loadingSuggestions: 'جاري التحليل...', applySuggestion: 'تطبيق', apqcGroundingTitle: 'خرائط APQC', searchingAPQC: 'جاري البحث...', sources: 'المصادر', bestPractices: 'أفضل الممارسات', loadingPractices: 'تخصيص التوصيات...', viewXml: 'مخطط التدفق', noXml: 'لم يتم إنشاء مخطط', xmlCopied: 'تم نسخ المخطط', copyXml: 'نسخ المخطط', errTitle: 'تنبيه', errRecovery: 'اقتراحات للاستعادة', errRetry: 'إعادة المحاولة', errReview: 'مراجعة الوصف', exportOptions: 'خيارات التصدير', scopeBookletOnly: 'الكتاب فقط', scopeFullReport: 'تقرير كامل', exporting: 'جاري التصدير...', selectScope: 'اختر المحتوى للتصدير', feedbackSaved: 'تم حفظ الملاحظات', exportDiagram: 'تصدير المخطط', exportSvg: 'تحميل SVG', exportPngDiagram: 'تحميل PNG', exportMmd: 'تحميل كود .mmd', retry: 'إعادة المحاولة', errorAux: 'فشل التحليل.' },
  fa: { inventory: 'فهرست فرآیندها', subtitle: 'چند فرآیند را مستند می‌کنید؟', configBtn: 'پیکربندی', continueBtn: 'ادامه', libraryBtn: 'کتابخانه', newProject: 'جديد', backSetup: 'بازگشت', step2: 'گام ۲', procLabel: 'فرایند #', procPlaceholder: 'شرح...', analyzeBtn: 'تحلیل {n}', reanalyzeBtn: 'تحلیل مجدد', backEdit: 'بازگشت', saveLibrary: 'ذخیره', updateLibrary: 'به‌روزرسانی', saved: 'ذخیره شد', refine: 'بهبود', visualize: 'تصویرسازی', architecting: 'معماری...', mappingMsg: 'نگاشت...', refineTitle: 'بهبود', selectSection: 'بخش', refineInstructions: 'دستورالعمل', refinePlaceholder: 'مثلاً شاخص‌ها...', apply: 'اعمال', gapTitle: 'تحلیل شکاف', expertAuditor: 'حسابرس...', identifyingMsg: 'هم‌افزایی...', runCompare: 'مقایسه', savedAnalyses: 'مقایسه‌ها', bookletLib: 'کتابخانه', saving: 'ذخیره...', workSaved: 'ذخیره شد', exportPdf: 'PDF', exportPng: 'PNG', history: 'تاریخچه', revert: 'بازگردانی', reverted: 'بازگردانده شد', vLatest: 'آخرین نسخه', vEntry: 'نسخه {n}', editInMiner: 'ویرایش', forkProject: 'کپی', smartSuggestions: 'پیشنهادات هوشمند', loadingSuggestions: 'در حال تحلیل...', applySuggestion: 'اعمال', apqcGroundingTitle: 'نگاشت‌های APQC', searchingAPQC: 'جستجو...', sources: 'منابع', bestPractices: 'بهترین ممارست‌ها', loadingPractices: 'شخصی‌سازی...', viewXml: 'نمودار جریان', noXml: 'نمودار ساخته نشد', xmlCopied: 'کپی شد', copyXml: 'کپی نمودار', errTitle: 'توجه', errRecovery: 'پیشنهادات بازیابی', errRetry: 'تلاش مجدد', errReview: 'بررسی شرح فرایند', exportOptions: 'تنظیمات خروجی', scopeBookletOnly: 'فقط دفترچه', scopeFullReport: 'گزارش کامل', exporting: 'در حال خروجی...', selectScope: 'انتخاب محتوای خروجی', feedbackSaved: 'بازخورد ثبت شد', exportDiagram: 'خروجی نمودار', exportSvg: 'دانلود SVG', exportPngDiagram: 'دانلود PNG', exportMmd: 'دانلود کد .mmd', retry: 'تلاش مجدد', errorAux: 'خطا در تحلیل.' }
};

const MermaidDiagram: React.FC<{ code: string }> = ({ code }) => {
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const renderDiagram = async () => {
      if (!code) return;
      try {
        setError(null);
        mermaid.initialize({ 
          startOnLoad: false, 
          theme: 'neutral', 
          securityLevel: 'loose',
          fontFamily: 'Inter',
          flowchart: {
            useMaxWidth: false,
            htmlLabels: true,
            curve: 'basis'
          }
        });
        const { svg } = await mermaid.render(`mermaid-${Math.random().toString(36).substr(2, 9)}`, code);
        setSvg(svg);
      } catch (err: any) {
        console.error('Mermaid render error:', err);
        setError('Failed to render flow diagram. The AI generated invalid Mermaid syntax.');
      }
    };
    renderDiagram();
  }, [code]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center bg-slate-900 rounded-3xl">
        <AlertTriangle size={32} className="text-red-500 mb-4" />
        <h4 className="text-lg font-bold text-white mb-2">Diagram Syntax Error</h4>
        <p className="text-xs opacity-70 mb-4">{error}</p>
        <pre className="text-[10px] font-mono text-indigo-300 bg-slate-800 p-4 rounded-xl w-full max-w-lg overflow-auto text-left">
          {code}
        </pre>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center bg-white rounded-3xl overflow-hidden p-6">
      <div 
        className="mermaid-svg-container w-full h-full flex items-center justify-center scale-100 transition-transform origin-center"
        dangerouslySetInnerHTML={{ __html: svg }}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

const ProcessMiner: React.FC<ProcessMinerProps> = ({ onVisualize, userProfile }) => {
  // Persistence States
  const [isInitialized, setIsInitialized] = useState(false);
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [step, setStep] = useState<MinerStep>(MinerStep.SETUP);
  const [numProcesses, setNumProcesses] = useState(1);
  const [inputs, setInputs] = useState<string[]>(['']);
  const [result, setResult] = useState('');
  const [bookletLibrary, setBookletLibrary] = useState<SavedBooklet[]>([]);
  const [activeBookletId, setActiveBookletId] = useState<string | null>(null);

  // Error States
  const [processError, setProcessError] = useState<AppError | null>(null);
  const [errorPractices, setErrorPractices] = useState<string | null>(null);
  const [errorSuggestions, setErrorSuggestions] = useState<string | null>(null);
  const [errorGrounding, setErrorGrounding] = useState<string | null>(null);

  // UI Transient States
  const [loading, setLoading] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [saveIndicator, setSaveIndicator] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showActiveHistory, setShowActiveHistory] = useState(false);
  const [showDiagramModal, setShowDiagramModal] = useState(false);
  const [xmlCopyState, setXmlCopyState] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [exportScope, setExportScope] = useState<'booklet' | 'full'>('full');

  // AI Insights States
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [apqcGrounding, setApqcGrounding] = useState<APQCGrounding | null>(null);
  const [loadingGrounding, setLoadingGrounding] = useState(false);
  const [bestPractices, setBestPractices] = useState<BestPractice[]>([]);
  const [loadingPractices, setLoadingPractices] = useState(false);
  
  const [feedbackMap, setFeedbackMap] = useState<Record<string, 'up' | 'down'>>({});

  const bookletContentRef = useRef<HTMLDivElement>(null);
  const historyDropdownRef = useRef<HTMLDivElement>(null);
  const exportOptionsRef = useRef<HTMLDivElement>(null);
  const fullReportCaptureRef = useRef<HTMLDivElement>(null);

  const t = (key: string, replacements: Record<string, string | number> = {}) => {
    let str = TRANSLATIONS[language]?.[key] || TRANSLATIONS['en']?.[key] || key;
    Object.entries(replacements).forEach(([k, v]) => {
      str = str.replace(`{${k}}`, String(v));
    });
    return str;
  };

  const isRTL = language === 'ar' || language === 'fa';

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.language) setLanguage(parsed.language);
        if (parsed.step) setStep(parsed.step);
        if (parsed.numProcesses) setNumProcesses(parsed.numProcesses);
        if (parsed.inputs) setInputs(parsed.inputs);
        if (parsed.result) setResult(parsed.result);
        if (parsed.bookletLibrary) setBookletLibrary(parsed.bookletLibrary);
        if (parsed.activeBookletId) setActiveBookletId(parsed.activeBookletId);
        if (parsed.feedbackMap) setFeedbackMap(parsed.feedbackMap);
      }
    } catch (e) {
      console.error("Failed to load progress", e);
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      const stateToSave = { language, step, numProcesses, inputs, result, bookletLibrary, activeBookletId, feedbackMap };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
      setSaveIndicator(true);
      const timer = setTimeout(() => setSaveIndicator(false), 1500);
      return () => clearTimeout(timer);
    } catch (e) {
      console.error("Failed to save progress", e);
    }
  }, [language, step, numProcesses, inputs, result, bookletLibrary, activeBookletId, feedbackMap, isInitialized]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (historyDropdownRef.current && !historyDropdownRef.current.contains(event.target as Node)) {
        setShowActiveHistory(false);
      }
      if (exportOptionsRef.current && !exportOptionsRef.current.contains(event.target as Node)) {
        setShowExportOptions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const extractedMermaid = useMemo(() => {
    if (!result) return [];
    const regex = /```mermaid\s*([\s\S]*?)\s*```/gi;
    const matches = [];
    let match;
    while ((match = regex.exec(result)) !== null) {
      matches.push(match[1].trim());
    }
    return matches;
  }, [result]);

  const handleStartConfig = () => {
    const newInputs = Array(numProcesses).fill('').map((_, i) => inputs[i] || '');
    setInputs(newInputs);
    setStep(MinerStep.INPUT);
    setProcessError(null);
  };

  const handleInputChange = (index: number, value: string) => {
    const newInputs = [...inputs];
    newInputs[index] = value;
    setInputs(newInputs);
  };

  const handleMineProcess = async () => {
    if (inputs.every(i => !i.trim())) return;
    setLoading(true);
    setResult('');
    setProcessError(null);
    setStep(MinerStep.RESULT);
    setSuggestions([]);
    setApqcGrounding(null);
    setBestPractices([]);
    setFeedbackMap({});
    setErrorPractices(null);
    setErrorSuggestions(null);
    setErrorGrounding(null);
    
    const combinedDescriptions = inputs
      .map((input, idx) => `Process ${idx + 1}:\n${input}`)
      .join('\n\n---\n\n');

    const prompt = `
      Act as a Senior Business Process Architect. 
      CONTEXT: The user is ${userProfile.name}, a ${userProfile.expertiseLevel} ${userProfile.role} in the ${userProfile.industry} industry. 
      Analyze these ${numProcesses} process descriptions.
      Create a "Business Process Portfolio Booklet" in ${language.toUpperCase()}.
      
      For EACH process:
      # Process Booklet: [Name]
      ## 1. Executive Summary (Relevant to ${userProfile.industry})
      ## 2. APQC Classification
      ## 3. KPIs (Role: ${userProfile.role})
      ## 4. Visual Flow Diagram (Return as a valid Mermaid.js 'graph TD' code block)
      ## 5. Optimization Analysis
      
      CRITICAL INSTRUCTION FOR MERMAID:
      You MUST provide a valid Mermaid.js graph code block starting with \`\`\`mermaid. 
      Use clear node labels and arrow connections. Ensure the graph accurately represents the logic described by the user.
      
      Finally: "Inter-process Synergy" section.
      
      Descriptions:
      ${combinedDescriptions}
    `;

    try {
      const text = await generateThinkingText(prompt);
      setResult(text);
      
      // Trigger sequential fetches
      fetchBestPractices(text);
      fetchAPQCGrounding(text);
      fetchSuggestions(text);
      
    } catch (e: any) {
      console.error("Analysis failed", e);
      setProcessError({
        type: 'API',
        message: 'The AI model encountered a temporary issue (Internal Server Error).',
        suggestion: 'This often happens with complex thinking models. Please try again with a slightly simpler description.',
        retryAction: handleMineProcess
      });
      setStep(MinerStep.INPUT);
    } finally {
      setLoading(false);
    }
  };

  const fetchBestPractices = async (bookletContent: string) => {
    setErrorPractices(null);
    setLoadingPractices(true);
    const prompt = `
      As an expert consultant in ${userProfile.industry}, provide 3 strategic recommendations for this process booklet.
      Return JSON Array: [{ "title": "Recommendation", "description": "Action", "impact": "High" }]
      Content: ${bookletContent.substring(0, 1500)}
    `;
    try {
      const response = await generateText(prompt, ModelType.FAST, "Always return valid JSON arrays.");
      const cleanJson = response.replace(/```json|```/g, '').trim();
      setBestPractices(JSON.parse(cleanJson));
    } catch (e) { 
      console.error("Best practices fetch failed", e); 
      setErrorPractices(t('errorAux'));
      setBestPractices([]); 
    } finally { 
      setLoadingPractices(false); 
    }
  };

  const fetchAPQCGrounding = async (bookletContent: string) => {
    setErrorGrounding(null);
    setLoadingGrounding(true);
    const searchPrompt = `Find official APQC PCF IDs for these processes and explain mapping: ${bookletContent.substring(0, 1500)}`;
    try {
      const result = await generateWithSearch(searchPrompt);
      setApqcGrounding({ text: result.text || "No grounding data available.", sources: result.sources || [] });
    } catch (e) { 
      console.error("APQC Grounding fetch failed", e); 
      setErrorGrounding(t('errorAux'));
      setApqcGrounding(null);
    } finally { 
      setLoadingGrounding(false); 
    }
  };

  const fetchSuggestions = async (bookletContent: string) => {
    setErrorSuggestions(null);
    setLoadingSuggestions(true);
    const prompt = `Provide 3 specific improvement suggestions for this portfolio. JSON array only: [{ "id": "1", "title": "...", "description": "...", "prompt": "..." }]
    Content: ${bookletContent.substring(0, 1000)}`;
    try {
      const responseText = await generateText(prompt, ModelType.FAST, "Always return valid JSON arrays.");
      const cleanJson = responseText.replace(/```json|```/g, '').trim();
      setSuggestions(JSON.parse(cleanJson));
    } catch (e) { 
      console.error("Suggestions fetch failed", e); 
      setErrorSuggestions(t('errorAux'));
      setSuggestions([]); 
    } finally { 
      setLoadingSuggestions(false); 
    }
  };

  const handleApplySuggestion = async (suggestion: AISuggestion) => {
    setIsExporting(true);
    const prompt = `Update the booklet portfolio based on this suggestion: "${suggestion.prompt}".\nCurrent Portfolio:\n${result}`;
    try {
      const updated = await generateThinkingText(prompt);
      setResult(updated);
      setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
      fetchBestPractices(updated);
      fetchAPQCGrounding(updated);
    } catch (e) { 
      console.error("Suggestion application failed", e); 
    } finally { 
      setIsExporting(false); 
    }
  };

  const handleSaveToLibraryManual = () => {
    if (!result) return;
    if (activeBookletId) {
      setBookletLibrary(prev => prev.map(b => b.id === activeBookletId ? { 
        ...b, content: result, timestamp: Date.now(), versions: [...b.versions, { id: Date.now().toString(), content: result, timestamp: Date.now() }] 
      } : b));
    } else {
      const title = result.match(/# Process Booklet: (.*)/)?.[1] || `Portfolio ${bookletLibrary.length + 1}`;
      const newBooklet = { id: Date.now().toString(), title, content: result, timestamp: Date.now(), versions: [{ id: Date.now().toString(), content: result, timestamp: Date.now() }] };
      setBookletLibrary(prev => [...prev, newBooklet]);
      setActiveBookletId(newBooklet.id);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = async (format: 'pdf' | 'png') => {
    if (!result || isExporting) return;
    setIsExporting(true);
    const targetRef = exportScope === 'booklet' ? bookletContentRef : fullReportCaptureRef;
    if (!targetRef.current) { setIsExporting(false); return; }
    try {
      const canvas = await html2canvas(targetRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      if (format === 'pdf') {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('process-architecture-report.pdf');
      } else if (format === 'png') {
        const link = document.createElement('a');
        link.download = 'process-architecture-report.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    } catch (err) { console.error('Export failed:', err); } finally { setIsExporting(false); }
  };

  const handleDownloadDiagram = (format: 'svg' | 'png' | 'mmd') => {
    const code = extractedMermaid[0];
    if (!code) return;

    if (format === 'mmd') {
      const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'process-flow.mmd';
      link.click();
      URL.revokeObjectURL(url);
      return;
    }

    const svgElement = document.querySelector('.mermaid-svg-container svg') as SVGGraphicsElement;
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);

    if (format === 'svg') {
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      const downloadLink = document.createElement('a');
      downloadLink.href = svgUrl;
      downloadLink.download = 'process-flow-diagram.svg';
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(svgUrl);
    } else if (format === 'png') {
      const canvas = document.createElement('canvas');
      const bbox = svgElement.getBBox();
      const padding = 20;
      const scale = 3;
      canvas.width = (bbox.width + padding * 2) * scale;
      canvas.height = (bbox.height + padding * 2) * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      img.onload = () => {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, padding, padding);
        const pngUrl = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.href = pngUrl;
        downloadLink.download = 'process-flow-diagram.png';
        downloadLink.click();
        URL.revokeObjectURL(url);
      };
      img.src = url;
    }
  };

  const handleEditBooklet = (booklet: SavedBooklet) => {
    setResult(booklet.content);
    setActiveBookletId(booklet.id);
    setStep(MinerStep.RESULT);
  };

  const handleReadAloud = async () => {
    if (!result || audioPlaying) return;
    try {
      setAudioPlaying(true);
      const audioBase64 = await generateSpeech(result.substring(0, 2000));
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const buffer = await decodeAudioData(base64ToUint8Array(audioBase64), audioContext);
      const source = audioContext.createBufferSource();
      source.buffer = buffer; source.connect(audioContext.destination);
      source.onended = () => setAudioPlaying(false); source.start();
    } catch (e) { setAudioPlaying(false); }
  };

  const handleCopyXml = (code: string) => {
    navigator.clipboard.writeText(code);
    setXmlCopyState(true);
    setTimeout(() => setXmlCopyState(false), 2000);
  };

  return (
    <div className={`h-full flex flex-col bg-slate-50 overflow-hidden ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <header className="shrink-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-40 shadow-sm sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Workflow size={22} /></div>
          <div><h2 className="font-bold text-slate-800 leading-tight">{t('inventory')}</h2><p className="text-[10px] text-slate-400 font-medium">Enterprise Discovery Engine</p></div>
        </div>
        <div className="flex items-center gap-4">
          <select className="text-sm font-bold bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl outline-none" value={language} onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}>
            <option value="en">English</option><option value="de">Deutsch</option><option value="fr">Français</option><option value="es">Español</option><option value="ar">العربية</option><option value="fa">فارسی</option>
          </select>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto relative scrollbar-hide">
        {step === MinerStep.SETUP && (
          <div className="h-full flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6 text-indigo-600"><ListTodo size={40} /></div>
            <h2 className="text-3xl font-bold text-slate-800 mb-2">{t('inventory')}</h2>
            <p className="text-slate-500 mb-8 max-w-md">{t('subtitle')}</p>
            <div className="flex items-center gap-6 mb-10 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <button onClick={() => setNumProcesses(Math.max(1, numProcesses - 1))} className="p-3 hover:bg-slate-100 rounded-xl transition-colors text-slate-600"><Minus size={24} /></button>
              <span className="text-4xl font-bold text-slate-800 w-12">{numProcesses}</span>
              <button onClick={() => setNumProcesses(Math.min(10, numProcesses + 1))} className="p-3 hover:bg-slate-100 rounded-xl transition-colors text-slate-600"><Plus size={24} /></button>
            </div>
            <div className="flex flex-col gap-3 w-full max-w-xs">
              <button onClick={handleStartConfig} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl">
                {t('configBtn')} <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}

        {step === MinerStep.INPUT && (
          <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
            <button onClick={() => setStep(MinerStep.SETUP)} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-medium mb-4"><ArrowLeft size={20} /> {t('backSetup')}</button>
            {inputs.map((val, idx) => (
              <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <label className="block text-sm font-bold text-slate-700 mb-3">{t('procLabel')}{idx + 1}</label>
                <textarea className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 min-h-[120px]" placeholder={t('procPlaceholder')} value={val} onChange={(e) => handleInputChange(idx, e.target.value)} />
              </div>
            ))}
            <div className="pt-4">
               {processError && (
                 <div className="mb-4 bg-red-50 p-4 rounded-xl border border-red-100 text-red-700 text-sm flex items-start gap-3">
                   <AlertTriangle className="shrink-0 mt-0.5" size={16} />
                   <div>
                     <p className="font-bold">{processError.message}</p>
                     <p className="opacity-80 text-xs mt-1">{processError.suggestion}</p>
                   </div>
                 </div>
               )}
               <button onClick={handleMineProcess} disabled={inputs.every(i => !i.trim())} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl disabled:opacity-50"><Sparkles size={20} /> {t('analyzeBtn', { n: numProcesses })}</button>
            </div>
          </div>
        )}

        {step === MinerStep.RESULT && (
          <div className="p-4 md:p-8 max-w-7xl mx-auto flex flex-col h-full min-h-0 pb-20">
            <div className="flex flex-wrap items-center justify-between mb-6 gap-3">
              <button onClick={() => setStep(MinerStep.INPUT)} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-medium"><ArrowLeft size={20} /> {t('backEdit')}</button>
              <div className="flex flex-wrap gap-2 items-center">
                <div className="relative" ref={exportOptionsRef}>
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button onClick={() => setShowExportOptions(!showExportOptions)} className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-white rounded-lg flex items-center gap-1.5 text-xs font-bold"><Settings2 size={16} /> {t('exportOptions')}</button>
                    <button onClick={() => handleExport('pdf')} className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-white rounded-lg flex items-center gap-1.5 text-xs font-bold"><FileDown size={16} /> PDF</button>
                  </div>
                  {showExportOptions && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 shadow-xl rounded-2xl z-50 p-4">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{t('selectScope')}</p>
                      <button onClick={() => setExportScope('booklet')} className={`w-full text-left p-2 rounded-xl text-xs font-medium mb-1 ${exportScope === 'booklet' ? 'bg-indigo-50 text-indigo-700' : ''}`}>{t('scopeBookletOnly')}</button>
                      <button onClick={() => setExportScope('full')} className={`w-full text-left p-2 rounded-xl text-xs font-medium ${exportScope === 'full' ? 'bg-indigo-50 text-indigo-700' : ''}`}>{t('scopeFullReport')}</button>
                    </div>
                  )}
                </div>
                <button onClick={() => setShowDiagramModal(true)} disabled={loading || !result || extractedMermaid.length === 0} className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl text-sm font-bold"><Workflow size={16} /> {t('viewXml')}</button>
                <button onClick={handleSaveToLibraryManual} className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-sm font-bold">{copied ? <Check size={16} /> : <Bookmark size={16} />} {t('saveLibrary')}</button>
                <button onClick={handleReadAloud} className="p-2 bg-slate-100 rounded-xl text-slate-600"><Volume2 size={20} /></button>
              </div>
            </div>

            <div className="sr-only pointer-events-none fixed left-[-9999px]">
               <div ref={fullReportCaptureRef} className="p-12 bg-white w-[1000px] text-slate-900">
                  <h1 className="text-3xl font-bold mb-4">Process Flow Architecture Report</h1>
                  <p className="text-slate-500 mb-8">Generated for {userProfile.name} • {userProfile.industry}</p>
                  <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 prose max-w-none prose-slate">{result}</div>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
               <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm h-[200px] overflow-hidden flex flex-col">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2"><Medal size={14} className="text-amber-500" /> Strategic Best Practices</h3>
                  <div className="flex-1 overflow-y-auto pr-1 space-y-3 scrollbar-hide">
                    {loadingPractices ? <div className="animate-pulse flex flex-col gap-2"><div className="h-3 bg-slate-100 rounded w-3/4"/><div className="h-3 bg-slate-100 rounded w-1/2"/></div> : 
                      errorPractices ? (
                        <div className="h-full flex flex-col items-center justify-center gap-2">
                           <p className="text-[10px] text-red-500 font-medium">{errorPractices}</p>
                           <button onClick={() => fetchBestPractices(result)} className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg hover:bg-slate-200 transition-colors"><RefreshCw size={10} /> {t('retry')}</button>
                        </div>
                      ) : bestPractices.length > 0 ? bestPractices.map((bp, i) => (
                      <div key={i} className="border-l-2 border-amber-300 pl-3">
                         <p className="text-[11px] font-bold text-slate-800">{bp.title}</p>
                         <p className="text-[10px] text-slate-600 leading-tight mt-0.5">{bp.description}</p>
                      </div>
                    )) : <div className="h-full flex items-center justify-center text-slate-300 text-[10px] italic">No recommendations found.</div>}
                  </div>
               </div>
               <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm h-[200px] overflow-hidden flex flex-col">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2"><Lightbulb size={14} className="text-indigo-500" /> AI Suggestions</h3>
                  <div className="flex-1 overflow-y-auto pr-1 space-y-2 scrollbar-hide">
                    {loadingSuggestions ? <div className="flex flex-col gap-2"><div className="h-10 bg-slate-100 rounded animate-pulse"/><div className="h-10 bg-slate-100 rounded animate-pulse"/></div> : 
                      errorSuggestions ? (
                        <div className="h-full flex flex-col items-center justify-center gap-2">
                           <p className="text-[10px] text-red-500 font-medium">{errorSuggestions}</p>
                           <button onClick={() => fetchSuggestions(result)} className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg hover:bg-slate-200 transition-colors"><RefreshCw size={10} /> {t('retry')}</button>
                        </div>
                      ) : suggestions.length > 0 ? suggestions.map(s => (
                      <button key={s.id} onClick={() => handleApplySuggestion(s)} className="w-full text-left bg-slate-50 p-2 rounded-lg text-[10px] font-medium hover:bg-indigo-50 transition-colors border border-slate-100">{s.title}</button>
                    )) : <div className="h-full flex items-center justify-center text-slate-300 text-[10px] italic">No suggestions available.</div>}
                  </div>
               </div>
               <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm h-[200px] overflow-hidden flex flex-col">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2"><ShieldCheck size={14} className="text-blue-500" /> APQC Grounding</h3>
                  <div className="flex-1 overflow-y-auto pr-1 scrollbar-hide">
                    {loadingGrounding ? <div className="animate-pulse flex flex-col gap-2"><div className="h-3 bg-slate-100 rounded"/><div className="h-3 bg-slate-100 rounded w-5/6"/></div> : 
                      errorGrounding ? (
                        <div className="h-full flex flex-col items-center justify-center gap-2">
                           <p className="text-[10px] text-red-500 font-medium">{errorGrounding}</p>
                           <button onClick={() => fetchAPQCGrounding(result)} className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg hover:bg-slate-200 transition-colors"><RefreshCw size={10} /> {t('retry')}</button>
                        </div>
                      ) : apqcGrounding ? <p className="text-[10px] text-slate-600 whitespace-pre-wrap leading-relaxed">{apqcGrounding.text}</p> : <div className="h-full flex items-center justify-center text-slate-300 text-[10px] italic">Grounding details unavailable.</div>}
                  </div>
               </div>
            </div>

            <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden relative min-h-[950px]">
              <div className="h-full overflow-y-auto p-8 md:p-12 prose max-w-none prose-slate">
                {loading ? <div className="h-full flex flex-col items-center justify-center space-y-4"><Loader2 className="animate-spin text-indigo-600" size={48} /><p className="text-slate-500 tracking-wider font-bold">{t('architecting')}</p></div> : <div ref={bookletContentRef} className="whitespace-pre-wrap font-serif text-lg leading-relaxed text-slate-800">{result}</div>}
              </div>
            </div>
          </div>
        )}

        {step === MinerStep.COMPARE && (
          <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
             <button onClick={() => setStep(MinerStep.SETUP)} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-medium"><ArrowLeft size={20} /> Back</button>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {bookletLibrary.map(b => (
                   <div key={b.id} onClick={() => handleEditBooklet(b)} className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-500 cursor-pointer shadow-sm transition-all group">
                      <h4 className="font-bold text-slate-800 group-hover:text-indigo-600 mb-1">{b.title}</h4>
                      <p className="text-xs text-slate-400">{new Date(b.timestamp).toLocaleDateString()}</p>
                   </div>
                ))}
             </div>
          </div>
        )}
      </div>

      {/* Flow Diagram Modal */}
      {showDiagramModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-slate-900 w-full max-w-[95vw] h-[90vh] rounded-[40px] shadow-2xl flex flex-col overflow-hidden border border-slate-800 animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-slate-800 flex items-center justify-between shrink-0">
               <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-indigo-600/20 rounded-2xl flex items-center justify-center text-indigo-400"><Workflow size={32} /></div>
                  <div><h3 className="text-white font-bold text-2xl">Visual Flow Diagram</h3><p className="text-slate-400 text-sm font-medium">BPMN-logic rendered via Mermaid.js</p></div>
               </div>
               <div className="flex items-center gap-3">
                  <button onClick={() => handleCopyXml(extractedMermaid[0])} className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl text-sm font-bold transition-all">
                    {xmlCopyState ? <Check size={18} className="text-green-400" /> : <Copy size={18} />} {t('copyXml')}
                  </button>
                  <button onClick={() => setShowDiagramModal(false)} className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-2xl transition-all"><X size={24} /></button>
               </div>
            </div>
            <div className="flex-1 overflow-hidden p-6 bg-slate-950 relative flex items-center justify-center">
               {extractedMermaid.length > 0 ? (
                 <MermaidDiagram code={extractedMermaid[0]} />
               ) : (
                 <div className="h-full flex flex-col items-center justify-center text-slate-600 italic gap-4">
                   <AlertTriangle size={64} className="opacity-20" />
                   <p className="text-lg font-bold">{t('noXml')}</p>
                 </div>
               )}
            </div>
            <div className="p-6 bg-slate-900 border-t border-slate-800 flex justify-between px-10 shrink-0 flex-wrap gap-4">
               <div className="flex items-center gap-2">
                 <button 
                    onClick={() => handleDownloadDiagram('svg')}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg"
                 >
                    <Download size={18} /> {t('exportSvg')}
                 </button>
                 <button 
                    onClick={() => handleDownloadDiagram('png')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-lg"
                 >
                    <ImageIcon size={18} /> {t('exportPngDiagram')}
                 </button>
                 <button 
                    onClick={() => handleDownloadDiagram('mmd')}
                    className="px-6 py-3 bg-slate-700 text-slate-200 rounded-2xl font-bold text-sm hover:bg-slate-600 transition-colors flex items-center gap-2 shadow-lg"
                 >
                    <FileCode size={18} /> {t('exportMmd')}
                 </button>
               </div>
               <button onClick={() => setShowDiagramModal(false)} className="px-8 py-3 bg-white text-slate-900 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-colors">Close Viewer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProcessMiner;