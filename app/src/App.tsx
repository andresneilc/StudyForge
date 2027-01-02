
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  BookOpen,
  FileText,
  Brain,
  Sparkles,
  Compass,
  Calendar,
  Plus,
  Trash2,
  Check,
  X,
  Upload,
  Volume2,
  Square,
  Mic,
  MicOff,
  RotateCcw,
  RotateCw,
  Wand2,
  Flame,
  AlertTriangle,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Folder,
  FolderOpen,
  FolderPlus,
  Sun,
  Moon,
  Send,
  Play,
  ExternalLink,
  Filter,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Bold,
  Italic,
  Heading2,
  List,
  Loader2,
  FileUp,
  BookmarkPlus,
  Shuffle,
  SlidersHorizontal,
  Timer,
  Pause,
  Coffee,
  Repeat,
  SkipForward,
  Bell,
  BellOff,
  Settings,
  Palette,
  Type,
  Cloud,
  CloudOff,
  Share2,
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
} from 'firebase/firestore';

// ============================================================================
// CLOUD & LOCAL PERSISTENCE INITIALIZATION
// ============================================================================
const firebaseConfig =
  typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
const firebaseApp = firebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = firebaseApp ? getAuth(firebaseApp) : null;
const db = firebaseApp ? getFirestore(firebaseApp) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const LOCAL_STORAGE_KEY = 'studyforge_workspace_v1';

