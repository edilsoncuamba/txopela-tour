import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronDown, ChevronUp } from 'lucide-react';

interface MozambiqueDetailProps {
  onBack: () => void;
}

// ── Ícones SVG inline de alta qualidade ──────────────────────────────────
const Icon = {
  Calendar: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  ),
  User: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Building: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 22V8l9-6 9 6v14"/><path d="M9 22V12h6v10"/>
    </svg>
  ),
  Scale: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v18M3 7l9-4 9 4M4 20h16"/><path d="M4 10l-1 4h3L4 10zM20 10l-1 4h3L20 10z"/>
    </svg>
  ),
  Flag: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>
    </svg>
  ),
  MapPin: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  ),
  Users: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
    </svg>
  ),
  Globe: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
    </svg>
  ),
  Phone: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 01.13 1.18 2 2 0 012.11 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91A16 16 0 0016 17.91l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/>
    </svg>
  ),
  DollarSign: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
    </svg>
  ),
  Music: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
    </svg>
  ),
  Palette: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/>
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c1.1 0 2-.9 2-2v-1.5c0-.83-.67-1.5-1.5-1.5H11c-2.76 0-5-2.24-5-5 0-3.87 3.13-7 7-7 3.87 0 7 3.13 7 7v1c0 1.1-.9 2-2 2s-2-.9-2-2V7"/>
    </svg>
  ),
  Landmark: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/>
      <polygon points="12 2 20 7 4 7"/>
    </svg>
  ),
  Waves: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
      <path d="M2 12c.6.5 1.2 1 2.5 1C7 13 7 11 9.5 11c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
      <path d="M2 18c.6.5 1.2 1 2.5 1C7 19 7 17 9.5 17c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
    </svg>
  ),
  Leaf: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 8C8 10 5.9 16.17 3.82 19.34c-.99 1.54-.34 3.66 1.3 3.98C6.88 23.72 8.66 23.32 9.68 22c1.37-1.81 2.32-3.56 4.32-5.56 4-4 7-3 7-3s-1.12 9-10 13c10 0 16-7 16-14S20 1 10 1c0 0-1 5 7 7z"/>
    </svg>
  ),
  Briefcase: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/>
    </svg>
  ),
  Check: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  BookOpen: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
    </svg>
  ),
  BarChart: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>
    </svg>
  ),
  Heart: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
  ),
  Map: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>
    </svg>
  ),
  Sprout: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6c-.2.6-.4 1.3-.8 2.3-2 .6-3.5.4-4.6-.2-1.2-.6-2.3-2-3-4.3 2.8-.5 4.4-.1 5.6.8 1 .7 1.6 1.6 2 2.8.4-.5.8-1 1.2-1.5.6-.7 1.4-1.2 2.3-1.5 2.1-.6 4.8-.5 8.2.6-1 2.1-2.4 3.8-4.1 5-1.7 1.2-3.7 1.8-5.8 1.9z"/>
    </svg>
  ),
  Fish: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/><path d="M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4"/><path d="m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98"/>
    </svg>
  ),
  Flame: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
    </svg>
  ),
  Pickaxe: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.531 12.469 6.619 20.38a1 1 0 1 1-3-3l7.912-7.912"/><path d="M15.686 4.314A12.5 12.5 0 0 0 5.461 2.958 1 1 0 0 0 5.58 4.71a22 22 0 0 1 6.318 3.393"/><path d="m17.7 3.7 1.3-1.3a1 1 0 0 1 1.4 0l2.2 2.2a1 1 0 0 1 0 1.4L21.3 7.3"/><path d="m19.058 7.442-2.5 2.5a1 1 0 0 0 0 1.4l2.2 2.2a1 1 0 0 0 1.4 0l2.5-2.5"/>
    </svg>
  ),
  Zap: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  ),
  Settings: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  Mountain: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m8 3 4 8 5-5 5 15H2L8 3z"/>
    </svg>
  ),
  Droplet: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
    </svg>
  ),
  Gem: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="6 3 18 3 22 9 12 22 2 9"/>
    </svg>
  ),
  Languages: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>
    </svg>
  ),
  Monitor: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>
    </svg>
  ),
  Trees: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 10v.2A3 3 0 0 1 8.9 16v0H5v0h0a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>
    </svg>
  ),
  Amphora: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2v5.632c0 .424-.272.795-.653.982A6 6 0 0 0 6 14c.006 4 3 7 5 8"/><path d="M10 5H8a2 2 0 0 0 0 4h.68"/><path d="M14 2v5.632c0 .424.272.795.652.982A6 6 0 0 1 18 14c0 4-3 7-5 8"/><path d="M14 5h2a2 2 0 0 1 0 4h-.68"/><path d="M18 22H6"/><path d="M9 2h6"/>
    </svg>
  ),
  Award: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
    </svg>
  ),
  Wheat: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"/><path d="M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"/><path d="M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"/>
    </svg>
  ),
  Utensils: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>
    </svg>
  ),
  PartyPopper: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01"/><path d="M22 8h.01"/><path d="M15 2h.01"/><path d="M22 20h.01"/><circle cx="12" cy="12" r="2"/><path d="m4.5 9.5 15 15"/><path d="m9.5 4.5 15 15"/>
    </svg>
  ),
  Coins: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>
    </svg>
  ),
};

