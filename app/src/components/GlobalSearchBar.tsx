import { useState } from 'react';
import { Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';

interface GlobalSearchBarProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  onAIClick?: () => void;
  className?: string;
}

/**
 * GlobalSearchBar — Barra de pesquisa contextual que mantém sempre o mesmo design visual.
 * 
 * O placeholder muda conforme o contexto da página, mas o design permanece consistente.
 * Esta barra segue o padrão visual da barra de pesquisa com IA do Home.
 */
export default function GlobalSearchBar({ 
  placeholder = 'Que experiência procuras?',
  onSearch,
  onAIClick,
  className = '',
}: GlobalSearchBarProps) {
  const { isDark } = useTheme();
  const [query, setQuery] = useState('');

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
    <form 
      onSubmit={handleSubmit}
      className={`flex items-center rounded-2xl shadow-lg px-4 py-3 gap-3 ${className}`}
      style={{ 
        background: isDark ? '#1A1D27' : '#ffffff', 
        border: isDark ? '1px solid rgba(255,255,255,0.08)' : 'none' 
      }}
    >
      <Search size={18} className="flex-shrink-0" style={{ color: isDark ? '#6B7A99' : '#9CA3AF' }} />
      
      <input
        type="text"
        placeholder={placeholder}
        value={query}
        onChange={e => setQuery(e.target.value)}
        className="flex-1 text-sm bg-transparent focus:outline-none min-w-0"
        style={{ 
          fontFamily: 'Nunito, sans-serif',
          color: isDark ? '#F0F4FF' : '#1A1A1A',
        }}
      />
      
      {query.trim() ? (
        <motion.button
          type="submit"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          whileTap={{ scale: 0.9 }}
          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: '#7B5EA7' }}
        >
          <svg 
            width="14" 
            height="14" 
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
          className="flex items-center gap-1 flex-shrink-0 px-2 py-1 rounded-full"
          style={{ background: 'transparent' }}
        >
          <svg 
            width="16" 
            height="16" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke={isDark ? '#9CA3AF' : '#6B7280'} 
            strokeWidth="2"
          >
            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
          </svg>
          <span className="text-xs font-bold" style={{ color: isDark ? '#9CA3AF' : '#6B7280' }}>IA</span>
        </motion.button>
      )}
    </form>
  );
}
