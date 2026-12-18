import { motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';

export type FilterOption = 'Todos' | 'Locais' | 'Serviços' | 'Cultura';

interface FilterSelectorProps {
  selected: FilterOption;
  onChange: (option: FilterOption) => void;
}

const OPTIONS: FilterOption[] = ['Todos', 'Locais', 'Serviços', 'Cultura'];

const ICONS: Record<FilterOption, React.ReactElement> = {
  Todos: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  ),
  Locais: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Serviços: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  Cultura: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
};

export default function FilterSelector({ selected, onChange }: FilterSelectorProps) {
  const { isDark } = useTheme();
  
  const dm = {
    surface: isDark ? '#1A1D27' : '#ffffff',
    border: isDark ? 'rgba(255,255,255,0.07)' : '#E5E7EB',
    text: isDark ? '#F0F4FF' : '#1A1A1A',
    text2: isDark ? '#6B7A99' : '#6B7280',
    hover: isDark ? '#22263A' : '#F9FAFB',
    active: '#1B5E3B',
    activeBg: isDark ? 'rgba(27, 94, 59, 0.15)' : 'rgba(27, 94, 59, 0.1)',
  };

  return (
    <div 
      className="flex items-center gap-1.5 p-1 rounded-xl"
      style={{ 
        background: dm.surface,
        border: `1px solid ${dm.border}`,
        boxShadow: isDark 
          ? '0 2px 8px rgba(0,0,0,0.3)' 
          : '0 2px 8px rgba(0,0,0,0.06)',
      }}
    >
      {OPTIONS.map((option) => {
        const isSelected = selected === option;
        
        return (
          <motion.button
            key={option}
            onClick={() => onChange(option)}
            className="relative px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors"
            style={{
              color: isSelected ? dm.active : dm.text2,
              background: isSelected ? dm.activeBg : 'transparent',
            }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15 }}
            aria-label={`Filtrar por ${option}`}
            aria-pressed={isSelected}
          >
            <span style={{ 
              color: isSelected ? dm.active : dm.text2,
              display: 'flex',
              alignItems: 'center',
            }}>
              {ICONS[option]}
            </span>
            <span>{option}</span>
            
            {/* Animated underline */}
            {isSelected && (
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full"
                style={{ background: dm.active }}
                layoutId="activeFilter"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
