import { useState } from 'react';
import { Bell, MessageCircle, ChevronLeft, Moon, Sun, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  showNotifications?: boolean;
  showChat?: boolean;
  onNotifications?: () => void;
  onChat?: () => void;
  onSearch?: (query: string) => void;
  onAIClick?: () => void;
}

export default function Header({
  title,
  showBack = false,
  onBack,
  showNotifications = true,
  showChat = true,
  onNotifications,
  onChat,
  onSearch,
  onAIClick,
}: HeaderProps) {
  const { unreadCount } = useApp();
  const { isDark, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');

  const btnBg = isDark ? 'rgba(255,255,255,0.08)' : '#F3F4F6';
  const iconColor = isDark ? '#A8B4CC' : '#374151';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && onSearch) {
      onSearch(query);
      setQuery('');
    }
  };

  const handleAIClick = () => {
    if (onAIClick) {
      onAIClick();
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-40 hidden md:block"
      style={{ 
        transition: 'background 0.3s ease',
        borderBottom: '2px solid #FFFFFF'
      }}
    >
      {/* Background com imagem splash-bg.jpg */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'url(/images/splash-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          height: '180px',
        }}
      />
      
      {/* Overlay semi-transparente */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0.15) 100%)',
          height: '180px',
        }}
      />

      {/* Conteúdo */}
      <div className="relative" style={{ height: '180px' }}>
        {/* Topo: Logo + Botões */}
        <div className="flex items-center justify-between px-4 pt-4">
          {/* Lado esquerdo: back / logo */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {showBack && (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onBack}
                className="w-9 h-9 flex items-center justify-center rounded-full transition-colors flex-shrink-0"
                style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}
              >
                <ChevronLeft size={20} style={{ color: '#ffffff' }} />
              </motion.button>
            )}

            {title ? (
              <h1 className="text-xl font-bold text-white truncate drop-shadow-lg">
                {title}
              </h1>
            ) : (
              <h1 
                className="text-white font-bold text-2xl tracking-wide"
                style={{ 
                  fontFamily: 'cursive, "Brush Script MT", "Lucida Handwriting", "Apple Chancery", fantasy',
                  textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)'
                }}
              >
                Txopela Tour
              </h1>
            )}
          </div>

          {/* Lado direito: chat + notificações + toggle */}
          <div className="flex items-center gap-2 flex-shrink-0 ml-2">
            {showChat && (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onChat}
                className="w-10 h-10 flex items-center justify-center rounded-full transition-colors"
                style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}
              >
                <MessageCircle size={18} style={{ color: '#ffffff' }} />
              </motion.button>
            )}

            {showNotifications && (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onNotifications}
                className="relative w-10 h-10 flex items-center justify-center rounded-full transition-colors"
                style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}
              >
                <Bell size={18} style={{ color: '#ffffff' }} />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-sm"
                  >
                    <span className="text-[10px] font-bold text-white px-0.5">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  </motion.span>
                )}
              </motion.button>
            )}

            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={toggleTheme}
              aria-label={isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
              aria-pressed={isDark}
              className="w-10 h-10 flex items-center justify-center rounded-full transition-colors"
              style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}
            >
              <AnimatedThemeIcon isDark={isDark} />
            </motion.button>
          </div>
        </div>

        {/* Barra de pesquisa sobreposta */}
        <div className="absolute bottom-0 left-0 right-0 px-4 max-w-3xl mx-auto" style={{ transform: 'translateY(50%)' }}>
          <form 
            onSubmit={handleSubmit}
            className="flex items-center rounded-2xl shadow-2xl px-5 py-4 gap-3"
            style={{ 
              background: '#ffffff',
              border: 'none',
            }}
          >
            <Search size={20} className="flex-shrink-0" style={{ color: '#9CA3AF' }} />
            
            <input
              type="text"
              placeholder="Que experiência procuras?"
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="flex-1 text-base bg-transparent focus:outline-none min-w-0"
              style={{ 
                fontFamily: 'Nunito, sans-serif',
                color: '#1A1A1A',
              }}
            />
            
            {query.trim() ? (
              <motion.button
                type="submit"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                whileTap={{ scale: 0.9 }}
                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: '#7B5EA7' }}
              >
                <svg 
                  width="16" 
                  height="16" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="white" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                >
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </motion.button>
            ) : (
              <motion.button
                type="button"
                onClick={handleAIClick}
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                whileTap={{ scale: 0.9 }}
                className="flex items-center gap-1.5 flex-shrink-0 px-3 py-2 rounded-full"
                style={{ background: 'transparent' }}
              >
                <svg 
                  width="18" 
                  height="18" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="#6B7280" 
                  strokeWidth="2"
                >
                  <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
                </svg>
                <span className="text-sm font-bold text-[#6B7280]">IA</span>
              </motion.button>
            )}
          </form>
        </div>
      </div>
      
      {/* Espaçamento para compensar a barra sobreposta */}
      <div style={{ height: '32px' }} />
    </motion.header>
  );
}

// Ícone animado que troca entre lua e sol com rotação suave
function AnimatedThemeIcon({ isDark }: { isDark: boolean }) {
  return (
    <motion.span
      key={isDark ? 'moon' : 'sun'}
      initial={{ rotate: -30, opacity: 0, scale: 0.7 }}
      animate={{ rotate: 0, opacity: 1, scale: 1 }}
      exit={{ rotate: 30, opacity: 0, scale: 0.7 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      {isDark
        ? <Sun size={18} style={{ color: '#ffffff' }} strokeWidth={2} />
        : <Moon size={18} style={{ color: '#ffffff' }} strokeWidth={2} />
      }
    </motion.span>
  );
}
