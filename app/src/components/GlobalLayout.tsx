import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';
import GlobalSearchBar from './GlobalSearchBar';

interface GlobalLayoutProps {
  children: ReactNode;
  /** Placeholder contextual da barra de pesquisa */
  searchPlaceholder?: string;
  /** Handler quando o utilizador faz uma pesquisa */
  onSearch?: (query: string) => void;
  /** Handler quando o utilizador clica no botão IA */
  onAIClick?: () => void;
  /** Ocultar a barra de pesquisa (para páginas que não precisam) */
  hideSearchBar?: boolean;
  /** Ocultar o header completo (logo + pesquisa) */
  hideHeader?: boolean;
  /** ClassName adicional para o container principal */
  className?: string;
}

/**
 * GlobalLayout — Layout persistente com logo Txopela Tour e barra de pesquisa contextual.
 * 
 * Este componente garante que:
 * 1. O logo "Txopela Tour" permanece sempre visível no topo
 * 2. A barra de pesquisa mantém o mesmo design visual em todas as páginas
 * 3. Apenas o placeholder da pesquisa muda conforme o contexto
 * 
 * Uso:
 * ```tsx
 * <GlobalLayout 
 *   searchPlaceholder="Pesquisar hospedagens..."
 *   onSearch={handleSearch}
 *   onAIClick={handleAIClick}
 * >
 *   <YourPageContent />
 * </GlobalLayout>
 * ```
 */
export default function GlobalLayout({
  children,
  searchPlaceholder = 'Que experiência procuras?',
  onSearch,
  onAIClick,
  hideSearchBar = false,
  hideHeader = false,
  className = '',
}: GlobalLayoutProps) {
  const { isDark } = useTheme();

  if (hideHeader) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`min-h-screen flex flex-col ${className}`}>
      {/* Header estático com logo Txopela Tour */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50"
      >
        {/* Background do header */}
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? 'rgba(26,29,39,0.97)'
              : 'linear-gradient(to right, #e0f2fe, #eff6ff, #f0fdf4)',
            borderBottom: isDark
              ? '1px solid rgba(255,255,255,0.07)'
              : '1px solid rgba(255,255,255,0.5)',
            backdropFilter: isDark ? 'blur(20px)' : 'blur(10px)',
          }}
        />

        {/* Conteúdo do header */}
        <div className="relative">
          {/* Logo Txopela Tour */}
          <div className="px-4 py-3 flex items-center">
            <motion.div 
              className="flex items-center gap-2" 
              whileHover={{ scale: 1.02 }}
            >
              <img
                src="/images/Logo2.png"
                alt="Txopela Tour Logo"
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain flex-shrink-0"
              />
              <span 
                className="font-bold text-base sm:text-lg bg-gradient-to-r from-[#0077B6] to-[#2D6A4F] bg-clip-text text-transparent whitespace-nowrap"
              >
                TxopelaTour
              </span>
            </motion.div>
          </div>

          {/* Barra de pesquisa contextual */}
          {!hideSearchBar && (
            <div className="px-4 pb-3">
              <GlobalSearchBar
                placeholder={searchPlaceholder}
                onSearch={onSearch}
                onAIClick={onAIClick}
              />
            </div>
          )}
        </div>
      </motion.header>

      {/* Conteúdo da página */}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