function readLocalWorkspace() {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      window.localStorage.getItem(LOCAL_STORAGE_KEY) ||
      window.localStorage.getItem(`studyforge_workspace_${appId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeLocalWorkspace(data) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('Local save failed:', err);
    return false;
  }
}

// ============================================================================
// CONSTANTS & THEME PALETTES
// ============================================================================
const MASTERY_HIDE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const STALE_DAYS_MS = 4 * 24 * 60 * 60 * 1000; // 4 days

const TIMER_CHIMES = [
  { id: 'soft-chime', label: 'Soft Chime (Gentle Triad)' },
  { id: 'zen-bell', label: 'Zen Bell (Resonant Bowl)' },
  { id: 'marimba', label: 'Wood Marimba (Crisp Taps)' },
  { id: 'warm-chord', label: 'Warm Chord (Soft Swell)' },
  { id: 'bright-arpeggio', label: 'Bright Arpeggio (Upbeat)' },
  { id: 'digital-beep', label: 'Classic Digital (Watch Beep)' },
];

const ACCENTS = [
  { id: 'terracotta', name: 'Terracotta', hex: '#C85A32', soft: 'rgba(200, 90, 50, 0.12)' },
  { id: 'forest', name: 'Forest', hex: '#2E7D5B', soft: 'rgba(46, 125, 91, 0.12)' },
  { id: 'cobalt', name: 'Cobalt', hex: '#2F5FA7', soft: 'rgba(47, 95, 167, 0.12)' },
  { id: 'plum', name: 'Plum', hex: '#7A428A', soft: 'rgba(122, 66, 138, 0.12)' },
  { id: 'ochre', name: 'Ochre', hex: '#B57B1E', soft: 'rgba(181, 123, 30, 0.12)' },
  { id: 'crimson', name: 'Crimson', hex: '#BE123C', soft: 'rgba(190, 18, 60, 0.12)' },
  { id: 'teal', name: 'Teal', hex: '#0D9488', soft: 'rgba(13, 148, 136, 0.12)' },
  { id: 'indigo', name: 'Indigo', hex: '#4F46E5', soft: 'rgba(79, 70, 229, 0.12)' },
];

const GRADIENT_PRESETS = [
  { id: 'aurora', name: 'Aurora', colors: ['#06B6D4', '#8B5CF6', '#10B981'] },
  { id: 'sunset', name: 'Sunset Prism', colors: ['#F97316', '#EC4899', '#8B5CF6'] },
  { id: 'synthwave', name: 'Synthwave', colors: ['#EC4899', '#6366F1', '#06B6D4'] },
  { id: 'oceanic', name: 'Oceanic', colors: ['#2563EB', '#0EA5E9', '#14B8A6'] },
  { id: 'berry', name: 'Berry Pop', colors: ['#E11D48', '#A855F7', '#3B82F6'] },
  { id: 'citrus', name: 'Citrus Glow', colors: ['#F59E0B', '#EF4444', '#EC4899'] },
];

const THEME_PRESETS = [
  {
    id: 'warm-paper',
    name: 'Warm Paper',
    badge: 'Classic Light',
    isDark: false,
    multicolor: false,
    bg: '#F6F4EF',
    surface: '#FFFFFF',
    surfaceAlt: '#F0ECE3',
    border: '#E2DDD2',
    text: '#1F1D1A',
    muted: '#6B655C',
    accentMode: 'solid',
    accentHex: '#C85A32',
    gradientColors: ['#C85A32', '#D97706', '#B45309'],
    ambientGlow: 'none',
  },
  {
    id: 'midnight-ink',
    name: 'Midnight Ink',
    badge: 'Classic Dark',
    isDark: true,
    multicolor: false,
    bg: '#151412',
    surface: '#1E1C19',
    surfaceAlt: '#272420',
    border: '#34302A',
    text: '#F2EFE9',
    muted: '#A39B8F',
    accentMode: 'solid',
    accentHex: '#C85A32',
    gradientColors: ['#C85A32', '#D97706', '#B45309'],
    ambientGlow: 'none',
  },
  {
    id: 'aurora-borealis',
    name: 'Aurora Borealis',
    badge: 'Multicolor Dark',
    isDark: true,
    multicolor: true,
    bg: '#0C111C',
    surface: '#131B2B',
    surfaceAlt: '#1A2438',
    border: '#273552',
    text: '#EDF4FF',
    muted: '#94A6C4',
    accentMode: 'gradient',
    accentHex: '#06B6D4',
    gradientColors: ['#06B6D4', '#8B5CF6', '#10B981'],
    ambientGlow:
      'radial-gradient(circle at 12% 0%, rgba(6, 182, 212, 0.16), transparent 42%), radial-gradient(circle at 88% 4%, rgba(139, 92, 246, 0.16), transparent 42%), radial-gradient(circle at 50% 100%, rgba(16, 185, 129, 0.10), transparent 45%)',
  },
  {
    id: 'sunset-prism',
    name: 'Sunset Prism',
    badge: 'Multicolor Light',
    isDark: false,
    multicolor: true,
    bg: '#FFF6F1',
    surface: '#FFFFFF',
    surfaceAlt: '#FDECE4',
    border: '#F2D5C9',
    text: '#261918',
    muted: '#7B5E5B',
    accentMode: 'gradient',
    accentHex: '#EC4899',
    gradientColors: ['#F97316', '#EC4899', '#8B5CF6'],
    ambientGlow:
      'radial-gradient(circle at 10% 0%, rgba(249, 115, 22, 0.14), transparent 42%), radial-gradient(circle at 90% 0%, rgba(236, 72, 153, 0.13), transparent 42%), radial-gradient(circle at 55% 100%, rgba(139, 92, 246, 0.09), transparent 45%)',
  },
  {
    id: 'cyber-synthwave',
    name: 'Cyber Synthwave',
    badge: 'Multicolor Neon',
    isDark: true,
    multicolor: true,
    bg: '#120D1D',
    surface: '#1C142B',
    surfaceAlt: '#261B3A',
    border: '#3C2B59',
    text: '#F7EEFF',
    muted: '#B59ED1',
    accentMode: 'gradient',
    accentHex: '#EC4899',
    gradientColors: ['#EC4899', '#6366F1', '#06B6D4'],
    ambientGlow:
      'radial-gradient(circle at 15% 0%, rgba(236, 72, 153, 0.18), transparent 40%), radial-gradient(circle at 85% 5%, rgba(6, 182, 212, 0.16), transparent 42%)',
  },
  {
    id: 'nordic-frost',
    name: 'Nordic Frost',
    badge: 'Multicolor Cool',
    isDark: false,
    multicolor: true,
    bg: '#F0F6FC',
    surface: '#FFFFFF',
    surfaceAlt: '#E4EEF8',
    border: '#CEDEEB',
    text: '#132234',
    muted: '#5A718A',
    accentMode: 'gradient',
    accentHex: '#2563EB',
    gradientColors: ['#2563EB', '#0EA5E9', '#14B8A6'],
    ambientGlow:
      'radial-gradient(circle at 18% 0%, rgba(37, 99, 235, 0.12), transparent 40%), radial-gradient(circle at 86% 0%, rgba(20, 184, 166, 0.12), transparent 42%)',
  },
  {
    id: 'botanical-matcha',
    name: 'Botanical Matcha',
    badge: 'Calm Light',
    isDark: false,
    multicolor: false,
    bg: '#F1F5EE',
    surface: '#FCFDFB',
    surfaceAlt: '#E5EDE0',
    border: '#CFDDC7',
    text: '#1B271D',
    muted: '#5A6D5C',
    accentMode: 'solid',
    accentHex: '#2E7D5B',
    gradientColors: ['#2E7D5B', '#65A30D', '#0D9488'],
    ambientGlow:
      'radial-gradient(circle at 85% 0%, rgba(46, 125, 91, 0.10), transparent 40%)',
  },
  {
    id: 'espresso-library',
    name: 'Espresso Library',
    badge: 'Dark Academia',
    isDark: true,
    multicolor: false,
    bg: '#181210',
    surface: '#231A17',
    surfaceAlt: '#2E231F',
    border: '#42332D',
    text: '#F5EAE2',
    muted: '#B59E92',
    accentMode: 'solid',
    accentHex: '#C58B37',
    gradientColors: ['#C58B37', '#B45309', '#991B1B'],
    ambientGlow:
      'radial-gradient(circle at 15% 0%, rgba(197, 139, 55, 0.12), transparent 42%)',
  },
];

function hexToRgba(hex = '#C85A32', alpha = 0.14) {
  const clean = String(hex || '').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return `rgba(200, 90, 50, ${alpha})`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'have', 'are', 'was', 'were',
  'been', 'being', 'will', 'would', 'could', 'should', 'into', 'onto', 'over', 'under',
  'about', 'above', 'below', 'between', 'through', 'during', 'before', 'after', 'while',
  'where', 'when', 'which', 'what', 'whose', 'whom', 'their', 'there', 'these', 'those',
  'them', 'they', 'then', 'than', 'also', 'just', 'only', 'very', 'more', 'most', 'some',
  'such', 'each', 'other', 'both', 'many', 'much', 'does', 'doing', 'done', 'make', 'made',
  'used', 'uses', 'using', 'called', 'known', 'because', 'since', 'until', 'without',
  'within', 'across', 'along', 'around', 'your', 'ours', 'mine', 'itself', 'himself',
  'herself', 'themselves', 'true', 'false', 'following', 'statement', 'concept',
]);

const META_NOTE_LABELS = new Set([
  'example', 'examples', 'note', 'notes', 'tip', 'tips', 'summary', 'important',
  'definition', 'definitions', 'key point', 'key points', 'takeaway', 'takeaways',
  'warning', 'remember', 'overview', 'details', 'detail', 'fact', 'facts', 'source',
]);

const STARTER_FOLDERS = [
  { id: 'folder-ap-bio', name: 'AP Biology' },
];

const STARTER_NOTEBOOKS = [
  {
    id: 'nb-ap-bio',
    title: 'Cell Cycle & Mitosis',
    subject: 'AP Biology',
    folderId: 'folder-ap-bio',
    updatedAt: Date.now() - 3600 * 1000,
    notesHtml: `<h2>Interphase &amp; Preparation</h2>
<ul>
  <li><strong>G1 Phase:</strong> Primary cell growth phase where organelles duplicate and the cell verifies nutrient availability and DNA integrity before committing to division.</li>
  <li><strong>S Phase:</strong> DNA synthesis occurs, replicating every chromosome into two identical sister chromatids joined at the centromere.</li>
  <li><strong>G2 Phase:</strong> Final growth and protein synthesis stage where the cell checks replicated DNA for errors and prepares spindle components.</li>
  <li><strong>G1 Checkpoint:</strong> Major restriction point assessing cell size, growth signals, and undamaged DNA; cells that fail may enter quiescent G0.</li>
</ul>
<h2>Mitosis (M Phase) &amp; Cytokinesis</h2>
<ul>
  <li><strong>Prophase:</strong> Chromatin condenses into tightly packed visible chromosomes while the mitotic spindle begins forming from centrosomes.</li>
  <li><strong>Metaphase:</strong> Spindle fibers align sister chromatids along the cell equator known as the metaphase plate.</li>
  <li><strong>Anaphase:</strong> Cohesin proteins cleave and spindle fibers shorten, pulling separated sister chromatids to opposite poles of the cell.</li>
  <li><strong>Telophase:</strong> Nuclear envelopes re-form around the two separated chromosome sets and chromatin decondenses back into threadlike form.</li>
  <li><strong>Cytokinesis:</strong> Physical division of the cytoplasm—animal cells pinch inward via a cleavage furrow, whereas plant cells construct a cell plate.</li>
  <li><strong>M-Phase Checkpoint:</strong> Spindle assembly checkpoint confirming that every kinetochore is properly attached to spindle microtubules before anaphase begins.</li>
</ul>`,
    sources: [
      {
        id: 'src-bio-1',
        name: 'Campbell_Ch12_Summary.txt',
        fileType: 'TXT',
        addedAt: Date.now() - 86400 * 1000,
        content:
          'Cyclin-Dependent Kinases (CDKs): Regulatory enzymes that remain inactive until bound to oscillating cyclin proteins, driving transitions across cell cycle checkpoints.\nMPF (Maturation-Promoting Factor): A cyclin-CDK complex that triggers entry into M phase by phosphorylating nuclear envelope proteins.\nDensity-Dependent Inhibition: Crowded normal cells stop dividing when they contact neighboring cells, a control mechanism often lost in cancer cells.',
      },
    ],
    questions: [],
    refQuizText: '',
    conceptStats: {
      'anaphase': {
        attempts: 3,
        correct: 1,
        wrong: 2,
        blindSpots: 1,
        luckyGuesses: 0,
        confidentCorrect: 0,
        lastPracticed: Date.now() - 2 * 3600 * 1000,
        hiddenUntil: 0,
      },
      'm phase checkpoint': {
        attempts: 2,
        correct: 0,
        wrong: 2,
        blindSpots: 1,
        luckyGuesses: 0,
        confidentCorrect: 0,
        lastPracticed: Date.now() - 5 * 3600 * 1000,
        hiddenUntil: 0,
      },
      'metaphase': {
        attempts: 2,
        correct: 1,
        wrong: 1,
        blindSpots: 0,
        luckyGuesses: 1,
        confidentCorrect: 0,
        lastPracticed: Date.now() - 5 * 86400 * 1000,
        hiddenUntil: 0,
      },
      'g1 phase': {
        attempts: 3,
        correct: 3,
        wrong: 0,
        blindSpots: 0,
        luckyGuesses: 0,
        confidentCorrect: 3,
        lastPracticed: Date.now() - 6 * 3600 * 1000,
        hiddenUntil: 0,
      },
      'cytokinesis': {
        attempts: 2,
        correct: 2,
        wrong: 0,
        blindSpots: 0,
        luckyGuesses: 0,
        confidentCorrect: 2,
        lastPracticed: Date.now() - 12 * 3600 * 1000,
        hiddenUntil: 0,
      },
    },
  },
];

const STARTER_EXAMS = [
  {
    id: 'ex-1',
    title: 'AP Biology Unit 4 Exam',
    subject: 'AP Biology',
    date: new Date(Date.now() + 4 * 86400 * 1000).toISOString().slice(0, 10),
    notebookId: 'nb-ap-bio',
    tasks: [
      { id: 't-1', label: 'Review red/amber heatmap lines in Cell Cycle notes', done: false },
      { id: 't-2', label: 'Complete 1 confidence-calibrated practice quiz', done: false },
      { id: 't-3', label: 'Pass a 60s Reverse-Feynman voice defense on Mitosis', done: false },
    ],
  },
];

// ============================================================================
// TEXT, HTML, & CONCEPT PARSING HELPERS
// ============================================================================
function escapeHtmlText(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHtml(html = '') {
  if (!html) return '';
  if (typeof document !== 'undefined') {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html)
      .replace(/<\/(p|div|li|h[1-6]|tr|blockquote|pre)>/gi, '</$1> ')
      .replace(/<br\s*\/?>/gi, ' ');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }
  return String(html)
    .replace(/<\/(p|div|li|h[1-6]|tr|blockquote|pre)>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeNoteHtml(html = '') {
  if (typeof document === 'undefined') return html;
  const root = document.createElement('div');
  root.innerHTML = html;
  root.querySelectorAll('script, style, iframe, object, embed').forEach((el) => el.remove());
  root.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      if (attr.name.toLowerCase().startsWith('on')) el.removeAttribute(attr.name);
    });
  });
  return root.innerHTML;
}

function normalizeConceptKey(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function extractMeaningfulKeywords(text = '') {
  return Array.from(
    new Set(
      normalizeConceptKey(text)
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
    )
  );
}

function shuffleArray(arr = []) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function splitSentencesSafely(text = '') {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const protectedText = clean
    .replace(/\b(e\.g|i\.e|etc|vs|dr|mr|mrs|ms|prof|fig|approx|no|st|jr|sr)\./gi, '$1__DOT__')
    .replace(/(\d)\.(\d)/g, '$1__DOT__$2');
  const rawParts = protectedText.match(/[^.!?]+(?:[.!?]+|$)/g) || [protectedText];
  return rawParts
    .map((p) => p.replace(/__DOT__/g, '.').trim())
    .filter(Boolean);
}

function stripBulletPrefix(line = '') {
  return String(line || '')
    .replace(/^\s*(?:[-*•▪▫◦‣⁃–—]+|\d+[.)]|[a-zA-Z][.)])\s+/, '')
    .trim();
}

function isLikelySectionHeading(line = '') {
  const clean = stripBulletPrefix(line).trim();
  if (!clean || clean.length < 3 || clean.length > 68) return false;
  if (/[.!?]$/.test(clean)) return false;
  const words = clean.split(/\s+/);
  if (words.length > 9) return false;
  if (/^https?:\/\//i.test(clean)) return false;
  if (/^[A-Z0-9\s/&()-]+$/.test(clean) && /[A-Z]{2,}/.test(clean)) return true;
  if (/:$/.test(clean) && words.length <= 6) return true;
  if (/^(chapter|unit|section|part|topic|lesson|definitions?|overview|summary|review)\b/i.test(clean)) {
    return true;
  }
  return false;
}

function parseExplicitTermDef(text = '') {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean || /^https?:\/\//i.test(clean)) return null;

  const colonIdx = clean.indexOf(':');
  if (colonIdx > 1 && colonIdx <= 64) {
    const term = clean.slice(0, colonIdx).trim();
    const def = clean.slice(colonIdx + 1).trim();
    if (
      term.length >= 2 &&
      def.length >= 4 &&
      !/^https?$/i.test(term) &&
      !/^\d{1,2}$/.test(term) &&
      term.split(/\s+/).length <= 8
    ) {
      return { term, def, sep: ':' };
    }
  }

  const sepMatch = clean.match(/^([^—–=\-]{2,56}?)\s+(?:—|–|=|-)\s+(.{6,})$/);
  if (sepMatch) {
    const term = sepMatch[1].trim();
    const def = sepMatch[2].trim();
    if (term.split(/\s+/).length <= 7 && !/[.!?]$/.test(term)) {
      return { term, def, sep: '—' };
    }
  }

  return null;
}

function findProseFocusTerm(sentence = '') {
  const clean = String(sentence || '').replace(/\s+/g, ' ').trim();
  if (clean.length < 18 || clean.length > 260) return null;
  const match = clean.match(
    /^(?:(?:The|A|An)\s+)?([A-Z0-9][A-Za-z0-9/\-()']*(?:\s+[A-Za-z0-9/\-()']+){0,4})\s+(?:is|are|refers to|means|describes|occurs when|involves|represents|consists of|can be defined as)\b/
  );
  if (!match) return null;
  const candidate = match[1].trim();
  const key = normalizeConceptKey(candidate);
  if (
    candidate.length < 3 ||
    candidate.length > 48 ||
    META_NOTE_LABELS.has(key) ||
    /^(it|this|that|these|those|they|there|here|which|what|who)$/i.test(candidate)
  ) {
    return null;
  }
  return candidate;
}

function extractLeadingTermPrefix(text = '') {
  const explicit = parseExplicitTermDef(text);
  return explicit ? explicit.term : '';
}

function getDaysUntilExam(dateStr = '') {
  if (!dateStr) return null;
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((parsed.getTime() - today.getTime()) / 86400000));
}

function extractNoteBlocks(notesHtml = '') {
  if (!notesHtml || typeof document === 'undefined') return [];
  const root = document.createElement('div');
  root.innerHTML = notesHtml;

  const blocks = [];
  const BLOCK_TAGS = new Set([
    'P', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'PRE', 'TR',
  ]);

  const getDirectTextAndStrong = (el) => {
    let firstStrong = '';
    const parts = [];
    const walk = (node) => {
      if (node.nodeType === 3) {
        parts.push(node.nodeValue || '');
        return;
      }
      if (node.nodeType !== 1) return;
      const tag = node.tagName.toUpperCase();
      if (tag === 'UL' || tag === 'OL') return;
      if (tag === 'BR') {
        parts.push('\n');
        return;
      }
      if ((tag === 'STRONG' || tag === 'B') && !firstStrong) {
        const sTxt = (node.textContent || '').replace(/\s+/g, ' ').replace(/:$/, '').trim();
        if (sTxt.length >= 2 && sTxt.length <= 60) firstStrong = sTxt;
      }
      Array.from(node.childNodes).forEach(walk);
    };
    Array.from(el.childNodes).forEach(walk);
    return { raw: parts.join(''), firstStrong };
  };

  const visit = (node) => {
    if (node.nodeType === 3) {
      const txt = (node.nodeValue || '').replace(/\s+/g, ' ').trim();
      if (txt) {
        blocks.push({ text: txt, isHeading: false, firstStrong: '', tag: 'TEXT' });
      }
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toUpperCase();

    if (tag === 'UL' || tag === 'OL' || tag === 'TABLE' || tag === 'TBODY' || tag === 'THEAD') {
      Array.from(node.childNodes).forEach(visit);
      return;
    }

    if (BLOCK_TAGS.has(tag)) {
      const hasChildBlock = Array.from(node.children).some((c) => {
        const ct = c.tagName.toUpperCase();
        return BLOCK_TAGS.has(ct) || ct === 'UL' || ct === 'OL';
      });

      if (tag === 'LI') {
        const { raw, firstStrong } = getDirectTextAndStrong(node);
        raw
          .split(/\n+/)
          .map((l) => l.replace(/\s+/g, ' ').trim())
          .filter(Boolean)
          .forEach((line, idx) => {
            blocks.push({
              text: line,
              isHeading: false,
              firstStrong: idx === 0 ? firstStrong : '',
              tag: 'LI',
            });
          });
        Array.from(node.children).forEach((c) => {
          const ct = c.tagName.toUpperCase();
          if (ct === 'UL' || ct === 'OL') visit(c);
        });
        return;
      }

      if (hasChildBlock && (tag === 'DIV' || tag === 'BLOCKQUOTE')) {
        Array.from(node.childNodes).forEach(visit);
        return;
      }

      const { raw, firstStrong } = getDirectTextAndStrong(node);
      raw
        .split(/\n+/)
        .map((l) => l.replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .forEach((line, idx) => {
          blocks.push({
            text: line,
            isHeading: /^H[1-6]$/.test(tag),
            firstStrong: idx === 0 ? firstStrong : '',
            tag,
          });
        });
      return;
    }

    const hasNestedBlocks = node.querySelector && node.querySelector('p,div,ul,ol,li,h1,h2,h3,h4,h5,h6');
    if (hasNestedBlocks) {
      Array.from(node.childNodes).forEach(visit);
    } else {
      const txt = (node.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt) {
        blocks.push({
          text: txt,
          isHeading: false,
          firstStrong: tag === 'STRONG' || tag === 'B' ? txt.replace(/:$/, '') : '',
          tag,
        });
      }
    }
  };

  Array.from(root.childNodes).forEach(visit);
  return blocks;
}

// ============================================================================
// LIVING WEAKNESS HEATMAP ENGINE (STRICT QUIZ-ONLY MATCHING)
// ============================================================================
function evaluateConceptHeat(stat, now = Date.now()) {
  if (!stat || !stat.attempts || stat.attempts <= 0) return null;

  const blindSpots = stat.blindSpots || 0;
  const wrong = stat.wrong || 0;
  const correct = stat.correct || 0;
  const luckyGuesses = stat.luckyGuesses || 0;
  const confidentCorrect = stat.confidentCorrect || 0;
  const isStale = Boolean(stat.lastPracticed && now - stat.lastPracticed >= STALE_DAYS_MS);

  if (blindSpots > 0 || wrong >= 2 || (wrong > 0 && correct === 0)) {
    return {
      level: 'red',
      label: blindSpots > 0 ? 'Blind Spot' : 'Weak Spot',
      reason:
        blindSpots > 0
          ? 'Dangerous Blind Spot (Locked In + Wrong)'
          : `Missed ${wrong}x in quiz practice`,
    };
  }

  if (luckyGuesses > 0 || wrong > 0 || (isStale && confidentCorrect < 2)) {
    return {
      level: 'amber',
      label: luckyGuesses > 0 ? 'Lucky Guess' : isStale ? 'Stale (4d+)' : 'Shaky',
      reason:
        luckyGuesses > 0
          ? 'Lucky Guess — review to lock in'
          : isStale
          ? 'Not practiced in 4+ days'
          : 'Mixed accuracy — needs another pass',
    };
  }

  if (confidentCorrect >= 1 || (correct >= 1 && wrong === 0)) {
    return {
      level: 'green',
      label: 'Mastered',
      reason: `Answered confidently ${confidentCorrect || correct}x`,
    };
  }

  return null;
}

function matchBlockHeat(blockText = '', conceptStats = {}, isHeading = false) {
  const clean = String(blockText || '').replace(/\s+/g, ' ').trim();
  if (!clean || !conceptStats) return null;

  const activeEntries = Object.entries(conceptStats).filter(
    ([k, st]) => k && st && st.attempts > 0
  );
  if (activeEntries.length === 0) return null;

  if (isHeading) {
    const headingKey = normalizeConceptKey(clean);
    const stat = conceptStats[headingKey];
    const heat = evaluateConceptHeat(stat);
    return heat ? { termKey: headingKey, termDisplay: clean, heat } : null;
  }

  const leadingTerm = extractLeadingTermPrefix(clean);
  if (leadingTerm) {
    const leadingKey = normalizeConceptKey(leadingTerm);
    const stat = conceptStats[leadingKey];
    const heat = evaluateConceptHeat(stat);
    return heat ? { termKey: leadingKey, termDisplay: leadingTerm, heat } : null;
  }

  const fullKey = normalizeConceptKey(clean);
  if (conceptStats[fullKey]) {
    const heat = evaluateConceptHeat(conceptStats[fullKey]);
    if (heat) return { termKey: fullKey, termDisplay: clean.slice(0, 60), heat };
  }

  const proseFocus = findProseFocusTerm(clean);
  if (proseFocus) {
    const focusKey = normalizeConceptKey(proseFocus);
    if (conceptStats[focusKey]) {
      const heat = evaluateConceptHeat(conceptStats[focusKey]);
      if (heat) return { termKey: focusKey, termDisplay: proseFocus, heat };
    }
  }

  return null;
}

function analyzeNotesHeatmap(notesHtml = '', conceptStats = {}) {
  const counts = { red: 0, amber: 0, green: 0 };
  const weakItems = [];
  if (!notesHtml || !conceptStats) return { counts, weakItems };

  const hasStats = Object.values(conceptStats).some((st) => st && st.attempts > 0);
  if (!hasStats) return { counts, weakItems };

  const blocks = extractNoteBlocks(notesHtml);
  blocks.forEach((block, idx) => {
    const match = matchBlockHeat(block.text, conceptStats, block.isHeading);
    if (!match) return;
    counts[match.heat.level] += 1;
    if (match.heat.level === 'red' || match.heat.level === 'amber') {
      weakItems.push({
        id: `weak-${idx}-${match.termKey}`,
        term: match.termDisplay,
        text: block.text,
        level: match.heat.level,
        label: match.heat.label,
        reason: match.heat.reason,
      });
    }
  });

  weakItems.sort((a, b) => (a.level === 'red' ? 0 : 1) - (b.level === 'red' ? 0 : 1));
  return { counts, weakItems };
}

function applyLiveHeatmapToEditor(editorEl, conceptStats = {}) {
  if (!editorEl) return;

  editorEl.querySelectorAll('[data-heat]').forEach((el) => {
    el.removeAttribute('data-heat');
    el.removeAttribute('title');
  });

  const hasStats = Object.values(conceptStats || {}).some((st) => st && st.attempts > 0);
  if (!hasStats) return;

  const getDirectBlockText = (el) => {
    const parts = [];
    const walk = (n) => {
      if (n.nodeType === 3) {
        parts.push(n.nodeValue || '');
      } else if (n.nodeType === 1) {
        const t = n.tagName.toUpperCase();
        if (t === 'UL' || t === 'OL') return;
        Array.from(n.childNodes).forEach(walk);
      }
    };
    Array.from(el.childNodes).forEach(walk);
    return parts.join('').replace(/\s+/g, ' ').trim();
  };

  const candidates = editorEl.querySelectorAll('li, p, div, h1, h2, h3, h4, blockquote');
  candidates.forEach((el) => {
    const tag = el.tagName.toUpperCase();
    if (tag === 'DIV' && el.querySelector('p, div, ul, ol, li, h1, h2, h3, h4')) return;

    const text = getDirectBlockText(el);
    if (!text) return;

    const match = matchBlockHeat(text, conceptStats, /^H[1-6]$/.test(tag));
    if (match) {
      el.setAttribute('data-heat', match.heat.level);
      el.setAttribute('title', `${match.heat.label}: ${match.heat.reason}`);
    }
  });
}

function resolveQuestionConceptKey(q, notebook) {
  if (!q) return '';
  const direct = normalizeConceptKey(q.concept || '');
  if (direct && !/point \d+$/.test(direct)) return direct;

  const pairs = extractTermPairs(
    notebook?.notesHtml || '',
    notebook?.title || '',
    notebook?.sources || []
  );
  const ansNorm = normalizeConceptKey(q.correctAnswer || '');
  const found = pairs.find(
    (p) =>
      normalizeConceptKey(p.front) === ansNorm ||
      normalizeConceptKey(p.concept) === ansNorm
  );
  if (found) return normalizeConceptKey(found.concept || found.front);
  return ansNorm || direct;
}

// ============================================================================
// INTENT- & SPELLING-PRESERVING GRAMMAR + AUTO-ORGANIZE ENGINE (FALLBACK)
// ============================================================================
function fixGrammarPreservingSpelling(rawText = '') {
  let text = String(rawText || '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return '';

  const masks = [];
  const maskToken = (match) => {
    const id = `__MASK_${masks.length}__`;
    masks.push(match);
    return id;
  };
  text = text.replace(/https?:\/\/\S+/gi, maskToken);
  text = text.replace(/\b(?:mRNA|tRNA|rRNA|cDNA|pH|pKa|kDa|ATP|ADP|NADH|DNA|RNA|CO2|H2O|O2)\b/g, maskToken);
  text = text.replace(/\b\d+\.\d+\b/g, maskToken);
  text = text.replace(/\b\d{1,2}:\d{2}\b/g, maskToken);
  text = text.replace(/\.{3}/g, maskToken);

  text = text.replace(/\s+([,.;!?])/g, '$1');
  text = text.replace(/([,;!?])(?=[A-Za-z])/g, '$1 ');
  text = text.replace(/([!?.,])\1+/g, '$1');

  const contractions = [
    [/\bdont\b/gi, "don't"],
    [/\bdoesnt\b/gi, "doesn't"],
    [/\bdidnt\b/gi, "didn't"],
    [/\bcant\b/gi, "can't"],
    [/\bwont\b/gi, "won't"],
    [/\bisnt\b/gi, "isn't"],
    [/\barent\b/gi, "aren't"],
    [/\bwasnt\b/gi, "wasn't"],
    [/\bwerent\b/gi, "weren't"],
    [/\bhasnt\b/gi, "hasn't"],
    [/\bhavent\b/gi, "haven't"],
    [/\bhadnt\b/gi, "hadn't"],
    [/\bwouldnt\b/gi, "wouldn't"],
    [/\bcouldnt\b/gi, "couldn't"],
    [/\bshouldnt\b/gi, "shouldn't"],
    [/\bthats\b/gi, "that's"],
    [/\bwhats\b/gi, "what's"],
    [/\btheres\b/gi, "there's"],
  ];
  contractions.forEach(([regex, replacement]) => {
    text = text.replace(regex, (m) =>
      m[0] === m[0].toUpperCase()
        ? replacement[0].toUpperCase() + replacement.slice(1)
        : replacement
    );
  });

  text = text.replace(/\b(the|a|an|is|are|was|were|to|of|in|on|for|and|or|that|with)\s+\1\b/gi, '$1');
  text = text.replace(/(^|\s)i(\s|['’](?:m|ve|ll|d)\b)/g, '$1I$2');

  text = text.replace(/\b(a)\s+([aeiou][a-z]{2,})\b/gi, (m, art, word) => {
    if (/^(uni|use|usu|one|onc|eur|ubo)/i.test(word)) return m;
    return `${art === 'A' ? 'An' : 'an'} ${word}`;
  });

  text = text.replace(/^([a-z])/, (c) => c.toUpperCase());
  text = text.replace(/([.!?]\s+)([a-z])/g, (_, lead, c) => `${lead}${c.toUpperCase()}`);
  text = text.replace(/__MASK_(\d+)__/g, (_, idx) => masks[Number(idx)] || '');

  const wordCount = text.split(/\s+/).length;
  const looksLikeEquation = /[=<>±∑∫]/.test(text) && wordCount <= 6;
  if (
    wordCount >= 6 &&
    !looksLikeEquation &&
    !/[.!?:;)]$/.test(text) &&
    !/^https?:\/\//i.test(text)
  ) {
    text = `${text}.`;
  }

  return text;
}

function autoOrganizeNotesHtml(rawHtml = '') {
  if (!rawHtml || typeof document === 'undefined') {
    return { html: rawHtml, sectionsCount: 0, termsCount: 0, linesProcessed: 0 };
  }

  const root = document.createElement('div');
  root.innerHTML = rawHtml;

  const items = [];
  const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'PRE', 'TR']);

  const extractDirectText = (el) => {
    const chunks = [];
    const walk = (n) => {
      if (n.nodeType === 3) {
        chunks.push(n.nodeValue || '');
      } else if (n.nodeType === 1) {
        const t = n.tagName.toUpperCase();
        if (t === 'UL' || t === 'OL') return;
        if (t === 'BR') {
          chunks.push('\n');
          return;
        }
        Array.from(n.childNodes).forEach(walk);
      }
    };
    Array.from(el.childNodes).forEach(walk);
    return chunks.join('');
  };

  const getIndentLevel = (el, baseDepth) => {
    let extra = 0;
    const aria = el.getAttribute?.('aria-level');
    if (aria && !Number.isNaN(Number(aria))) {
      return Math.max(0, Number(aria) - 1);
    }
    const cls = el.className || '';
    const qlMatch = String(cls).match(/ql-indent-(\d+)/);
    if (qlMatch) extra += Number(qlMatch[1]);
    const ml = el.style?.marginLeft || el.style?.paddingLeft || '';
    const pxMatch = ml.match(/(\d+(?:\.\d+)?)px/);
    if (pxMatch) extra += Math.floor(Number(pxMatch[1]) / 24);
    return baseDepth + extra;
  };

  const walkDom = (node, listDepth = 0) => {
    if (node.nodeType === 3) {
      const lines = (node.nodeValue || '').split(/\r?\n/);
      lines.forEach((rawLine) => {
        if (!rawLine.trim()) return;
        const leadingSpaces = (rawLine.match(/^[\s\u00A0]+/)?.[0] || '').replace(/\t/g, '  ').length;
        const depth = listDepth + Math.floor(leadingSpaces / 2);
        items.push({
          text: stripBulletPrefix(rawLine.replace(/\u00A0/g, ' ').trim()),
          depth,
          isHeading: false,
          fromList: /^\s*[-*•▪▫◦‣⁃–—]/.test(rawLine),
        });
      });
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toUpperCase();

    if (tag === 'UL' || tag === 'OL') {
      Array.from(node.children).forEach((child) => walkDom(child, listDepth + 1));
      return;
    }

    if (tag === 'LI') {
      const depth = getIndentLevel(node, Math.max(0, listDepth - 1));
      const direct = extractDirectText(node);
      direct
        .split(/\n+/)
        .map((l) => stripBulletPrefix(l.replace(/\u00A0/g, ' ').trim()))
        .filter(Boolean)
        .forEach((line) => {
          items.push({ text: line, depth, isHeading: false, fromList: true });
        });
      Array.from(node.children).forEach((c) => {
        const ct = c.tagName.toUpperCase();
        if (ct === 'UL' || ct === 'OL') walkDom(c, depth + 2);
      });
      return;
    }

    if (BLOCK_TAGS.has(tag)) {
      const hasNestedBlock = Array.from(node.children).some((c) => {
        const ct = c.tagName.toUpperCase();
        return BLOCK_TAGS.has(ct) || ct === 'UL' || ct === 'OL' || ct === 'LI';
      });
      if (hasNestedBlock && (tag === 'DIV' || tag === 'BLOCKQUOTE')) {
        Array.from(node.childNodes).forEach((c) => walkDom(c, listDepth));
        return;
      }
      const direct = extractDirectText(node);
      direct
        .split(/\n+/)
        .map((l) => l.replace(/\u00A0/g, ' '))
        .filter((l) => l.trim())
        .forEach((rawLine) => {
          const leadingSpaces = (rawLine.match(/^\s+/)?.[0] || '').replace(/\t/g, '  ').length;
          const isBullet = /^\s*[-*•▪▫◦‣⁃–—]\s+/.test(rawLine);
          items.push({
            text: stripBulletPrefix(rawLine.trim()),
            depth: listDepth + Math.floor(leadingSpaces / 2),
            isHeading: /^H[1-6]$/.test(tag),
            fromList: isBullet,
          });
        });
      return;
    }

    Array.from(node.childNodes).forEach((c) => walkDom(c, listDepth));
  };

  Array.from(root.childNodes).forEach((c) => walkDom(c, 0));

  const sections = [];
  let currentSection = { heading: '', nodes: [] };
  const seenInSection = new Set();

  const pushSectionIfNonEmpty = () => {
    if (currentSection.heading || currentSection.nodes.length > 0) {
      sections.push(currentSection);
    }
    currentSection = { heading: '', nodes: [] };
    seenInSection.clear();
  };

  const stack = [];
  items.forEach((item, idx) => {
    const clean = item.text.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const nextItem = items[idx + 1];

    const isTopHeading =
      item.isHeading ||
      (item.depth === 0 &&
        !item.fromList &&
        isLikelySectionHeading(clean) &&
        (!nextItem || nextItem.depth >= item.depth));

    if (isTopHeading) {
      pushSectionIfNonEmpty();
      currentSection.heading = clean.replace(/:$/, '').trim();
      stack.length = 0;
      return;
    }

    const dedupeKey = `${item.depth}::${clean.toLowerCase()}`;
    if (seenInSection.has(dedupeKey)) return;
    seenInSection.add(dedupeKey);

    const node = { text: clean, depth: item.depth, children: [] };
    while (stack.length > 0 && stack[stack.length - 1].depth >= item.depth) {
      stack.pop();
    }
    if (stack.length === 0) {
      currentSection.nodes.push(node);
    } else {
      stack[stack.length - 1].children.push(node);
    }
    stack.push(node);
  });
  pushSectionIfNonEmpty();

  if (sections.length === 0) {
    return { html: rawHtml, sectionsCount: 0, termsCount: 0, linesProcessed: 0 };
  }

  let termsCount = 0;
  let linesProcessed = 0;

  const formatNodeHtml = (node) => {
    linesProcessed += 1;
    const raw = node.text;

    if (
      node.children.length >= 1 &&
      raw.length <= 56 &&
      !/[.!?]$/.test(raw) &&
      !parseExplicitTermDef(raw)
    ) {
      const firstChild = node.children[0];
      const looksLikeDefChild =
        firstChild.text.length >= 6 &&
        !META_NOTE_LABELS.has(normalizeConceptKey(firstChild.text));

      if (looksLikeDefChild && node.children.length === 1 && firstChild.children.length === 0) {
        const cleanTerm = raw.replace(/:$/, '').trim();
        const cleanDef = fixGrammarPreservingSpelling(firstChild.text);
        termsCount += 1;
        linesProcessed += 1;
        return `<li><strong>${escapeHtmlText(cleanTerm)}:</strong> ${escapeHtmlText(cleanDef)}</li>`;
      }

      if (looksLikeDefChild && node.children.length === 1 && firstChild.children.length > 0) {
        const cleanTerm = raw.replace(/:$/, '').trim();
        const cleanDef = fixGrammarPreservingSpelling(firstChild.text);
        termsCount += 1;
        linesProcessed += 1;
        const subHtml = firstChild.children.map(formatNodeHtml).join('');
        return `<li><strong>${escapeHtmlText(cleanTerm)}:</strong> ${escapeHtmlText(cleanDef)}<ul>${subHtml}</ul></li>`;
      }
    }

    const explicit = parseExplicitTermDef(raw);
    let innerHtml = '';
    if (explicit) {
      termsCount += 1;
      const fixedDef = fixGrammarPreservingSpelling(explicit.def);
      innerHtml = `<strong>${escapeHtmlText(explicit.term)}${explicit.sep === ':' ? ':' : ''}</strong> ${
        explicit.sep === ':' ? '' : `${explicit.sep} `
      }${escapeHtmlText(fixedDef)}`;
    } else {
      const fixed = fixGrammarPreservingSpelling(raw);
      const proseTerm = findProseFocusTerm(fixed);
      if (proseTerm) {
        termsCount += 1;
        const escapedFixed = escapeHtmlText(fixed);
        const escapedTerm = escapeHtmlText(proseTerm);
        const re = new RegExp(
          `(^|[^A-Za-z0-9])${escapedTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^A-Za-z0-9])`
        );
        innerHtml = escapedFixed.replace(re, `$1<strong>${escapedTerm}</strong>`);
      } else {
        innerHtml = escapeHtmlText(fixed);
      }
    }

    if (node.children.length > 0) {
      const subHtml = node.children.map(formatNodeHtml).join('');
      return `<li>${innerHtml}<ul>${subHtml}</ul></li>`;
    }
    return `<li>${innerHtml}</li>`;
  };

  const outParts = [];
  let sectionsCount = 0;
  sections.forEach((sec) => {
    if (sec.heading) {
      sectionsCount += 1;
      outParts.push(`<h2>${escapeHtmlText(sec.heading)}</h2>`);
    }
    if (sec.nodes.length > 0) {
      outParts.push(`<ul>${sec.nodes.map(formatNodeHtml).join('')}</ul>`);
    }
  });

  return {
    html: outParts.join('\n'),
    sectionsCount,
    termsCount,
    linesProcessed,
  };
}

// ============================================================================
// CLIENT-SIDE DOCUMENT EXTRACTORS (.PDF, .DOCX, .ODT, .RTF, .HTML, .DOC, .TXT)
// ============================================================================
async function loadPdfJsLib() {
  if (typeof window === 'undefined') return null;
  if (window.pdfjsLib) return window.pdfjsLib;

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.async = true;
    script.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(window.pdfjsLib);
      } else {
        resolve(null);
      }
    };
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

async function extractPdfText(arrayBuffer) {
  const pdfjs = await loadPdfJsLib();
  if (pdfjs) {
    try {
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) });
      const pdf = await loadingTask.promise;
      const pageTexts = [];
      const maxPages = Math.min(pdf.numPages, 60);
      for (let p = 1; p <= maxPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        let lastY = null;
        let line = '';
        const lines = [];
        content.items.forEach((item) => {
          const str = item.str || '';
          const y = item.transform ? Math.round(item.transform[5]) : null;
          if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
            if (line.trim()) lines.push(line.trim());
            line = str;
          } else {
            line += (line && str && !line.endsWith(' ') && !str.startsWith(' ') ? ' ' : '') + str;
          }
          lastY = y;
        });
        if (line.trim()) lines.push(line.trim());
        if (lines.length > 0) {
          pageTexts.push(lines.join('\n'));
        }
      }
      const combined = pageTexts.join('\n\n').trim();
      if (combined.length > 10) return combined;
    } catch {
      // Fall through to lightweight offline parser
    }
  }

  const decoder = new TextDecoder('latin1');
  const raw = decoder.decode(new Uint8Array(arrayBuffer));
  const matches = raw.match(/\(([^()\\]{3,160})\)\s*Tj/g) || [];
  const extracted = matches
    .map((m) => m.replace(/^\(/, '').replace(/\)\s*Tj$/, ''))
    .filter((s) => /[A-Za-z]{2,}/.test(s))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  return extracted;
}

async function readZipEntryText(arrayBuffer, targetFilename) {
  const view = new DataView(arrayBuffer);
  const bytes = new Uint8Array(arrayBuffer);
  const decoder = new TextDecoder('utf-8');

  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) return '';

  const cdEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);

  for (let i = 0; i < cdEntries; i++) {
    if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
    const compressionMethod = view.getUint16(cdOffset + 10, true);
    const compressedSize = view.getUint32(cdOffset + 20, true);
    const fileNameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localHeaderOffset = view.getUint32(cdOffset + 42, true);

    const fileName = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + fileNameLen));
    if (fileName === targetFilename) {
      const localNameLen = view.getUint16(localHeaderOffset + 26, true);
      const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const compressedData = bytes.subarray(dataStart, dataStart + compressedSize);

      if (compressionMethod === 0) {
        return decoder.decode(compressedData);
      }
      if (compressionMethod === 8 && typeof DecompressionStream !== 'undefined') {
        const ds = new DecompressionStream('deflate-raw');
        const stream = new Blob([compressedData]).stream().pipeThrough(ds);
        return await new Response(stream).text();
      }
      return '';
    }
    cdOffset += 46 + fileNameLen + extraLen + commentLen;
  }
  return '';
}

function extractXmlParagraphs(xmlText, paraTagNames) {
  if (!xmlText || typeof DOMParser === 'undefined') return '';
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  const lines = [];
  paraTagNames.forEach((tagName) => {
    const nodes = doc.getElementsByTagName(tagName);
    for (let i = 0; i < nodes.length; i++) {
      const txt = (nodes[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (txt) lines.push(txt);
    }
  });
  return lines.join('\n');
}

function extractRtfText(rtf = '') {
  return String(rtf || '')
    .replace(/\\par[d]?/g, '\n')
    .replace(/\\tab/g, ' ')
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\[a-z]+-?\d* ?/g, '')
    .replace(/[{}]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function extractTextFromUploadedFile(file) {
  const name = file.name || 'Untitled';
  const ext = (name.split('.').pop() || '').toLowerCase();

  if (ext === 'pdf') {
    const buf = await file.arrayBuffer();
    const text = await extractPdfText(buf);
    return { text, fileType: 'PDF' };
  }

  if (ext === 'docx') {
    const buf = await file.arrayBuffer();
    const xml = await readZipEntryText(buf, 'word/document.xml');
    const text = extractXmlParagraphs(xml, ['w:p']);
    return { text, fileType: 'DOCX' };
  }

  if (ext === 'odt') {
    const buf = await file.arrayBuffer();
    const xml = await readZipEntryText(buf, 'content.xml');
    const text = extractXmlParagraphs(xml, ['text:h', 'text:p']);
    return { text, fileType: 'ODT' };
  }

  if (ext === 'rtf') {
    const raw = await file.text();
    return { text: extractRtfText(raw), fileType: 'RTF' };
  }

  if (ext === 'html' || ext === 'htm') {
    const raw = await file.text();
    return { text: stripHtml(raw), fileType: 'HTML' };
  }

  if (ext === 'doc') {
    const buf = await file.arrayBuffer();
    const raw = new TextDecoder('latin1').decode(new Uint8Array(buf));
    const readable = (raw.match(/[A-Za-z0-9 ,.;:()'"/\-!?]{8,}/g) || [])
      .filter((s) => /[A-Za-z]{3,}/.test(s) && !/Microsoft|Word\.Document|Root Entry/i.test(s))
      .join('\n')
      .trim();
    return { text: readable, fileType: 'DOC' };
  }

  const text = await file.text();
  return { text: text.trim(), fileType: ext.toUpperCase() || 'TXT' };
}

// ============================================================================
// CONCEPT & TERM EXTRACTION (NOTES + UPLOADED PDF/WORD/DOCS SOURCES)
// ============================================================================
function extractKeyConcepts(notesHtml = '', sources = []) {
  const concepts = [];
  const seenKeys = new Set();
  const addConcept = (raw) => {
    const clean = String(raw || '').replace(/^\d+\.\s*/, '').replace(/:$/, '').trim();
    const key = normalizeConceptKey(clean);
    if (!key || clean.length < 3 || clean.length > 60 || seenKeys.has(key)) return;
    if (META_NOTE_LABELS.has(key)) return;
    seenKeys.add(key);
    concepts.push(clean);
  };

  const boldRegex = /<(?:strong|b)[^>]*>(.*?)<\/(?:strong|b)>/gi;
  let match;
  while ((match = boldRegex.exec(notesHtml)) !== null) {
    addConcept(stripHtml(match[1]));
  }
  const headingRegex = /<h[1-3][^>]*>(.*?)<\/h[1-3]>/gi;
  while ((match = headingRegex.exec(notesHtml)) !== null) {
    addConcept(stripHtml(match[1]));
  }

  (sources || []).forEach((s) => {
    const content = String(s?.content || '').trim();
    if (!content || /^saved video reference link:/i.test(content)) return;

    const lines = content
      .split(/\r?\n+/)
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .filter((l) => l.length >= 4);

    let extractedFromThisSource = 0;
    lines.slice(0, 120).forEach((line) => {
      if (concepts.length >= 16) return;
      const explicit = parseExplicitTermDef(line);
      if (explicit && !META_NOTE_LABELS.has(normalizeConceptKey(explicit.term))) {
        addConcept(explicit.term);
        extractedFromThisSource += 1;
        return;
      }
      if (isLikelySectionHeading(line)) {
        addConcept(stripBulletPrefix(line));
        extractedFromThisSource += 1;
        return;
      }
      const sentences = splitSentencesSafely(line).slice(0, 3);
      sentences.forEach((sent) => {
        if (concepts.length >= 16) return;
        const focus = findProseFocusTerm(sent);
        if (focus) {
          addConcept(focus);
          extractedFromThisSource += 1;
        }
      });
    });

    if (extractedFromThisSource === 0 && s?.name) {
      const cleanName = String(s.name).replace(/\.[a-z0-9]{2,5}$/i, '').trim();
      addConcept(cleanName);
    }
  });

  return concepts.slice(0, 14);
}

function extractTermPairs(notesHtml = '', notebookTitle = '', sources = []) {
  const allBlocks = extractNoteBlocks(notesHtml).filter((b) => b.text);
  const pairs = [];
  const seenKeys = new Set();

  const pushUniquePair = (pair) => {
    const key = normalizeConceptKey(pair.concept || pair.front);
    if (!key || key.length < 2 || seenKeys.has(key)) return;
    seenKeys.add(key);
    pairs.push({
      section: '',
      orderIndex: pairs.length,
      ...pair,
    });
  };

  let currentSection = notebookTitle || 'Core Concepts';
  let sectionOrder = 0;

  allBlocks.forEach((block) => {
    if (block.isHeading) {
      currentSection = block.text.replace(/:$/, '').trim() || currentSection;
      sectionOrder = 0;
      return;
    }

    const text = block.text;
    if (/^https?:\/\//i.test(text)) return;

    const explicit = parseExplicitTermDef(text);
    if (explicit) {
      const termKey = normalizeConceptKey(explicit.term);
      if (!META_NOTE_LABELS.has(termKey)) {
        pushUniquePair({
          front: explicit.term,
          back: explicit.def,
          concept: explicit.term,
          isProse: false,
          sourceName: null,
          section: currentSection,
          orderIndex: sectionOrder++,
        });
      }
      return;
    }

    if (block.firstStrong && block.firstStrong.length < text.length - 4) {
      const escapedStrong = block.firstStrong.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const startsWithStrong = new RegExp(`^(?:(?:the|a|an)\\s+)?${escapedStrong}\\b`, 'i').test(
        text
      );
      const strongKey = normalizeConceptKey(block.firstStrong);
      if (startsWithStrong && !META_NOTE_LABELS.has(strongKey)) {
        pushUniquePair({
          front: block.firstStrong,
          back: text,
          concept: block.firstStrong,
          isProse: true,
          hasAnchorTerm: true,
          sourceName: null,
          section: currentSection,
          orderIndex: sectionOrder++,
        });
      }
    }
  });

  const sourceProseFallback = [];
  (sources || []).forEach((src) => {
    const content = String(src?.content || '').trim();
    if (!content || /^saved video reference link:/i.test(content)) return;
    const srcLabel = (src.name || 'Attached Source').trim();
    let srcSection = srcLabel.replace(/\.[a-z0-9]{2,5}$/i, '');
    let srcOrder = 0;

    const lines = content
      .split(/\r?\n+/)
      .map((l) => stripBulletPrefix(l).replace(/\s+/g, ' ').trim())
      .filter((l) => l.length >= 6 && !/^https?:\/\//i.test(l));

    lines.slice(0, 180).forEach((line) => {
      if (pairs.length >= 45) return;

      if (isLikelySectionHeading(line)) {
        srcSection = line.replace(/:$/, '').trim() || srcSection;
        srcOrder = 0;
        return;
      }

      const explicit = parseExplicitTermDef(line);
      if (explicit && !META_NOTE_LABELS.has(normalizeConceptKey(explicit.term))) {
        pushUniquePair({
          front: explicit.term,
          back: explicit.def,
          concept: explicit.term,
          isProse: false,
          sourceName: srcLabel,
          section: srcSection,
          orderIndex: srcOrder++,
        });
        return;
      }

      const sentences = splitSentencesSafely(line).filter((s) => s.length >= 20);
      const units = sentences.length > 0 ? sentences : [line];
      units.slice(0, 6).forEach((sent) => {
        if (pairs.length >= 45) return;
        const focus = findProseFocusTerm(sent);
        if (focus && focus.length < sent.length - 10) {
          pushUniquePair({
            front: focus,
            back: sent,
            concept: focus,
            isProse: true,
            hasAnchorTerm: true,
            sourceName: srcLabel,
            section: srcSection,
            orderIndex: srcOrder++,
          });
        } else if (sent.length >= 28 && sent.length <= 260 && sourceProseFallback.length < 18) {
          sourceProseFallback.push({ sent, srcLabel, srcSection });
        }
      });
    });
  });

  const nonHeadingBlocks = allBlocks.filter((b) => !b.isHeading);
  if (pairs.length === 0 && nonHeadingBlocks.length > 0) {
    nonHeadingBlocks.forEach((block, bIdx) => {
      const text = block.text;
      if (text.length < 4) return;
      const sentences = splitSentencesSafely(text).filter((s) => s.length >= 4);
      const units = sentences.length > 0 ? sentences : [text];
      units.slice(0, 8).forEach((line, uIdx) => {
        const words = line.split(/\s+/);
        const frontLabel = words.length > 6 ? `${words.slice(0, 5).join(' ')}…` : line;
        pushUniquePair({
          front: frontLabel,
          back: line,
          concept: line,
          isProse: true,
          sourceName: null,
          section: notebookTitle || 'Core Notes',
          orderIndex: bIdx * 10 + uIdx,
        });
      });
    });
  }

  if (pairs.length < 4 && sourceProseFallback.length > 0) {
    sourceProseFallback.slice(0, 10).forEach(({ sent, srcLabel, srcSection }, idx) => {
      const words = sent.split(/\s+/);
      const frontLabel = words.length > 6 ? `${words.slice(0, 5).join(' ')}…` : sent;
      pushUniquePair({
        front: frontLabel,
        back: sent,
        concept: sent,
        isProse: true,
        sourceName: srcLabel,
        section: srcSection,
        orderIndex: idx,
      });
    });
  }

  if (pairs.length === 0) {
    pairs.push({
      front: notebookTitle || 'Start Adding Notes',
      back: 'Add notes or upload a PDF/Word source to automatically build study index cards and quizzes.',
      concept: '',
      isProse: true,
      sourceName: null,
      section: notebookTitle || 'Notes',
      orderIndex: 0,
    });
  }
  return pairs;
}

function findRelevantContext(query = '', notesHtml = '', sources = []) {
  const queryKeywords = extractMeaningfulKeywords(query);
  const candidates = [];

  extractNoteBlocks(notesHtml)
    .filter((b) => !b.isHeading && b.text && b.text.length >= 12)
    .forEach((b) => {
      candidates.push({ text: b.text, origin: 'Your Notes', isSource: false });
    });

  (sources || []).forEach((src) => {
    const content = String(src?.content || '').trim();
    if (!content || /^saved video reference link:/i.test(content)) return;
    const srcName = (src.name || 'Attached Source').trim();
    const lines = content
      .split(/\r?\n+/)
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .filter((l) => l.length >= 16);

    lines.slice(0, 140).forEach((line) => {
      const sentences = splitSentencesSafely(line).filter((s) => s.length >= 18);
      const units = sentences.length > 0 ? sentences : [line];
      units.slice(0, 4).forEach((u) => {
        candidates.push({ text: u, origin: srcName, isSource: true });
      });
    });
  });

  if (candidates.length === 0) {
    return { snippet: '', matchedOrigins: [] };
  }

  const scored = candidates.map((c, idx) => {
    const norm = ` ${normalizeConceptKey(c.text)} `;
    let hits = 0;
    queryKeywords.forEach((kw) => {
      if (norm.includes(` ${kw} `) || norm.includes(kw)) hits += 1;
    });
    return { ...c, hits, idx };
  });

  const matched = scored
    .filter((c) => c.hits > 0)
    .sort((a, b) => b.hits - a.hits || a.idx - b.idx);

  const chosen = [];
  if (matched.length > 0) {
    const topNote = matched.find((m) => !m.isSource);
    const topSource = matched.find((m) => m.isSource);
    if (topNote) chosen.push(topNote);
    if (topSource && (!topNote || topSource.text !== topNote.text)) chosen.push(topSource);
    matched.forEach((m) => {
      if (chosen.length < 3 && !chosen.includes(m)) chosen.push(m);
    });
  } else {
    const firstNote = candidates.find((c) => !c.isSource);
    const firstSource = candidates.find((c) => c.isSource);
    if (firstNote) chosen.push(firstNote);
    if (firstSource) chosen.push(firstSource);
    if (chosen.length === 0) chosen.push(candidates[0]);
  }

  const matchedOrigins = Array.from(new Set(chosen.map((c) => c.origin)));
  const snippet = chosen
    .map((c) => (c.isSource ? `[${c.origin}] ${c.text}` : c.text))
    .join(' • ')
    .slice(0, 420);

  return {
    snippet: snippet.length >= 420 ? `${snippet.trim()}...` : snippet,
    matchedOrigins,
  };
}

// ============================================================================
// EXAM-GRADE ASSESSMENT GENERATOR (FALLBACK)
// ============================================================================
function parseTeacherStyleProfile(refQuizText = '') {
  const txt = String(refQuizText || '');
  const tags = [];
  const hasExcept = /\b(except|not true|incorrect|least likely|false about)\b/i.test(txt);
  const hasScenario = /\b(researcher|student|lab|suppose|experiment|observes|scenario|culture|patient|mutation|drug|sample)\b/i.test(
    txt
  );
  const hasContrast = /\b(differ|difference|compare|contrast|whereas|unlike|distinguish)\b/i.test(txt);
  const hasPredict = /\b(predict|consequence|disrupt|inhibit|block|prevent|disable|result in|most likely)\b/i.test(
    txt
  );

  if (hasScenario) tags.push('Lab / Case Scenarios');
  if (hasExcept) tags.push('EXCEPT Traps');
  if (hasPredict) tags.push('Failure Predictions');
  if (hasContrast) tags.push('Compare & Contrast');

  return { hasExcept, hasScenario, hasContrast, hasPredict, tags };
}

function cleanClauseForChoice(text = '') {
  const clean = String(text || '').replace(/\s+/g, ' ').replace(/\.$/, '').trim();
  if (!clean) return '';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function lowercaseLead(text = '') {
  const clean = String(text || '').replace(/\s+/g, ' ').replace(/\.$/, '').trim();
  if (!clean) return '';
  if (/^[A-Z]{2,}|^[A-Z]\d|^[A-Z]-/.test(clean)) return clean;
  return clean.charAt(0).toLowerCase() + clean.slice(1);
}

function extractContrastClause(def = '') {
  const match = String(def || '').match(/(.{12,}?)[,;—–-]?\s+\b(whereas|while|unlike)\b\s+(.{10,})/i);
  if (!match) return null;
  return {
    left: match[1].replace(/[—–,;\s]+$/, '').trim(),
    connector: match[2].toLowerCase(),
    right: match[3].replace(/\.$/, '').trim(),
  };
}

function buildFailureConsequence(pair) {
  const def = cleanClauseForChoice(pair.back);
  const lower = lowercaseLead(def);
  if (/^(primary|major|final|physical|regulatory|a |an |the )/i.test(lower)) {
    return `Processes depending on ${pair.front} (${lower.slice(0, 115)}${lower.length > 115 ? '…' : ''}) would fail to proceed normally.`;
  }
  return `The system would fail to carry out its core function: ${lower.slice(0, 125)}${lower.length > 125 ? '…' : ''}.`;
}

function pickSmartSiblingPairs(targetPair, allPairs) {
  const targetKey = normalizeConceptKey(targetPair.front);
  const targetKws = new Set(extractMeaningfulKeywords(`${targetPair.front} ${targetPair.back}`));
  const targetSec = normalizeConceptKey(targetPair.section || '');

  return allPairs
    .filter((p) => normalizeConceptKey(p.front) !== targetKey)
    .map((p) => {
      let score = Math.random() * 0.6;
      if (targetSec && normalizeConceptKey(p.section || '') === targetSec) score += 5;
      const pKws = extractMeaningfulKeywords(`${p.front} ${p.back}`);
      const overlap = pKws.filter((k) => targetKws.has(k)).length;
      score += overlap * 1.4;
      if (Math.abs((p.orderIndex || 0) - (targetPair.orderIndex || 0)) === 1 && targetSec && normalizeConceptKey(p.section || '') === targetSec) {
        score += 2;
      }
      return { pair: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.pair);
}

function findAdjacentSequencePartner(targetPair, allPairs) {
  const sec = normalizeConceptKey(targetPair.section || '');
  if (!sec) return null;
  const sameSec = allPairs
    .filter((p) => normalizeConceptKey(p.section || '') === sec)
    .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  if (sameSec.length < 3) return null;
  const idx = sameSec.findIndex(
    (p) => normalizeConceptKey(p.front) === normalizeConceptKey(targetPair.front)
  );
  if (idx === -1) return null;
  return {
    prev: idx > 0 ? sameSec[idx - 1] : null,
    next: idx < sameSec.length - 1 ? sameSec[idx + 1] : null,
    sameSec,
  };
}

function generateLocalQuestions({
  notebook,
  count,
  difficulty,
  types,
  refQuizText,
  previousQuestions = [],
  focusTerms = [],
}) {
  const activeTypes = types.length > 0 ? types : ['mcq'];
  const rawPairs = extractTermPairs(
    notebook?.notesHtml || '',
    notebook?.title || 'Study Topic',
    notebook?.sources || []
  ).filter((p) => p.front && !/^start adding notes$/i.test(p.front));

  if (rawPairs.length === 0) return [];

  const stats = notebook?.conceptStats || {};
  const now = Date.now();
  const focusKeys = new Set((focusTerms || []).map((t) => normalizeConceptKey(t)).filter(Boolean));

  let candidatePairs = rawPairs.filter((p) => {
    const k = normalizeConceptKey(p.concept || p.front);
    if (focusKeys.size > 0) {
      return focusKeys.has(k) || Array.from(focusKeys).some((fk) => k.includes(fk) || fk.includes(k));
    }
    const st = stats[k];
    return !(st && st.hiddenUntil && st.hiddenUntil > now);
  });

  if (candidatePairs.length === 0) candidatePairs = rawPairs;

  const shuffledPairs = shuffleArray(candidatePairs).sort((a, b) => {
    const sa = stats[normalizeConceptKey(a.concept || a.front)];
    const sb = stats[normalizeConceptKey(b.concept || b.front)];
    const wa = sa ? (sa.blindSpots || 0) * 3 + (sa.wrong || 0) : 1;
    const wb = sb ? (sb.blindSpots || 0) * 3 + (sb.wrong || 0) : 1;
    return wb - wa + (Math.random() - 0.5) * 3;
  });

  const previousStems = new Set((previousQuestions || []).map((q) => q.question));
  const usedStems = new Set();
  const pickFreshStem = (candidates) => {
    const fresh = candidates.filter((c) => !usedStems.has(c) && !previousStems.has(c));
    if (fresh.length > 0) return fresh[Math.floor(Math.random() * fresh.length)];
    const notUsed = candidates.filter((c) => !usedStems.has(c));
    if (notUsed.length > 0) return notUsed[Math.floor(Math.random() * notUsed.length)];
    return candidates[0];
  };

  const teacherStyle = parseTeacherStyleProfile(refQuizText);
  const topicTitle = notebook?.title || 'this topic';
  const subjectName = notebook?.subject || 'Course';
  const isHard = difficulty === 'Hard' || difficulty === 'AP / Exam';
  const isStandard = difficulty === 'Standard';
  const styleTag = refQuizText?.trim() ? ' · Style-Matched' : '';

  const mcqArchetypes = isHard
    ? [
        'disruption',
        'except',
        'contrast',
        'sequence',
        'application',
        ...(teacherStyle.hasExcept ? ['except'] : []),
        ...(teacherStyle.hasPredict ? ['disruption'] : []),
        ...(teacherStyle.hasContrast ? ['contrast'] : []),
      ]
    : isStandard
    ? ['application', 'contrast', 'disruption', 'sequence', 'except', 'mechanism']
    : ['mechanism', 'application', 'contrast'];

  const generated = [];
  const totalCount = Math.max(1, Math.min(20, count));

  for (let i = 0; i < totalCount; i++) {
    const pair = shuffledPairs[i % shuffledPairs.length];
    const type = activeTypes[i % activeTypes.length];
    const siblings = pickSmartSiblingPairs(pair, rawPairs);
    const partner = siblings[0] || null;
    const seqInfo = findAdjacentSequencePartner(pair, rawPairs);
    const contrastSplit = extractContrastClause(pair.back);

    const id = `q-gen-${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${i}`;
    const conceptTag = pair.concept || pair.front;
    const originPhrase = pair.sourceName ? `source "${pair.sourceName}"` : 'your notes';

    if (type === 'mcq') {
      const archetype = mcqArchetypes[(i + Math.floor(Math.random() * 2)) % mcqArchetypes.length];

      if (archetype === 'contrast' && (contrastSplit || siblings.length >= 3)) {
        if (contrastSplit && siblings.length >= 2) {
          const correctChoice = `${cleanClauseForChoice(contrastSplit.left)}, whereas ${lowercaseLead(contrastSplit.right)}.`;
          const distractor1 = `The reverse occurs: ${cleanClauseForChoice(contrastSplit.right)}, whereas ${lowercaseLead(contrastSplit.left)} does not happen here.`;
          const distractor2 = `Both mechanisms are identical to ${siblings[0].front}, which instead involves ${lowercaseLead(siblings[0].back).slice(0, 95)}.`;
          const distractor3 = `Neither distinction applies; ${pair.front} is actually defined by ${lowercaseLead(siblings[1].back).slice(0, 95)}.`;
          const options = shuffleArray([correctChoice, distractor1, distractor2, distractor3]);
          const stem = pickFreshStem([
            `Which statement accurately distinguishes the contrasting mechanisms within ${pair.front}?`,
            `On a ${subjectName} exam, how should you contrast the two sides of ${pair.front}?`,
          ]);
          usedStems.add(stem);

          generated.push({
            id,
            type: 'mcq',
            skillTag: 'Contrast & Distinction',
            difficulty: `${difficulty}${styleTag}`,
            concept: conceptTag,
            sourceName: pair.sourceName || undefined,
            question: stem,
            options,
            correctAnswer: correctChoice,
            explanation: `Exact distinction from ${originPhrase}: ${pair.front} — ${pair.back}`,
          });
          continue;
        }

        if (partner && siblings.length >= 3) {
          const correctChoice = `${pair.front} specifically involves ${lowercaseLead(pair.back).slice(0, 120)}, whereas ${partner.front} involves ${lowercaseLead(partner.back).slice(0, 105)}.`;
          const distractor1 = `${pair.front} is responsible for ${lowercaseLead(partner.back).slice(0, 115)}, whereas ${partner.front} handles ${lowercaseLead(pair.back).slice(0, 100)}.`;
          const distractor2 = `Both ${pair.front} and ${partner.front} perform the exact same role: ${lowercaseLead(siblings[2].back).slice(0, 115)}.`;
          const distractor3 = `${pair.front} replaces ${partner.front} by carrying out ${lowercaseLead(siblings[1].back).slice(0, 115)}.`;
          const options = shuffleArray([correctChoice, distractor1, distractor2, distractor3]);
          const stem = pickFreshStem([
            `Students frequently confuse ${pair.front} with ${partner.front}. Which statement correctly distinguishes them?`,
            `How does ${pair.front} differ specifically from ${partner.front} in ${topicTitle}?`,
          ]);
          usedStems.add(stem);

          generated.push({
            id,
            type: 'mcq',
            skillTag: 'Contrast & Distinction',
            difficulty: `${difficulty}${styleTag}`,
            concept: conceptTag,
            sourceName: pair.sourceName || undefined,
            question: stem,
            options,
            correctAnswer: correctChoice,
            explanation: `Don't swap them! ${pair.front}: ${pair.back} | Compare with ${partner.front}: ${partner.back}`,
          });
          continue;
        }
      }

      if (archetype === 'disruption' && siblings.length >= 3) {
        const correctChoice = buildFailureConsequence(pair);
        const distractors = siblings.slice(0, 3).map((s) => buildFailureConsequence(s));
        const options = shuffleArray([correctChoice, ...distractors]);
        const stem = pickFreshStem([
          `Suppose an experiment or disruption specifically blocks ${pair.front} during ${topicTitle}. Which outcome is the most direct consequence?`,
          `A ${subjectName} case study shows that ${pair.front} has been disabled or altered. What would you predict happens next?`,
          `If a mutation, error, or inhibitor prevents ${pair.front} from functioning normally, which effect is most directly expected?`,
        ]);
        usedStems.add(stem);

        generated.push({
          id,
          type: 'mcq',
          skillTag: 'Disruption Scenario',
          difficulty: `${difficulty}${styleTag}`,
          concept: conceptTag,
          sourceName: pair.sourceName || undefined,
          question: stem,
          options,
          correctAnswer: correctChoice,
          explanation: `Because ${pair.front} normally does this (${pair.back}), blocking it directly disrupts that exact step—not the sibling processes listed in the distractors.`,
        });
        continue;
      }

      if (archetype === 'except' && siblings.length >= 3 && partner) {
        const falseTrap = `${pair.front} is directly defined by ${lowercaseLead(partner.back).slice(0, 125)}.`;
        const true1 = `${pair.front} involves ${lowercaseLead(pair.back).slice(0, 125)}.`;
        const true2 = `${siblings[1].front} is characterized by ${lowercaseLead(siblings[1].back).slice(0, 125)}.`;
        const true3 = `${siblings[2].front} is associated with ${lowercaseLead(siblings[2].back).slice(0, 125)}.`;
        const options = shuffleArray([falseTrap, true1, true2, true3]);
        const stem = pickFreshStem([
          `All of the following statements accurately reflect ${topicTitle} EXCEPT:`,
          `Which of the following statements about ${pair.section || topicTitle} is INCORRECT?`,
          `A student is reviewing ${topicTitle} and writes four summary claims. Which claim is FALSE?`,
        ]);
        usedStems.add(stem);

        generated.push({
          id,
          type: 'mcq',
          skillTag: 'EXCEPT Trap',
          difficulty: `${difficulty}${styleTag}`,
          concept: conceptTag,
          sourceName: pair.sourceName || undefined,
          question: stem,
          options,
          correctAnswer: falseTrap,
          explanation: `That statement swaps ${pair.front} with ${partner.front}! In ${originPhrase}, ${pair.front} actually means: ${pair.back}`,
        });
        continue;
      }

      if (archetype === 'sequence' && seqInfo && (seqInfo.prev || seqInfo.next) && siblings.length >= 3) {
        const askNext = Boolean(seqInfo.next) && (!seqInfo.prev || Math.random() < 0.5);
        const anchor = askNext ? pair : seqInfo.prev;
        const target = askNext ? seqInfo.next : pair;
        const distractorTerms = pickSmartSiblingPairs(target, rawPairs)
          .filter((s) => normalizeConceptKey(s.front) !== normalizeConceptKey(anchor.front))
          .slice(0, 3)
          .map((s) => s.front);

        if (distractorTerms.length >= 3) {
          const options = shuffleArray([target.front, ...distractorTerms]);
          const stem = pickFreshStem([
            `In the sequence of ${pair.section}, after ${anchor.front} completes (${lowercaseLead(anchor.back).slice(0, 95)}), which stage or step directly follows?`,
            `A system in ${pair.section} has just finished ${anchor.front}. Which component must act immediately next to accomplish: "${lowercaseLead(target.back).slice(0, 100)}"?`,
          ]);
          usedStems.add(stem);

          generated.push({
            id,
            type: 'mcq',
            skillTag: 'Process Sequence',
            difficulty: `${difficulty}${styleTag}`,
            concept: target.concept || target.front,
            sourceName: target.sourceName || undefined,
            question: stem,
            options,
            correctAnswer: target.front,
            explanation: `In ${pair.section}, ${anchor.front} leads directly into ${target.front}: ${target.back}`,
          });
          continue;
        }
      }

      const tightDistractors = siblings.slice(0, 3).map((s) => s.front);
      const safeFallbacks = shuffleArray([
        `None of the stages in ${pair.section || topicTitle}`,
        `Only an external regulatory factor outside ${topicTitle}`,
        `Both ${pair.front} and an unrelated control variable simultaneously`,
      ]);
      let fbIdx = 0;
      while (tightDistractors.length < 3 && fbIdx < safeFallbacks.length) {
        tightDistractors.push(safeFallbacks[fbIdx++]);
      }

      const options = shuffleArray([pair.front, ...tightDistractors]);
      const stem = pickFreshStem(
        isHard || teacherStyle.hasScenario
          ? [
              `During a ${subjectName} lab analysis of ${pair.section || topicTitle}, an observer records: "${cleanClauseForChoice(pair.back)}." Which specific concept accounts for this observation?`,
              `An exam prompt describes a system where ${lowercaseLead(pair.back)}. Which concept from ${pair.section || topicTitle} is being demonstrated?`,
            ]
          : [
              `In ${pair.section || topicTitle}, which concept is specifically responsible for: "${cleanClauseForChoice(pair.back)}"?`,
              `Which concept from ${originPhrase} best explains this mechanism: ${lowercaseLead(pair.back)}?`,
            ]
      );
      usedStems.add(stem);

      generated.push({
        id,
        type: 'mcq',
        skillTag: isHard || teacherStyle.hasScenario ? 'Case Application' : 'Mechanism Synthesis',
        difficulty: `${difficulty}${styleTag}`,
        concept: conceptTag,
        sourceName: pair.sourceName || undefined,
        question: stem,
        options,
        correctAnswer: pair.front,
        explanation: `From ${originPhrase}: ${pair.front} — ${pair.back}`,
      });
    } else if (type === 'tf') {
      const makeTrue = Math.random() < 0.45;
      let statement = '';
      let explanation = '';

      if (makeTrue) {
        statement = pickFreshStem(
          contrastSplit
            ? [
                `True or False: Regarding ${pair.front}, ${lowercaseLead(contrastSplit.left)}, whereas ${lowercaseLead(contrastSplit.right)}.`,
                `True or False: In ${pair.section || topicTitle}, ${pair.front} is accurately characterized by the fact that ${lowercaseLead(pair.back)}.`,
              ]
            : [
                `True or False: In ${pair.section || topicTitle}, ${pair.front} is directly responsible for this mechanism: ${lowercaseLead(pair.back)}.`,
                `True or False: According to ${originPhrase}, if ${pair.front} functions properly, it results in ${lowercaseLead(pair.back)}.`,
              ]
        );
        explanation = `True — directly supported by ${originPhrase}: ${pair.front} — ${pair.back}`;
      } else {
        statement = pickFreshStem(
          contrastSplit
            ? [
                `True or False: In ${pair.front}, the relationship is reversed—${lowercaseLead(contrastSplit.right)} is actually what happens instead of ${lowercaseLead(contrastSplit.left)}.`,
                `True or False: ${pair.front} does NOT involve ${lowercaseLead(contrastSplit.left)}; rather, it is solely defined by ${partner ? lowercaseLead(partner.back) : 'an unrelated process'}.`,
              ]
            : partner
            ? [
                `True or False: In ${pair.section || topicTitle}, it is ${pair.front} (rather than ${partner.front}) that carries out: ${lowercaseLead(partner.back)}.`,
                `True or False: ${pair.front} and ${partner.front} are interchangeable because ${pair.front} directly performs: ${lowercaseLead(partner.back)}.`,
              ]
            : [
                `True or False: In ${topicTitle}, ${pair.front} operates in the exact opposite manner of ${lowercaseLead(pair.back)}.`,
              ]
        );
        explanation = partner
          ? `False — subtle swap! That description actually belongs to ${partner.front} (${partner.back}). Meanwhile, ${pair.front} is: ${pair.back}`
          : `False — in ${originPhrase}, ${pair.front} actually means: ${pair.back}`;
      }
      usedStems.add(statement);

      generated.push({
        id,
        type: 'tf',
        skillTag: makeTrue ? 'Precision Check T/F' : 'Subtle Swap T/F',
        difficulty: `${difficulty}${styleTag}`,
        concept: conceptTag,
        sourceName: pair.sourceName || undefined,
        question: statement,
        options: ['True', 'False'],
        correctAnswer: makeTrue ? 'True' : 'False',
        explanation,
      });
    } else {
      const rubricKeywords = extractMeaningfulKeywords(pair.back).slice(0, 6);
      let stem = '';
      let skillTag = 'Analytical FRQ';

      if (partner && (i % 2 === 0 || teacherStyle.hasContrast)) {
        skillTag = 'Compare & Contrast FRQ';
        stem = pickFreshStem([
          `Compare and contrast ${pair.front} and ${partner.front} within ${pair.section || topicTitle}. Specifically explain what ${pair.front} accomplishes that ${partner.front} does not.`,
          `A classmate claims ${pair.front} and ${partner.front} do essentially the same job. Correct their misconception using specific details from ${originPhrase}.`,
        ]);
      } else {
        skillTag = 'Predict & Justify FRQ';
        stem = pickFreshStem([
          `Suppose a mutation or experimental error completely disables ${pair.front} in ${topicTitle}. Predict the specific downstream consequence and justify your reasoning.`,
          `Explain the exact mechanism of ${pair.front} in ${topicTitle} and why the overall process depends on it—do not just restate the term.`,
        ]);
      }
      usedStems.add(stem);

      generated.push({
        id,
        type: 'short',
        skillTag,
        difficulty: `${difficulty}${styleTag}`,
        concept: conceptTag,
        sourceName: pair.sourceName || undefined,
        question: stem,
        correctAnswer: pair.back,
        rubricKeywords,
        explanation: `High-credit rubric anchor (${originPhrase}): ${pair.back}${
          rubricKeywords.length > 0 ? ` · Key terms to include: ${rubricKeywords.join(', ')}.` : ''
        }`,
      });
    }
  }

  return shuffleArray(generated);
}