// ── Componente de secção colapsável ──────────────────────────────────────
function Section({ 
  title, 
  icon, 
  children, 
  preview, 
  defaultOpen = false 
}: {
  title: string; 
  icon: React.ReactNode;
  children: React.ReactNode;
  preview?: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
      <div className="px-4 py-2.5">
        <div className="flex items-center gap-2.5 mb-1.5">
          <span className="flex-shrink-0" style={{ color: '#1B5E3B' }}>{icon}</span>
          <span className="text-sm font-black" style={{ color: '#1A1A1A' }}>{title}</span>
        </div>
        
        {/* Renderiza preview APENAS quando fechado */}
        {!open && preview && (
          <div>
            {preview}
          </div>
        )}
      </div>
      
      {/* Conteúdo completo APENAS quando aberto */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} 
            transition={{ duration: 0.22 }} 
            className="overflow-hidden">
            <div className="px-4 pt-2.5 pb-2.5 border-t" style={{ borderColor: '#F3F4F6' }}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Botão Ver Mais/Menos - no final */}
      <button 
        type="button"
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          padding: '8px 14px',
          borderTop: open ? '1px solid #F3F4F6' : 'none',
          background: 'white',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        {open
          ? <ChevronUp size={16} color="#1B5E3B" />
          : <ChevronDown size={16} color="#1B5E3B" />
        }
      </button>
    </div>
  );
}

// ── Linha de dado ─────────────────────────────────────────────────────────
function DataRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 py-2 border-b last:border-0" style={{ borderColor: '#F9FAFB' }}>
      <span className="flex-shrink-0 mt-0.5" style={{ color: '#1B5E3B' }}>{icon}</span>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: '#9CA3AF' }}>{label}</p>
        <p className="text-sm font-bold mt-0.5" style={{ color: '#1A1A1A' }}>{value}</p>
      </div>
    </div>
  );
}

