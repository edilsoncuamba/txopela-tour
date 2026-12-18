import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';

interface MobileHeaderProps {
  /** Contexto actual da pesquisa baseado na rota/tab activa */
  searchContext?: 'home' | 'map' | 'favorites' | 'culture-home' | 'culture-heritage' | 'profile';
  /** Query de pesquisa actual (controlado externamente) */
  searchQuery?: string;
  /** Callback quando a pesquisa muda */
  onSearchChange?: (query: string) => void;
  /** Callback quando clica no botão IA */
  onAIClick?: () => void;
}

/** Altura fixa do header para cálculo de padding-top nas páginas */
export const HEADER_HEIGHT = 58; // 10px padding-top + 38px search bar + 10px padding-bottom

/**
 * Header unificado com pesquisa dinâmica e contextual.
 * Adapta-se automaticamente à secção activa (Mapa, Favoritos, Cultura, etc.)
 */
export default function MobileHeader({
  searchContext = 'home',
  searchQuery = '',
  onSearchChange,
  onAIClick,
}: MobileHeaderProps) {
  const [localQuery, setLocalQuery] = useState(searchQuery);

  // Sincronizar com prop externa
  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  const handleChange = (value: string) => {
    setLocalQuery(value);
    onSearchChange?.(value);
  };

  const handleClear = () => {
    setLocalQuery('');
    onSearchChange?.('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Trigger search/IA based on content
    if (localQuery.trim()) {
      onSearchChange?.(localQuery);
    }
  };

  const handleAIClick = () => {
    onAIClick?.();
  };

  // Placeholder dinâmico baseado no contexto
  const getPlaceholder = () => {
    switch (searchContext) {
      case 'map':
        return 'Pesquisar lugares e serviços...';
      case 'favorites':
        return 'Pesquisar favoritos...';
      case 'culture-home':
        return 'Pesquisar províncias...';
      case 'culture-heritage':
        return 'Pesquisar patrimónios...';
      case 'profile':
        return 'Pesquisar no perfil...';
      default:
        return 'Que experiência procuras?';
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="sticky top-0 z-50"
    >
      {/* Background com imagem splash-bg.jpg */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'url(/images/splash-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
      
      {/* Overlay semi-transparente */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0.15) 100%)',
        }}
      />

      {/* Conteúdo - Layout horizontal com logo e pesquisa */}
      <div className="relative px-4 sm:px-6 md:px-8" style={{ paddingTop: '10px', paddingBottom: '10px' }}>
        <div className="max-w-full mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4">
          {/* Logótipo "Txopela Tour" */}
          <h1 
            className="text-white font-bold tracking-wide flex-shrink-0"
            style={{ 
              fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)',
              fontFamily: 'cursive, "Brush Script MT", "Lucida Handwriting", "Apple Chancery", fantasy',
              textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)'
            }}
          >
            Txopela Tour
          </h1>

          {/* Barra de pesquisa dinâmica - estilo translúcido moderno */}
          <form 
            onSubmit={handleSubmit}
            className="flex items-center rounded-2xl shadow-lg gap-2 w-full flex-1 border transition-all duration-200 focus-within:border-white/40"
            style={{ 
              background: 'rgba(255,255,255,0.18)',
              backdropFilter: 'blur(28px)',
              WebkitBackdropFilter: 'blur(28px)',
              borderColor: 'rgba(255,255,255,0.25)',
              height: '38px',
              paddingLeft: '14px',
              paddingRight: '14px',
            }}
          >
            {/* Lupa - desaparece ao começar a escrever */}
            <AnimatePresence>
              {!localQuery && (
                <motion.div
                  initial={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.1, ease: 'easeOut' }}
                >
                  <Search 
                    size={17}
                    className="flex-shrink-0" 
                    style={{ color: 'rgba(255,255,255,0.85)' }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
            
            <input
              type="text"
              placeholder={getPlaceholder()}
              value={localQuery}
              onChange={e => handleChange(e.target.value)}
              className="flex-1 bg-transparent focus:outline-none min-w-0 text-sm placeholder:text-white/50"
              style={{ 
                fontFamily: 'Nunito, sans-serif',
                color: '#ffffff',
              }}
            />
            
            {localQuery.trim() ? (
              // Contextos de filtragem (map, favorites, culture) mostram X para limpar
              ['map', 'favorites', 'culture-home', 'culture-heritage'].includes(searchContext) ? (
                <motion.button
                  type="button"
                  onClick={handleClear}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.1, ease: 'easeOut' }}
                  whileTap={{ scale: 0.9 }}
                  className="flex-shrink-0"
                >
                  <X 
                    size={20} 
                    style={{ 
                      color: 'rgba(255,255,255,0.9)',
                      strokeWidth: 2.5 
                    }} 
                  />
                </motion.button>
              ) : (
                // Contextos principais (home, profile) mostram ícone de enviar
                <motion.button
                  type="submit"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.1, ease: 'easeOut' }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-shrink-0"
                >
                  {/* Ícone moderno de enviar horizontal - paper plane apontando para direita (→) */}
                  <svg 
                    width="20" 
                    height="20" 
                    viewBox="0 0 24 24" 
                    fill="none"
                    stroke="rgba(255,255,255,0.95)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ transform: 'rotate(45deg)' }}
                  >
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                </motion.button>
              )
            ) : (
              <motion.button
                type="button"
                onClick={handleAIClick}
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                whileTap={{ scale: 0.9 }}
                className="flex items-center gap-1 flex-shrink-0 rounded-full"
                style={{ 
                  background: 'rgba(123,94,167,0.25)',
                  padding: 'clamp(0.2rem, 1vw, 0.3rem) clamp(0.4rem, 1.5vw, 0.5rem)',
                }}
              >
                <svg 
                  width="16" 
                  height="16" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="rgba(255,255,255,0.9)" 
                  strokeWidth="2"
                >
                  <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
                </svg>
                <span 
                  className="font-bold"
                  style={{ 
                    fontSize: 'clamp(0.7rem, 1.8vw, 0.75rem)',
                    color: 'rgba(255,255,255,0.9)',
                  }}
                >
                  IA
                </span>
              </motion.button>
            )}
          </form>
        </div>
      </div>
    </motion.header>
  );
}