// ============================================================================
// EXPLAINER, NATURAL VOICE TTS, & REVERSE-FEYNMAN ORAL DEFENSE ENGINE (FALLBACK)
// ============================================================================
function buildLocalExplanation(prompt, mode, notebook) {
  const cleanPrompt = prompt.trim() || notebook?.title || 'Core Concept';
  const { snippet: relevantSnippet, matchedOrigins } = findRelevantContext(
    cleanPrompt,
    notebook?.notesHtml || '',
    notebook?.sources || []
  );
  const snippet =
    relevantSnippet || 'Add notes or upload a PDF/Word source to anchor key terms here.';

  if (mode === 'eli5') {
    return {
      mode: 'eli5',
      title: cleanPrompt,
      groundedOrigins: matchedOrigins,
      summary: `Imagine explaining "${cleanPrompt}" to a curious 10-year-old: break it down into one simple job, one cause, and one clear result—no heavy jargon.`,
      sections: [
        {
          heading: '1. The Everyday Analogy',
          body: `Think of "${cleanPrompt}" like a well-organized assembly line or sports play. Every piece has a specific turn, and if one step pauses, everything after it has to wait.`,
        },
        {
          heading: '2. How It Connects to Your Notes & Sources',
          body: `In your "${notebook?.title || 'current'}" workspace, here is the closest match from your material: ${snippet}`,
        },
        {
          heading: '3. One-Sentence Memory Hook',
          body: `If you only remember one thing on test day: ask yourself "What starts it, what changes in the middle, and what is the final outcome?"`,
        },
      ],
      diagramSteps: [
        { label: '1. Starting Point', detail: 'What triggers the process?' },
        { label: '2. Main Action', detail: 'The core step doing the work' },
        { label: '3. Checkpoint / Rule', detail: 'What keeps it on track?' },
        { label: '4. Final Result', detail: 'What you end up with' },
      ],
    };
  }

  return {
    mode: 'detailed',
    title: cleanPrompt,
    groundedOrigins: matchedOrigins,
    summary: `A structured breakdown of "${cleanPrompt}" grounded in your ${notebook?.subject || 'course'} notes and uploaded sources (${notebook?.title || 'Active Notebook'}).`,
    sections: [
      {
        heading: 'Core Mechanism & Definition',
        body: `Focus on the exact cause-and-effect relationship behind "${cleanPrompt}". On exams, graders look for precise terminology paired with the underlying "why" rather than memorized buzzwords.`,
      },
      {
        heading: 'Context From Your Notebook & Sources',
        body: snippet,
      },
      {
        heading: 'Common Exam Trap to Avoid',
        body: `Students often confuse adjacent stages or mix up cause vs. effect. Double-check the direction of change and any exceptions noted in your sources.`,
      },
    ],
    diagramSteps: [
      { label: '1. Input / Condition', detail: 'Initial state & prerequisites' },
      { label: '2. Mechanism', detail: 'Key interaction or transformation' },
      { label: '3. Regulation', detail: 'Constraints, checks, or limits' },
      { label: '4. Outcome', detail: 'Testable result or consequence' },
    ],
  };
}

function scoreNaturalVoice(voice) {
  const name = (voice.name || '').toLowerCase();
  const lang = (voice.lang || '').toLowerCase();
  let score = 0;
  if (lang.startsWith('en-us')) score += 25;
  else if (lang.startsWith('en')) score += 18;
  else score -= 30;

  if (/natural|neural|premium|enhanced|online|studio|wavenet/i.test(name)) score += 50;
  if (/ava|zoe|samantha|allison|aria|jenny|guy|davis|serena|daniel|siri|google us english/i.test(name)) {
    score += 30;
  }
  if (/espeak|robot|zarvox|trinoids|whisper|albert|bad news|bells|boing|bubbles|cellos|fred|junior|kathy|ralph/i.test(name)) {
    score -= 80;
  }
  return score;
}

function buildConversationalScript(explanation) {
  if (!explanation) return [];
  const cleanForSpeech = (s = '') =>
    String(s)
      .replace(/\[[^\]]+\]\s*/g, '')
      .replace(/—/g, ', ')
      .replace(/\be\.g\./gi, 'for example')
      .replace(/\bi\.e\./gi, 'that is')
      .replace(/\bvs\./gi, 'versus')
      .replace(/\s+/g, ' ')
      .trim();

  const transitions = ['First, ', 'Next, ', 'Finally, '];
  const segments = [
    `Alright, let's walk through ${cleanForSpeech(explanation.title)}.`,
    cleanForSpeech(explanation.summary),
  ];

  (explanation.sections || []).forEach((sec, idx) => {
    const lead = transitions[idx] || 'Also, ';
    const headingClean = cleanForSpeech(sec.heading).replace(/^\d+\.\s*/, '');
    segments.push(`${lead}${headingClean}.`);
    splitSentencesSafely(cleanForSpeech(sec.body)).forEach((sent) => {
      if (sent.length > 2) segments.push(sent);
    });
  });

  return segments.filter(Boolean);
}

function evaluateReverseFeynmanDefense({ topic, transcript, durationSec = 0, notebook }) {
  const cleanTranscript = String(transcript || '').replace(/\s+/g, ' ').trim();
  const cleanTopic = (topic || notebook?.title || 'this topic').trim();
  const words = cleanTranscript ? cleanTranscript.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const sentences = splitSentencesSafely(cleanTranscript);
  const normalizedTranscript = ` ${normalizeConceptKey(cleanTranscript)} `;

  const pairs = extractTermPairs(
    notebook?.notesHtml || '',
    notebook?.title || '',
    notebook?.sources || []
  ).filter((p) => p.concept && p.front && !/^start adding notes$/i.test(p.front));
  const extraConcepts = extractKeyConcepts(notebook?.notesHtml || '', notebook?.sources || []);
  const stats = notebook?.conceptStats || {};

  const topicNorm = normalizeConceptKey(cleanTopic);
  const sortedPairs = [...pairs].sort((a, b) => {
    const aMatch = normalizeConceptKey(a.front).includes(topicNorm) || topicNorm.includes(normalizeConceptKey(a.front)) ? 1 : 0;
    const bMatch = normalizeConceptKey(b.front).includes(topicNorm) || topicNorm.includes(normalizeConceptKey(b.front)) ? 1 : 0;
    return bMatch - aMatch;
  });

  const nailed = [];
  const jargonAlerts = [];
  const missedConcepts = [];

  sortedPairs.slice(0, 12).forEach((pair) => {
    const termKey = normalizeConceptKey(pair.front);
    if (!termKey) return;
    const mentioned = normalizedTranscript.includes(` ${termKey} `);
    const defKeywords = extractMeaningfulKeywords(pair.back).filter((k) => !termKey.includes(k));
    const matchedDefKeywords = defKeywords.filter((kw) => normalizedTranscript.includes(kw));
    const overlapRatio = defKeywords.length > 0 ? matchedDefKeywords.length / defKeywords.length : 0;

    if (mentioned && (overlapRatio >= 0.25 || matchedDefKeywords.length >= 2)) {
      nailed.push({
        term: pair.front,
        detail: `Explained clearly using key mechanisms (${matchedDefKeywords.slice(0, 3).join(', ') || 'in your own words'}).`,
      });
    } else if (mentioned && overlapRatio < 0.25 && defKeywords.length >= 2) {
      jargonAlerts.push({
        term: pair.front,
        why: `You name-dropped "${pair.front}" without explaining what it actually does (${pair.back.slice(0, 95)}${pair.back.length > 95 ? '…' : ''}).`,
      });
    } else if (!mentioned && overlapRatio >= 0.45 && matchedDefKeywords.length >= 2) {
      nailed.push({
        term: pair.front,
        detail: `Described the core idea accurately—bonus points if you name "${pair.front}" explicitly.`,
      });
    } else {
      missedConcepts.push(pair);
    }
  });

  const usedAnalogyOrWhy = /\b(because|which means|so that|for example|like a|basically|causes|leads to|in order to)\b/i.test(
    cleanTranscript
  );
  if (usedAnalogyOrWhy && wordCount >= 18) {
    nailed.push({
      term: 'Cause & Plain-English Flow',
      detail: 'Connected ideas with cause-and-effect phrasing instead of reciting a dry list.',
    });
  }

  const weakMissed =
    missedConcepts.find((m) => {
      const st = stats[normalizeConceptKey(m.front)];
      return st && (st.blindSpots > 0 || st.wrong > 0);
    }) || missedConcepts[0];

  let professorQuestion = '';
  let professorTarget = null;
  if (jargonAlerts.length > 0) {
    const j = jargonAlerts[0];
    const pair = sortedPairs.find((p) => p.front === j.term);
    professorTarget = pair || { front: j.term, back: j.why };
    professorQuestion = `Hold on—you mentioned "${j.term}" like a buzzword. If a confused classmate stops you right there, how would you explain what ${j.term} actually does and why it matters?`;
  } else if (weakMissed) {
    professorTarget = weakMissed;
    professorQuestion = `Wait a second—you skipped "${weakMissed.front}" completely. Where does ${weakMissed.front} fit into ${cleanTopic}, and what would go wrong if it failed?`;
  } else {
    const fallbackTerm = extraConcepts[0] || cleanTopic;
    professorTarget = { front: fallbackTerm, back: `Explain the core mechanism and real-world consequence of ${fallbackTerm}.` };
    professorQuestion = `Solid overview—now push deeper: what is the single biggest exam trap or exception someone could miss about ${fallbackTerm}?`;
  }

  const coverageScore = sortedPairs.length
    ? Math.round(((nailed.length * 1.15) / Math.min(5, Math.max(2, sortedPairs.length))) * 65)
    : 40;
  const depthBonus = Math.min(25, Math.round(wordCount / 3)) + (usedAnalogyOrWhy ? 10 : 0);
  const jargonPenalty = Math.min(20, jargonAlerts.length * 8);
  const score = Math.max(15, Math.min(99, coverageScore + depthBonus - jargonPenalty));

  const wpm = durationSec >= 5 ? Math.round((wordCount / durationSec) * 60) : null;

  return {
    topic: cleanTopic,
    score,
    wordCount,
    sentenceCount: sentences.length,
    wpm,
    nailed:
      nailed.length > 0
        ? nailed
        : [
            {
              term: 'Active Recall Started',
              detail: 'You put the idea into your own words—now anchor it with 2–3 specific mechanisms from your notes or sources.',
            },
          ],
    jargonAlerts,
    professorQuestion,
    professorTarget,
  };
}

function playTimerChime(nextPhase = 'break', chimeId = 'soft-chime') {
  try {
    const AudioCtx =
      typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const isBreak = nextPhase === 'break';

    const playTone = ({
      freq,
      startOffset = 0,
      duration = 0.45,
      type = 'sine',
      peakGain = 0.12,
      attack = 0.025,
    }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0008, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + attack);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.04);
    };

    switch (chimeId) {
      case 'zen-bell': {
        const fundamental = isBreak ? 392.0 : 329.63;
        playTone({ freq: fundamental, duration: 1.5, type: 'sine', peakGain: 0.14, attack: 0.02 });
        playTone({ freq: fundamental * 2.0, duration: 1.1, type: 'sine', peakGain: 0.05, attack: 0.02 });
        playTone({ freq: fundamental * 2.756, duration: 0.85, type: 'sine', peakGain: 0.025, attack: 0.015 });
        break;
      }
      case 'marimba': {
        const pattern = isBreak
          ? [
              { freq: 392.0, offset: 0.0 },
              { freq: 329.63, offset: 0.11 },
              { freq: 440.0, offset: 0.21 },
              { freq: 523.25, offset: 0.35 },
            ]
          : [
              { freq: 293.66, offset: 0.0 },
              { freq: 392.0, offset: 0.11 },
              { freq: 329.63, offset: 0.21 },
              { freq: 440.0, offset: 0.35 },
            ];
        pattern.forEach(({ freq, offset }) => {
          playTone({
            freq,
            startOffset: offset,
            duration: 0.17,
            type: 'sine',
            peakGain: 0.19,
            attack: 0.004,
          });
          playTone({
            freq: freq * 3.98,
            startOffset: offset,
            duration: 0.045,
            type: 'triangle',
            peakGain: 0.055,
            attack: 0.002,
          });
        });
        break;
      }
      case 'warm-chord': {
        const chord = isBreak ? [261.63, 329.63, 392.0, 493.88] : [293.66, 369.99, 440.0, 554.37];
        chord.forEach((freq) => {
          playTone({
            freq,
            startOffset: 0,
            duration: 1.15,
            type: 'sine',
            peakGain: 0.065,
            attack: 0.12,
          });
        });
        break;
      }
      case 'bright-arpeggio': {
        const notes = isBreak
          ? [659.25, 783.99, 987.77, 1318.51, 1567.98]
          : [587.33, 739.99, 880.0, 1174.66, 1479.98];
        notes.forEach((freq, idx) => {
          const offset = idx * 0.065;
          playTone({
            freq,
            startOffset: offset,
            duration: 0.55,
            type: 'sine',
            peakGain: 0.1,
            attack: 0.008,
          });
          playTone({
            freq: freq * 2,
            startOffset: offset,
            duration: 0.32,
            type: 'sine',
            peakGain: 0.035,
            attack: 0.006,
          });
        });
        break;
      }
      case 'digital-beep': {
        const beepFreq = isBreak ? 880 : 1046.5;
        [0, 0.16, 0.38, 0.54].forEach((offset) => {
          playTone({
            freq: beepFreq,
            startOffset: offset,
            duration: 0.11,
            type: 'square',
            peakGain: 0.055,
            attack: 0.005,
          });
        });
        break;
      }
      case 'soft-chime':
      default: {
        const notes = isBreak ? [523.25, 659.25, 783.99] : [440, 554.37, 659.25];
        notes.forEach((freq, idx) => {
          playTone({
            freq,
            startOffset: idx * 0.14,
            duration: 0.45,
            type: 'sine',
            peakGain: 0.12,
            attack: 0.03,
          });
        });
        break;
      }
    }

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 2200);
  } catch {
    // Ignore autoplay/audio restrictions
  }
}

