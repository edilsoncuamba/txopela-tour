import type { TabType } from '@/types';
import type { ReactElement } from 'react';
import { useTheme } from '@/context/ThemeContext';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  /** Label dinâmico para o tab 'add' — varia com o role do utilizador */
  addLabel?: string;
  /** Modo visitante — oculta tabs privados e mostra botão de login */
  isGuest?: boolean;
  /** Callback de login para visitantes */
  onGuestLogin?: () => void;
}

const BLUE      = '#0077B6';
const BLUE_DARK = '#38BDF8';

const navItems: { tab: TabType; label: string; icon: (a: boolean, dark: boolean) => ReactElement }[] = [
  {
    tab: 'home',
    label: 'Início',
    icon: (active, dark) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
        stroke={active ? (dark ? BLUE_DARK : BLUE) : (dark ? '#4A5568' : '#94A3B8')}
        strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H5a1 1 0 01-1-1V9.5z"/>
        <path d="M9 21V12h6v9"/>
      </svg>
    ),
  },
  {
    tab: 'map',
    label: 'Mapa',
    icon: (active, dark) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
        stroke={active ? (dark ? BLUE_DARK : BLUE) : (dark ? '#4A5568' : '#94A3B8')}
        strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
        <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>
        <line x1="9" y1="3" x2="9" y2="18"/>
        <line x1="15" y1="6" x2="15" y2="21"/>
      </svg>
    ),
  },
  {
    tab: 'culture',
    label: 'Cultura',
    icon: (active, dark) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
        stroke={active ? (dark ? BLUE_DARK : BLUE) : (dark ? '#4A5568' : '#94A3B8')}
        strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/>
        <path d="M2 17l10 5 10-5"/>
        <path d="M2 12l10 5 10-5"/>
      </svg>
    ),
  },
  {
    tab: 'add',
    label: 'Sugerir',
    icon: (active, dark) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
        stroke={active ? (dark ? BLUE_DARK : BLUE) : (dark ? '#4A5568' : '#94A3B8')}
        strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9"/>
        <line x1="12" y1="8" x2="12" y2="16"/>
        <line x1="8" y1="12" x2="16" y2="12"/>
      </svg>
    ),
  },
  {
    tab: 'explore',
    label: 'Favoritos',
    icon: (active, dark) => (
      <svg width="22" height="22" viewBox="0 0 24 24"
        fill={active ? (dark ? BLUE_DARK : BLUE) : 'none'}
        stroke={active ? (dark ? BLUE_DARK : BLUE) : (dark ? '#4A5568' : '#94A3B8')}
        strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
      </svg>
    ),
  },
  {
    tab: 'profile',
    label: 'Perfil',
    icon: (active, dark) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
        stroke={active ? (dark ? BLUE_DARK : BLUE) : (dark ? '#4A5568' : '#94A3B8')}
        strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
];

export default function BottomNav({ activeTab, onTabChange, addLabel, isGuest, onGuestLogin }: BottomNavProps) {
  const { isDark } = useTheme();

  // Tabs públicos (sempre visíveis)
  const publicTabs: TabType[] = ['home', 'map', 'culture'];
  // Tabs privados (visitantes vêem botão de login ao clicar)
  const privateTabs: TabType[] = ['add', 'explore', 'profile'];

  // Itens a mostrar para visitantes: apenas tabs públicos
  const visibleItems = isGuest
    ? navItems.filter(item => publicTabs.includes(item.tab))
    : navItems;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{
        background: isDark
          ? 'rgba(26,29,39,0.97)'
          : 'rgba(255,255,255,0.98)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderTop: isDark
          ? '1px solid rgba(255,255,255,0.07)'
          : '1px solid rgba(0,0,0,0.06)',
        fontFamily: 'Inter, sans-serif',
        transition: 'background 0.3s ease, border-color 0.3s ease',
        willChange: 'transform',
      }}
    >
      <div
        className="flex items-center justify-around"
        style={{
          paddingTop: '4px',
          paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
          paddingLeft:  'max(4px, env(safe-area-inset-left))',
          paddingRight: 'max(4px, env(safe-area-inset-right))',
        }}
      >
        {visibleItems.map(item => {
          const active      = activeTab === item.tab;
          const activeColor = isDark ? BLUE_DARK : BLUE;
          const mutedColor  = isDark ? '#4A5568' : '#94A3B8';
          return (
            <button
              key={item.tab}
              onClick={() => onTabChange(item.tab)}
              className="flex flex-col items-center gap-0.5 py-1.5 flex-1 min-h-[44px] justify-center"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              {item.icon(active, isDark)}
              <span
                className="text-[10px] font-semibold tracking-tight leading-none"
                style={{ color: active ? activeColor : mutedColor }}
              >
                {item.tab === 'add' && addLabel ? addLabel : item.label}
              </span>
            </button>
          );
        })}

        {/* Botão de login para visitantes — substitui os tabs privados */}
        {isGuest && (
          <button
            onClick={onGuestLogin}
            className="flex flex-col items-center gap-0.5 py-1.5 flex-1 min-h-[44px] justify-center"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #0F4C2A 0%, #1B7A45 100%)' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/>
                <polyline points="10 17 15 12 10 7"/>
                <line x1="15" y1="12" x2="3" y2="12"/>
              </svg>
            </div>
            <span
              className="text-[10px] font-semibold tracking-tight leading-none"
              style={{ color: isDark ? BLUE_DARK : BLUE }}
            >
              Entrar
            </span>
          </button>
        )}
      </div>
    </nav>
  );
}