export default function MozambiqueDetail({ onBack }: MozambiqueDetailProps) {
  // Estado para controlar qual imagem está sendo exibida no carrossel
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  
  // Array de imagens dos símbolos nacionais
  const symbolImages = [
    {
      src: '/images/Cultura/mapa.png',
      alt: 'Mapa de Moçambique',
      bgGradient: 'linear-gradient(135deg, #EEF7F0 0%, #D5F2E3 100%)',
      objectFit: 'contain' as const
    },
    {
      src: '/images/Cultura/banderira.jpg',
      alt: 'Bandeira de Moçambique',
      bgGradient: '#000',
      objectFit: 'cover' as const,
      overlay: true
    },
    {
      src: '/images/Cultura/Emblema.png',
      alt: 'Emblema de Moçambique',
      bgGradient: 'linear-gradient(135deg, #FEF7F0 0%, #FCEEE0 100%)',
      objectFit: 'contain' as const
    }
  ];

  // Auto-play do carrossel (para quando o mouse está sobre a div)
  useEffect(() => {
    if (!isHovering) {
      const interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev === symbolImages.length - 1 ? 0 : prev + 1));
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isHovering, symbolImages.length]);

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? symbolImages.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev === symbolImages.length - 1 ? 0 : prev + 1));
  };
  
  return (
    <motion.div className="min-h-screen pb-24"
      style={{ background: '#F5F5F0', fontFamily: 'Nunito, sans-serif', paddingTop: '60px' }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}>

      {/* ── HEADER — botão voltar fora das imagens ─────────────────────── */}
      <div className="bg-white px-4 pt-5 pb-2 flex items-center gap-3">
        <button onClick={onBack}
          className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: '#F3F4F6' }}>
          <ChevronLeft size={18} strokeWidth={2.5} style={{ color: '#1A1A1A' }} />
        </button>
        <div>
          <h1 className="text-xl font-black text-left" style={{ color: '#1B5E3B', fontFamily: 'Nunito, sans-serif' }}>
            Conhecer Moçambique
          </h1>
        </div>
      </div>

      {/* ── SÍMBOLOS NACIONAIS: Carrossel Estilo Galeria de Publicações ────────────────────── */}
      <div className="bg-white px-4 pb-4">
        
        {/* Container centralizado com mesma largura do texto introdutório */}
        <div className="max-w-2xl mx-auto">
          
          {/* Carrossel de Imagens - Uma imagem por vez (altura 420px mantida) */}
          <div 
            className="relative rounded-2xl overflow-hidden shadow-lg cursor-pointer" 
            style={{ height: 420 }}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onClick={handleNextImage}
          >
            
            {/* Imagens empilhadas — cross-fade via opacity (mesma transição das galerias) */}
            <div className="relative w-full h-full">
              {symbolImages.map((image, index) => (
                <div
                  key={index}
                  className="absolute inset-0 w-full h-full"
                  style={{
                    opacity: index === currentImageIndex ? 1 : 0,
                    transition: 'opacity 0.45s ease',
                    willChange: 'opacity',
                    pointerEvents: index === currentImageIndex ? 'auto' : 'none',
                  }}
                >
                  {/* Fundo com gradiente */}
                  <div 
                    className="absolute inset-0" 
                    style={{ background: image.bgGradient }}
                  />
                  
                  {/* Overlay escuro (apenas para bandeira) */}
                  {image.overlay && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
                  )}
                  
                  {/* Imagem principal */}
                  <img 
                    src={image.src} 
                    alt={image.alt}
                    className="absolute inset-0 w-full h-full select-none"
                    draggable={false}
                    style={{ 
                      objectFit: image.objectFit,
                      padding: image.objectFit === 'contain' ? '16px' : '0'
                    }}
                  />
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>

      {/* ── CONTEÚDO ─────────────────────────────────────────────────────── */}
      <div className="px-4 pt-3 space-y-3 max-w-2xl mx-auto">

        {/* História — Linha do Tempo */}
        <Section 
          title="História de Moçambique" 
          icon={<Icon.BookOpen />}
          preview={
            <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
              Desde os primeiros povos Bantu, passando pelas influências do Oceano Índico, presença portuguesa, 
              luta pela independência até à proclamação da independência em 25 de Junho de 1975 com Samora Machel 
              como primeiro Presidente.
            </p>
          }
        >
          <div className="space-y-5">
            
            {/* Primeiros povos */}
            <div className="relative pl-6 border-l-2" style={{ borderColor: '#8B7355' }}>
              <div className="absolute -left-2 top-0 w-4 h-4 rounded-full" style={{ background: '#8B7355' }}></div>
              <h3 className="text-sm font-black mb-1.5" style={{ color: '#1A1A1A' }}>
                Primeiros povos
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
                A história de Moçambique começa muito antes dos registos escritos. O território era habitado 
                por comunidades de <strong>caçadores-recolectores</strong> e, posteriormente, por <strong>povos Bantu</strong>, que desenvolveram 
                actividades como agricultura, metalurgia, artesanato e comércio.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                Ao longo dos séculos, diferentes comunidades estabeleceram-se no território, formando sociedades, 
                culturas e sistemas de comércio que contribuíram para a diversidade que caracteriza Moçambique 
                actualmente.
              </p>
            </div>

            {/* Comércio e influências do Oceano Índico */}
            <div className="relative pl-6 border-l-2" style={{ borderColor: '#2BB5C8' }}>
              <div className="absolute -left-2 top-0 w-4 h-4 rounded-full" style={{ background: '#2BB5C8' }}></div>
              <h3 className="text-sm font-black mb-1.5" style={{ color: '#1A1A1A' }}>
                Comércio e influências do Oceano Índico
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
                A localização de Moçambique, na costa do <strong>Oceano Índico</strong>, favoreceu desde cedo o contacto com outros povos.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                A partir do <strong>primeiro milénio</strong>, comerciantes <strong>árabes, persas e swahili</strong> estabeleceram relações comerciais 
                com as populações locais. Portos como <strong>Sofala</strong> e outros centros costeiros participaram 
                em redes comerciais que ligavam a costa africana a outras regiões do Oceano Índico.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                Esses contactos contribuíram para a formação de comunidades costeiras culturalmente diversas e para 
                a expansão de influências linguísticas, religiosas e comerciais.
              </p>
            </div>

            {/* Chegada e presença portuguesa */}
            <div className="relative pl-6 border-l-2" style={{ borderColor: '#4169E1' }}>
              <div className="absolute -left-2 top-0 w-4 h-4 rounded-full" style={{ background: '#4169E1' }}></div>
              <h3 className="text-sm font-black mb-1.5" style={{ color: '#1A1A1A' }}>
                Chegada e presença portuguesa
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
                No final do século XV, os portugueses chegaram à costa de Moçambique. Em <strong>1498</strong>, 
                <strong>Vasco da Gama</strong> alcançou a costa moçambicana durante a viagem marítima para a Índia. A posição 
                estratégica do território levou Portugal a estabelecer feitorias, fortalezas e postos comerciais.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                Durante os séculos seguintes, Portugal aumentou gradualmente o seu controlo sobre diferentes partes 
                do território. O comércio de <strong>ouro, marfim, pessoas escravizadas</strong> e outros produtos desempenhou um papel importante 
                nesse período.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                A ocupação efectiva do território intensificou-se principalmente no final do <strong>século XIX</strong>, acompanhada 
                por resistência de diferentes comunidades africanas.
              </p>
            </div>

            {/* Resistência e colonização */}
            <div className="relative pl-6 border-l-2" style={{ borderColor: '#DC143C' }}>
              <div className="absolute -left-2 top-0 w-4 h-4 rounded-full" style={{ background: '#DC143C' }}></div>
              <h3 className="text-sm font-black mb-1.5" style={{ color: '#1A1A1A' }}>
                Resistência e colonização
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
                A expansão do domínio colonial português encontrou resistência em várias regiões.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                Entre os episódios históricos destacam-se a resistência de <strong>Gungunhana</strong>, soberano do <strong>Estado de Gaza</strong>, e dos seus guerreiros 
                <strong> Changana</strong>, a <strong>Revolta de Bárué (1917–1918)</strong> e outras formas de resistência ao domínio 
                colonial.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                Durante o período colonial, Moçambique passou por profundas transformações económicas e sociais, 
                mas também por fortes desigualdades entre as populações.
              </p>
            </div>

            {/* Luta pela Independência */}
            <div className="relative pl-6 border-l-2" style={{ borderColor: '#FF6B35' }}>
              <div className="absolute -left-2 top-0 w-4 h-4 rounded-full" style={{ background: '#FF6B35' }}></div>
              <h3 className="text-sm font-black mb-1.5" style={{ color: '#1A1A1A' }}>
                Luta pela Independência
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
                No século XX, cresceu o movimento nacionalista moçambicano.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                Em <strong>1962</strong>, foi criada a <strong>FRELIMO — Frente de Libertação de Moçambique</strong>, 
                que passou a liderar a luta contra o domínio colonial português. <strong>Eduardo Chivambo Mondlane</strong> foi o seu fundador e primeiro presidente. Em <strong>25 de Setembro de 1964</strong>, iniciou-se 
                a <strong>Luta Armada de Libertação Nacional</strong>.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                Em <strong>1969</strong>, <strong>Eduardo Mondlane</strong> foi assassinado. <strong>Samora Moisés Machel</strong> passou a liderar o movimento após a morte de Mondlane.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                A luta prolongou-se durante mais de uma década e culminou nas negociações entre a <strong>FRELIMO</strong> e Portugal.
              </p>
            </div>

            {/* Independência */}
            <div className="relative pl-6 border-l-2" style={{ borderColor: '#D4AF37' }}>
              <div className="absolute -left-2 top-0 w-4 h-4 rounded-full border-2 border-white shadow-lg" style={{ background: '#D4AF37' }}></div>
              <h3 className="text-sm font-black mb-1.5" style={{ color: '#1A1A1A' }}>
                Independência — 25 de Junho de 1975
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
                Em <strong>7 de Setembro de 1974</strong>, foram assinados os <strong>Acordos de Lusaka</strong>, que prepararam 
                o caminho para a independência.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                À meia-noite de <strong>25 de Junho de 1975</strong>, foi proclamada a <strong>Independência de 
                Moçambique</strong>.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                <strong>Samora Moisés Machel</strong> tornou-se o primeiro Presidente da República Popular de Moçambique.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                A independência marcou o nascimento de Moçambique como Estado soberano e iniciou uma nova etapa 
                na história do país.
              </p>
            </div>

            {/* Guerra civil e processo de paz */}
            <div className="relative pl-6 border-l-2" style={{ borderColor: '#6B7280' }}>
              <div className="absolute -left-2 top-0 w-4 h-4 rounded-full" style={{ background: '#6B7280' }}></div>
              <h3 className="text-sm font-black mb-1.5" style={{ color: '#1A1A1A' }}>
                Guerra civil e processo de paz
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
                Depois da independência, Moçambique enfrentou um período de conflito armado entre a <strong>FRELIMO</strong> e a <strong>RENAMO — Resistência Nacional Moçambicana</strong>.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                A guerra prolongou-se por cerca de <strong>16 anos (1977–1992)</strong> e terminou em <strong>4 de Outubro de 1992</strong>, com a assinatura 
                do <strong>Acordo Geral de Paz</strong> em Roma, na Itália. Em <strong>1994</strong>, realizaram-se as primeiras <strong>eleições gerais multipartidárias</strong> do país.
              </p>
            </div>

            {/* Moçambique contemporâneo */}
            <div className="relative pl-6 border-l-2" style={{ borderColor: '#1B5E3B' }}>
              <div className="absolute -left-2 top-0 w-4 h-4 rounded-full" style={{ background: '#1B5E3B' }}></div>
              <h3 className="text-sm font-black mb-1.5" style={{ color: '#1A1A1A' }}>
                Moçambique contemporâneo
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
                Desde o fim da guerra, o país tem desenvolvido esforços de reconstrução e desenvolvimento económico 
                e social.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                Moçambique possui importantes recursos naturais e um grande potencial nos sectores da <strong>agricultura, 
                pesca, turismo, energia e mineração</strong>. Ao mesmo tempo, continua a enfrentar desafios relacionados com 
                pobreza, desigualdade, desenvolvimento e fenómenos naturais.
              </p>
              <p className="text-xs leading-relaxed mt-2" style={{ color: '#4B5563' }}>
                Hoje, Moçambique é um país marcado pela sua diversidade cultural, pelas suas comunidades, pela 
                riqueza natural e pelo património histórico.
              </p>
            </div>

          </div>
        </Section>

        {/* O País em Números */}
        <Section 
          title="O País em Números" 
          icon={<Icon.BarChart />}
          preview={
            <div className="grid grid-cols-3 gap-2">
              {[
                ['11', 'Províncias'],
                ['154', 'Distritos'],
                ['+30M', 'Habitantes'],
              ].map(([num, label]) => (
                <div key={label} className="flex flex-col items-center justify-center py-3 rounded-xl"
                  style={{ background: '#EEF7F0' }}>
                  <p className="text-base font-black leading-none" style={{ color: '#1B5E3B' }}>{num}</p>
                  <p className="text-[10px] font-semibold mt-1 text-center px-1" style={{ color: '#6B7280' }}>{label}</p>
                </div>
              ))}
            </div>
          }
        >
          {/* Dados completos - dados à esquerda (bold), títulos à direita (cinza) */}
          <div className="space-y-0">
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.MapPin />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>11</p>
              </div>
              <p className="text-xs" style={{ color: '#9CA3AF' }}>Províncias</p>
            </div>
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.Map />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>154</p>
              </div>
              <p className="text-xs" style={{ color: '#9CA3AF' }}>Distritos</p>
            </div>
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.Users />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>+30M</p>
              </div>
              <p className="text-xs" style={{ color: '#9CA3AF' }}>Habitantes</p>
            </div>
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.Waves />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>+2.700 km</p>
              </div>
              <p className="text-xs" style={{ color: '#9CA3AF' }}>Litoral banhado pelo Índico</p>
            </div>
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.Languages />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>+20</p>
              </div>
              <p className="text-xs text-right" style={{ color: '#9CA3AF' }}>Línguas nacionais · Português oficial</p>
            </div>
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.Coins />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>MZN</p>
              </div>
              <p className="text-xs" style={{ color: '#9CA3AF' }}>Metical — moeda nacional</p>
            </div>
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.Phone />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>+258</p>
              </div>
              <p className="text-xs" style={{ color: '#9CA3AF' }}>Código telefónico</p>
            </div>
            <div className="flex items-center justify-between py-2" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.Monitor />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>.mz</p>
              </div>
              <p className="text-xs" style={{ color: '#9CA3AF' }}>Domínio internet</p>
            </div>
          </div>
        </Section>

        {/* Informações do Estado */}
        <Section 
          title="Informações do Estado" 
          icon={<Icon.Landmark />}
          preview={
            <div className="grid grid-cols-2 gap-2">
              {[
                [<Icon.Calendar />, '25 de Junho de 1975'],
                [<Icon.Building />, 'Maputo'],
              ].map(([icon, text], i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2.5 rounded-xl" style={{ background: '#F8FAFC' }}>
                  <span style={{ color: '#1B5E3B' }}>{icon as React.ReactNode}</span>
                  <span className="text-[11px] font-semibold" style={{ color: '#374151' }}>{text as string}</span>
                </div>
              ))}
            </div>
          }
        >
          <div className="space-y-0">
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.Calendar />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>25 de Junho de 1975</p>
              </div>
              <p className="text-xs" style={{ color: '#9CA3AF' }}>Independência</p>
            </div>
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.Building />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>Maputo</p>
              </div>
              <p className="text-xs" style={{ color: '#9CA3AF' }}>Capital</p>
            </div>
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.User />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>Samora Moisés Machel</p>
              </div>
              <p className="text-xs text-right" style={{ color: '#9CA3AF' }}>Primeiro Presidente</p>
            </div>
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.User />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>Daniel Francisco Chapo</p>
              </div>
              <p className="text-xs text-right" style={{ color: '#9CA3AF' }}>Presidente da República</p>
            </div>
            <div className="flex items-center justify-between py-2" style={{ borderColor: '#F3F4F6' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                  <Icon.Scale />
                </span>
                <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>República Democrática</p>
              </div>
              <p className="text-xs text-right" style={{ color: '#9CA3AF' }}>Sistema Político</p>
            </div>
          </div>
        </Section>

        {/* Diversidade Cultural */}
        <Section 
          title="Diversidade Cultural" 
          icon={<Icon.Palette />}
          preview={
            <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
              Moçambique é um mosaico de culturas. Ao viajar pelo país encontrará:
            </p>
          }
        >
          <div className="space-y-0">
            <div className="py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
                Moçambique é um mosaico de culturas. Ao viajar pelo país encontrará:
              </p>
            </div>
            <div className="flex items-start gap-3 py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.Music />
              </span>
              <div className="flex-1">
                <p className="text-xs font-black" style={{ color: '#1A1A1A' }}>Danças tradicionais</p>
                <p className="text-[11px] mt-1 leading-relaxed" style={{ color: '#6B7280' }}>Tufo, Mapiko, Xigubo, Marrabenta e Timbila</p>
              </div>
            </div>
            <div className="flex items-start gap-3 py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.PartyPopper />
              </span>
              <div className="flex-1">
                <p className="text-xs font-black" style={{ color: '#1A1A1A' }}>Festivais culturais</p>
                <p className="text-[11px] mt-1 leading-relaxed" style={{ color: '#6B7280' }}>Que celebram a identidade de cada povo</p>
              </div>
            </div>
            <div className="flex items-start gap-3 py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.Amphora />
              </span>
              <div className="flex-1">
                <p className="text-xs font-black" style={{ color: '#1A1A1A' }}>Artesanato</p>
                <p className="text-[11px] mt-1 leading-relaxed" style={{ color: '#6B7280' }}>Em madeira, pedra, capulana, cestaria e cerâmica</p>
              </div>
            </div>
            <div className="flex items-start gap-3 py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.Utensils />
              </span>
              <div className="flex-1">
                <p className="text-xs font-black" style={{ color: '#1A1A1A' }}>Gastronomia rica</p>
                <p className="text-[11px] mt-1 leading-relaxed" style={{ color: '#6B7280' }}>Camarão, matapa, xima, caril de amendoim, peixe fresco</p>
              </div>
            </div>
            <div className="flex items-start gap-3 py-2.5" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.Music />
              </span>
              <div className="flex-1">
                <p className="text-xs font-black" style={{ color: '#1A1A1A' }}>Ritmos musicais</p>
                <p className="text-[11px] mt-1 leading-relaxed" style={{ color: '#6B7280' }}>Reconhecidos internacionalmente</p>
              </div>
            </div>
          </div>
        </Section>

        {/* Patrimónios */}
        <Section 
          title="Patrimónios e Lugares Históricos" 
          icon={<Icon.Landmark />}
          preview={
            <div className="space-y-1.5">
              {['Fortalezas e edifícios coloniais', 'Igrejas centenárias', 'Ilha de Moçambique'].map(item => (
                <div key={item} className="flex items-center gap-2">
                  <span style={{ color: '#1B5E3B' }}><Icon.Check /></span>
                  <span className="text-xs font-semibold" style={{ color: '#374151' }}>{item}</span>
                </div>
              ))}
            </div>
          }
        >
          <div className="space-y-1.5">
            {[
              'Fortalezas e edifícios coloniais',
              'Igrejas centenárias',
              'Ilha de Moçambique',
              'Sítios arqueológicos',
              'Comunidades tradicionais',
              'Museus e centros culturais',
            ].map(item => (
              <div key={item} className="flex items-center gap-2 py-2 border-b last:border-0" style={{ borderColor: '#F3F4F6' }}>
                <span style={{ color: '#1B5E3B' }}><Icon.Check /></span>
                <span className="text-xs font-semibold" style={{ color: '#374151' }}>{item}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Natureza */}
        <Section 
          title="Natureza" 
          icon={<Icon.Trees />}
          preview={
            <div className="space-y-1.5">
              {['Praias de areia branca', 'Parques nacionais', 'Baleias e golfinhos'].map(item => (
                <div key={item} className="flex items-center gap-2">
                  <span style={{ color: '#1B5E3B' }}><Icon.Check /></span>
                  <span className="text-xs font-semibold" style={{ color: '#374151' }}>{item}</span>
                </div>
              ))}
            </div>
          }
        >
          <div className="space-y-1.5">
            {[
              'Praias de areia branca',
              'Parques nacionais',
              'Baleias e golfinhos',
              'Recifes de coral',
              'Montanhas, lagos e rios',
              'Espécies protegidas',
            ].map(item => (
              <div key={item} className="flex items-center gap-2 py-2 border-b last:border-0" style={{ borderColor: '#F3F4F6' }}>
                <span style={{ color: '#1B5E3B' }}><Icon.Check /></span>
                <span className="text-xs font-semibold" style={{ color: '#374151' }}>{item}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Economia */}
        <Section 
          title="Economia" 
          icon={<Icon.Briefcase />}
          preview={
            <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
              Recursos naturais e economia baseada em:
            </p>
          }
        >
          <div className="space-y-0">
            <div className="py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <p className="text-xs leading-relaxed" style={{ color: '#4B5563' }}>
                Recursos naturais e economia baseada em:
              </p>
            </div>
            <div className="flex items-center gap-3 py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.Wheat />
              </span>
              <span className="text-xs font-semibold" style={{ color: '#374151' }}>Agricultura</span>
            </div>
            <div className="flex items-center gap-3 py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.Fish />
              </span>
              <span className="text-xs font-semibold" style={{ color: '#374151' }}>Pesca</span>
            </div>
            <div className="flex items-center gap-3 py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.MapPin />
              </span>
              <span className="text-xs font-semibold" style={{ color: '#374151' }}>Turismo</span>
            </div>
            <div className="flex items-center gap-3 py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.Flame />
              </span>
              <span className="text-xs font-semibold" style={{ color: '#374151' }}>Gás Natural</span>
            </div>
            <div className="flex items-center gap-3 py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.Pickaxe />
              </span>
              <span className="text-xs font-semibold" style={{ color: '#374151' }}>Carvão</span>
            </div>
            <div className="flex items-center gap-3 py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.Gem />
              </span>
              <span className="text-xs font-semibold" style={{ color: '#374151' }}>Grafite</span>
            </div>
            <div className="flex items-center gap-3 py-2.5 border-b" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.Settings />
              </span>
              <span className="text-xs font-semibold" style={{ color: '#374151' }}>Titânio</span>
            </div>
            <div className="flex items-center gap-3 py-2.5" style={{ borderColor: '#F3F4F6' }}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: '#EEF7F0', color: '#1B5E3B' }}>
                <Icon.Zap />
              </span>
              <span className="text-xs font-semibold" style={{ color: '#374151' }}>Energia Hidro.</span>
            </div>
          </div>
        </Section>

        {/* Porquê visitar */}
        <Section 
          title="Porquê visitar Moçambique?" 
          icon={<Icon.Heart />}
          preview={
            <div className="grid grid-cols-2 gap-2">
              {['História rica', 'Cultura viva', 'Povo acolhedor', 'Gastronomia única'].map(item => (
                <div key={item} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: '#F8FAFC' }}>
                  <span style={{ color: '#1B5E3B' }}><Icon.Check /></span>
                  <span className="text-xs font-semibold" style={{ color: '#374151' }}>{item}</span>
                </div>
              ))}
            </div>
          }
        >
          <div className="grid grid-cols-2 gap-2">
            {[
              'História rica', 
              'Cultura viva', 
              'Povo acolhedor', 
              'Gastronomia única',
              'Paisagens únicas', 
              'Patrimónios', 
              'Natureza preservada', 
              'Experiências autênticas'
            ].map(item => (
              <div key={item} className="flex items-center gap-2 px-3 py-2.5 rounded-xl" style={{ background: '#F8FAFC' }}>
                <span style={{ color: '#1B5E3B' }}><Icon.Check /></span>
                <span className="text-xs font-semibold" style={{ color: '#374151' }}>{item}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Descubra Moçambique — CTA Final */}
        <div className="rounded-2xl p-5 text-center shadow-lg"
          style={{ background: 'linear-gradient(135deg, #1B5E3B 0%, #2BB5C8 100%)' }}>
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.2)' }}>
              <Icon.Map />
            </div>
            <h2 className="text-white font-black text-lg">Descubra Moçambique</h2>
          </div>
          <p className="text-white/90 text-xs leading-relaxed mb-3">
            Das águas cristalinas do Arquipélago de Bazaruto às ruas históricas da Ilha de Moçambique;
            das tradições do povo Makonde às melodias da Timbila de Zavala; dos parques nacionais às
            cidades vibrantes, cada destino revela uma nova história.
          </p>
          <p className="text-white font-bold text-sm">
            Explore as 11 províncias através do Txopela Tour.
          </p>
        </div>
      </div>
    </motion.div>
  );
}