function formatTimerClock(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// ============================================================================
// INTERACTIVE CONCEPT WEB GRAPH BUILDER & AI GATEWAY HELPERS
// ============================================================================
function buildConceptWebData(notebook) {
  const pairs = extractTermPairs(
    notebook?.notesHtml || '',
    notebook?.title || '',
    notebook?.sources || []
  ).filter((p) => p.front && !/^start adding notes$/i.test(p.front));

  if (pairs.length === 0) {
    return { nodes: [], edges: [], sections: [] };
  }

  const stats = notebook?.conceptStats || {};
  const limited = pairs.slice(0, 18);

  const sectionMap = new Map();
  limited.forEach((p, idx) => {
    const secName = (p.section || notebook?.title || 'Core Concepts').trim();
    if (!sectionMap.has(secName)) sectionMap.set(secName, []);
    sectionMap.get(secName).push({ pair: p, idx });
  });

  const sections = Array.from(sectionMap.keys());
  const width = 760;
  const height = 440;
  const cx = width / 2;
  const cy = height / 2;

  const nodes = [];
  sections.forEach((secName, sIdx) => {
    const members = sectionMap.get(secName);
    const secAngle = (sIdx / Math.max(1, sections.length)) * Math.PI * 2 - Math.PI / 2;
    const clusterDistX = sections.length === 1 ? 0 : 195;
    const clusterDistY = sections.length === 1 ? 0 : 115;
    const clusterX = cx + Math.cos(secAngle) * clusterDistX;
    const clusterY = cy + Math.sin(secAngle) * clusterDistY;

    const ringRx =
      sections.length === 1
        ? Math.min(255, 110 + members.length * 14)
        : Math.min(125, 58 + members.length * 10);
    const ringRy =
      sections.length === 1
        ? Math.min(155, 78 + members.length * 8)
        : Math.min(82, 42 + members.length * 6);

    members.forEach(({ pair, idx }, mIdx) => {
      const mAngle =
        members.length === 1
          ? secAngle
          : secAngle + (mIdx / members.length) * Math.PI * 2;
      const rawX =
        members.length === 1
          ? clusterX
          : clusterX + Math.cos(mAngle) * ringRx;
      const rawY =
        members.length === 1
          ? clusterY
          : clusterY + Math.sin(mAngle) * ringRy;

      const x = Math.max(76, Math.min(width - 76, Math.round(rawX)));
      const y = Math.max(46, Math.min(height - 46, Math.round(rawY)));

      const conceptKey = normalizeConceptKey(pair.concept || pair.front);
      const heat = evaluateConceptHeat(stats[conceptKey]);
      const keywords = extractMeaningfulKeywords(`${pair.front} ${pair.back}`);

      nodes.push({
        id: `node-${idx}-${conceptKey.replace(/\s+/g, '-')}`,
        front: pair.front,
        back: pair.back,
        section: secName,
        sourceName: pair.sourceName || null,
        conceptKey,
        heatLevel: heat ? heat.level : 'neutral',
        heatLabel: heat ? heat.label : 'Unquizzed',
        heatReason: heat ? heat.reason : 'Not quizzed yet — click Quiz Cluster to test it',
        keywords,
        x,
        y,
      });
    });
  });

  const edges = [];
  const edgeKeys = new Set();
  const addEdge = (a, b, type, reason) => {
    const key = a.id < b.id ? `${a.id}__${b.id}` : `${b.id}__${a.id}`;
    if (edgeKeys.has(key) || a.id === b.id) return;
    edgeKeys.add(key);
    edges.push({
      id: key,
      source: a.id,
      target: b.id,
      type,
      reason,
    });
  };

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const aBackNorm = ` ${normalizeConceptKey(a.back)} `;
      const bBackNorm = ` ${normalizeConceptKey(b.back)} `;

      if (
        (b.conceptKey.length >= 4 && aBackNorm.includes(` ${b.conceptKey} `)) ||
        (a.conceptKey.length >= 4 && bBackNorm.includes(` ${a.conceptKey} `))
      ) {
        addEdge(a, b, 'cross', 'Direct concept reference');
        continue;
      }

      const bSet = new Set(b.keywords);
      const shared = a.keywords.filter((k) => bSet.has(k));
      if (shared.length >= 2) {
        addEdge(a, b, 'cross', `Shared: ${shared.slice(0, 2).join(', ')}`);
      }
    }
  }

  sections.forEach((secName) => {
    const secNodes = nodes.filter((n) => n.section === secName);
    for (let i = 0; i < secNodes.length - 1; i++) {
      addEdge(secNodes[i], secNodes[i + 1], 'section', `Same section: ${secName}`);
    }
  });

  return { nodes, edges, sections };
}

async function callStudyAI(task, payload) {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task, payload }),
  });
  if (!res.ok) throw new Error(`AI HTTP ${res.status}`);
  return await res.json();
}

function getNotebookAIContext(notebook, query = '') {
  const notesText = stripHtml(notebook?.notesHtml || '').slice(0, 14000);
  const sources = (notebook?.sources || []).filter(
    (s) => s?.content && !/^saved video reference link:/i.test(s.content)
  );
  const { snippet } = query
    ? findRelevantContext(query, notebook?.notesHtml || '', sources)
    : { snippet: '' };
  const sourceText = sources
    .map((s) => `[${s.name}]\n${String(s.content).slice(0, 4000)}`)
    .join('\n\n')
    .slice(0, 14000);

  return { notesText, sourceText, focusedSnippet: snippet };
}

