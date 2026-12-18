import { motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';

/**
 * DesktopSearchBar — Header minimalista 100% estático para desktop.
 * Apenas texto "TxopelaTour" sem logo.
 */
export default function DesktopSearchBar() {
  const { isDark } = useTheme();

  return (
    <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="sticky top-0 z-40"
    >
      {/* Background */}
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'rgba(26,29,39,0.97)'
            : 'linear-gradient(to right, #e0f2fe, #eff6ff, #f0fdf4)',
          borderBottom: isDark
            ? '1px solid rgba(255,255,255,0.07)'
            : '1px solid rgba(255,255,255,0.5)',
          backdropFilter: 'blur(20px)',
        }}
      />

      {/* Conteúdo: Apenas texto */}
      <div className="relative max-w-7xl mx-auto px-6 py-4">
        <span 
          className="font-bold text-xl bg-gradient-to-r from-[#0077B6] to-[#2D6A4F] bg-clip-text text-transparent"
          style={{ fontFamily: 'Nunito, sans-serif' }}
        >
          TxopelaTour
        </span>
      </div>
    </motion.header>
  );
}
