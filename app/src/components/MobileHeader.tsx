import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';

interface MobileHeaderProps {
  /** Contexto actual da pesquisa baseado na rota/tab activa */
  searchContext?: 'home' | 'map' | 'favorites' | 'culture-home' | 'culture-heritage' | 'profile' | 'detail' | 'profile-posts' | 'profile-reviews' | 'profile-locals' | 'profile-services';
  /** Query de pesquisa actual (controlado externamente) */
  searchQuery?: string;
  /** Callback quando a pesquisa muda */
  onSearchChange?: (query: string) => void;
  /** Callback quando clica no botão IA */
  onAIClick?: () => void;
}

/** Altura fixa do header para cálculo de padding-top nas páginas */
export const HEADER_HEIGHT = 60; // 10px padding-top + 38px search bar + 10px padding-bottom + 2px border

/**
 * Header unificado com pesquisa dinâmica e contextual.
 * Adapta-se automaticamente à secção activa (Mapa, Favoritos, Cultura, etc.)
 * 
 * MOBILE: Alterna entre estado compacto (logo + lupa) e estado de pesquisa (barra completa)
 * DESKTOP: Mantém comportamento original intacto
 */
export default function MobileHeader({
  searchContext = 'home',
  searchQuery = '',
  onSearchChange,
  onAIClick,
}: MobileHeaderProps) {
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);

  // Sincronizar com prop externa
  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  // Expandir automaticamente quando há query externa
  useEffect(() => {
    if (searchQuery.trim()) {
      setIsSearchExpanded(true);
    }
  }, [searchQuery]);

  const handleChange = (value: string) => {
    setLocalQuery(value);
    onSearchChange?.(value);
  };

  const handleClear = () => {
    setLocalQuery('');
    onSearchChange?.('');
  };

  const handleClose = () => {
    setIsSearchExpanded(false);
    // Manter o texto se estiver a filtrar (map, favorites, culture)
    if (!['map', 'favorites', 'culture-home', 'culture-heritage'].includes(searchContext)) {
      setLocalQuery('');
      onSearchChange?.('');
    }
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

  const handleSearchIconClick = () => {
    setIsSearchExpanded(true);
  };

  // Fechar com tecla Escape (apenas em mobile)
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchExpanded) {
        handleClose();
      }
    };
    
    if (window.innerWidth < 768) {
      window.addEventListener('keydown', handleEscape);
      return () => window.removeEventListener('keydown', handleEscape);
    }
  }, [isSearchExpanded]);

  // Placeholder dinâmico baseado no contexto
  const getPlaceholder = () => {
    switch (searchContext) {
      case 'detail':
        // Páginas de detalhes sempre utilizam a pesquisa principal
        return 'Que experiência procuras?';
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
      case 'profile-posts':
        return 'Pesquisar publicações...';
      case 'profile-reviews':
        return 'Pesquisar avaliações...';
      case 'profile-locals':
        return 'Pesquisar locais...';
      case 'profile-services':
        return 'Pesquisar serviços...';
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
      style={{ borderBottom: '2px solid #FFFFFF' }}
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

      {/* Conteúdo */}
      <div className="relative px-4 sm:px-6" style={{ paddingTop: '10px', paddingBottom: '10px' }}>
        <div className="max-w-full mx-auto">
          
          {/* ═══════════════════════════════════════════════════════════
              MOBILE: Alternância entre estado compacto e pesquisa
              Container com altura fixa para evitar saltos
              ═══════════════════════════════════════════════════════════ */}
          
          <div className="relative md:hidden" style={{ height: '40px' }}>
            {/* Estado compacto - sempre no DOM, visibilidade controlada por opacity */}
            <motion.div
              animate={{ 
                opacity: isSearchExpanded ? 0 : 1,
                pointerEvents: isSearchExpanded ? 'none' : 'auto'
              }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 flex items-center justify-between gap-3"
              style={{ pointerEvents: isSearchExpanded ? 'none' : 'auto' }}
            >
              {/* Logo "Txopela Tour" */}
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

              {/* Ícone de lupa */}
              <motion.button
                onClick={handleSearchIconClick}
                whileTap={{ scale: 0.9 }}
                className="w-10 h-10 flex items-center justify-center rounded-full flex-shrink-0"
                style={{ 
                  background: 'rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(8px)',
                  WebkitBackdropFilter: 'blur(8px)',
                }}
                aria-label="Abrir pesquisa"
              >
                <Search 
                  size={20}
                  style={{ color: 'rgba(255,255,255,0.95)' }}
                />
              </motion.button>
            </motion.div>

            {/* Estado expandido - sempre no DOM, visibilidade controlada por opacity */}
            <motion.div
              animate={{ 
                opacity: isSearchExpanded ? 1 : 0,
                scale: isSearchExpanded ? 1 : 0.95,
                pointerEvents: isSearchExpanded ? 'auto' : 'none'
              }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0"
              style={{ pointerEvents: isSearchExpanded ? 'auto' : 'none' }}
            >
              <SearchBar
                localQuery={localQuery}
                searchContext={searchContext}
                onSubmit={handleSubmit}
                onChange={handleChange}
                onClear={handleClear}
                onClose={handleClose}
                onAIClick={handleAIClick}
              />
            </motion.div>
          </div>

          {/* ═══════════════════════════════════════════════════════════
              DESKTOP/TABLET: Layout original sempre visível
              ═══════════════════════════════════════════════════════════ */}
          <div className="hidden md:flex md:flex-row items-start md:items-center gap-2.5 md:gap-4">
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

            {/* Barra de pesquisa sempre visível no desktop */}
            <SearchBar
              localQuery={localQuery}
              searchContext={searchContext}
              onSubmit={handleSubmit}
              onChange={handleChange}
              onClear={handleClear}
              onClose={handleClose}
              onAIClick={handleAIClick}
              showCloseButton={false}
            />
          </div>
        </div>
      </div>
    </motion.header>
  );
}

/**
 * Componente interno da barra de pesquisa
 * Reutilizado tanto no mobile (expandido) quanto no desktop (sempre visível)
 */
function SearchBar({
  localQuery,
  searchContext,
  onSubmit,
  onChange,
  onClear,
  onClose,
  onAIClick,
  showCloseButton = true,
}: {
  localQuery: string;
  searchContext: string;
  onSubmit: (e: React.FormEvent) => void;
  onChange: (value: string) => void;
  onClear: () => void;
  onClose: () => void;
  onAIClick: () => void;
  showCloseButton?: boolean;
}) {
  // Placeholder dinâmico baseado no contexto
  const getPlaceholder = () => {
    switch (searchContext) {
      case 'detail':
        return 'Que experiência procuras?';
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
      case 'profile-posts':
        return 'Pesquisar publicações...';
      case 'profile-reviews':
        return 'Pesquisar avaliações...';
      case 'profile-locals':
        return 'Pesquisar locais...';
      case 'profile-services':
        return 'Pesquisar serviços...';
      default:
        return 'Que experiência procuras?';
    }
  };

  return (
    <form 
      onSubmit={onSubmit}
      className="flex items-center rounded-2xl shadow-lg w-full flex-1 border transition-all duration-200 focus-within:border-white/40"
      style={{ 
        background: 'rgba(255,255,255,0.18)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
        borderColor: 'rgba(255,255,255,0.25)',
        height: '38px',
        paddingLeft: '12px',
        paddingRight: '12px',
        gap: '8px',
      }}
    >
      {/* Botão X para fechar (apenas mobile quando expandido) */}
      {showCloseButton && (
        <motion.button
          type="button"
          onClick={onClose}
          whileTap={{ scale: 0.9 }}
          className="flex-shrink-0"
          aria-label="Fechar pesquisa"
        >
          <X 
            size={18}
            style={{ 
              color: 'rgba(255,255,255,0.85)',
              strokeWidth: 2.5 
            }}
          />
        </motion.button>
      )}

      {/* Lupa - desaparece ao começar a escrever */}
      <AnimatePresence>
        {!localQuery && (
          <motion.div
            initial={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.1, ease: 'easeOut' }}
            className="flex-shrink-0"
          >
            <Search 
              size={16}
              style={{ color: 'rgba(255,255,255,0.85)' }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Input com placeholder animado apenas em mobile */}
      <div className="flex-1 relative overflow-hidden" style={{ minWidth: '0' }}>
        <input
          type="text"
          placeholder=" " /* Espaço em branco - placeholder customizado abaixo */
          value={localQuery}
          onChange={e => onChange(e.target.value)}
          autoFocus={showCloseButton}
          className="w-full bg-transparent focus:outline-none text-sm relative z-10"
          style={{ 
            fontFamily: 'Nunito, sans-serif',
            color: '#ffffff',
          }}
        />
        
        {/* Placeholder customizado com animação de scroll (apenas quando vazio) */}
        {!localQuery && (
          <div 
            className="absolute inset-0 pointer-events-none overflow-hidden flex items-center md:hidden"
            style={{ zIndex: 5 }}
          >
            <motion.div
              animate={{
                x: [0, 100, 100, 0],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "linear",
                times: [0, 0.4, 0.6, 1],
              }}
              className="whitespace-nowrap text-sm"
              style={{ 
                color: 'rgba(255,255,255,0.5)',
                fontFamily: 'Nunito, sans-serif',
              }}
            >
              {getPlaceholder()}
            </motion.div>
          </div>
        )}
        
        {/* Placeholder estático para desktop */}
        {!localQuery && (
          <div 
            className="absolute inset-0 pointer-events-none hidden md:flex items-center"
            style={{ zIndex: 5 }}
          >
            <span 
              className="text-sm truncate"
              style={{ 
                color: 'rgba(255,255,255,0.5)',
                fontFamily: 'Nunito, sans-serif',
              }}
            >
              {getPlaceholder()}
            </span>
          </div>
        )}
      </div>
      
      {localQuery.trim() ? (
        // Contextos de filtragem (map, favorites, culture, profile) mostram X para limpar
        // Páginas de detalhes utilizam o comportamento de pesquisa principal (ícone de enviar)
        ['map', 'favorites', 'culture-home', 'culture-heritage', 'profile-posts', 'profile-reviews', 'profile-locals', 'profile-services'].includes(searchContext) ? (
          <motion.button
            type="button"
            onClick={onClear}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.1, ease: 'easeOut' }}
            whileTap={{ scale: 0.9 }}
            className="flex-shrink-0"
            aria-label="Limpar pesquisa"
          >
            <X 
              size={18} 
              style={{ 
                color: 'rgba(255,255,255,0.9)',
                strokeWidth: 2.5 
              }} 
            />
          </motion.button>
        ) : (
          // Contextos principais (home, detail, profile) mostram ícone de enviar
          <motion.button
            type="submit"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.1, ease: 'easeOut' }}
            whileTap={{ scale: 0.95 }}
            className="flex-shrink-0"
            aria-label="Pesquisar"
          >
            {/* Ícone moderno de enviar horizontal - paper plane apontando para direita (→) */}
            <svg 
              width="18" 
              height="18" 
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
          onClick={onAIClick}
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          whileTap={{ scale: 0.9 }}
          className="flex items-center gap-1 flex-shrink-0 rounded-full"
          style={{ 
            background: 'transparent',
            padding: '3px 7px',
          }}
          aria-label="Assistente IA"
        >
          <svg 
            width="14" 
            height="14" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="rgba(255,255,255,0.9)" 
            strokeWidth="2"
          >
            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
          </svg>
          <span 
            className="font-bold text-xs"
            style={{ 
              color: 'rgba(255,255,255,0.9)',
            }}
          >
            IA
          </span>
        </motion.button>
      )}
    </form>
  );
}