function layoutConceptWebFromAI(aiWeb, conceptStats = {}) {
  const rawNodes = Array.isArray(aiWeb?.nodes) ? aiWeb.nodes.slice(0, 18) : [];
  if (rawNodes.length === 0) return null;

  const sectionMap = new Map();
  rawNodes.forEach((n, idx) => {
    const sec = (n.section || 'Core Concepts').trim();
    if (!sectionMap.has(sec)) sectionMap.set(sec, []);
    sectionMap.get(sec).push({ item: n, idx });
  });

  const sections = Array.from(sectionMap.keys());
  const cx = 380;
  const cy = 220;
  const nodes = [];

  sections.forEach((secName, sIdx) => {
    const members = sectionMap.get(secName);
    const secAngle = (sIdx / Math.max(1, sections.length)) * Math.PI * 2 - Math.PI / 2;
    const clusterX = cx + Math.cos(secAngle) * (sections.length === 1 ? 0 : 195);
    const clusterY = cy + Math.sin(secAngle) * (sections.length === 1 ? 0 : 115);
    const ringRx =
      sections.length === 1
        ? Math.min(255, 110 + members.length * 14)
        : Math.min(125, 58 + members.length * 10);
    const ringRy =
      sections.length === 1
        ? Math.min(155, 78 + members.length * 8)
        : Math.min(82, 42 + members.length * 6);

    members.forEach(({ item, idx }, mIdx) => {
      const mAngle =
        members.length === 1 ? secAngle : secAngle + (mIdx / members.length) * Math.PI * 2;
      const x = Math.max(
        76,
        Math.min(
          684,
          Math.round(members.length === 1 ? clusterX : clusterX + Math.cos(mAngle) * ringRx)
        )
      );
      const y = Math.max(
        46,
        Math.min(
          394,
          Math.round(members.length === 1 ? clusterY : clusterY + Math.sin(mAngle) * ringRy)
        )
      );
      const conceptKey = normalizeConceptKey(item.front);
      const heat = evaluateConceptHeat(conceptStats[conceptKey]);

      nodes.push({
        id: `node-ai-${idx}-${conceptKey.replace(/\s+/g, '-')}`,
        front: item.front,
        back: item.back,
        section: secName,
        sourceName: item.sourceName || null,
        conceptKey,
        heatLevel: heat ? heat.level : 'neutral',
        heatLabel: heat ? heat.label : 'Unquizzed',
        heatReason: heat ? heat.reason : 'Not quizzed yet — click Quiz Cluster to test it',
        keywords: extractMeaningfulKeywords(`${item.front} ${item.back}`),
        x,
        y,
      });
    });
  });

  const findNode = (label) => {
    const k = normalizeConceptKey(label);
    return (
      nodes.find((n) => n.conceptKey === k) ||
      nodes.find((n) => n.conceptKey.includes(k) || k.includes(n.conceptKey))
    );
  };

  const edges = [];
  const edgeKeys = new Set();
  (aiWeb.edges || []).forEach((e) => {
    const a = findNode(e.sourceFront);
    const b = findNode(e.targetFront);
    if (!a || !b || a.id === b.id) return;
    const key = a.id < b.id ? `${a.id}__${b.id}` : `${b.id}__${a.id}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({
      id: key,
      source: a.id,
      target: b.id,
      type: e.type === 'section' ? 'section' : 'cross',
      reason: e.reason || 'Related concept',
    });
  });

  return { nodes, edges, sections };
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const initialLocalRef = useRef(undefined);
  if (initialLocalRef.current === undefined) {
    initialLocalRef.current = readLocalWorkspace();
  }
  const initialLocal = initialLocalRef.current;

  const [user, setUser] = useState(null);
  const [cloudHydrated, setCloudHydrated] = useState(!db);
  const [saveStatus, setSaveStatus] = useState(db ? 'connecting' : 'saved');
  const [lastSavedAt, setLastSavedAt] = useState(() => initialLocal?.updatedAt || null);
  const isHydratingFromCloudRef = useRef(false);
  const lastPersistedJsonRef = useRef(null);
  const latestWorkspaceRef = useRef(null);
  const pendingSaveRef = useRef(false);

  const [folders, setFolders] = useState(() =>
    Array.isArray(initialLocal?.folders) ? initialLocal.folders : STARTER_FOLDERS
  );
  const [notebooks, setNotebooks] = useState(() =>
    Array.isArray(initialLocal?.notebooks) && initialLocal.notebooks.length > 0
      ? initialLocal.notebooks
      : STARTER_NOTEBOOKS
  );
  const [activeNotebookId, setActiveNotebookId] = useState(() => {
    const list =
      Array.isArray(initialLocal?.notebooks) && initialLocal.notebooks.length > 0
        ? initialLocal.notebooks
        : STARTER_NOTEBOOKS;
    if (
      initialLocal?.activeNotebookId &&
      list.some((n) => n.id === initialLocal.activeNotebookId)
    ) {
      return initialLocal.activeNotebookId;
    }
    return list[0].id;
  });
  const [exams, setExams] = useState(() =>
    Array.isArray(initialLocal?.exams) ? initialLocal.exams : STARTER_EXAMS
  );
  const [theme, setTheme] = useState(() => initialLocal?.theme || 'light');
  const [accentId, setAccentId] = useState(() => initialLocal?.accentId || 'terracotta');
  const [themePresetId, setThemePresetId] = useState(
    () => initialLocal?.themePresetId || 'warm-paper'
  );
  const [accentMode, setAccentMode] = useState(() => initialLocal?.accentMode || 'solid');
  const [customAccentHex, setCustomAccentHex] = useState(
    () => initialLocal?.customAccentHex || '#C85A32'
  );
  const [gradientColors, setGradientColors] = useState(() =>
    Array.isArray(initialLocal?.gradientColors) && initialLocal.gradientColors.length === 3
      ? initialLocal.gradientColors
      : ['#06B6D4', '#8B5CF6', '#10B981']
  );
  const [fontPairing, setFontPairing] = useState(() => initialLocal?.fontPairing || 'editorial');
  const [readingScale, setReadingScale] = useState(
    () => initialLocal?.readingScale || 'comfortable'
  );
  const [cardRadius, setCardRadius] = useState(() => initialLocal?.cardRadius || 'balanced');
  const [ambientBg, setAmbientBg] = useState(() =>
    typeof initialLocal?.ambientBg === 'boolean' ? initialLocal.ambientBg : true
  );

  const [activeTab, setActiveTab] = useState('notes'); // notes | quiz | explain | explore | settings
  const [showPlanner, setShowPlanner] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editingTitle, setEditingTitle] = useState(false);
  const [confirmDeleteNbId, setConfirmDeleteNbId] = useState(null);
  const [collapsedFolders, setCollapsedFolders] = useState({});
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [confirmDeleteFolderId, setConfirmDeleteFolderId] = useState(null);
  const [draggedNbId, setDraggedNbId] = useState(null);
  const [dragOverFolderId, setDragOverFolderId] = useState(null);

  // AI Loading States
  const [isOrganizing, setIsOrganizing] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [isGradingFrq, setIsGradingFrq] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [isAskingFollowUp, setIsAskingFollowUp] = useState(false);
  const [isGradingFeynman, setIsGradingFeynman] = useState(false);
  const [isGradingFeynmanReply, setIsGradingFeynmanReply] = useState(false);
  const [aiWebByNotebook, setAiWebByNotebook] = useState({});
  const [isMappingWeb, setIsMappingWeb] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const showToast = useCallback((message, tone = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // 1. Authenticate user before any cloud read/write
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth initialization failed:', err);
        setSaveStatus(readLocalWorkspace() ? 'saved' : 'error');
        setCloudHydrated(true);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const activePreset = useMemo(
    () => THEME_PRESETS.find((p) => p.id === themePresetId) || THEME_PRESETS[0],
    [themePresetId]
  );

  const accent = useMemo(() => {
    const primaryHex =
      accentMode === 'gradient'
        ? gradientColors[0] || '#06B6D4'
        : customAccentHex || '#C85A32';
    const fill =
      accentMode === 'gradient'
        ? `linear-gradient(135deg, ${gradientColors[0]}, ${gradientColors[1]}, ${gradientColors[2]})`
        : primaryHex;
    return {
      id: accentId,
      hex: primaryHex,
      fill,
      soft: hexToRgba(primaryHex, activePreset.isDark ? 0.18 : 0.12),
    };
  }, [accentId, accentMode, customAccentHex, gradientColors, activePreset.isDark]);

  const applyThemePreset = useCallback(
    (preset) => {
      setThemePresetId(preset.id);
      setTheme(preset.isDark ? 'dark' : 'light');
      setAccentMode(preset.accentMode);
      setCustomAccentHex(preset.accentHex);
      if (Array.isArray(preset.gradientColors) && preset.gradientColors.length === 3) {
        setGradientColors(preset.gradientColors);
      }
      const matchingSwatch = ACCENTS.find(
        (a) => a.hex.toLowerCase() === preset.accentHex.toLowerCase()
      );
      setAccentId(matchingSwatch ? matchingSwatch.id : 'custom');
      showToast(`Applied "${preset.name}" theme.`);
    },
    [showToast]
  );

  const handleSelectSolidAccent = (hex, swatchId = 'custom') => {
    setAccentMode('solid');
    setCustomAccentHex(hex);
    setAccentId(swatchId);
  };

  const handleResetAppearance = () => {
    const def = THEME_PRESETS[0];
    setThemePresetId(def.id);
    setTheme('light');
    setAccentMode('solid');
    setCustomAccentHex(def.accentHex);
    setAccentId('terracotta');
    setGradientColors(['#06B6D4', '#8B5CF6', '#10B981']);
    setFontPairing('editorial');
    setReadingScale('comfortable');
    setCardRadius('balanced');
    setAmbientBg(true);
    showToast('Appearance reset to default Warm Paper theme.');
  };

  const activeNotebook = useMemo(
    () => notebooks.find((n) => n.id === activeNotebookId) || notebooks[0],
    [notebooks, activeNotebookId]
  );

  const updateActiveNotebook = useCallback(
    (updater) => {
      setNotebooks((prev) =>
        prev.map((nb) => {
          if (nb.id !== activeNotebook?.id) return nb;
          const next = typeof updater === 'function' ? updater(nb) : { ...nb, ...updater };
          return { ...next, updatedAt: Date.now() };
        })
      );
    },
    [activeNotebook?.id]
  );

  const handleCreateNotebook = (targetFolderId = null) => {
    const folderObj = folders.find((f) => f.id === targetFolderId);
    const newNb = {
      id: `nb-${Date.now()}`,
      title: 'Untitled Study Notebook',
      subject: folderObj ? folderObj.name : 'General Studies',
      folderId: folderObj ? folderObj.id : null,
      updatedAt: Date.now(),
      notesHtml: '',
      sources: [],
      questions: [],
      refQuizText: '',
      conceptStats: {},
    };
    setNotebooks((prev) => [newNb, ...prev]);
    setActiveNotebookId(newNb.id);
    if (folderObj) {
      setCollapsedFolders((prev) => ({ ...prev, [folderObj.id]: false }));
    }
    setActiveTab('notes');
    showToast(
      folderObj
        ? `Created a fresh notebook inside "${folderObj.name}".`
        : 'Created a fresh notebook. Paste notes or upload a PDF/Word file to begin.'
    );
  };

  const handleCreateFolder = (e) => {
    e.preventDefault();
    const clean = newFolderName.trim();
    if (!clean) return;
    const newFolder = {
      id: `folder-${Date.now()}`,
      name: clean,
    };
    setFolders((prev) => [...prev, newFolder]);
    setNewFolderName('');
    setShowNewFolderInput(false);
    showToast(`Folder "${clean}" created.`);
  };

  const handleDeleteFolder = (folderId) => {
    setFolders((prev) => prev.filter((f) => f.id !== folderId));
    setNotebooks((prev) =>
      prev.map((nb) => (nb.folderId === folderId ? { ...nb, folderId: null } : nb))
    );
    setConfirmDeleteFolderId(null);
    showToast('Folder removed — its notebooks were safely moved to Unfiled.');
  };

  const handleMoveNotebookToFolder = (nbId, targetFolderId) => {
    setNotebooks((prev) =>
      prev.map((nb) =>
        nb.id === nbId ? { ...nb, folderId: targetFolderId || null, updatedAt: Date.now() } : nb
      )
    );
    if (targetFolderId) {
      setCollapsedFolders((prev) => ({ ...prev, [targetFolderId]: false }));
    }
  };

  const toggleFolderCollapse = (folderId) => {
    setCollapsedFolders((prev) => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  const handleDeleteNotebook = (id) => {
    const remaining = notebooks.filter((n) => n.id !== id);
    if (remaining.length === 0) {
      const now = Date.now();
      const fallback = {
        id: `nb-${now}`,
        title: 'Untitled Study Notebook',
        subject: 'General Studies',
        folderId: null,
        updatedAt: now,
        notesHtml: '',
        sources: [],
        questions: [],
        refQuizText: '',
        conceptStats: {},
      };
      setNotebooks([fallback]);
      setActiveNotebookId(fallback.id);
    } else {
      setNotebooks(remaining);
      if (activeNotebookId === id) {
        setActiveNotebookId(remaining[0].id);
      }
    }
    setConfirmDeleteNbId(null);
    showToast('Notebook deleted.');
  };

  // ============================================================================
  // TAB 1: NOTES & SOURCES (RICH EDITOR, AI AUTO-ORGANIZE, HEATMAP, FILE UPLOAD)
  // ============================================================================
  const editorRef = useRef(null);
  const isInternalEditRef = useRef(false);
  const fileInputRef = useRef(null);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [filterWeakOnly, setFilterWeakOnly] = useState(false);
  const [showAddSource, setShowAddSource] = useState(false);
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceContent, setNewSourceContent] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);

  const heatmapData = useMemo(
    () => analyzeNotesHeatmap(activeNotebook?.notesHtml || '', activeNotebook?.conceptStats || {}),
    [activeNotebook?.notesHtml, activeNotebook?.conceptStats]
  );

  useEffect(() => {
    const el = editorRef.current;
    if (!el || activeTab !== 'notes' || filterWeakOnly) return;
    if (isInternalEditRef.current) {
      isInternalEditRef.current = false;
    } else if (el.innerHTML !== (activeNotebook?.notesHtml || '')) {
      el.innerHTML = activeNotebook?.notesHtml || '';
    }
    applyLiveHeatmapToEditor(el, activeNotebook?.conceptStats || {});
  }, [activeNotebook?.id, activeNotebook?.notesHtml, activeNotebook?.conceptStats, activeTab, filterWeakOnly]);

  useEffect(() => {
    setUndoStack([]);
    setRedoStack([]);
    setFilterWeakOnly(false);
  }, [activeNotebook?.id]);

  const handleEditorInput = () => {
    const el = editorRef.current;
    if (!el) return;
    isInternalEditRef.current = true;
    const html = el.innerHTML;
    updateActiveNotebook({ notesHtml: html });
    applyLiveHeatmapToEditor(el, activeNotebook?.conceptStats || {});
  };

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prevHtml = undoStack[undoStack.length - 1];
    const currentHtml = activeNotebook?.notesHtml || '';
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s.slice(-19), currentHtml]);
    isInternalEditRef.current = false;
    updateActiveNotebook({ notesHtml: prevHtml });
    showToast('Undid last structure change.');
  }, [undoStack, activeNotebook?.notesHtml, updateActiveNotebook, showToast]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const nextHtml = redoStack[redoStack.length - 1];
    const currentHtml = activeNotebook?.notesHtml || '';
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s.slice(-19), currentHtml]);
    isInternalEditRef.current = false;
    updateActiveNotebook({ notesHtml: nextHtml });
    showToast('Redid structure change.');
  }, [redoStack, activeNotebook?.notesHtml, updateActiveNotebook, showToast]);

  const handleEditorKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      if (e.shiftKey) {
        if (redoStack.length > 0) {
          e.preventDefault();
          handleRedo();
        }
      } else if (undoStack.length > 0) {
        e.preventDefault();
        handleUndo();
      }
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      document.execCommand(e.shiftKey ? 'outdent' : 'indent');
      handleEditorInput();
    }
  };

  const execFormat = (cmd, value = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    handleEditorInput();
  };

  const handleAutoOrganize = async () => {
    const currentHtml = editorRef.current ? editorRef.current.innerHTML : activeNotebook?.notesHtml || '';
    if (!stripHtml(currentHtml)) {
      showToast('Type or paste some notes first before Auto-Organizing.', 'warn');
      return;
    }

    setIsOrganizing(true);
    let result = null;
    try {
      const { notesText, sourceText } = getNotebookAIContext(activeNotebook);
      const aiRes = await callStudyAI('organize', {
        title: activeNotebook?.title,
        subject: activeNotebook?.subject,
        notesText,
        sourceText,
      });
      if (aiRes?.html) {
        result = { ...aiRes, html: sanitizeNoteHtml(aiRes.html) };
      }
    } catch {
      // Fall back to local organizer
    } finally {
      setIsOrganizing(false);
    }

    if (!result) {
      result = autoOrganizeNotesHtml(currentHtml);
    }

    setUndoStack((s) => [...s.slice(-19), currentHtml]);
    setRedoStack([]);
    isInternalEditRef.current = false;
    updateActiveNotebook({ notesHtml: result.html });
    showToast(
      `Organized ${result.linesProcessed} line${result.linesProcessed === 1 ? '' : 's'} into ${
        result.sectionsCount || 1
      } section${result.sectionsCount === 1 ? '' : 's'} (${result.termsCount} key term${
        result.termsCount === 1 ? '' : 's'
      } bolded).`
    );
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingFile(true);
    try {
      const added = [];
      for (const file of files) {
        const { text, fileType } = await extractTextFromUploadedFile(file);
        if (!text || text.trim().length < 4) {
          showToast(`Could not extract readable text from "${file.name}".`, 'warn');
          continue;
        }
        added.push({
          id: `src-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          fileType,
          addedAt: Date.now(),
          content: text.slice(0, 60000),
        });
      }
      if (added.length > 0) {
        updateActiveNotebook((nb) => ({
          ...nb,
          sources: [...added, ...(nb.sources || [])],
        }));
        showToast(
          `Uploaded ${added.length} source${added.length === 1 ? '' : 's'} — ready for Quizzes, Explain, & Concept Web!`
        );
      }
    } catch (err) {
      console.error('File upload failed:', err);
      showToast('Error reading file. Try .pdf, .docx, .odt, .rtf, .txt, or .md.', 'warn');
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddTextSource = (e) => {
    e.preventDefault();
    if (!newSourceContent.trim()) return;
    const src = {
      id: `src-${Date.now()}`,
      name: newSourceName.trim() || 'Pasted Reading Excerpt',
      fileType: 'NOTE',
      addedAt: Date.now(),
      content: newSourceContent.trim(),
    };
    updateActiveNotebook((nb) => ({
      ...nb,
      sources: [src, ...(nb.sources || [])],
    }));
    setNewSourceName('');
    setNewSourceContent('');
    setShowAddSource(false);
    showToast(`Added "${src.name}" to Sources.`);
  };

  const handleDeleteSource = (srcId) => {
    updateActiveNotebook((nb) => ({
      ...nb,
      sources: (nb.sources || []).filter((s) => s.id !== srcId),
    }));
    showToast('Source removed.');
  };

  // ============================================================================
  // TAB 2: QUIZ & PRACTICE (AI QUESTION GEN + SEMANTIC FRQ GRADING + FALLBACK)
  // ============================================================================
  const [quizCount, setQuizCount] = useState(6);
  const [quizDifficulty, setQuizDifficulty] = useState('Hard');
  const [quizTypes, setQuizTypes] = useState(['mcq', 'tf', 'short']);
  const [showTeacherStyle, setShowTeacherStyle] = useState(false);

  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [shortAnswerInput, setShortAnswerInput] = useState('');
  const [confidence, setConfidence] = useState('kinda'); // 'guess' | 'kinda' | 'locked'
  const [answerSubmitted, setAnswerSubmitted] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [sessionResults, setSessionResults] = useState([]);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    setQuizQuestions([]);
    setQuizIndex(0);
    setSelectedAnswer('');
    setShortAnswerInput('');
    setConfidence('kinda');
    setAnswerSubmitted(false);
    setLastResult(null);
    setSessionResults([]);
    setQuizFinished(false);
  }, [activeNotebook?.id]);

  const teacherStyleProfile = useMemo(
    () => parseTeacherStyleProfile(activeNotebook?.refQuizText || ''),
    [activeNotebook?.refQuizText]
  );

  const toggleQuizType = (typeId) => {
    setQuizTypes((prev) =>
      prev.includes(typeId)
        ? prev.length > 1
          ? prev.filter((t) => t !== typeId)
          : prev
        : [...prev, typeId]
    );
  };

  const startFreshAssessment = useCallback(
    async (focusTerms = []) => {
      const { notesText, sourceText } = getNotebookAIContext(activeNotebook);
      if (!notesText && !sourceText) {
        showToast('Add some notes or upload a PDF/Word source first to generate a quiz.', 'warn');
        setActiveTab('notes');
        return;
      }

      const targetCount =
        focusTerms.length > 0 ? Math.min(8, Math.max(3, focusTerms.length)) : quizCount;
      setIsGeneratingQuiz(true);
      let generated = [];

      try {
        const aiRes = await callStudyAI('quiz', {
          topic: activeNotebook?.title,
          subject: activeNotebook?.subject,
          count: targetCount,
          difficulty: quizDifficulty,
          allowedTypes: quizTypes,
          focusTerms,
          conceptStats: activeNotebook?.conceptStats || {},
          teacherStyleSample: activeNotebook?.refQuizText || '',
          avoidRepeatingStems: quizQuestions.map((q) => q.question),
          notesText,
          sourceText,
        });
        if (Array.isArray(aiRes?.questions) && aiRes.questions.length > 0) {
          generated = aiRes.questions;
        }
      } catch {
        // Fall back to local generator
      } finally {
        setIsGeneratingQuiz(false);
      }

      if (generated.length === 0) {
        generated = generateLocalQuestions({
          notebook: activeNotebook,
          count: targetCount,
          difficulty: quizDifficulty,
          types: quizTypes,
          refQuizText: activeNotebook?.refQuizText || '',
          previousQuestions: quizQuestions,
          focusTerms,
        });
      }

      if (generated.length === 0) {
        showToast('Add some notes or upload a PDF/Word source first to generate a quiz.', 'warn');
        setActiveTab('notes');
        return;
      }

      setQuizQuestions(generated);
      setQuizIndex(0);
      setSelectedAnswer('');
      setShortAnswerInput('');
      setConfidence('kinda');
      setAnswerSubmitted(false);
      setLastResult(null);
      setSessionResults([]);
      setQuizFinished(false);
      setActiveTab('quiz');
      showToast(
        focusTerms.length > 0
          ? `Built a ${generated.length}-question cluster drill!`
          : `Generated ${generated.length} ${quizDifficulty} exam-grade questions.`
      );
    },
    [activeNotebook, quizCount, quizDifficulty, quizTypes, quizQuestions, showToast]
  );

  const handleSubmitAnswer = async () => {
    const q = quizQuestions[quizIndex];
    if (!q) return;

    let userAnswer = selectedAnswer;
    let isCorrect = false;
    let customExplanation = q.explanation;

    if (q.type === 'short') {
      userAnswer = shortAnswerInput.trim();
      if (!userAnswer) {
        showToast('Type your response before checking.', 'warn');
        return;
      }
      setIsGradingFrq(true);
      let gradedByAi = false;
      try {
        const aiGrade = await callStudyAI('grade_frq', {
          subject: activeNotebook?.subject,
          question: q.question,
          correctAnswer: q.correctAnswer,
          studentAnswer: userAnswer,
        });
        if (typeof aiGrade?.isCorrect === 'boolean') {
          isCorrect = aiGrade.isCorrect;
          customExplanation = `${aiGrade.feedback} (Score: ${aiGrade.scorePct}%) — Rubric: ${q.explanation}`;
          gradedByAi = true;
        }
      } catch {
        // Fall back to rubric keyword matching
      } finally {
        setIsGradingFrq(false);
      }

      if (!gradedByAi) {
        const userNorm = ` ${normalizeConceptKey(userAnswer)} `;
        const rubric =
          q.rubricKeywords && q.rubricKeywords.length > 0
            ? q.rubricKeywords
            : extractMeaningfulKeywords(q.correctAnswer).slice(0, 6);
        const hits = rubric.filter((kw) => userNorm.includes(kw));
        isCorrect =
          rubric.length > 0
            ? hits.length >= Math.max(1, Math.ceil(rubric.length * 0.35)) && userAnswer.split(/\s+/).length >= 5
            : userAnswer.length >= 18;
      }
    } else {
      if (!selectedAnswer) {
        showToast('Pick an answer choice first.', 'warn');
        return;
      }
      isCorrect = selectedAnswer === q.correctAnswer;
    }

    let bucket = 'shaky';
    if (!isCorrect && confidence === 'locked') bucket = 'blindspot';
    else if (isCorrect && confidence === 'guess') bucket = 'lucky';
    else if (isCorrect && confidence === 'locked') bucket = 'mastery';

    const conceptKey = resolveQuestionConceptKey(q, activeNotebook);
    const now = Date.now();

    if (conceptKey) {
      updateActiveNotebook((nb) => {
        const prevStats = nb.conceptStats || {};
        const prev = prevStats[conceptKey] || {
          attempts: 0,
          correct: 0,
          wrong: 0,
          blindSpots: 0,
          luckyGuesses: 0,
          confidentCorrect: 0,
          lastPracticed: 0,
          hiddenUntil: 0,
        };
        const nextConfidentCorrect = prev.confidentCorrect + (bucket === 'mastery' ? 1 : 0);
        const nextStat = {
          attempts: prev.attempts + 1,
          correct: prev.correct + (isCorrect ? 1 : 0),
          wrong: prev.wrong + (isCorrect ? 0 : 1),
          blindSpots: prev.blindSpots + (bucket === 'blindspot' ? 1 : 0),
          luckyGuesses: prev.luckyGuesses + (bucket === 'lucky' ? 1 : 0),
          confidentCorrect: nextConfidentCorrect,
          lastPracticed: now,
          hiddenUntil:
            bucket === 'mastery' && nextConfidentCorrect >= 2 && prev.wrong === 0
              ? now + MASTERY_HIDE_MS
              : isCorrect
              ? prev.hiddenUntil
              : 0,
        };
        return {
          ...nb,
          conceptStats: {
            ...prevStats,
            [conceptKey]: nextStat,
          },
        };
      });
    }

    const resultRecord = {
      questionId: q.id,
      concept: q.concept || conceptKey || 'Concept',
      question: q.question,
      userAnswer,
      correctAnswer: q.correctAnswer,
      explanation: customExplanation,
      isCorrect,
      confidence,
      bucket,
    };

    setLastResult(resultRecord);
    setSessionResults((prev) => [...prev, resultRecord]);
    setAnswerSubmitted(true);
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 >= quizQuestions.length) {
      setQuizFinished(true);
    } else {
      setQuizIndex((i) => i + 1);
      setSelectedAnswer('');
      setShortAnswerInput('');
      setConfidence('kinda');
      setAnswerSubmitted(false);
      setLastResult(null);
    }
  };
  // ============================================================================
  // TAB 3: EXPLAIN (AI CONCEPT EXPLAINER, NATURAL TTS, & REVERSE-FEYNMAN DEFENSE)
  // ============================================================================
  const [explainSubMode, setExplainSubMode] = useState('explainer'); // 'explainer' | 'feynman'
  const [explainPrompt, setExplainPrompt] = useState('');
  const [explainMode, setExplainMode] = useState('eli5'); // 'eli5' | 'detailed'
  const [explanation, setExplanation] = useState(null);
  const [followUpInput, setFollowUpInput] = useState('');
  const [followUpHistory, setFollowUpHistory] = useState([]);

  // Natural Voice TTS State
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState(
    () => initialLocal?.preferredVoiceURI || ''
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.0);

  // Reverse-Feynman Voice Defense State
  const [feynmanTopic, setFeynmanTopic] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [feynmanSecondsLeft, setFeynmanSecondsLeft] = useState(60);
  const [feynmanUsedMic, setFeynmanUsedMic] = useState(false);
  const [feynmanTranscript, setFeynmanTranscript] = useState('');
  const [feynmanResult, setFeynmanResult] = useState(null);
  const [feynmanFollowUpInput, setFeynmanFollowUpInput] = useState('');
  const [feynmanFollowUpFeedback, setFeynmanFollowUpFeedback] = useState('');
  const recognitionRef = useRef(null);
  const speechSessionRef = useRef(0);

  useEffect(() => {
    setExplanation(null);
    setFollowUpHistory([]);
    setFeynmanResult(null);
    setFeynmanTranscript('');
    setFeynmanFollowUpInput('');
    setFeynmanFollowUpFeedback('');
    setFeynmanTopic('');
    setExplainPrompt('');
    setFeynmanUsedMic(false);
  }, [activeNotebook?.id]);

  // Load natural voices for TTS
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      const sorted = [...list].sort((a, b) => scoreNaturalVoice(b) - scoreNaturalVoice(a));
      setVoices(sorted);
      setSelectedVoiceURI((prev) => prev || sorted[0]?.voiceURI || '');
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleStopSpeaking = useCallback(() => {
    speechSessionRef.current += 1;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const handleSpeakExplanation = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis || !explanation) {
      showToast('Speech synthesis is unavailable in this browser.', 'warn');
      return;
    }
    const sessionId = ++speechSessionRef.current;
    window.speechSynthesis.cancel();
    const segments = buildConversationalScript(explanation);
    if (segments.length === 0) return;

    const chosenVoice = voices.find((v) => v.voiceURI === selectedVoiceURI) || voices[0] || null;
    setIsSpeaking(true);

    let idx = 0;
    const speakNext = () => {
      if (speechSessionRef.current !== sessionId) return;
      if (idx >= segments.length) {
        setIsSpeaking(false);
        return;
      }
      const utter = new SpeechSynthesisUtterance(segments[idx]);
      if (chosenVoice) utter.voice = chosenVoice;
      utter.rate = speechRate;
      utter.pitch = 1.0;
      utter.onend = () => {
        if (speechSessionRef.current !== sessionId) return;
        idx += 1;
        speakNext();
      };
      utter.onerror = () => {
        if (speechSessionRef.current === sessionId) setIsSpeaking(false);
      };
      window.speechSynthesis.speak(utter);
    };
    speakNext();
  };

  const handleGenerateExplanation = useCallback(
    async (customPrompt = null, customMode = null) => {
      handleStopSpeaking();
      const targetPrompt =
        (customPrompt !== null ? customPrompt : explainPrompt).trim() ||
        activeNotebook?.title ||
        'Core Concept';
      const targetMode = customMode || explainMode;
      setExplainPrompt(targetPrompt);
      setExplainMode(targetMode);
      setFollowUpHistory([]);
      setExplainSubMode('explainer');
      setActiveTab('explain');
      setIsExplaining(true);

      let built = null;
      try {
        const { notesText, sourceText, focusedSnippet } = getNotebookAIContext(
          activeNotebook,
          targetPrompt
        );
        built = await callStudyAI('explain', {
          concept: targetPrompt,
          mode: targetMode,
          subject: activeNotebook?.subject,
          title: activeNotebook?.title,
          focusedSnippet,
          notesText,
          sourceText,
        });
      } catch {
        // Fall back to local explainer
      } finally {
        setIsExplaining(false);
      }

      setExplanation(built || buildLocalExplanation(targetPrompt, targetMode, activeNotebook));
    },
    [explainPrompt, explainMode, activeNotebook, handleStopSpeaking]
  );

  const handleAskFollowUp = async (e) => {
    e.preventDefault();
    const q = followUpInput.trim();
    if (!q) return;
    setFollowUpInput('');
    setIsAskingFollowUp(true);

    let reply = null;
    try {
      const { notesText, sourceText } = getNotebookAIContext(
        activeNotebook,
        `${explanation?.title || ''} ${q}`
      );
      reply = await callStudyAI('followup', {
        concept: explanation?.title,
        question: q,
        history: followUpHistory.slice(-6),
        notesText,
        sourceText,
      });
    } catch {
      // Fall back to local snippet search
    } finally {
      setIsAskingFollowUp(false);
    }

    if (reply?.answer) {
      setFollowUpHistory((prev) => [
        ...prev,
        { question: q, answer: reply.answer, origins: reply.origins || [] },
      ]);
    } else {
      const { snippet, matchedOrigins } = findRelevantContext(
        `${explanation?.title || ''} ${q}`,
        activeNotebook?.notesHtml || '',
        activeNotebook?.sources || []
      );
      const answer = snippet
        ? `Based on ${matchedOrigins.join(', ')}: ${snippet}`
        : `Good follow-up! Check how "${q}" connects back to the core mechanism of ${
            explanation?.title || activeNotebook?.title || 'this topic'
          }, and add any missing detail straight into your Notes.`;
      setFollowUpHistory((prev) => [...prev, { question: q, answer, origins: matchedOrigins }]);
    }
  };

  const stopRecording = useCallback(() => {
    setIsRecording(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already stopped
      }
      recognitionRef.current = null;
    }
  }, []);

  const startRecording = () => {
    const SpeechRec =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);
    setFeynmanResult(null);
    setFeynmanFollowUpFeedback('');
    setFeynmanSecondsLeft(60);

    if (!SpeechRec) {
      showToast('Live voice transcription requires Chrome/Edge/Safari — you can also type your defense below.', 'warn');
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';
      let finalSoFar = feynmanTranscript ? `${feynmanTranscript.trim()} ` : '';
      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalSoFar += `${text} `;
          } else {
            interim += text;
          }
        }
        setFeynmanTranscript((finalSoFar + interim).trim());
      };
      rec.onerror = () => {
        setIsRecording(false);
      };
      rec.onend = () => {
        setIsRecording(false);
      };
      recognitionRef.current = rec;
      rec.start();
      setIsRecording(true);
      setFeynmanUsedMic(true);
    } catch {
      showToast('Could not access microphone. Check browser permissions or type your defense below.', 'warn');
    }
  };

  useEffect(() => {
    if (!isRecording) return;
    const id = setInterval(() => {
      setFeynmanSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [isRecording]);

  useEffect(() => {
    if (isRecording && feynmanSecondsLeft === 0) {
      stopRecording();
      showToast('60 seconds up! Click "Grade My Defense" for your scorecard.');
    }
  }, [isRecording, feynmanSecondsLeft, stopRecording, showToast]);

  const handleEvaluateFeynman = async () => {
    if (isRecording) stopRecording();
    const clean = feynmanTranscript.trim();
    const wordCount = clean ? clean.split(/\s+/).filter(Boolean).length : 0;
    if (!clean || wordCount < 6) {
      showToast('Speak or type at least a sentence explaining the concept first.', 'warn');
      return;
    }

    const topic = feynmanTopic || activeNotebook?.title || 'Core Concept';
    const elapsed = feynmanUsedMic ? Math.max(5, 60 - feynmanSecondsLeft) : 0;
    const wpm = elapsed >= 5 ? Math.round((wordCount / elapsed) * 60) : null;

    setIsGradingFeynman(true);
    let aiResult = null;
    try {
      const { notesText, sourceText } = getNotebookAIContext(activeNotebook, topic);
      aiResult = await callStudyAI('feynman', {
        topic,
        transcript: clean,
        notesText,
        sourceText,
      });
    } catch {
      // Fall back to local evaluator
    } finally {
      setIsGradingFeynman(false);
    }

    if (aiResult?.professorQuestion) {
      setFeynmanResult({
        ...aiResult,
        wordCount,
        sentenceCount: splitSentencesSafely(clean).length,
        wpm,
      });
    } else {
      setFeynmanResult(
        evaluateReverseFeynmanDefense({
          topic,
          transcript: clean,
          durationSec: elapsed,
          notebook: activeNotebook,
        })
      );
    }
    setFeynmanFollowUpInput('');
    setFeynmanFollowUpFeedback('');
  };

  const handleSubmitProfessorAnswer = async (e) => {
    e.preventDefault();
    const ans = feynmanFollowUpInput.trim();
    if (!ans || !feynmanResult) return;

    setIsGradingFeynmanReply(true);
    try {
      const aiReply = await callStudyAI('feynman_followup', {
        professorQuestion: feynmanResult.professorQuestion,
        targetConcept: feynmanResult.professorTarget,
        studentReply: ans,
      });
      if (aiReply?.feedback) {
        setFeynmanFollowUpFeedback(aiReply.feedback);
        return;
      }
    } catch {
      // Fall back to keyword check
    } finally {
      setIsGradingFeynmanReply(false);
    }

    const target = feynmanResult.professorTarget;
    const targetKws = extractMeaningfulKeywords(`${target?.front || ''} ${target?.back || ''}`);
    const normAns = ` ${normalizeConceptKey(ans)} `;
    const hits = targetKws.filter((k) => normAns.includes(k));
    if (hits.length >= 2 || ans.split(/\s+/).length >= 12) {
      setFeynmanFollowUpFeedback(
        `Strong recovery! You nailed the core gap (${hits.slice(0, 3).join(', ') || 'clear reasoning'}). Reference anchor: ${target?.back || ''}`
      );
    } else {
      setFeynmanFollowUpFeedback(
        `Close—make sure to anchor it directly to "${target?.front}": ${target?.back || ''}`
      );
    }
  };

  // ============================================================================
  // TAB 4: EXPLORE MORE (CONCEPT WEB + AI SEMANTIC LINKS, VIDEOS, INDEX CARDS)
  // ============================================================================
  const [exploreQuery, setExploreQuery] = useState('');
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const [selectedWebNodeId, setSelectedWebNodeId] = useState(null);
  const [webFilter, setWebFilter] = useState('all'); // 'all' | 'weak'
  const [webNodePositions, setWebNodePositions] = useState({});
  const [draggingWebNodeId, setDraggingWebNodeId] = useState(null);
  const webSvgRef = useRef(null);

  useEffect(() => {
    setFlashcardIndex(0);
    setFlashcardFlipped(false);
    setExploreQuery('');
    setSelectedWebNodeId(null);
    setWebNodePositions({});
    setWebFilter('all');
  }, [activeNotebook?.id]);

  const localConceptWeb = useMemo(
    () => buildConceptWebData(activeNotebook),
    [activeNotebook]
  );

  const rawAiWeb = aiWebByNotebook[activeNotebook?.id];
  const conceptWeb = useMemo(() => {
    if (!rawAiWeb) return localConceptWeb;
    const stats = activeNotebook?.conceptStats || {};
    return {
      ...rawAiWeb,
      nodes: rawAiWeb.nodes.map((node) => {
        const heat = evaluateConceptHeat(stats[node.conceptKey]);
        return {
          ...node,
          heatLevel: heat ? heat.level : 'neutral',
          heatLabel: heat ? heat.label : 'Unquizzed',
          heatReason: heat ? heat.reason : 'Not quizzed yet — click Quiz Cluster to test it',
        };
      }),
    };
  }, [rawAiWeb, localConceptWeb, activeNotebook?.conceptStats]);

  const handleBuildAIConceptWeb = async () => {
    const { notesText, sourceText } = getNotebookAIContext(activeNotebook);
    if (!notesText && !sourceText) {
      showToast('Add notes or upload a source first.', 'warn');
      return;
    }
    setIsMappingWeb(true);
    try {
      const aiWeb = await callStudyAI('concept_web', {
        title: activeNotebook?.title,
        subject: activeNotebook?.subject,
        notesText,
        sourceText,
      });
      const laidOut = layoutConceptWebFromAI(aiWeb, activeNotebook?.conceptStats || {});
      if (laidOut) {
        setAiWebByNotebook((prev) => ({ ...prev, [activeNotebook.id]: laidOut }));
        setWebNodePositions({});
        setSelectedWebNodeId(null);
        showToast(`AI mapped ${laidOut.nodes.length} concepts and ${laidOut.edges.length} semantic links.`);
      }
    } catch {
      showToast('AI mapping unavailable — showing local Concept Web.', 'warn');
    } finally {
      setIsMappingWeb(false);
    }
  };

  const activeWebNode = useMemo(() => {
    if (conceptWeb.nodes.length === 0) return null;
    return (
      conceptWeb.nodes.find((n) => n.id === selectedWebNodeId) ||
      conceptWeb.nodes.find((n) => n.heatLevel === 'red') ||
      conceptWeb.nodes[0]
    );
  }, [conceptWeb.nodes, selectedWebNodeId]);

  const activeWebNeighbors = useMemo(() => {
    if (!activeWebNode) return [];
    const neighborIds = new Set();
    const edgeReasonByNeighbor = {};
    conceptWeb.edges.forEach((e) => {
      if (e.source === activeWebNode.id) {
        neighborIds.add(e.target);
        edgeReasonByNeighbor[e.target] = e.reason;
      } else if (e.target === activeWebNode.id) {
        neighborIds.add(e.source);
        edgeReasonByNeighbor[e.source] = e.reason;
      }
    });
    return conceptWeb.nodes
      .filter((n) => neighborIds.has(n.id))
      .map((n) => ({ ...n, linkReason: edgeReasonByNeighbor[n.id] }));
  }, [activeWebNode, conceptWeb.edges, conceptWeb.nodes]);

  const handleWebPointerMove = (e) => {
    if (!draggingWebNodeId || !webSvgRef.current) return;
    const rect = webSvgRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(54, Math.min(706, ((e.clientX - rect.left) / rect.width) * 760));
    const y = Math.max(36, Math.min(404, ((e.clientY - rect.top) / rect.height) * 440));
    setWebNodePositions((prev) => ({
      ...prev,
      [draggingWebNodeId]: { x, y },
    }));
  };

  const handleWebPointerUp = (e) => {
    if (draggingWebNodeId) {
      setDraggingWebNodeId(null);
      if (e?.pointerId !== undefined) {
        try {
          webSvgRef.current?.releasePointerCapture?.(e.pointerId);
        } catch {
          // Ignore if not captured
        }
      }
    }
  };

  const keyConcepts = useMemo(
    () => extractKeyConcepts(activeNotebook?.notesHtml || '', activeNotebook?.sources || []),
    [activeNotebook?.notesHtml, activeNotebook?.sources]
  );

  const flashcards = useMemo(
    () =>
      extractTermPairs(
        activeNotebook?.notesHtml || '',
        activeNotebook?.title || '',
        activeNotebook?.sources || []
      ),
    [activeNotebook?.notesHtml, activeNotebook?.title, activeNotebook?.sources]
  );

  const curatedTopics = useMemo(() => {
    const q = exploreQuery.trim();
    const base = q
      ? [q]
      : keyConcepts.length > 0
      ? keyConcepts.slice(0, 6)
      : [activeNotebook?.title || 'Study Topic'];
    return base.map((topic) => ({
      topic,
      youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${topic} explained`.trim()
      )}`,
      khanUrl: `https://www.khanacademy.org/search?page_search_query=${encodeURIComponent(topic)}`,
      wikiUrl: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(topic)}`,
    }));
  }, [exploreQuery, keyConcepts, activeNotebook?.title]);

  const handleSaveVideoRef = (topic, url) => {
    const newSrc = {
      id: `src-vid-${Date.now()}`,
      name: `Video Ref: ${topic}`,
      fileType: 'LINK',
      addedAt: Date.now(),
      content: `Saved video reference link: ${url}`,
    };
    updateActiveNotebook((nb) => ({
      ...nb,
      sources: [newSrc, ...(nb.sources || [])],
    }));
    showToast(`Saved "${topic}" reference to Sources.`);
  };

  // ============================================================================
  // GLOBAL EXAM PLANNER STATE
  // ============================================================================
  const [newExamTitle, setNewExamTitle] = useState('');
  const [newExamDate, setNewExamDate] = useState(
    new Date(Date.now() + 7 * 86400 * 1000).toISOString().slice(0, 10)
  );

  const handleAddExam = (e) => {
    e.preventDefault();
    if (!newExamTitle.trim()) return;
    const safeDate = newExamDate || new Date(Date.now() + 7 * 86400 * 1000).toISOString().slice(0, 10);
    const exam = {
      id: `ex-${Date.now()}`,
      title: newExamTitle.trim(),
      subject: activeNotebook?.subject || 'Course',
      date: safeDate,
      notebookId: activeNotebook?.id,
      tasks: [
        { id: `t-${Date.now()}-1`, label: 'Filter & review weak heatmap spots', done: false },
        { id: `t-${Date.now()}-2`, label: 'Run a confidence-checked practice exam', done: false },
      ],
    };
    setExams((prev) => [exam, ...prev]);
    setNewExamTitle('');
    showToast('Exam added to your planner.');
  };

  const toggleExamTask = (examId, taskId) => {
    setExams((prev) =>
      prev.map((ex) =>
        ex.id !== examId
          ? ex
          : {
              ...ex,
              tasks: ex.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            }
      )
    );
  };

  const deleteExam = (examId) => {
    setExams((prev) => prev.filter((ex) => ex.id !== examId));
  };

  // ============================================================================
  // STUDY TIME (REPEATING STUDY & BREAK TIMER)
  // ============================================================================
  const [showStudyTime, setShowStudyTime] = useState(false);
  const [studyMinutes, setStudyMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [studyMinutesInput, setStudyMinutesInput] = useState('25');
  const [breakMinutesInput, setBreakMinutesInput] = useState('5');
  const [timerPhase, setTimerPhase] = useState('study'); // 'study' | 'break'
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerHasStarted, setTimerHasStarted] = useState(false);
  const [timerAutoRepeat, setTimerAutoRepeat] = useState(true);
  const [timerSoundOn, setTimerSoundOn] = useState(true);
  const [timerChime, setTimerChime] = useState(() =>
    initialLocal?.timerChime && TIMER_CHIMES.some((c) => c.id === initialLocal.timerChime)
      ? initialLocal.timerChime
      : 'soft-chime'
  );
  const [completedStudyCycles, setCompletedStudyCycles] = useState(0);
  const [focusedMinutesToday, setFocusedMinutesToday] = useState(0);

  const handleTimerChimeChange = (nextChimeId) => {
    setTimerChime(nextChimeId);
    if (timerSoundOn) {
      playTimerChime('break', nextChimeId);
    }
  };

  // Keep latestWorkspaceRef up to date during render so tab-close flushes never miss an edit
  latestWorkspaceRef.current = {
    folders,
    notebooks,
    activeNotebookId,
    exams,
    theme,
    accentId,
    themePresetId,
    accentMode,
    customAccentHex,
    gradientColors,
    fontPairing,
    readingScale,
    cardRadius,
    ambientBg,
    preferredVoiceURI: selectedVoiceURI,
    timerChime,
  };
  if (lastPersistedJsonRef.current === null) {
    lastPersistedJsonRef.current = JSON.stringify(latestWorkspaceRef.current);
  }

  const applyWorkspaceSnapshot = useCallback((data) => {
    if (!data || typeof data !== 'object') return;
    isHydratingFromCloudRef.current = true;
    if (Array.isArray(data.folders)) setFolders(data.folders);
    if (Array.isArray(data.notebooks) && data.notebooks.length > 0) {
      setNotebooks(data.notebooks);
      const validActive = data.notebooks.some((n) => n.id === data.activeNotebookId)
        ? data.activeNotebookId
        : data.notebooks[0].id;
      setActiveNotebookId(validActive);
    }
    if (Array.isArray(data.exams)) setExams(data.exams);
    if (data.theme) setTheme(data.theme);
    if (data.accentId) setAccentId(data.accentId);
    if (data.themePresetId) setThemePresetId(data.themePresetId);
    if (data.accentMode) setAccentMode(data.accentMode);
    if (data.customAccentHex) setCustomAccentHex(data.customAccentHex);
    if (Array.isArray(data.gradientColors) && data.gradientColors.length === 3) {
      setGradientColors(data.gradientColors);
    }
    if (data.fontPairing) setFontPairing(data.fontPairing);
    if (data.readingScale) setReadingScale(data.readingScale);
    if (data.cardRadius) setCardRadius(data.cardRadius);
    if (typeof data.ambientBg === 'boolean') setAmbientBg(data.ambientBg);
    if (typeof data.preferredVoiceURI === 'string') setSelectedVoiceURI(data.preferredVoiceURI);
    if (data.timerChime && TIMER_CHIMES.some((c) => c.id === data.timerChime)) {
      setTimerChime(data.timerChime);
    }
    writeLocalWorkspace(data);
    setLastSavedAt(data.updatedAt || Date.now());
    setSaveStatus('saved');
    setTimeout(() => {
      isHydratingFromCloudRef.current = false;
    }, 50);
  }, []);

  // 2. Sync from Firestore only if cloud data is strictly newer than local storage
  useEffect(() => {
    if (!db) {
      setCloudHydrated(true);
      setSaveStatus('saved');
      return;
    }
    if (!user) return;

    const stateDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'workspace', 'state');
    const unsubscribe = onSnapshot(
      stateDocRef,
      (snap) => {
        if (snap.exists() && !snap.metadata.hasPendingWrites) {
          const cloudData = snap.data();
          const localLatest = readLocalWorkspace();
          const localTs = localLatest?.updatedAt || 0;
          const cloudTs = cloudData?.updatedAt || 0;
          if (cloudTs > localTs) {
            applyWorkspaceSnapshot(cloudData);
          }
        }
        setSaveStatus('saved');
        setCloudHydrated(true);
      },
      (err) => {
        console.error('Failed to load saved workspace:', err);
        setSaveStatus(readLocalWorkspace() ? 'saved' : 'error');
        setCloudHydrated(true);
      }
    );
    return () => unsubscribe();
  }, [user, applyWorkspaceSnapshot]);

  const persistWorkspaceNow = useCallback(async () => {
    if (!latestWorkspaceRef.current) return;
    const now = Date.now();
    const sanitized = JSON.parse(
      JSON.stringify({
        ...latestWorkspaceRef.current,
        updatedAt: now,
      })
    );

    const localOk = writeLocalWorkspace(sanitized);
    pendingSaveRef.current = false;
    setLastSavedAt(now);

    if (!db || !user) {
      setSaveStatus(localOk ? 'saved' : 'error');
      return;
    }

    try {
      const stateDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'workspace', 'state');
      await setDoc(stateDocRef, sanitized);
      setSaveStatus('saved');
    } catch (err) {
      console.error('Cloud auto-save failed (saved locally):', err);
      setSaveStatus(localOk ? 'saved' : 'error');
    }
  }, [user]);

  // 3. Auto-save every real change immediately to localStorage + sync to cloud
  useEffect(() => {
    const currentSerialized = JSON.stringify(latestWorkspaceRef.current);
    if (isHydratingFromCloudRef.current) {
      lastPersistedJsonRef.current = currentSerialized;
      return;
    }
    if (currentSerialized === lastPersistedJsonRef.current) return;
    lastPersistedJsonRef.current = currentSerialized;

    const now = Date.now();
    const sanitized = JSON.parse(currentSerialized);
    sanitized.updatedAt = now;

    const localOk = writeLocalWorkspace(sanitized);
    setLastSavedAt(now);

    if (!db || !user || !cloudHydrated) {
      setSaveStatus(localOk ? 'saved' : 'error');
      return;
    }

    pendingSaveRef.current = true;
    setSaveStatus('saving');
    const timeoutId = setTimeout(() => {
      persistWorkspaceNow();
    }, 600);

    return () => clearTimeout(timeoutId);
  }, [
    user,
    cloudHydrated,
    folders,
    notebooks,
    activeNotebookId,
    exams,
    theme,
    accentId,
    themePresetId,
    accentMode,
    customAccentHex,
    gradientColors,
    fontPairing,
    readingScale,
    cardRadius,
    ambientBg,
    selectedVoiceURI,
    timerChime,
    persistWorkspaceNow,
  ]);

  // Flush any pending save immediately if the user closes or switches away from the app
  useEffect(() => {
    const flushOnLeave = () => {
      if (latestWorkspaceRef.current) {
        const now = Date.now();
        const sanitized = JSON.parse(
          JSON.stringify({
            ...latestWorkspaceRef.current,
            updatedAt: now,
          })
        );
        writeLocalWorkspace(sanitized);
      }
      if (pendingSaveRef.current) {
        persistWorkspaceNow();
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') flushOnLeave();
    };
    window.addEventListener('pagehide', flushOnLeave);
    window.addEventListener('beforeunload', flushOnLeave);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pagehide', flushOnLeave);
      window.removeEventListener('beforeunload', flushOnLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [persistWorkspaceNow]);

  useEffect(() => {
    if (!timerRunning) return;
    const intervalId = setInterval(() => {
      setTimerSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(intervalId);
  }, [timerRunning]);

  useEffect(() => {
    if (!timerRunning || timerSecondsLeft > 0) return;

    const safeStudySec = Math.max(1, Number(studyMinutes) || 1) * 60;
    const safeBreakSec = Math.max(1, Number(breakMinutes) || 1) * 60;

    if (timerPhase === 'study') {
      setCompletedStudyCycles((c) => c + 1);
      setFocusedMinutesToday((m) => m + Math.max(1, Number(studyMinutes) || 1));
      setTimerPhase('break');
      setTimerSecondsLeft(safeBreakSec);
      if (timerSoundOn) playTimerChime('break', timerChime);
      showToast(`Study block complete! Enjoy a ${Math.max(1, Number(breakMinutes) || 1)}-min break.`);
    } else {
      if (timerAutoRepeat) {
        setTimerPhase('study');
        setTimerSecondsLeft(safeStudySec);
        if (timerSoundOn) playTimerChime('study', timerChime);
        showToast(`Break finished — starting Study Cycle #${completedStudyCycles + 1}!`);
      } else {
        setTimerRunning(false);
        setTimerHasStarted(false);
        setTimerPhase('study');
        setTimerSecondsLeft(safeStudySec);
        if (timerSoundOn) playTimerChime('study', timerChime);
        showToast('Study & break cycle complete!');
      }
    }
  }, [
    timerRunning,
    timerSecondsLeft,
    timerPhase,
    studyMinutes,
    breakMinutes,
    timerAutoRepeat,
    timerSoundOn,
    timerChime,
    completedStudyCycles,
    showToast,
  ]);

  const handleStudyMinutesChange = (val) => {
    setStudyMinutesInput(val);
    if (val.trim() === '') return;
    const parsed = Number(val);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.max(1, Math.min(180, Math.round(parsed)));
    setStudyMinutes(clamped);
    if (!timerHasStarted && timerPhase === 'study') {
      setTimerSecondsLeft(clamped * 60);
    }
  };

  const commitStudyMinutesBlur = () => {
    const parsed = Number(studyMinutesInput);
    const clamped = Math.max(
      1,
      Math.min(180, Math.round(Number.isNaN(parsed) || studyMinutesInput.trim() === '' ? studyMinutes : parsed))
    );
    setStudyMinutes(clamped);
    setStudyMinutesInput(String(clamped));
    if (!timerHasStarted && timerPhase === 'study') {
      setTimerSecondsLeft(clamped * 60);
    }
  };

  const handleBreakMinutesChange = (val) => {
    setBreakMinutesInput(val);
    if (val.trim() === '') return;
    const parsed = Number(val);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.max(1, Math.min(60, Math.round(parsed)));
    setBreakMinutes(clamped);
    if (!timerHasStarted && timerPhase === 'break') {
      setTimerSecondsLeft(clamped * 60);
    }
  };

  const commitBreakMinutesBlur = () => {
    const parsed = Number(breakMinutesInput);
    const clamped = Math.max(
      1,
      Math.min(60, Math.round(Number.isNaN(parsed) || breakMinutesInput.trim() === '' ? breakMinutes : parsed))
    );
    setBreakMinutes(clamped);
    setBreakMinutesInput(String(clamped));
    if (!timerHasStarted && timerPhase === 'break') {
      setTimerSecondsLeft(clamped * 60);
    }
  };

  const handleApplyTimerPreset = (studyMins, breakMins) => {
    setTimerRunning(false);
    setTimerHasStarted(false);
    setTimerPhase('study');
    setStudyMinutes(studyMins);
    setBreakMinutes(breakMins);
    setStudyMinutesInput(String(studyMins));
    setBreakMinutesInput(String(breakMins));
    setTimerSecondsLeft(studyMins * 60);
  };

  const handleStartOrPauseTimer = () => {
    if (timerRunning) {
      setTimerRunning(false);
    } else {
      if (!timerHasStarted) {
        const baseSecs =
          timerPhase === 'study'
            ? Math.max(1, Number(studyMinutes) || 1) * 60
            : Math.max(1, Number(breakMinutes) || 1) * 60;
        setTimerSecondsLeft(baseSecs);
        setTimerHasStarted(true);
      }
      setTimerRunning(true);
    }
  };

  const handleStopAndResetTimer = () => {
    setTimerRunning(false);
    setTimerHasStarted(false);
    setTimerPhase('study');
    setTimerSecondsLeft(Math.max(1, Number(studyMinutes) || 1) * 60);
  };

  const handleSkipTimerPhase = () => {
    const safeStudySec = Math.max(1, Number(studyMinutes) || 1) * 60;
    const safeBreakSec = Math.max(1, Number(breakMinutes) || 1) * 60;
    if (timerPhase === 'study') {
      setTimerPhase('break');
      setTimerSecondsLeft(safeBreakSec);
    } else {
      setTimerPhase('study');
      setTimerSecondsLeft(safeStudySec);
    }
  };

  const currentPhaseTotalSeconds =
    (timerPhase === 'study'
      ? Math.max(1, Number(studyMinutes) || 1)
      : Math.max(1, Number(breakMinutes) || 1)) * 60;
  const timerProgressRatio = Math.min(
    1,
    Math.max(0, 1 - timerSecondsLeft / Math.max(1, currentPhaseTotalSeconds))
  );

  const quizSummaryStats = useMemo(() => {
    const blindSpots = sessionResults.filter((r) => r.bucket === 'blindspot');
    const luckyGuesses = sessionResults.filter((r) => r.bucket === 'lucky');
    const mastery = sessionResults.filter((r) => r.bucket === 'mastery');
    const shaky = sessionResults.filter((r) => r.bucket === 'shaky');
    const correctCount = sessionResults.filter((r) => r.isCorrect).length;
    const total = sessionResults.length || 1;
    const calibratedCount = sessionResults.filter(
      (r) =>
        (r.confidence === 'locked' && r.isCorrect) ||
        (r.confidence === 'guess' && !r.isCorrect) ||
        (r.confidence === 'kinda' && r.isCorrect)
    ).length;

    return {
      blindSpots,
      luckyGuesses,
      mastery,
      shaky,
      correctCount,
      total: sessionResults.length,
      accuracyPct: Math.round((correctCount / total) * 100),
      calibrationPct: Math.round((calibratedCount / total) * 100),
    };
  }, [sessionResults]);

  const isDark = activePreset.isDark;

  const displayFontFamily =
    fontPairing === 'modern'
      ? "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
      : fontPairing === 'mono'
      ? "'JetBrains Mono', ui-monospace, monospace"
      : "'Newsreader', Georgia, serif";

  const editorFontSize =
    readingScale === 'compact' ? '0.9rem' : readingScale === 'large' ? '1.06rem' : '0.96rem';

  const cardRadiusPx =
    cardRadius === 'sharp' ? '8px' : cardRadius === 'soft' ? '24px' : '16px';

  const renderNotebookCard = (nb, indented = false) => {
    const isSelected = nb.id === activeNotebook?.id;
    const nbHeat = analyzeNotesHeatmap(nb.notesHtml || '', nb.conceptStats || {});
    return (
      <div
        key={nb.id}
        draggable
        onDragStart={(e) => {
          setDraggedNbId(nb.id);
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', nb.id);
        }}
        onDragEnd={() => {
          setDraggedNbId(null);
          setDragOverFolderId(null);
        }}
        className={`group rounded-xl p-2.5 border transition cursor-pointer ${
          indented ? 'ml-3' : ''
        } ${
          isSelected ? 'sf-surface-alt border-current' : 'border-transparent hover:sf-surface-alt'
        } ${draggedNbId === nb.id ? 'opacity-50' : ''}`}
        style={isSelected ? { borderColor: accent.hex } : undefined}
        onClick={() => setActiveNotebookId(nb.id)}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{nb.title}</p>
            <p className="sf-mono text-[10px] sf-muted truncate mt-0.5">
              {nb.subject} · {(nb.sources || []).length} source{(nb.sources || []).length === 1 ? '' : 's'}
            </p>
          </div>
          {confirmDeleteNbId === nb.id ? (
            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => handleDeleteNotebook(nb.id)}
                className="p-1 rounded bg-red-600 text-white"
                title="Confirm Delete"
              >
                <Check className="w-3 h-3" />
              </button>
              <button
                onClick={() => setConfirmDeleteNbId(null)}
                className="p-1 rounded sf-surface border sf-border"
                title="Cancel"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setConfirmDeleteNbId(nb.id);
              }}
              className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-red-500 transition"
              title="Delete Notebook"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {(nbHeat.counts.red > 0 || nbHeat.counts.amber > 0 || nbHeat.counts.green > 0) && (
          <div className="flex items-center gap-2 mt-2 sf-mono text-[10px]">
            <span className="flex items-center gap-1 text-[#C44536]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C44536]" />
              {nbHeat.counts.red}
            </span>
            <span className="flex items-center gap-1 text-[#D48A29]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D48A29]" />
              {nbHeat.counts.amber}
            </span>
            <span className="flex items-center gap-1 text-[#2E7D5B]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5B]" />
              {nbHeat.counts.green}
            </span>
          </div>
        )}
      </div>
    );
  };

  const validFolderIds = new Set(folders.map((f) => f.id));
  const unfiledNotebooks = notebooks.filter((nb) => !nb.folderId || !validFolderIds.has(nb.folderId));

  return (
    <div className={`w-full min-h-screen min-h-[100dvh] flex flex-col sf-root ${isDark ? 'sf-dark' : 'sf-light'}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,700;1,6..72,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

        html, body, #root {
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          max-width: none !important;
          min-height: 100vh;
          min-height: 100dvh;
          display: block !important;
          text-align: left !important;
          overflow-x: hidden;
        }

        .sf-root {
          width: 100%;
          min-height: 100vh;
          min-height: 100dvh;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          color-scheme: ${isDark ? 'dark' : 'light'};
          --sf-accent: ${accent.hex};
          --sf-accent-fill: ${accent.fill};
          --sf-accent-soft: ${accent.soft};
          --sf-bg: ${activePreset.bg};
          --sf-surface: ${activePreset.surface};
          --sf-surface-alt: ${activePreset.surfaceAlt};
          --sf-border: ${activePreset.border};
          --sf-text: ${activePreset.text};
          --sf-muted: ${activePreset.muted};
          --sf-radius: ${cardRadiusPx};
          background-color: var(--sf-bg);
          background-image: ${ambientBg ? activePreset.ambientGlow : 'none'};
          background-attachment: fixed;
          color: var(--sf-text);
        }
        .sf-display { font-family: ${displayFontFamily}; }
        .sf-mono { font-family: 'JetBrains Mono', ui-monospace, monospace; }
        .sf-surface { background-color: var(--sf-surface); }
        .sf-surface-alt { background-color: var(--sf-surface-alt); }
        .sf-border { border-color: var(--sf-border); }
        .sf-muted { color: var(--sf-muted); }
        .sf-accent-bg { background: var(--sf-accent-fill); color: #FFFFFF; }
        .sf-accent-text { color: var(--sf-accent); }
        .sf-accent-soft { background-color: var(--sf-accent-soft); color: var(--sf-accent); }
        .sf-root .rounded-2xl { border-radius: var(--sf-radius); }

        .sf-editor {
          outline: none;
          line-height: 1.72;
          font-size: ${editorFontSize};
        }
        .sf-editor h2 {
          font-family: ${displayFontFamily};
          font-size: 1.35rem;
          font-weight: 700;
          margin: 1.15rem 0 0.45rem;
          padding-left: 0.65rem;
          border-left: 3px solid transparent;
        }
        .sf-editor h2:first-child { margin-top: 0.2rem; }
        .sf-editor ul {
          list-style-type: disc;
          padding-left: 1.35rem;
          margin: 0.35rem 0 0.75rem;
        }
        .sf-editor ul ul {
          list-style-type: circle;
          margin: 0.25rem 0 0.35rem;
        }
        .sf-editor ul ul ul {
          list-style-type: square;
        }
        .sf-editor li, .sf-editor p {
          margin: 0.3rem 0;
          padding: 0.18rem 0.5rem 0.18rem 0.7rem;
          border-left: 3px solid transparent;
          border-radius: 0 6px 6px 0;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }
        .sf-editor:empty:before {
          content: attr(data-placeholder);
          color: var(--sf-muted);
          pointer-events: none;
        }

        .sf-editor [data-heat="red"] {
          border-left-color: #C44536 !important;
          background-color: rgba(196, 69, 54, 0.08);
        }
        .sf-editor [data-heat="amber"] {
          border-left-color: #D48A29 !important;
          background-color: rgba(212, 138, 41, 0.08);
        }
        .sf-editor [data-heat="green"] {
          border-left-color: #2E7D5B !important;
          background-color: rgba(46, 125, 91, 0.07);
        }
      `}</style>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b sf-border sf-surface px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="p-1.5 rounded-lg border sf-border sf-surface-alt hover:opacity-80 transition"
            title="Toggle Notebooks Sidebar"
          >
            <BookOpen className="w-4 h-4 sf-accent-text" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <span className="sf-display font-bold text-xl tracking-tight">StudyForge</span>
            <span className="hidden sm:inline-block sf-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded sf-accent-soft font-semibold">
              Workspace
            </span>
          </div>
        </div>

        {/* Workspace Primary Tabs */}
        <nav className="flex items-center gap-1 p-1 rounded-xl sf-surface-alt border sf-border overflow-x-auto">
          {[
            { id: 'notes', label: 'Notes & Sources', icon: FileText },
            { id: 'quiz', label: 'Quiz & Practice', icon: Brain },
            { id: 'explain', label: 'Explain', icon: Sparkles },
            { id: 'explore', label: 'Explore More', icon: Compass },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                  active ? 'sf-accent-bg shadow-sm' : 'sf-muted hover:opacity-80'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2">
          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border sf-border sf-surface-alt sf-mono text-[10px] font-semibold"
            title={
              saveStatus === 'saved' && lastSavedAt
                ? `${db ? 'Cloud + Local' : 'Local'} auto-saved at ${new Date(lastSavedAt).toLocaleTimeString()}`
                : saveStatus === 'saving'
                ? 'Saving your latest changes...'
                : saveStatus === 'error'
                ? 'Browser storage is blocked or unavailable'
                : 'Connecting to auto-save...'
            }
          >
            {saveStatus === 'saving' || saveStatus === 'connecting' ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin sf-accent-text" />
                <span className="sf-muted">
                  {saveStatus === 'connecting' ? 'Syncing' : 'Saving...'}
                </span>
              </>
            ) : saveStatus === 'error' ? (
              <>
                <CloudOff className="w-3 h-3 text-[#C44536]" />
                <span className="text-[#C44536]">Storage Blocked</span>
              </>
            ) : (
              <>
                <Cloud className="w-3 h-3 text-[#2E7D5B]" />
                <span className="text-[#2E7D5B]">{db ? 'Saved' : 'Saved (Local)'}</span>
              </>
            )}
          </div>

          <button
            onClick={() => setShowStudyTime(true)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold hover:opacity-85 transition ${
              timerRunning
                ? timerPhase === 'study'
                  ? 'sf-accent-soft border-current'
                  : 'border-[#2E7D5B] bg-[#2E7D5B]/15 text-[#2E7D5B]'
                : 'sf-border sf-surface-alt'
            }`}
            title="Study Time — Repeating Study & Break Timer"
          >
            {timerPhase === 'break' && timerHasStarted ? (
              <Coffee className="w-3.5 h-3.5 text-[#2E7D5B]" />
            ) : (
              <Timer className="w-3.5 h-3.5 sf-accent-text" />
            )}
            <span className="hidden md:inline">
              {timerHasStarted
                ? timerPhase === 'study'
                  ? 'Study'
                  : 'Break'
                : 'Study Time'}
            </span>
            {timerHasStarted && (
              <span className="sf-mono text-[11px] font-bold">
                {formatTimerClock(timerSecondsLeft)}
              </span>
            )}
          </button>

          <button
            onClick={() => setShowPlanner(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border sf-border sf-surface-alt text-xs font-semibold hover:opacity-80 transition"
          >
            <Calendar className="w-3.5 h-3.5 sf-accent-text" />
            <span className="hidden md:inline">Exam Planner</span>
            {exams.length > 0 && (
              <span className="sf-mono text-[10px] px-1.5 py-0.2 rounded sf-accent-soft">
                {exams.length}
              </span>
            )}
          </button>

          <div className="hidden lg:flex items-center gap-1 px-2 py-1 rounded-lg border sf-border sf-surface-alt">
            {ACCENTS.slice(0, 5).map((a) => (
              <button
                key={a.id}
                onClick={() => handleSelectSolidAccent(a.hex, a.id)}
                title={a.name}
                className={`w-3.5 h-3.5 rounded-full transition ${
                  accentMode === 'solid' && customAccentHex.toLowerCase() === a.hex.toLowerCase()
                    ? 'ring-2 ring-offset-1 ring-current scale-110'
                    : 'opacity-65 hover:opacity-100'
                }`}
                style={{ backgroundColor: a.hex }}
              />
            ))}
            <button
              onClick={() => setActiveTab('settings')}
              title="More Themes & Multicolor Settings"
              className="w-3.5 h-3.5 rounded-full transition opacity-85 hover:opacity-100 hover:scale-110"
              style={{
                background: 'conic-gradient(#F97316, #EC4899, #8B5CF6, #06B6D4, #10B981, #F97316)',
              }}
            />
          </div>

          <button
            onClick={() => {
              const target = isDark ? THEME_PRESETS[0] : THEME_PRESETS[1];
              setThemePresetId(target.id);
              setTheme(target.isDark ? 'dark' : 'light');
            }}
            className="p-1.5 rounded-lg border sf-border sf-surface-alt hover:opacity-80 transition"
            title="Quick Switch Light / Dark Theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex min-h-0">
        {/* Notebooks Sidebar */}
        {sidebarOpen && (
          <aside className="w-64 shrink-0 border-r sf-border sf-surface p-3.5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-1.5">
              <span className="sf-mono text-[11px] uppercase tracking-widest sf-muted font-semibold">
                Notebooks
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowNewFolderInput((s) => !s)}
                  className="p-1.5 rounded-md border sf-border sf-surface-alt hover:opacity-80 transition"
                  title="New Folder"
                >
                  <FolderPlus className="w-3.5 h-3.5 sf-accent-text" />
                </button>
                <button
                  onClick={() => handleCreateNotebook(null)}
                  className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold sf-accent-bg hover:opacity-90 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New
                </button>
              </div>
            </div>

            {showNewFolderInput && (
              <form onSubmit={handleCreateFolder} className="flex items-center gap-1.5">
                <input
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Folder name (e.g. Chemistry)"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border sf-border sf-surface-alt text-xs"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2 py-1.5 rounded-lg text-xs font-semibold sf-accent-bg"
                  title="Create Folder"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewFolderInput(false);
                    setNewFolderName('');
                  }}
                  className="p-1.5 rounded-lg border sf-border sf-surface-alt"
                  title="Cancel"
                >
                  <X className="w-3 h-3" />
                </button>
              </form>
            )}

            <div className="flex-1 overflow-y-auto space-y-2.5">
              {folders.map((folder) => {
                const folderNbs = notebooks.filter((nb) => nb.folderId === folder.id);
                const isCollapsed = Boolean(collapsedFolders[folder.id]);
                const isDropTarget = dragOverFolderId === folder.id;
                return (
                  <div
                    key={folder.id}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverFolderId(folder.id);
                    }}
                    onDragLeave={() => {
                      if (dragOverFolderId === folder.id) setDragOverFolderId(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const droppedId = draggedNbId || e.dataTransfer.getData('text/plain');
                      if (droppedId) handleMoveNotebookToFolder(droppedId, folder.id);
                      setDraggedNbId(null);
                      setDragOverFolderId(null);
                    }}
                    className={`rounded-xl transition ${
                      isDropTarget ? 'ring-2 sf-surface-alt p-1' : ''
                    }`}
                    style={isDropTarget ? { '--tw-ring-color': accent.hex } : undefined}
                  >
                    <div className="group flex items-center justify-between gap-1 px-1.5 py-1 rounded-lg hover:sf-surface-alt transition">
                      <button
                        onClick={() => toggleFolderCollapse(folder.id)}
                        className="flex items-center gap-1.5 min-w-0 flex-1 text-left"
                      >
                        {isCollapsed ? (
                          <ChevronRight className="w-3.5 h-3.5 sf-muted shrink-0" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 sf-muted shrink-0" />
                        )}
                        {isCollapsed ? (
                          <Folder className="w-3.5 h-3.5 sf-accent-text shrink-0" />
                        ) : (
                          <FolderOpen className="w-3.5 h-3.5 sf-accent-text shrink-0" />
                        )}
                        <span className="text-xs font-bold truncate">{folder.name}</span>
                        <span className="sf-mono text-[10px] sf-muted shrink-0">
                          ({folderNbs.length})
                        </span>
                      </button>

                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => handleCreateNotebook(folder.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:sf-surface transition"
                          title={`New notebook in ${folder.name}`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        {confirmDeleteFolderId === folder.id ? (
                          <div className="flex items-center gap-0.5">
                            <button
                              onClick={() => handleDeleteFolder(folder.id)}
                              className="p-1 rounded bg-red-600 text-white"
                              title="Confirm delete folder (keeps notebooks)"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => setConfirmDeleteFolderId(null)}
                              className="p-1 rounded sf-surface border sf-border"
                              title="Cancel"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteFolderId(folder.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-red-500 transition"
                            title="Remove folder (keeps notebooks)"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {!isCollapsed && (
                      <div className="mt-1 space-y-1">
                        {folderNbs.length === 0 ? (
                          <p className="ml-6 py-1 text-[11px] sf-muted italic">
                            Empty — drag a notebook here
                          </p>
                        ) : (
                          folderNbs.map((nb) => renderNotebookCard(nb, true))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {(unfiledNotebooks.length > 0 || draggedNbId) && (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverFolderId('__unfiled__');
                  }}
                  onDragLeave={() => {
                    if (dragOverFolderId === '__unfiled__') setDragOverFolderId(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const droppedId = draggedNbId || e.dataTransfer.getData('text/plain');
                    if (droppedId) handleMoveNotebookToFolder(droppedId, null);
                    setDraggedNbId(null);
                    setDragOverFolderId(null);
                  }}
                  className={`space-y-1 pt-1 rounded-xl transition ${
                    dragOverFolderId === '__unfiled__' ? 'ring-2 sf-surface-alt p-1.5' : ''
                  }`}
                  style={
                    dragOverFolderId === '__unfiled__' ? { '--tw-ring-color': accent.hex } : undefined
                  }
                >
                  {folders.length > 0 && (
                    <p className="px-1.5 sf-mono text-[10px] uppercase tracking-wider sf-muted">
                      Unfiled ({unfiledNotebooks.length})
                    </p>
                  )}
                  {unfiledNotebooks.map((nb) => renderNotebookCard(nb, false))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t sf-border text-[11px] sf-muted space-y-1">
              <p className="font-semibold">StudyForge Loop</p>
              <p>1. Capture notes or drop PDFs/Word docs.</p>
              <p>2. Quiz with Confidence checks.</p>
              <p>3. Watch weak lines glow &amp; defend aloud.</p>
            </div>
          </aside>
        )}

        {/* Main Workspace Canvas */}
        <main className="flex-1 min-w-0 w-full overflow-y-auto p-4 sm:p-6 lg:px-8">
          <div className="w-full space-y-5">
            {/* Active Notebook Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b sf-border">
              <div className="min-w-0">
                {editingTitle ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={activeNotebook?.title || ''}
                      onChange={(e) => updateActiveNotebook({ title: e.target.value })}
                      className="sf-display text-2xl font-bold px-2 py-0.5 rounded-lg border sf-border sf-surface"
                      autoFocus
                    />
                    <input
                      value={activeNotebook?.subject || ''}
                      onChange={(e) => updateActiveNotebook({ subject: e.target.value })}
                      placeholder="Subject"
                      className="sf-mono text-xs px-2 py-1 rounded-lg border sf-border sf-surface"
                    />
                    <button
                      onClick={() => setEditingTitle(false)}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold sf-accent-bg"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <div
                    className="cursor-pointer group"
                    onClick={() => setEditingTitle(true)}
                    title="Click to rename notebook or subject"
                  >
                    <span className="sf-mono text-[11px] uppercase tracking-widest sf-accent-text font-semibold">
                      {activeNotebook?.subject || 'Course'}
                    </span>
                    <h1 className="sf-display text-2xl sm:text-3xl font-bold tracking-tight group-hover:underline">
                      {activeNotebook?.title}
                    </h1>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border sf-border sf-surface-alt text-xs">
                  <Folder className="w-3.5 h-3.5 sf-accent-text shrink-0" />
                  <select
                    value={
                      activeNotebook?.folderId && validFolderIds.has(activeNotebook.folderId)
                        ? activeNotebook.folderId
                        : ''
                    }
                    onChange={(e) =>
                      handleMoveNotebookToFolder(activeNotebook.id, e.target.value || null)
                    }
                    className="bg-transparent text-xs font-semibold outline-none max-w-[130px]"
                    title="Move notebook to folder"
                  >
                    <option value="">Unfiled</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => startFreshAssessment()}
                  disabled={isGeneratingQuiz}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold sf-accent-bg shadow-sm hover:opacity-95 transition disabled:opacity-60"
                >
                  {isGeneratingQuiz ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Brain className="w-4 h-4" />
                  )}
                  {isGeneratingQuiz ? 'Building...' : 'Quick Quiz'}
                </button>
              </div>
            </div>

            {/* ================================================================ */}
            {/* TAB 1: NOTES & SOURCES                                           */}
            {/* ================================================================ */}
            {activeTab === 'notes' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <section className="lg:col-span-8 sf-surface border sf-border rounded-2xl p-5 shadow-sm space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b sf-border">
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        onClick={() => execFormat('formatBlock', '<h2>')}
                        className="p-2 rounded-lg border sf-border sf-surface-alt hover:opacity-80 transition"
                        title="Section Heading (H2)"
                      >
                        <Heading2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => execFormat('bold')}
                        className="p-2 rounded-lg border sf-border sf-surface-alt hover:opacity-80 transition"
                        title="Bold"
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => execFormat('italic')}
                        className="p-2 rounded-lg border sf-border sf-surface-alt hover:opacity-80 transition"
                        title="Italic"
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => execFormat('insertUnorderedList')}
                        className="p-2 rounded-lg border sf-border sf-surface-alt hover:opacity-80 transition"
                        title="Bullet List"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <div className="w-px h-5 mx-1 sf-border bg-current opacity-15" />
                      <button
                        onClick={handleAutoOrganize}
                        disabled={isOrganizing}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold sf-accent-soft hover:opacity-90 transition disabled:opacity-60"
                        title="Organize messy notes with AI into clean sections and bolded terms"
                      >
                        {isOrganizing ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Wand2 className="w-3.5 h-3.5" />
                        )}
                        {isOrganizing ? 'Organizing...' : 'Auto-Organize'}
                      </button>
                      <button
                        onClick={handleUndo}
                        disabled={undoStack.length === 0}
                        className="p-2 rounded-lg border sf-border sf-surface-alt disabled:opacity-35 hover:opacity-80 transition"
                        title="Undo Auto-Organize"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={handleRedo}
                        disabled={redoStack.length === 0}
                        className="p-2 rounded-lg border sf-border sf-surface-alt disabled:opacity-35 hover:opacity-80 transition"
                        title="Redo Auto-Organize"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => setFilterWeakOnly((f) => !f)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition ${
                        filterWeakOnly
                          ? 'bg-[#C44536] text-white border-[#C44536]'
                          : 'sf-surface-alt sf-border hover:opacity-85'
                      }`}
                    >
                      <Filter className="w-3.5 h-3.5" />
                      {filterWeakOnly
                        ? `Weak Spots (${heatmapData.weakItems.length})`
                        : 'Filter: Weak Spots'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl sf-surface-alt border sf-border sf-mono text-[10px]">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-bold uppercase tracking-wider sf-muted">
                        Weakness Heatmap:
                      </span>
                      <span className="flex items-center gap-1 text-[#C44536] font-semibold">
                        <span className="w-2 h-2 rounded-full bg-[#C44536]" />
                        {heatmapData.counts.red} Weak
                      </span>
                      <span className="flex items-center gap-1 text-[#D48A29] font-semibold">
                        <span className="w-2 h-2 rounded-full bg-[#D48A29]" />
                        {heatmapData.counts.amber} Shaky
                      </span>
                      <span className="flex items-center gap-1 text-[#2E7D5B] font-semibold">
                        <span className="w-2 h-2 rounded-full bg-[#2E7D5B]" />
                        {heatmapData.counts.green} Mastered
                      </span>
                    </div>
                    <span className="sf-muted hidden sm:inline">
                      Updates live from quiz answers
                    </span>
                  </div>

                  {filterWeakOnly ? (
                    <div className="space-y-2.5 min-h-[360px]">
                      {heatmapData.weakItems.length === 0 ? (
                        <div className="py-16 text-center space-y-2 sf-muted">
                          <ShieldCheck className="w-8 h-8 mx-auto text-[#2E7D5B]" />
                          <p className="text-sm font-bold">No weak lines detected yet!</p>
                          <p className="text-xs max-w-sm mx-auto">
                            Take a practice quiz first—any missed concept or lucky guess will light up here for rapid night-before review.
                          </p>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between">
                            <p className="text-xs sf-muted">
                              Showing only lines flagged Red or Amber from your quiz history.
                            </p>
                            <button
                              onClick={() =>
                                startFreshAssessment(heatmapData.weakItems.map((w) => w.term))
                              }
                              disabled={isGeneratingQuiz}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold sf-accent-bg disabled:opacity-60"
                            >
                              <Flame className="w-3.5 h-3.5" />
                              Drill These Weak Spots
                            </button>
                          </div>
                          {heatmapData.weakItems.map((item) => (
                            <div
                              key={item.id}
                              className="p-3.5 rounded-xl sf-surface-alt border sf-border space-y-1"
                              style={{
                                borderLeftWidth: '4px',
                                borderLeftColor: item.level === 'red' ? '#C44536' : '#D48A29',
                              }}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className="sf-mono text-[10px] font-bold uppercase"
                                  style={{
                                    color: item.level === 'red' ? '#C44536' : '#D48A29',
                                  }}
                                >
                                  {item.label} · {item.reason}
                                </span>
                                <button
                                  onClick={() => handleGenerateExplanation(item.term, 'eli5')}
                                  className="sf-mono text-[10px] sf-accent-text font-bold hover:underline"
                                >
                                  Explain →
                                </button>
                              </div>
                              <p className="text-sm leading-relaxed">{item.text}</p>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  ) : (
                    <div
                      ref={editorRef}
                      contentEditable
                      suppressContentEditableWarning
                      onInput={handleEditorInput}
                      onKeyDown={handleEditorKeyDown}
                      data-placeholder="Paste class notes, lecture outlines, or type key terms (e.g. 'Osmosis: Diffusion of water across a selectively permeable membrane')..."
                      className="sf-editor min-h-[400px] p-3 rounded-xl border"
                      style={{
                        backgroundColor: hexToRgba(activePreset.surfaceAlt, 0.45),
                        borderColor: hexToRgba(activePreset.border, 0.65),
                      }}
                    />
                  )}
                </section>

                <aside className="lg:col-span-4 sf-surface border sf-border rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="sf-mono text-[10px] font-bold uppercase tracking-widest sf-accent-text">
                        Grounded Context
                      </span>
                      <h2 className="sf-display text-xl font-bold">Sources</h2>
                    </div>
                    <button
                      onClick={() => setShowAddSource((s) => !s)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border sf-border sf-surface-alt text-xs font-semibold hover:opacity-80"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Paste Text
                    </button>
                  </div>

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="p-4 rounded-xl border-2 border-dashed sf-border sf-surface-alt text-center cursor-pointer hover:opacity-90 transition space-y-1.5"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.docx,.doc,.odt,.rtf,.html,.htm,.txt,.md"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    {uploadingFile ? (
                      <Loader2 className="w-6 h-6 mx-auto animate-spin sf-accent-text" />
                    ) : (
                      <FileUp className="w-6 h-6 mx-auto sf-accent-text" />
                    )}
                    <p className="text-xs font-bold">
                      {uploadingFile ? 'Extracting document text...' : 'Upload PDF, Word, or Docs'}
                    </p>
                    <p className="sf-mono text-[10px] sf-muted">
                      .pdf · .docx · .doc · .odt · .rtf · .txt · .md
                    </p>
                  </div>

                  {showAddSource && (
                    <form onSubmit={handleAddTextSource} className="space-y-2 p-3 rounded-xl sf-surface-alt border sf-border">
                      <input
                        value={newSourceName}
                        onChange={(e) => setNewSourceName(e.target.value)}
                        placeholder="Source title (e.g. Ch. 5 Reading)"
                        className="w-full px-2.5 py-1.5 rounded-lg border sf-border sf-surface text-xs"
                      />
                      <textarea
                        rows={4}
                        value={newSourceContent}
                        onChange={(e) => setNewSourceContent(e.target.value)}
                        placeholder="Paste textbook paragraphs, study guide, or slide text..."
                        className="w-full px-2.5 py-1.5 rounded-lg border sf-border sf-surface text-xs"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowAddSource(false)}
                          className="px-2.5 py-1 rounded-lg border sf-border text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1 rounded-lg sf-accent-bg text-xs font-bold"
                        >
                          Save Source
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2 max-h-[360px] overflow-y-auto pr-0.5">
                    {(activeNotebook?.sources || []).length === 0 ? (
                      <p className="text-xs sf-muted text-center py-6">
                        No sources attached yet. Upload a PDF or Word doc—StudyForge will pull concepts from it automatically.
                      </p>
                    ) : (
                      (activeNotebook?.sources || []).map((src) => (
                        <div
                          key={src.id}
                          className="p-3 rounded-xl sf-surface-alt border sf-border space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="sf-mono text-[9px] font-bold px-1.5 py-0.5 rounded sf-accent-soft uppercase">
                                  {src.fileType || 'TXT'}
                                </span>
                                <p className="text-xs font-bold truncate">{src.name}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleDeleteSource(src.id)}
                              className="p-1 rounded hover:text-red-500 transition shrink-0"
                              title="Remove Source"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-[11px] sf-muted line-clamp-2 leading-relaxed">
                            {src.content}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </aside>
              </div>
            )}

            {/* ================================================================ */}
            {/* TAB 2: QUIZ & PRACTICE (OVERCONFIDENCE DETECTOR + STYLE MATCHER) */}
            {/* ================================================================ */}
            {activeTab === 'quiz' && (
              <div className="space-y-5">
                <section className="sf-surface border sf-border rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="sf-mono text-[10px] font-bold uppercase tracking-widest sf-accent-text">
                        Exam-Grade Practice Engine
                      </span>
                      <h2 className="sf-display text-2xl font-bold">Quiz &amp; Confidence Calibration</h2>
                    </div>
                    <button
                      onClick={() => setShowTeacherStyle((s) => !s)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border sf-border sf-surface-alt text-xs font-semibold hover:opacity-85"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 sf-accent-text" />
                      {showTeacherStyle ? 'Hide Teacher Style' : 'Match Teacher Style'}
                      {teacherStyleProfile.tags.length > 0 && (
                        <span className="w-2 h-2 rounded-full bg-[#2E7D5B]" />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-end gap-3">
                    <div className="space-y-1">
                      <label className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold block">
                        Questions
                      </label>
                      <select
                        value={quizCount}
                        onChange={(e) => setQuizCount(Number(e.target.value))}
                        className="px-3 py-2 rounded-xl border sf-border sf-surface-alt text-xs font-bold"
                      >
                        {[4, 6, 8, 10, 12, 15].map((n) => (
                          <option key={n} value={n}>
                            {n} Questions
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold block">
                        Difficulty
                      </label>
                      <div className="flex rounded-xl border sf-border overflow-hidden p-0.5 sf-surface-alt">
                        {['Standard', 'Hard', 'AP / Exam'].map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => setQuizDifficulty(lvl)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                              quizDifficulty === lvl ? 'sf-accent-bg' : 'sf-muted'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold block">
                        Formats
                      </label>
                      <div className="flex items-center gap-1.5">
                        {[
                          { id: 'mcq', label: 'MCQ' },
                          { id: 'tf', label: 'True / False' },
                          { id: 'short', label: 'Short FRQ' },
                        ].map((t) => (
                          <button
                            key={t.id}
                            onClick={() => toggleQuizType(t.id)}
                            className={`px-3 py-2 rounded-xl border text-xs font-bold transition ${
                              quizTypes.includes(t.id)
                                ? 'sf-accent-soft border-current'
                                : 'sf-surface-alt sf-border sf-muted'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => startFreshAssessment()}
                      disabled={isGeneratingQuiz}
                      className="ml-auto flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs sm:text-sm font-bold sf-accent-bg shadow-sm hover:opacity-95 transition disabled:opacity-60"
                    >
                      {isGeneratingQuiz ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Brain className="w-4 h-4" />
                      )}
                      {isGeneratingQuiz ? 'Generating...' : 'Generate Assessment'}
                    </button>
                  </div>

                  {showTeacherStyle && (
                    <div className="p-4 rounded-xl sf-surface-alt border sf-border space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold">
                          Paste a Past Teacher Quiz / Study Guide Sample
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {teacherStyleProfile.tags.length > 0 ? (
                            teacherStyleProfile.tags.map((tag) => (
                              <span
                                key={tag}
                                className="sf-mono text-[10px] font-bold px-2 py-0.5 rounded sf-accent-soft"
                              >
                                Detected: {tag}
                              </span>
                            ))
                          ) : (
                            <span className="sf-mono text-[10px] sf-muted">
                              Detects EXCEPT traps, lab scenarios, &amp; compare/contrast prompts
                            </span>
                          )}
                        </div>
                      </div>
                      <textarea
                        rows={4}
                        value={activeNotebook?.refQuizText || ''}
                        onChange={(e) => updateActiveNotebook({ refQuizText: e.target.value })}
                        placeholder="Paste 2–3 sample questions from your professor or teacher to mirror their phrasing and trap styles..."
                        className="w-full p-3 rounded-xl border sf-border sf-surface text-xs"
                      />
                    </div>
                  )}
                </section>

                {quizQuestions.length === 0 ? (
                  <div className="sf-surface border sf-border rounded-2xl p-10 text-center space-y-3">
                    <Brain className="w-10 h-10 mx-auto sf-accent-text opacity-80" />
                    <h3 className="sf-display text-2xl font-bold">Ready to Test Your Real Mastery?</h3>
                    <p className="text-xs sm:text-sm sf-muted max-w-md mx-auto">
                      Every question pairs an exam-style scenario with a <strong>Confidence Check</strong> so StudyForge can expose Dangerous Blind Spots and update your Weakness Heatmap.
                    </p>
                    <button
                      onClick={() => startFreshAssessment()}
                      disabled={isGeneratingQuiz}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold sf-accent-bg shadow-sm hover:opacity-95 transition disabled:opacity-60"
                    >
                      {isGeneratingQuiz ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      {isGeneratingQuiz ? 'Generating Questions...' : 'Start Practice Assessment'}
                    </button>
                  </div>
                ) : quizFinished ? (
                  <section className="sf-surface border sf-border rounded-2xl p-6 shadow-sm space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b sf-border">
                      <div>
                        <span className="sf-mono text-[10px] font-bold uppercase tracking-widest sf-accent-text">
                          Confidence vs. Accuracy Report
                        </span>
                        <h3 className="sf-display text-3xl font-bold mt-0.5">
                          {quizSummaryStats.accuracyPct}% Accuracy · {quizSummaryStats.calibrationPct}% Calibrated
                        </h3>
                        <p className="text-xs sf-muted mt-0.5">
                          Your Weakness Heatmap in Notes &amp; Concept Web has been updated automatically.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {quizSummaryStats.blindSpots.length > 0 && (
                          <button
                            onClick={() =>
                              startFreshAssessment(
                                quizSummaryStats.blindSpots.map((b) => b.concept)
                              )
                            }
                            disabled={isGeneratingQuiz}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#C44536] text-white disabled:opacity-60"
                          >
                            <Flame className="w-3.5 h-3.5" />
                            Drill Blind Spots ({quizSummaryStats.blindSpots.length})
                          </button>
                        )}
                        <button
                          onClick={() => startFreshAssessment()}
                          disabled={isGeneratingQuiz}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold sf-accent-bg disabled:opacity-60"
                        >
                          {isGeneratingQuiz ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <RotateCcw className="w-3.5 h-3.5" />
                          )}
                          {isGeneratingQuiz ? 'Building...' : 'New Assessment'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        {
                          title: 'Dangerous Blind Spots',
                          subtitle: 'Locked In + Wrong — #1 exam priority',
                          color: '#C44536',
                          icon: AlertTriangle,
                          items: quizSummaryStats.blindSpots,
                        },
                        {
                          title: 'Lucky Guesses',
                          subtitle: 'Guessing + Right — fragile memory',
                          color: '#D48A29',
                          icon: HelpCircle,
                          items: quizSummaryStats.luckyGuesses,
                        },
                        {
                          title: 'Known Gaps & Shaky',
                          subtitle: 'Kinda Sure or missed while guessing',
                          color: '#6366F1',
                          icon: Clock,
                          items: quizSummaryStats.shaky,
                        },
                        {
                          title: 'Real Mastery',
                          subtitle: 'Locked In + Right — snoozed after 2x',
                          color: '#2E7D5B',
                          icon: ShieldCheck,
                          items: quizSummaryStats.mastery,
                        },
                      ].map((bucket) => {
                        const BucketIcon = bucket.icon;
                        return (
                          <div
                            key={bucket.title}
                            className="p-4 rounded-xl sf-surface-alt border sf-border space-y-2"
                            style={{ borderTopWidth: '3px', borderTopColor: bucket.color }}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <BucketIcon className="w-4 h-4" style={{ color: bucket.color }} />
                                <h4 className="text-sm font-bold">{bucket.title}</h4>
                              </div>
                              <span
                                className="sf-mono text-xs font-bold px-2 py-0.5 rounded"
                                style={{
                                  backgroundColor: hexToRgba(bucket.color, 0.14),
                                  color: bucket.color,
                                }}
                              >
                                {bucket.items.length}
                              </span>
                            </div>
                            <p className="text-[11px] sf-muted">{bucket.subtitle}</p>
                            {bucket.items.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {bucket.items.map((item, idx) => (
                                  <button
                                    key={`${item.questionId}-${idx}`}
                                    onClick={() => handleGenerateExplanation(item.concept, 'eli5')}
                                    className="px-2 py-1 rounded-lg sf-surface border sf-border text-[11px] font-semibold hover:opacity-80"
                                    title="Click to explain this concept"
                                  >
                                    {item.concept}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ) : (
                  (() => {
                    const q = quizQuestions[quizIndex];
                    if (!q) return null;
                    return (
                      <section className="sf-surface border sf-border rounded-2xl p-6 shadow-sm space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="sf-mono text-xs font-bold sf-accent-text">
                              Question {quizIndex + 1} of {quizQuestions.length}
                            </span>
                            {q.skillTag && (
                              <span className="sf-mono text-[10px] font-bold px-2 py-0.5 rounded sf-accent-soft">
                                {q.skillTag}
                              </span>
                            )}
                            {q.sourceName && (
                              <span className="sf-mono text-[10px] px-2 py-0.5 rounded sf-surface-alt border sf-border sf-muted">
                                Source: {q.sourceName}
                              </span>
                            )}
                          </div>
                          <span className="sf-mono text-[10px] sf-muted uppercase">
                            {q.difficulty}
                          </span>
                        </div>

                        <div className="h-1.5 w-full rounded-full sf-surface-alt overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${((quizIndex + (answerSubmitted ? 1 : 0)) / quizQuestions.length) * 100}%`,
                              background: accent.fill,
                            }}
                          />
                        </div>

                        <h3 className="sf-display text-xl sm:text-2xl font-bold leading-snug">
                          {q.question}
                        </h3>

                        {q.type === 'short' ? (
                          <textarea
                            rows={4}
                            disabled={answerSubmitted || isGradingFrq}
                            value={shortAnswerInput}
                            onChange={(e) => setShortAnswerInput(e.target.value)}
                            placeholder="Write your concise, exam-ready explanation with specific mechanisms..."
                            className="w-full p-3.5 rounded-xl border sf-border sf-surface-alt text-sm disabled:opacity-75"
                          />
                        ) : (
                          <div className="space-y-2.5">
                            {(q.options || []).map((opt, idx) => {
                              const isPicked = selectedAnswer === opt;
                              const isRightOpt = opt === q.correctAnswer;
                              let borderStyle = {};
                              if (answerSubmitted) {
                                if (isRightOpt) borderStyle = { borderColor: '#2E7D5B', backgroundColor: 'rgba(46,125,91,0.1)' };
                                else if (isPicked && !isRightOpt) borderStyle = { borderColor: '#C44536', backgroundColor: 'rgba(196,69,54,0.1)' };
                              } else if (isPicked) {
                                borderStyle = { borderColor: accent.hex, backgroundColor: accent.soft };
                              }

                              return (
                                <button
                                  key={idx}
                                  disabled={answerSubmitted}
                                  onClick={() => setSelectedAnswer(opt)}
                                  className="w-full text-left p-3.5 rounded-xl border sf-border sf-surface-alt text-sm flex items-start gap-3 transition hover:opacity-90 disabled:cursor-default"
                                  style={borderStyle}
                                >
                                  <span className="sf-mono text-xs font-bold px-2 py-0.5 rounded sf-surface border sf-border shrink-0">
                                    {String.fromCharCode(65 + idx)}
                                  </span>
                                  <span className="leading-relaxed">{opt}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {!answerSubmitted && (
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t sf-border">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-bold">
                                Confidence:
                              </span>
                              {[
                                { id: 'guess', label: 'Guessing' },
                                { id: 'kinda', label: 'Kinda Sure' },
                                { id: 'locked', label: 'Locked In' },
                              ].map((c) => (
                                <button
                                  key={c.id}
                                  onClick={() => setConfidence(c.id)}
                                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition ${
                                    confidence === c.id
                                      ? 'sf-accent-bg border-transparent'
                                      : 'sf-surface-alt sf-border sf-muted'
                                  }`}
                                >
                                  {c.label}
                                </button>
                              ))}
                            </div>

                            <button
                              onClick={handleSubmitAnswer}
                              disabled={isGradingFrq}
                              className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-bold sf-accent-bg shadow-sm hover:opacity-95 transition disabled:opacity-60"
                            >
                              {isGradingFrq && <Loader2 className="w-4 h-4 animate-spin" />}
                              {isGradingFrq ? 'Grading...' : 'Check Answer'}
                            </button>
                          </div>
                        )}

                        {answerSubmitted && lastResult && (
                          <div
                            className="p-4 rounded-xl border space-y-2"
                            style={{
                              borderColor: lastResult.isCorrect ? '#2E7D5B' : '#C44536',
                              backgroundColor: lastResult.isCorrect
                                ? 'rgba(46,125,91,0.09)'
                                : 'rgba(196,69,54,0.09)',
                            }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                {lastResult.isCorrect ? (
                                  <CheckCircle2 className="w-5 h-5 text-[#2E7D5B]" />
                                ) : (
                                  <XCircle className="w-5 h-5 text-[#C44536]" />
                                )}
                                <span className="text-sm font-bold">
                                  {lastResult.bucket === 'blindspot'
                                    ? 'Dangerous Blind Spot! (Locked In + Wrong)'
                                    : lastResult.bucket === 'lucky'
                                    ? 'Lucky Guess! (Guessing + Right)'
                                    : lastResult.bucket === 'mastery'
                                    ? 'Real Mastery! (Locked In + Right)'
                                    : lastResult.isCorrect
                                    ? 'Correct!'
                                    : 'Not quite — review the key mechanism below'}
                                </span>
                              </div>
                              <button
                                onClick={handleNextQuestion}
                                className="flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs font-bold sf-accent-bg"
                              >
                                {quizIndex + 1 >= quizQuestions.length ? 'View Report' : 'Next'}
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-xs leading-relaxed">{lastResult.explanation}</p>
                          </div>
                        )}
                      </section>
                    );
                  })()
                )}
              </div>
            )}

            {/* ================================================================ */}
            {/* TAB 3: EXPLAIN (CONCEPT EXPLAINER + REVERSE-FEYNMAN DEFENSE)     */}
            {/* ================================================================ */}
            {activeTab === 'explain' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 sf-surface border sf-border rounded-2xl p-4 shadow-sm">
                  <div>
                    <span className="sf-mono text-[10px] font-bold uppercase tracking-widest sf-accent-text">
                      Deep Understanding Studio
                    </span>
                    <h2 className="sf-display text-2xl font-bold">
                      {explainSubMode === 'explainer'
                        ? 'Concept Explainer & Natural Audio'
                        : 'Reverse-Feynman Voice Defense'}
                    </h2>
                  </div>
                  <div className="flex rounded-xl border sf-border overflow-hidden p-0.5 sf-surface-alt">
                    <button
                      onClick={() => setExplainSubMode('explainer')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                        explainSubMode === 'explainer' ? 'sf-accent-bg' : 'sf-muted'
                      }`}
                    >
                      Concept Explainer
                    </button>
                    <button
                      onClick={() => setExplainSubMode('feynman')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                        explainSubMode === 'feynman' ? 'sf-accent-bg' : 'sf-muted'
                      }`}
                    >
                      Reverse-Feynman Mic
                    </button>
                  </div>
                </div>

                {explainSubMode === 'explainer' ? (
                  <div className="space-y-5">
                    <section className="sf-surface border sf-border rounded-2xl p-5 shadow-sm space-y-4">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleGenerateExplanation();
                        }}
                        className="flex flex-wrap gap-2"
                      >
                        <input
                          value={explainPrompt}
                          onChange={(e) => setExplainPrompt(e.target.value)}
                          placeholder="Ask about any concept from your notes or uploaded PDF/Word docs..."
                          className="flex-1 min-w-[220px] px-3.5 py-2.5 rounded-xl border sf-border sf-surface-alt text-sm"
                        />
                        <div className="flex rounded-xl border sf-border overflow-hidden p-0.5 sf-surface-alt">
                          {[
                            { id: 'eli5', label: 'Simple / ELI5' },
                            { id: 'detailed', label: 'Exam-Level' },
                          ].map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setExplainMode(m.id)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                                explainMode === m.id ? 'sf-accent-bg' : 'sf-muted'
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                        <button
                          type="submit"
                          disabled={isExplaining}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold sf-accent-bg disabled:opacity-60"
                        >
                          {isExplaining ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Sparkles className="w-4 h-4" />
                          )}
                          {isExplaining ? 'Thinking...' : 'Explain'}
                        </button>
                      </form>

                      {keyConcepts.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="sf-mono text-[10px] uppercase tracking-wider sf-muted mr-1">
                            Quick Topics:
                          </span>
                          {keyConcepts.slice(0, 8).map((c) => (
                            <button
                              key={c}
                              onClick={() => handleGenerateExplanation(c, explainMode)}
                              disabled={isExplaining}
                              className="px-2.5 py-1 rounded-lg sf-surface-alt border sf-border text-xs font-semibold hover:opacity-80 transition disabled:opacity-50"
                            >
                              {c}
                            </button>
                          ))}
                        </div>
                      )}
                    </section>

                    {isExplaining && !explanation && (
                      <section className="sf-surface border sf-border rounded-2xl p-10 text-center space-y-2.5 sf-muted">
                        <Loader2 className="w-7 h-7 mx-auto animate-spin sf-accent-text" />
                        <p className="text-xs font-semibold">
                          Synthesizing explanation grounded in your notes &amp; sources...
                        </p>
                      </section>
                    )}

                    {explanation && (
                      <section className="sf-surface border sf-border rounded-2xl p-6 shadow-sm space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b sf-border">
                          <div className="space-y-1">
                            <h3 className="sf-display text-2xl font-bold">{explanation.title}</h3>
                            {explanation.groundedOrigins?.length > 0 && (
                              <p className="sf-mono text-[10px] sf-accent-text font-semibold">
                                Grounded in: {explanation.groundedOrigins.join(' · ')}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {voices.length > 0 && (
                              <select
                                value={selectedVoiceURI}
                                onChange={(e) => setSelectedVoiceURI(e.target.value)}
                                className="px-2.5 py-1.5 rounded-lg border sf-border sf-surface-alt text-xs max-w-[170px]"
                                title="Select Natural Voice"
                              >
                                {voices.slice(0, 12).map((v) => (
                                  <option key={v.voiceURI} value={v.voiceURI}>
                                    {v.name}
                                  </option>
                                ))}
                              </select>
                            )}
                            <select
                              value={speechRate}
                              onChange={(e) => setSpeechRate(Number(e.target.value))}
                              className="px-2 py-1.5 rounded-lg border sf-border sf-surface-alt sf-mono text-xs"
                              title="Playback Speed"
                            >
                              {[0.85, 1.0, 1.15, 1.3].map((r) => (
                                <option key={r} value={r}>
                                  {r}x
                                </option>
                              ))}
                            </select>
                            {isSpeaking ? (
                              <button
                                onClick={handleStopSpeaking}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C44536] text-white text-xs font-bold"
                              >
                                <Square className="w-3.5 h-3.5" />
                                Stop
                              </button>
                            ) : (
                              <button
                                onClick={handleSpeakExplanation}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg sf-accent-bg text-xs font-bold"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                                Listen
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="text-sm leading-relaxed">{explanation.summary}</p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                          {(explanation.sections || []).map((sec) => (
                            <div
                              key={sec.heading}
                              className="p-4 rounded-xl sf-surface-alt border sf-border space-y-1.5"
                            >
                              <h4 className="text-xs font-bold sf-accent-text uppercase tracking-wider sf-mono">
                                {sec.heading}
                              </h4>
                              <p className="text-xs leading-relaxed">{sec.body}</p>
                            </div>
                          ))}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {(explanation.diagramSteps || []).map((st) => (
                            <div
                              key={st.label}
                              className="p-3 rounded-xl border sf-border sf-surface text-center space-y-0.5"
                            >
                              <p className="sf-mono text-[10px] font-bold sf-accent-text">
                                {st.label}
                              </p>
                              <p className="text-xs sf-muted">{st.detail}</p>
                            </div>
                          ))}
                        </div>

                        <div className="pt-4 border-t sf-border space-y-3">
                          <form onSubmit={handleAskFollowUp} className="flex gap-2">
                            <input
                              value={followUpInput}
                              onChange={(e) => setFollowUpInput(e.target.value)}
                              placeholder="Ask a follow-up question grounded in your notes & sources..."
                              className="flex-1 px-3.5 py-2 rounded-xl border sf-border sf-surface-alt text-xs"
                            />
                            <button
                              type="submit"
                              disabled={isAskingFollowUp}
                              className="flex items-center gap-1 px-4 py-2 rounded-xl sf-accent-bg text-xs font-bold disabled:opacity-60"
                            >
                              {isAskingFollowUp ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Send className="w-3.5 h-3.5" />
                              )}
                              {isAskingFollowUp ? 'Asking...' : 'Ask'}
                            </button>
                          </form>
                          {followUpHistory.map((item, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-xl sf-surface-alt border sf-border space-y-1 text-xs"
                            >
                              <p className="font-bold">Q: {item.question}</p>
                              <p className="leading-relaxed sf-muted">{item.answer}</p>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                ) : (
                  <section className="sf-surface border sf-border rounded-2xl p-6 shadow-sm space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-[220px]">
                        <label className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-bold block">
                          Topic You Are Defending Aloud
                        </label>
                        <input
                          value={feynmanTopic}
                          onChange={(e) => setFeynmanTopic(e.target.value)}
                          placeholder={activeNotebook?.title || 'Enter topic to teach aloud...'}
                          className="w-full px-3.5 py-2 rounded-xl border sf-border sf-surface-alt text-sm font-semibold"
                        />
                      </div>
                      <div className="flex items-center gap-2 pt-4">
                        <span className="sf-mono text-lg font-bold px-3 py-1.5 rounded-xl sf-surface-alt border sf-border">
                          00:{String(feynmanSecondsLeft).padStart(2, '0')}
                        </span>
                        {isRecording ? (
                          <button
                            onClick={stopRecording}
                            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C44536] text-white text-xs font-bold animate-pulse"
                          >
                            <MicOff className="w-4 h-4" />
                            Stop Mic
                          </button>
                        ) : (
                          <button
                            onClick={startRecording}
                            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl sf-accent-bg text-xs font-bold"
                          >
                            <Mic className="w-4 h-4" />
                            Start 60s Defense
                          </button>
                        )}
                      </div>
                    </div>

                    {keyConcepts.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="sf-mono text-[10px] uppercase sf-muted mr-1">
                          Pick a Concept:
                        </span>
                        {keyConcepts.slice(0, 7).map((c) => (
                          <button
                            key={c}
                            onClick={() => setFeynmanTopic(c)}
                            className="px-2.5 py-1 rounded-lg sf-surface-alt border sf-border text-xs font-semibold hover:opacity-80"
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    )}

                    <textarea
                      rows={5}
                      value={feynmanTranscript}
                      onChange={(e) => setFeynmanTranscript(e.target.value)}
                      placeholder="Hit 'Start 60s Defense' and teach the topic aloud as if explaining it to a confused classmate (or type your explanation directly here)..."
                      className="w-full p-3.5 rounded-xl border sf-border sf-surface-alt text-sm leading-relaxed"
                    />

                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setFeynmanTranscript('');
                          setFeynmanResult(null);
                          setFeynmanSecondsLeft(60);
                          setFeynmanUsedMic(false);
                        }}
                        className="px-3.5 py-2 rounded-xl border sf-border sf-surface-alt text-xs font-semibold"
                      >
                        Clear
                      </button>
                      <button
                        onClick={handleEvaluateFeynman}
                        disabled={isGradingFeynman}
                        className="flex items-center gap-1.5 px-5 py-2 rounded-xl sf-accent-bg text-xs sm:text-sm font-bold disabled:opacity-60"
                      >
                        {isGradingFeynman ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        {isGradingFeynman ? 'Evaluating...' : 'Grade My Defense'}
                      </button>
                    </div>

                    {feynmanResult && (
                      <div className="pt-4 border-t sf-border space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <span className="sf-mono text-[10px] uppercase tracking-wider sf-accent-text font-bold">
                              Oral Defense Scorecard
                            </span>
                            <h3 className="sf-display text-2xl font-bold">
                              Clarity Score: {feynmanResult.score}%
                            </h3>
                          </div>
                          <span className="sf-mono text-xs sf-muted">
                            {feynmanResult.wordCount} words
                            {feynmanResult.wpm ? ` · ${feynmanResult.wpm} wpm` : ''}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          <div className="p-4 rounded-xl sf-surface-alt border sf-border space-y-2">
                            <h4 className="sf-mono text-[11px] font-bold uppercase text-[#2E7D5B]">
                              What You Nailed
                            </h4>
                            {feynmanResult.nailed.map((n, i) => (
                              <div key={i} className="text-xs space-y-0.5">
                                <p className="font-bold">{n.term}</p>
                                <p className="sf-muted">{n.detail}</p>
                              </div>
                            ))}
                          </div>

                          <div className="p-4 rounded-xl sf-surface-alt border sf-border space-y-2">
                            <h4 className="sf-mono text-[11px] font-bold uppercase text-[#D48A29]">
                              Jargon Alerts
                            </h4>
                            {feynmanResult.jargonAlerts.length === 0 ? (
                              <p className="text-xs sf-muted">
                                Nice! No unexplained buzzwords detected.
                              </p>
                            ) : (
                              feynmanResult.jargonAlerts.map((j, i) => (
                                <div key={i} className="text-xs space-y-0.5">
                                  <p className="font-bold">{j.term}</p>
                                  <p className="sf-muted">{j.why}</p>
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                        <div className="p-4 rounded-xl border sf-border sf-accent-soft space-y-2.5">
                          <p className="sf-mono text-[10px] font-bold uppercase tracking-wider">
                            Professor Interruption
                          </p>
                          <p className="text-sm font-semibold text-current">
                            “{feynmanResult.professorQuestion}”
                          </p>
                          <form onSubmit={handleSubmitProfessorAnswer} className="flex gap-2">
                            <input
                              value={feynmanFollowUpInput}
                              onChange={(e) => setFeynmanFollowUpInput(e.target.value)}
                              placeholder="Defend your answer in 1–2 sentences..."
                              className="flex-1 px-3 py-2 rounded-xl border sf-border sf-surface text-xs"
                              style={{ color: activePreset.text }}
                            />
                            <button
                              type="submit"
                              disabled={isGradingFeynmanReply}
                              className="flex items-center gap-1 px-4 py-2 rounded-xl sf-accent-bg text-xs font-bold disabled:opacity-60"
                            >
                              {isGradingFeynmanReply && (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              )}
                              {isGradingFeynmanReply ? 'Checking...' : 'Respond'}
                            </button>
                          </form>
                          {feynmanFollowUpFeedback && (
                            <p
                              className="text-xs p-2.5 rounded-lg sf-surface border sf-border"
                              style={{ color: activePreset.text }}
                            >
                              {feynmanFollowUpFeedback}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                )}
              </div>
            )}

            {/* ================================================================ */}
            {/* TAB 4: EXPLORE MORE (CONCEPT WEB, VIDEOS & STUDY INDEX CARDS)    */}
            {/* ================================================================ */}
            {activeTab === 'explore' && (
              <div className="space-y-5">
                <section className="sf-surface border sf-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="sf-mono text-[10px] font-bold uppercase tracking-widest sf-accent-text flex items-center gap-1.5">
                        <Share2 className="w-3.5 h-3.5" />
                        Interactive Concept Web
                      </span>
                      <h2 className="sf-display text-2xl font-bold mt-0.5">
                        Visual Knowledge Map
                      </h2>
                      <p className="text-xs sf-muted">
                        Click any node to trace connections or drag nodes to rearrange. Colors reflect your live Weakness Heatmap.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleBuildAIConceptWeb}
                        disabled={isMappingWeb}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold sf-accent-soft hover:opacity-90 transition disabled:opacity-60"
                        title="Use AI to discover semantic cause-and-effect links across your notes and sources"
                      >
                        {isMappingWeb ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        {isMappingWeb ? 'Mapping...' : 'AI Map Links'}
                      </button>

                      <div className="flex rounded-xl border sf-border overflow-hidden p-0.5 sf-surface-alt text-xs">
                        <button
                          onClick={() => setWebFilter('all')}
                          className={`px-2.5 py-1 rounded-lg font-bold transition ${
                            webFilter === 'all' ? 'sf-accent-bg' : 'sf-muted'
                          }`}
                        >
                          All ({conceptWeb.nodes.length})
                        </button>
                        <button
                          onClick={() => setWebFilter('weak')}
                          className={`px-2.5 py-1 rounded-lg font-bold transition ${
                            webFilter === 'weak' ? 'bg-[#C44536] text-white' : 'sf-muted'
                          }`}
                        >
                          Weak Clusters
                        </button>
                      </div>
                      {Object.keys(webNodePositions).length > 0 && (
                        <button
                          onClick={() => setWebNodePositions({})}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border sf-border sf-surface-alt text-xs font-semibold hover:opacity-80"
                          title="Reset dragged node positions"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Reset
                        </button>
                      )}
                    </div>
                  </div>

                  {conceptWeb.nodes.length === 0 ? (
                    <div className="py-12 text-center rounded-xl border border-dashed sf-border sf-muted text-xs space-y-1.5">
                      <Share2 className="w-7 h-7 mx-auto opacity-45" />
                      <p className="font-semibold">Add notes or upload a PDF/Word source to generate your Concept Web.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                      <div className="lg:col-span-8 rounded-2xl border sf-border sf-surface-alt overflow-hidden flex flex-col">
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b sf-border sf-mono text-[10px]">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="flex items-center gap-1 text-[#C44536]">
                              <span className="w-2 h-2 rounded-full bg-[#C44536]" />
                              Weak / Blind Spot
                            </span>
                            <span className="flex items-center gap-1 text-[#D48A29]">
                              <span className="w-2 h-2 rounded-full bg-[#D48A29]" />
                              Shaky
                            </span>
                            <span className="flex items-center gap-1 text-[#2E7D5B]">
                              <span className="w-2 h-2 rounded-full bg-[#2E7D5B]" />
                              Mastered
                            </span>
                            <span className="flex items-center gap-1 sf-muted">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: accent.hex }}
                              />
                              Unquizzed
                            </span>
                          </div>
                          <span className="sf-muted hidden sm:inline">
                            Solid = Cross-Link · Dashed = Section
                          </span>
                        </div>

                        <div className="relative flex-1 min-h-[340px] select-none touch-none">
                          <svg
                            ref={webSvgRef}
                            viewBox="0 0 760 440"
                            className="w-full h-full block"
                            onPointerMove={handleWebPointerMove}
                            onPointerUp={handleWebPointerUp}
                            onPointerCancel={handleWebPointerUp}
                          >
                            {(() => {
                              const posOf = (n) => webNodePositions[n.id] || { x: n.x, y: n.y };
                              const nodeById = Object.fromEntries(
                                conceptWeb.nodes.map((n) => [n.id, n])
                              );
                              const connectedIds = new Set(activeWebNeighbors.map((n) => n.id));
                              if (activeWebNode) connectedIds.add(activeWebNode.id);

                              const heatColor = (level) => {
                                if (level === 'red') return '#C44536';
                                if (level === 'amber') return '#D48A29';
                                if (level === 'green') return '#2E7D5B';
                                return accent.hex;
                              };

                              return (
                                <>
                                  {conceptWeb.edges.map((edge) => {
                                    const src = nodeById[edge.source];
                                    const tgt = nodeById[edge.target];
                                    if (!src || !tgt) return null;
                                    const p1 = posOf(src);
                                    const p2 = posOf(tgt);
                                    const isHighlighted =
                                      activeWebNode &&
                                      (edge.source === activeWebNode.id ||
                                        edge.target === activeWebNode.id);
                                    const dimmedByFilter =
                                      webFilter === 'weak' &&
                                      src.heatLevel !== 'red' &&
                                      src.heatLevel !== 'amber' &&
                                      tgt.heatLevel !== 'red' &&
                                      tgt.heatLevel !== 'amber';

                                    return (
                                      <line
                                        key={edge.id}
                                        x1={p1.x}
                                        y1={p1.y}
                                        x2={p2.x}
                                        y2={p2.y}
                                        stroke={
                                          isHighlighted
                                            ? accent.hex
                                            : activePreset.muted
                                        }
                                        strokeWidth={
                                          isHighlighted
                                            ? 2.6
                                            : edge.type === 'cross'
                                            ? 1.7
                                            : 1.2
                                        }
                                        strokeDasharray={edge.type === 'section' ? '5 4' : undefined}
                                        opacity={
                                          dimmedByFilter
                                            ? 0.08
                                            : isHighlighted
                                            ? 0.9
                                            : edge.type === 'cross'
                                            ? 0.42
                                            : 0.28
                                        }
                                      />
                                    );
                                  })}

                                  {conceptWeb.nodes.map((node) => {
                                    const pos = posOf(node);
                                    const isSelected = activeWebNode?.id === node.id;
                                    const isNeighbor = connectedIds.has(node.id);
                                    const color = heatColor(node.heatLevel);
                                    const dimmedByFilter =
                                      webFilter === 'weak' &&
                                      node.heatLevel !== 'red' &&
                                      node.heatLevel !== 'amber';
                                    const dimmed =
                                      dimmedByFilter || (activeWebNode && !isNeighbor);
                                    const shortLabel =
                                      node.front.length > 20
                                        ? `${node.front.slice(0, 19)}…`
                                        : node.front;
                                    const pillWidth = Math.max(88, Math.min(168, shortLabel.length * 7.2 + 28));

                                    return (
                                      <g
                                        key={node.id}
                                        transform={`translate(${pos.x}, ${pos.y})`}
                                        onPointerDown={(e) => {
                                          e.stopPropagation();
                                          setSelectedWebNodeId(node.id);
                                          setDraggingWebNodeId(node.id);
                                          try {
                                            webSvgRef.current?.setPointerCapture?.(e.pointerId);
                                          } catch {
                                            // Ignore unsupported environments
                                          }
                                        }}
                                        style={{
                                          cursor: draggingWebNodeId === node.id ? 'grabbing' : 'grab',
                                          opacity: dimmed ? 0.28 : 1,
                                          transition: draggingWebNodeId === node.id ? 'none' : 'opacity 0.2s ease',
                                        }}
                                      >
                                        {(isSelected || node.heatLevel === 'red') && (
                                          <rect
                                            x={-pillWidth / 2 - 4}
                                            y={-21}
                                            width={pillWidth + 8}
                                            height={42}
                                            rx={14}
                                            fill={color}
                                            opacity={isSelected ? 0.22 : 0.14}
                                          />
                                        )}
                                        <rect
                                          x={-pillWidth / 2}
                                          y={-17}
                                          width={pillWidth}
                                          height={34}
                                          rx={11}
                                          fill={activePreset.surface}
                                          stroke={color}
                                          strokeWidth={isSelected ? 2.6 : 1.7}
                                        />
                                        <circle
                                          cx={-pillWidth / 2 + 12}
                                          cy={0}
                                          r={4}
                                          fill={color}
                                        />
                                        <text
                                          x={6}
                                          y={4}
                                          textAnchor="middle"
                                          fill={activePreset.text}
                                          fontSize="11"
                                          fontWeight={isSelected ? '700' : '600'}
                                          style={{ pointerEvents: 'none' }}
                                        >
                                          {shortLabel}
                                        </text>
                                      </g>
                                    );
                                  })}
                                </>
                              );
                            })()}
                          </svg>
                        </div>
                      </div>

                      <div className="lg:col-span-4 rounded-2xl border sf-border sf-surface-alt p-4 flex flex-col justify-between gap-4">
                        {activeWebNode ? (
                          <>
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className="sf-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded text-white"
                                  style={{
                                    backgroundColor:
                                      activeWebNode.heatLevel === 'red'
                                        ? '#C44536'
                                        : activeWebNode.heatLevel === 'amber'
                                        ? '#D48A29'
                                        : activeWebNode.heatLevel === 'green'
                                        ? '#2E7D5B'
                                        : accent.hex,
                                  }}
                                >
                                  {activeWebNode.heatLabel}
                                </span>
                                <span className="sf-mono text-[10px] px-2 py-0.5 rounded sf-surface border sf-border sf-muted truncate max-w-[160px]">
                                  {activeWebNode.section}
                                </span>
                              </div>

                              <div>
                                <h3 className="sf-display text-xl font-bold leading-snug">
                                  {activeWebNode.front}
                                </h3>
                                <p className="text-[11px] sf-muted mt-0.5">
                                  {activeWebNode.heatReason}
                                </p>
                              </div>

                              <p className="text-xs leading-relaxed p-3 rounded-xl sf-surface border sf-border">
                                {activeWebNode.back}
                              </p>

                              {activeWebNode.sourceName && (
                                <p className="sf-mono text-[10px] sf-muted">
                                  From source: <strong>{activeWebNode.sourceName}</strong>
                                </p>
                              )}

                              <div className="space-y-1.5">
                                <span className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold">
                                  Connected Concepts ({activeWebNeighbors.length})
                                </span>
                                {activeWebNeighbors.length === 0 ? (
                                  <p className="text-[11px] sf-muted">
                                    Standalone concept — click AI Map Links or add related notes to link it.
                                  </p>
                                ) : (
                                  <div className="flex flex-wrap gap-1.5">
                                    {activeWebNeighbors.map((nb) => (
                                      <button
                                        key={nb.id}
                                        onClick={() => setSelectedWebNodeId(nb.id)}
                                        title={nb.linkReason}
                                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg sf-surface border sf-border text-[11px] font-semibold hover:opacity-80 transition"
                                      >
                                        <span
                                          className="w-1.5 h-1.5 rounded-full"
                                          style={{
                                            backgroundColor:
                                              nb.heatLevel === 'red'
                                                ? '#C44536'
                                                : nb.heatLevel === 'amber'
                                                ? '#D48A29'
                                                : nb.heatLevel === 'green'
                                                ? '#2E7D5B'
                                                : accent.hex,
                                          }}
                                        />
                                        <span>{nb.front}</span>
                                        {nb.linkReason && (
                                          <span className="sf-mono text-[9px] sf-muted">
                                            ({nb.linkReason})
                                          </span>
                                        )}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="space-y-2 pt-3 border-t sf-border">
                              <button
                                onClick={() =>
                                  startFreshAssessment([
                                    activeWebNode.front,
                                    ...activeWebNeighbors.map((n) => n.front),
                                  ])
                                }
                                disabled={isGeneratingQuiz}
                                className="w-full py-2 rounded-xl text-xs font-bold sf-accent-bg flex items-center justify-center gap-1.5 hover:opacity-95 transition disabled:opacity-60"
                              >
                                {isGeneratingQuiz ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Brain className="w-3.5 h-3.5" />
                                )}
                                Quiz This Cluster ({1 + activeWebNeighbors.length})
                              </button>
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => handleGenerateExplanation(activeWebNode.front, 'eli5')}
                                  className="py-1.5 rounded-xl border sf-border sf-surface text-xs font-semibold hover:opacity-85 transition"
                                >
                                  Explain
                                </button>
                                <button
                                  onClick={() => {
                                    setFeynmanTopic(activeWebNode.front);
                                    setExplainSubMode('feynman');
                                    setActiveTab('explain');
                                  }}
                                  className="py-1.5 rounded-xl border sf-border sf-surface text-xs font-semibold hover:opacity-85 transition"
                                >
                                  Defend Aloud
                                </button>
                              </div>
                            </div>
                          </>
                        ) : null}
                      </div>
                    </div>
                  )}
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <section className="lg:col-span-6 sf-surface border sf-border rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="sf-mono text-[10px] font-bold uppercase tracking-widest sf-accent-text">
                          Active Recall Deck
                        </span>
                        <h2 className="sf-display text-2xl font-bold">Study Index Cards</h2>
                      </div>
                      <span className="sf-mono text-xs sf-muted">
                        {flashcardIndex + 1} / {flashcards.length}
                      </span>
                    </div>

                    {(() => {
                      const card = flashcards[flashcardIndex] || flashcards[0];
                      return (
                        <div
                          onClick={() => setFlashcardFlipped((f) => !f)}
                          className="min-h-[220px] p-6 rounded-2xl border sf-border sf-surface-alt flex flex-col items-center justify-center text-center cursor-pointer transition hover:opacity-95 space-y-3"
                        >
                          <div className="flex items-center gap-2">
                            <span className="sf-mono text-[10px] uppercase tracking-widest sf-accent-text font-bold">
                              {flashcardFlipped ? 'Definition / Answer' : 'Concept — Tap to Flip'}
                            </span>
                            {card?.sourceName && (
                              <span className="sf-mono text-[10px] px-1.5 py-0.5 rounded sf-surface border sf-border sf-muted">
                                {card.sourceName}
                              </span>
                            )}
                          </div>
                          <p className={flashcardFlipped ? 'text-sm leading-relaxed' : 'sf-display text-2xl font-bold'}>
                            {flashcardFlipped ? card?.back : card?.front}
                          </p>
                        </div>
                      );
                    })()}

                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setFlashcardFlipped(false);
                          setFlashcardIndex((i) => (i - 1 + flashcards.length) % flashcards.length);
                        }}
                        className="flex items-center gap-1 px-3.5 py-2 rounded-xl border sf-border sf-surface-alt text-xs font-bold"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Prev
                      </button>
                      <button
                        onClick={() => {
                          setFlashcardFlipped(false);
                          setFlashcardIndex(Math.floor(Math.random() * flashcards.length));
                        }}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl border sf-border sf-surface-alt text-xs font-semibold"
                      >
                        <Shuffle className="w-3.5 h-3.5" />
                        Shuffle
                      </button>
                      <button
                        onClick={() => {
                          setFlashcardFlipped(false);
                          setFlashcardIndex((i) => (i + 1) % flashcards.length);
                        }}
                        className="flex items-center gap-1 px-3.5 py-2 rounded-xl sf-accent-bg text-xs font-bold"
                      >
                        Next
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </section>

                  <section className="lg:col-span-6 sf-surface border sf-border rounded-2xl p-6 shadow-sm space-y-4">
                    <div>
                      <span className="sf-mono text-[10px] font-bold uppercase tracking-widest sf-accent-text">
                        Grounded in Notes &amp; Sources
                      </span>
                      <h2 className="sf-display text-2xl font-bold">Curated Videos &amp; Reading</h2>
                    </div>

                    <input
                      value={exploreQuery}
                      onChange={(e) => setExploreQuery(e.target.value)}
                      placeholder="Filter or search any concept..."
                      className="w-full px-3.5 py-2 rounded-xl border sf-border sf-surface-alt text-xs"
                    />

                    <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-0.5">
                      {curatedTopics.map((item) => (
                        <div key={item.topic} className="p-3.5 rounded-xl sf-surface-alt border sf-border space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold">{item.topic}</p>
                            <button
                              onClick={() => handleSaveVideoRef(item.topic, item.youtubeUrl)}
                              className="flex items-center gap-1 px-2 py-1 rounded-lg sf-surface border sf-border text-[10px] font-semibold hover:opacity-80"
                              title="Save reference to Sources"
                            >
                              <BookmarkPlus className="w-3 h-3 sf-accent-text" />
                              Save
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <a
                              href={item.youtubeUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 px-2.5 py-1 rounded-lg sf-accent-bg text-[11px] font-semibold"
                            >
                              <Play className="w-3 h-3" />
                              YouTube Lessons
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <a
                              href={item.khanUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 px-2.5 py-1 rounded-lg sf-surface border sf-border text-[11px] font-semibold"
                            >
                              Khan Academy
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <a
                              href={item.wikiUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 px-2.5 py-1 rounded-lg sf-surface border sf-border text-[11px] font-semibold"
                            >
                              Reference
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {/* ================================================================ */}
            {/* TAB 5: SETTINGS & APPEARANCE CUSTOMIZATION                       */}
            {/* ================================================================ */}
            {activeTab === 'settings' && (
              <div className="space-y-5">
                <div className="sf-surface border sf-border rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="sf-mono text-[10px] font-bold uppercase tracking-widest sf-accent-text flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5" />
                      Workspace Personalization
                    </span>
                    <h2 className="sf-display text-2xl sm:text-3xl font-bold mt-0.5">
                      Themes &amp; Appearance
                    </h2>
                    <p className="text-xs sm:text-sm sf-muted mt-0.5">
                      Pick a full atmosphere preset (including multicolor themes), build your own gradient accent, or dial in typography. Saved automatically.
                    </p>
                  </div>
                  <button
                    onClick={handleResetAppearance}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border sf-border sf-surface-alt text-xs font-semibold hover:opacity-80 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Defaults
                  </button>
                </div>

                <section className="sf-surface border sf-border rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="sf-display text-xl font-bold">Preset Themes</h3>
                      <p className="text-xs sf-muted">
                        One click transforms surfaces, contrast, ambient glow, and accent palette.
                      </p>
                    </div>
                    <span className="sf-mono text-[11px] px-2.5 py-1 rounded-lg sf-surface-alt border sf-border">
                      Active: <strong>{activePreset.name}</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {THEME_PRESETS.map((preset) => {
                      const isSelected = preset.id === themePresetId;
                      const previewAccent =
                        preset.accentMode === 'gradient'
                          ? `linear-gradient(135deg, ${preset.gradientColors.join(', ')})`
                          : preset.accentHex;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => applyThemePreset(preset)}
                          className={`group text-left rounded-2xl border p-3 transition hover:scale-[1.01] ${
                            isSelected ? 'ring-2 ring-offset-2' : 'sf-border hover:opacity-95'
                          }`}
                          style={{
                            backgroundColor: preset.bg,
                            borderColor: isSelected ? preset.accentHex : preset.border,
                            color: preset.text,
                            '--tw-ring-color': preset.accentHex,
                          }}
                        >
                          <div
                            className="rounded-xl p-2.5 border mb-3 space-y-2 relative overflow-hidden"
                            style={{
                              backgroundColor: preset.surface,
                              borderColor: preset.border,
                              backgroundImage: preset.ambientGlow !== 'none' ? preset.ambientGlow : undefined,
                            }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1">
                                <span
                                  className="w-2.5 h-2.5 rounded-full"
                                  style={{ background: previewAccent }}
                                />
                                <span
                                  className="h-1.5 w-12 rounded-full opacity-70"
                                  style={{ backgroundColor: preset.text }}
                                />
                              </div>
                              {isSelected && (
                                <span
                                  className="w-4 h-4 rounded-full flex items-center justify-center text-white"
                                  style={{ background: previewAccent }}
                                >
                                  <Check className="w-2.5 h-2.5" />
                                </span>
                              )}
                            </div>
                            <div
                              className="h-5 rounded-md w-full"
                              style={{ background: previewAccent }}
                            />
                            <div className="flex gap-1.5">
                              <span
                                className="h-2 flex-1 rounded"
                                style={{ backgroundColor: preset.surfaceAlt }}
                              />
                              <span
                                className="h-2 w-8 rounded"
                                style={{ backgroundColor: preset.surfaceAlt }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-1.5">
                            <p className="text-sm font-bold truncate">{preset.name}</p>
                            <span
                              className="sf-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0"
                              style={{
                                backgroundColor: preset.surfaceAlt,
                                color: preset.muted,
                              }}
                            >
                              {preset.badge}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <section className="lg:col-span-7 sf-surface border sf-border rounded-2xl p-6 shadow-sm space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="sf-display text-xl font-bold">Theme Color &amp; Multicolor Accent</h3>
                        <p className="text-xs sf-muted">
                          Mix any solid color or switch to a 3-color gradient across buttons, tabs, and highlights.
                        </p>
                      </div>
                      <div className="flex rounded-xl border sf-border overflow-hidden p-0.5 sf-surface-alt">
                        <button
                          onClick={() => setAccentMode('solid')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                            accentMode === 'solid' ? 'sf-accent-bg' : 'sf-muted'
                          }`}
                        >
                          Solid Color
                        </button>
                        <button
                          onClick={() => setAccentMode('gradient')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                            accentMode === 'gradient' ? 'sf-accent-bg' : 'sf-muted'
                          }`}
                        >
                          Multicolor
                        </button>
                      </div>
                    </div>

                    {accentMode === 'solid' ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
                          {ACCENTS.map((a) => {
                            const active = customAccentHex.toLowerCase() === a.hex.toLowerCase();
                            return (
                              <button
                                key={a.id}
                                onClick={() => handleSelectSolidAccent(a.hex, a.id)}
                                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition ${
                                  active ? 'sf-surface-alt border-current' : 'sf-border hover:sf-surface-alt'
                                }`}
                                style={active ? { borderColor: a.hex } : undefined}
                              >
                                <span
                                  className="w-7 h-7 rounded-full flex items-center justify-center text-white shadow-sm"
                                  style={{ backgroundColor: a.hex }}
                                >
                                  {active && <Check className="w-3.5 h-3.5" />}
                                </span>
                                <span className="sf-mono text-[10px] truncate w-full text-center">
                                  {a.name}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl sf-surface-alt border sf-border">
                          <div className="flex items-center gap-3">
                            <input
                              type="color"
                              value={customAccentHex}
                              onChange={(e) => handleSelectSolidAccent(e.target.value, 'custom')}
                              className="w-10 h-10 rounded-lg cursor-pointer border sf-border bg-transparent"
                              title="Pick any custom accent color"
                            />
                            <div>
                              <p className="text-xs font-bold">Custom Hex Color</p>
                              <p className="sf-mono text-[11px] sf-muted uppercase">
                                {customAccentHex}
                              </p>
                            </div>
                          </div>
                          <span className="px-3 py-1.5 rounded-lg text-xs font-bold sf-accent-bg">
                            Button Preview
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {GRADIENT_PRESETS.map((gp) => {
                            const grad = `linear-gradient(135deg, ${gp.colors.join(', ')})`;
                            const active =
                              gp.colors.join(',').toLowerCase() ===
                              gradientColors.join(',').toLowerCase();
                            return (
                              <button
                                key={gp.id}
                                onClick={() => setGradientColors(gp.colors)}
                                className={`p-2.5 rounded-xl border text-left transition ${
                                  active ? 'sf-surface-alt border-current' : 'sf-border hover:sf-surface-alt'
                                }`}
                                style={active ? { borderColor: gp.colors[0] } : undefined}
                              >
                                <div
                                  className="h-7 rounded-lg w-full mb-2 flex items-center justify-end pr-2 text-white"
                                  style={{ background: grad }}
                                >
                                  {active && <Check className="w-3.5 h-3.5" />}
                                </div>
                                <p className="text-xs font-bold">{gp.name}</p>
                              </button>
                            );
                          })}
                        </div>

                        <div className="p-3.5 rounded-xl sf-surface-alt border sf-border space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold">
                              Custom 3-Color Blend
                            </span>
                            <span className="px-3 py-1 rounded-lg text-xs font-bold sf-accent-bg">
                              Live Blend
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-2.5">
                            {['Start', 'Middle', 'End'].map((label, idx) => (
                              <label
                                key={label}
                                className="flex items-center gap-2 p-2 rounded-lg sf-surface border sf-border cursor-pointer"
                              >
                                <input
                                  type="color"
                                  value={gradientColors[idx] || '#06B6D4'}
                                  onChange={(e) => {
                                    const next = [...gradientColors];
                                    next[idx] = e.target.value;
                                    setGradientColors(next);
                                  }}
                                  className="w-7 h-7 rounded cursor-pointer bg-transparent"
                                />
                                <div className="min-w-0">
                                  <p className="text-[10px] font-bold">{label}</p>
                                  <p className="sf-mono text-[9px] sf-muted uppercase truncate">
                                    {gradientColors[idx]}
                                  </p>
                                </div>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </section>

                  <section className="lg:col-span-5 sf-surface border sf-border rounded-2xl p-6 shadow-sm space-y-5">
                    <div>
                      <h3 className="sf-display text-xl font-bold flex items-center gap-2">
                        <Type className="w-4 h-4 sf-accent-text" />
                        Typography &amp; Feel
                      </h3>
                      <p className="text-xs sf-muted">
                        Fine-tune how your notes and cards read during long study sessions.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold">
                        Heading Font Style
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'editorial', label: 'Editorial' },
                          { id: 'modern', label: 'Modern' },
                          { id: 'mono', label: 'Technical' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => setFontPairing(opt.id)}
                            className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition ${
                              fontPairing === opt.id
                                ? 'sf-accent-bg border-transparent'
                                : 'sf-surface-alt sf-border sf-muted'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold">
                        Notes Reading Size
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'compact', label: 'Compact' },
                          { id: 'comfortable', label: 'Normal' },
                          { id: 'large', label: 'Large' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => setReadingScale(opt.id)}
                            className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition ${
                              readingScale === opt.id
                                ? 'sf-accent-bg border-transparent'
                                : 'sf-surface-alt sf-border sf-muted'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold">
                        Card Roundness
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'sharp', label: 'Crisp' },
                          { id: 'balanced', label: 'Balanced' },
                          { id: 'soft', label: 'Soft' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => setCardRadius(opt.id)}
                            className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition ${
                              cardRadius === opt.id
                                ? 'sf-accent-bg border-transparent'
                                : 'sf-surface-alt sf-border sf-muted'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl sf-surface-alt border sf-border cursor-pointer">
                      <div>
                        <p className="text-xs font-bold">Ambient Background Glow</p>
                        <p className="text-[11px] sf-muted">
                          Soft multicolor aura behind cards on atmospheric themes.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={ambientBg}
                        onChange={(e) => setAmbientBg(e.target.checked)}
                        className="rounded w-4 h-4"
                      />
                    </label>
                  </section>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Global Exam Planner Modal */}
      {showPlanner && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowPlanner(false)}
        >
          <div
            className="w-full max-w-xl sf-surface border sf-border rounded-2xl p-6 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="sf-mono text-[10px] uppercase tracking-widest sf-accent-text font-bold">
                  Countdown &amp; Readiness
                </span>
                <h2 className="sf-display text-2xl font-bold">Exam Planner</h2>
              </div>
              <button
                onClick={() => setShowPlanner(false)}
                className="p-1.5 rounded-lg sf-surface-alt border sf-border"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddExam} className="flex flex-wrap gap-2">
              <input
                value={newExamTitle}
                onChange={(e) => setNewExamTitle(e.target.value)}
                placeholder="Upcoming exam name (e.g., Chem Midterm)"
                className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border sf-border sf-surface-alt text-xs"
              />
              <input
                type="date"
                value={newExamDate}
                onChange={(e) => setNewExamDate(e.target.value)}
                className="px-3 py-2 rounded-xl border sf-border sf-surface-alt text-xs sf-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold sf-accent-bg"
              >
                Add Exam
              </button>
            </form>

            <div className="space-y-3">
              {exams.map((ex) => {
                const daysLeft = getDaysUntilExam(ex.date);
                return (
                  <div key={ex.id} className="p-4 rounded-xl border sf-border sf-surface-alt space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm">{ex.title}</p>
                        <p className="sf-mono text-[11px] sf-muted">
                          {ex.date || 'No date set'}
                          {daysLeft !== null &&
                            ` · ${daysLeft === 0 ? 'Today!' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`}`}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteExam(ex.id)}
                        className="p-1 hover:text-red-500 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {ex.tasks.map((t) => (
                        <label
                          key={t.id}
                          className="flex items-center gap-2 text-xs cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={t.done}
                            onChange={() => toggleExamTask(ex.id, t.id)}
                            className="rounded"
                          />
                          <span className={t.done ? 'line-through sf-muted' : ''}>{t.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Study Time Modal (Repeating Study & Break Timer) */}
      {showStudyTime && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowStudyTime(false)}
        >
          <div
            className="w-full max-w-md sf-surface border sf-border rounded-2xl p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="sf-mono text-[10px] uppercase tracking-widest sf-accent-text font-bold">
                  Focus &amp; Rest Loop
                </span>
                <h2 className="sf-display text-2xl font-bold">Study Time</h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setTimerSoundOn((s) => !s)}
                  className="p-1.5 rounded-lg sf-surface-alt border sf-border hover:opacity-80 transition"
                  title={timerSoundOn ? 'Mute transition chime' : 'Enable transition chime'}
                >
                  {timerSoundOn ? <Bell className="w-4 h-4 sf-accent-text" /> : <BellOff className="w-4 h-4 sf-muted" />}
                </button>
                <button
                  onClick={() => setShowStudyTime(false)}
                  className="p-1.5 rounded-lg sf-surface-alt border sf-border hover:opacity-80 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 180 180">
                  <circle
                    cx="90"
                    cy="90"
                    r="78"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="opacity-15"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r="78"
                    fill="none"
                    stroke={timerPhase === 'break' ? '#2E7D5B' : accent.hex}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 78}
                    strokeDashoffset={2 * Math.PI * 78 * (1 - timerProgressRatio)}
                    style={{ transition: 'stroke-dashoffset 0.4s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span
                    className="sf-mono text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor:
                        timerPhase === 'break' ? 'rgba(46,125,91,0.14)' : accent.soft,
                      color: timerPhase === 'break' ? '#2E7D5B' : accent.hex,
                    }}
                  >
                    {timerPhase === 'break' ? 'Break Time' : 'Study Session'}
                  </span>
                  <span className="sf-mono text-4xl font-bold tracking-tight mt-1.5">
                    {formatTimerClock(timerSecondsLeft)}
                  </span>
                  <span className="sf-mono text-[10px] sf-muted mt-1">
                    Cycle #{completedStudyCycles + 1} · {timerAutoRepeat ? 'Repeating' : 'Single Pass'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                onClick={handleStartOrPauseTimer}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold sf-accent-bg shadow-sm hover:opacity-95 transition"
              >
                {timerRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    {timerHasStarted ? 'Resume' : 'Start Study Time'}
                  </>
                )}
              </button>
              <button
                onClick={handleSkipTimerPhase}
                className="p-2.5 rounded-xl border sf-border sf-surface-alt hover:opacity-80 transition"
                title={timerPhase === 'study' ? 'Skip to Break' : 'Skip to Study'}
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button
                onClick={handleStopAndResetTimer}
                disabled={!timerHasStarted && timerPhase === 'study'}
                className="p-2.5 rounded-xl border sf-border sf-surface-alt hover:text-red-500 transition disabled:opacity-40"
                title="Stop & Reset Loop"
              >
                <Square className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold">
                Quick Presets
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Classic', study: 25, brk: 5 },
                  { label: 'Deep Work', study: 50, brk: 10 },
                  { label: 'Sprint', study: 15, brk: 3 },
                ].map((preset) => {
                  const isActive = studyMinutes === preset.study && breakMinutes === preset.brk;
                  return (
                    <button
                      key={preset.label}
                      onClick={() => handleApplyTimerPreset(preset.study, preset.brk)}
                      className={`p-2 rounded-xl border text-center transition ${
                        isActive ? 'sf-accent-soft border-current' : 'sf-surface-alt sf-border hover:opacity-85'
                      }`}
                    >
                      <p className="text-xs font-bold">{preset.label}</p>
                      <p className="sf-mono text-[10px] sf-muted">
                        {preset.study}m / {preset.brk}m
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl sf-surface-alt border sf-border space-y-1">
                <label className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold block">
                  Study (minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={studyMinutesInput}
                  onChange={(e) => handleStudyMinutesChange(e.target.value)}
                  onBlur={commitStudyMinutesBlur}
                  className="w-full px-2.5 py-1.5 rounded-lg border sf-border sf-surface sf-mono text-sm font-bold"
                />
              </div>
              <div className="p-3 rounded-xl sf-surface-alt border sf-border space-y-1">
                <label className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold block">
                  Break (minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={breakMinutesInput}
                  onChange={(e) => handleBreakMinutesChange(e.target.value)}
                  onBlur={commitBreakMinutesBlur}
                  className="w-full px-2.5 py-1.5 rounded-lg border sf-border sf-surface sf-mono text-sm font-bold"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl sf-surface-alt border sf-border space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="sf-mono text-[10px] uppercase tracking-wider sf-muted font-semibold">
                  Alarm Chime Sound
                </label>
                {!timerSoundOn && (
                  <span className="sf-mono text-[10px] text-[#D48A29]">Muted</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={timerChime}
                  onChange={(e) => handleTimerChimeChange(e.target.value)}
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border sf-border sf-surface text-xs font-semibold"
                >
                  {TIMER_CHIMES.map((chime) => (
                    <option key={chime.id} value={chime.id}>
                      {chime.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => playTimerChime(timerPhase === 'study' ? 'break' : 'study', timerChime)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border sf-border sf-surface text-xs font-semibold hover:opacity-80 transition shrink-0"
                  title="Preview selected alarm chime"
                >
                  <Volume2 className="w-3.5 h-3.5 sf-accent-text" />
                  Test
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-xl sf-surface-alt border sf-border">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={timerAutoRepeat}
                  onChange={(e) => setTimerAutoRepeat(e.target.checked)}
                  className="rounded"
                />
                <Repeat className="w-3.5 h-3.5 sf-accent-text" />
                Repeat loop until stopped
              </label>
              <span className="sf-mono text-[11px] sf-muted">
                {completedStudyCycles} done · {focusedMinutesToday}m
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm px-4 py-3 rounded-xl shadow-lg border sf-border sf-surface flex items-center gap-2.5 text-xs font-medium">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: toast.tone === 'warn' ? '#D48A29' : accent.hex }}
          />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
