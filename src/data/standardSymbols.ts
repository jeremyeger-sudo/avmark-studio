import type { SymbolDefinition } from '../types/project';

export const STANDARD_AV_SYMBOLS: SymbolDefinition[] = [
  // VIDEO
  {
    id: 'av-display',
    name: 'Flat Panel Display',
    category: 'Video',
    prefix: 'DISP',
    defaultWidth: 56,
    defaultHeight: 22,
    defaultColor: '#38bdf8',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 28" fill="none">
      <rect x="3" y="4" width="58" height="14" rx="2" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="20" y1="22" x2="44" y2="22" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="32" y1="18" x2="32" y2="22" stroke="#38bdf8" stroke-width="2.5"/>
    </svg>`,
  },
  {
    id: 'av-projector',
    name: 'Projector',
    category: 'Video',
    prefix: 'PROJ',
    defaultWidth: 42,
    defaultHeight: 42,
    defaultColor: '#38bdf8',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
      <rect x="6" y="10" width="36" height="24" rx="3" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
      <circle cx="24" cy="22" r="6" stroke="#38bdf8" stroke-width="2.5"/>
      <polygon points="18,34 30,34 34,43 14,43" fill="#38bdf8" fill-opacity="0.25" stroke="#38bdf8" stroke-width="2"/>
    </svg>`,
  },
  {
    id: 'av-screen',
    name: 'Projection Screen',
    category: 'Video',
    prefix: 'SCRN',
    defaultWidth: 72,
    defaultHeight: 16,
    defaultColor: '#38bdf8',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 18" fill="none">
      <rect x="2" y="5" width="76" height="8" rx="1.5" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="8" y1="9" x2="72" y2="9" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3"/>
    </svg>`,
  },
  {
    id: 'av-ptz-cam',
    name: 'PTZ Camera',
    category: 'Video',
    prefix: 'CAM',
    defaultWidth: 36,
    defaultHeight: 36,
    defaultColor: '#60a5fa',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="16" fill="#0f172a" stroke="#60a5fa" stroke-width="2.5"/>
      <circle cx="24" cy="24" r="7" fill="#60a5fa" fill-opacity="0.3" stroke="#60a5fa" stroke-width="2"/>
      <polygon points="24,4 18,12 30,12" fill="#60a5fa"/>
    </svg>`,
  },
  {
    id: 'av-fixed-cam',
    name: 'Fixed Camera',
    category: 'Video',
    prefix: 'FCAM',
    defaultWidth: 36,
    defaultHeight: 36,
    defaultColor: '#60a5fa',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
      <rect x="8" y="14" width="22" height="20" rx="3" fill="#0f172a" stroke="#60a5fa" stroke-width="2.5"/>
      <polygon points="30,19 42,13 42,35 30,29" fill="#0f172a" stroke="#60a5fa" stroke-width="2.5"/>
    </svg>`,
  },

  // AUDIO
  {
    id: 'av-ceiling-spk',
    name: 'Ceiling Speaker',
    category: 'Audio',
    prefix: 'SPK',
    defaultWidth: 34,
    defaultHeight: 34,
    defaultColor: '#34d399',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="18" fill="#0f172a" stroke="#34d399" stroke-width="2.5"/>
      <circle cx="24" cy="24" r="10" stroke="#34d399" stroke-width="1.8" stroke-dasharray="3 3"/>
      <circle cx="24" cy="24" r="3.5" fill="#34d399"/>
    </svg>`,
  },
  {
    id: 'av-wall-spk',
    name: 'Wall Speaker',
    category: 'Audio',
    prefix: 'SPK-W',
    defaultWidth: 34,
    defaultHeight: 34,
    defaultColor: '#34d399',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
      <polygon points="10,12 38,6 38,42 10,36" fill="#0f172a" stroke="#34d399" stroke-width="2.5"/>
      <line x1="18" y1="16" x2="18" y2="32" stroke="#34d399" stroke-width="2"/>
    </svg>`,
  },
  {
    id: 'av-subwoofer',
    name: 'Subwoofer',
    category: 'Audio',
    prefix: 'SUB',
    defaultWidth: 38,
    defaultHeight: 38,
    defaultColor: '#34d399',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
      <rect x="6" y="6" width="36" height="36" rx="3" fill="#0f172a" stroke="#34d399" stroke-width="2.5"/>
      <circle cx="24" cy="24" r="11" stroke="#34d399" stroke-width="2.2"/>
      <circle cx="24" cy="24" r="4" fill="#34d399"/>
    </svg>`,
  },
  {
    id: 'av-mic',
    name: 'Ceiling / Table Mic',
    category: 'Audio',
    prefix: 'MIC',
    defaultWidth: 30,
    defaultHeight: 30,
    defaultColor: '#2dd4bf',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="15" fill="#0f172a" stroke="#2dd4bf" stroke-width="2.5"/>
      <rect x="20" y="13" width="8" height="14" rx="4" stroke="#2dd4bf" stroke-width="2"/>
      <path d="M16 24a8 8 0 0 0 16 0" stroke="#2dd4bf" stroke-width="2"/>
      <line x1="24" y1="32" x2="24" y2="36" stroke="#2dd4bf" stroke-width="2"/>
    </svg>`,
  },
  {
    id: 'av-soundbar',
    name: 'Soundbar / Video Bar',
    category: 'Audio',
    prefix: 'SBAR',
    defaultWidth: 52,
    defaultHeight: 16,
    defaultColor: '#34d399',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 20" fill="none">
      <rect x="3" y="4" width="58" height="12" rx="6" fill="#0f172a" stroke="#34d399" stroke-width="2.5"/>
      <circle cx="14" cy="10" r="2.5" fill="#34d399"/>
      <circle cx="32" cy="10" r="2.5" fill="#34d399"/>
      <circle cx="50" cy="10" r="2.5" fill="#34d399"/>
    </svg>`,
  },
  {
    id: 'av-dsp',
    name: 'DSP / Amplifier',
    category: 'Audio',
    prefix: 'DSP',
    defaultWidth: 44,
    defaultHeight: 28,
    defaultColor: '#10b981',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 36" fill="none">
      <rect x="4" y="4" width="48" height="28" rx="3" fill="#0f172a" stroke="#10b981" stroke-width="2.5"/>
      <path d="M12 18h6l4-7 5 14 5-10 4 3h8" stroke="#10b981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  },

  // CONTROL
  {
    id: 'av-touch-panel',
    name: 'Touch Panel',
    category: 'Control',
    prefix: 'TP',
    defaultWidth: 34,
    defaultHeight: 28,
    defaultColor: '#f59e0b',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 40" fill="none">
      <rect x="4" y="5" width="40" height="30" rx="4" fill="#0f172a" stroke="#f59e0b" stroke-width="2.5"/>
      <rect x="9" y="10" width="30" height="20" rx="1.5" stroke="#f59e0b" stroke-width="1.5"/>
      <circle cx="24" cy="20" r="3" fill="#f59e0b"/>
    </svg>`,
  },
  {
    id: 'av-keypad',
    name: 'Wall Keypad',
    category: 'Control',
    prefix: 'KP',
    defaultWidth: 26,
    defaultHeight: 34,
    defaultColor: '#f59e0b',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 48" fill="none">
      <rect x="6" y="4" width="24" height="40" rx="3" fill="#0f172a" stroke="#f59e0b" stroke-width="2.5"/>
      <rect x="11" y="10" width="14" height="6" rx="1" fill="#f59e0b"/>
      <rect x="11" y="21" width="14" height="6" rx="1" fill="#f59e0b"/>
      <rect x="11" y="32" width="14" height="6" rx="1" fill="#f59e0b"/>
    </svg>`,
  },
  {
    id: 'av-sensor',
    name: 'Occupancy / Room Sensor',
    category: 'Control',
    prefix: 'SENS',
    defaultWidth: 28,
    defaultHeight: 28,
    defaultColor: '#fbbf24',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none">
      <circle cx="20" cy="20" r="14" fill="#0f172a" stroke="#fbbf24" stroke-width="2.5"/>
      <path d="M12 20a8 8 0 0 1 16 0" stroke="#fbbf24" stroke-width="2"/>
      <circle cx="20" cy="23" r="2.5" fill="#fbbf24"/>
    </svg>`,
  },

  // INFRASTRUCTURE
  {
    id: 'av-rack',
    name: 'AV Equipment Rack',
    category: 'Infrastructure',
    prefix: 'RACK',
    defaultWidth: 44,
    defaultHeight: 44,
    defaultColor: '#a78bfa',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
      <rect x="6" y="6" width="36" height="36" rx="2" fill="#0f172a" stroke="#a78bfa" stroke-width="2.5"/>
      <line x1="6" y1="18" x2="42" y2="18" stroke="#a78bfa" stroke-width="2"/>
      <line x1="6" y1="30" x2="42" y2="30" stroke="#a78bfa" stroke-width="2"/>
      <circle cx="13" cy="12" r="2" fill="#a78bfa"/>
      <circle cx="13" cy="24" r="2" fill="#a78bfa"/>
      <circle cx="13" cy="36" r="2" fill="#a78bfa"/>
    </svg>`,
  },
  {
    id: 'av-floor-box',
    name: 'Floor Box',
    category: 'Infrastructure',
    prefix: 'FB',
    defaultWidth: 32,
    defaultHeight: 32,
    defaultColor: '#c084fc',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none">
      <rect x="6" y="6" width="28" height="28" fill="#0f172a" stroke="#c084fc" stroke-width="2.5"/>
      <line x1="6" y1="6" x2="34" y2="34" stroke="#c084fc" stroke-width="1.8"/>
      <line x1="34" y1="6" x2="6" y2="34" stroke="#c084fc" stroke-width="1.8"/>
    </svg>`,
  },
  {
    id: 'av-wall-plate',
    name: 'AV Wall Plate / Tx-Rx',
    category: 'Infrastructure',
    prefix: 'WP',
    defaultWidth: 28,
    defaultHeight: 28,
    defaultColor: '#c084fc',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none">
      <rect x="7" y="7" width="26" height="26" rx="2" fill="#0f172a" stroke="#c084fc" stroke-width="2.5"/>
      <rect x="14" y="14" width="12" height="12" fill="#c084fc" fill-opacity="0.35" stroke="#c084fc" stroke-width="1.8"/>
    </svg>`,
  },
  {
    id: 'av-data-drop',
    name: 'Network / Data Drop',
    category: 'Infrastructure',
    prefix: 'DATA',
    defaultWidth: 26,
    defaultHeight: 26,
    defaultColor: '#e879f9',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none">
      <polygon points="20,5 35,33 5,33" fill="#0f172a" stroke="#e879f9" stroke-width="2.5"/>
      <circle cx="20" cy="24" r="3" fill="#e879f9"/>
    </svg>`,
  },
  {
    id: 'av-wap',
    name: 'Wireless AP',
    category: 'Infrastructure',
    prefix: 'WAP',
    defaultWidth: 32,
    defaultHeight: 32,
    defaultColor: '#e879f9',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none">
      <circle cx="22" cy="22" r="16" fill="#0f172a" stroke="#e879f9" stroke-width="2.5"/>
      <path d="M13 18a13 13 0 0 1 18 0" stroke="#e879f9" stroke-width="2" stroke-linecap="round"/>
      <path d="M16.5 23a8 8 0 0 1 11 0" stroke="#e879f9" stroke-width="2" stroke-linecap="round"/>
      <circle cx="22" cy="28" r="2.2" fill="#e879f9"/>
    </svg>`,
  },
];
