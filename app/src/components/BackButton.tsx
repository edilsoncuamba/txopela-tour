import React from 'react';
import { useNavigationHistory, type FallbackConfig } from '@/hooks/useNavigationHistory';
import { useTheme } from '@/context/ThemeContext';

export interface BackButtonProps {
  /** Callback customizado executado ao clicar (opcional) */
  onBack?: () => void;
  
  /** Fallback caso não haja histórico */
  fallback?: FallbackConfig;
  
  /** Label acessível para o botão */
  ariaLabel?: string;
  
  /** Classes CSS adicionais */
  className?: string;
  
  /** Estilo inline customizado */
  style?: React.CSSProperties;
  
  /** Tamanho do botão */
  size?: 'sm' | 'md' | 'lg';
  
  /** Variante visual */
  variant?: 'default' | 'minimal' | 'outlined';
  
  /** Cor customizada do ícone */
  iconColor?: string;
  
  /** Desabilitar o botão */
  disabled?: boolean;
}

/**
 * Componente de botão voltar inteligente que usa o histórico de navegação centralizado
 * 
 * Características:
 * - Usa o stack de histórico para voltar à página anterior real
 * - Fallback configurável quando não há histórico
 * - Suporta callbacks customizados
 * - Acessível e responsivo
 * - Múltiplas variantes visuais
 */
export default function BackButton({
  onBack,
  fallback,
  ariaLabel = 'Voltar',
  className = '',
  style = {},
  size = 'md',
  variant = 'default',
  iconColor,
  disabled = false,
}: BackButtonProps) {
  const { goBack, canGoBack } = useNavigationHistory();
  const { isDark } = useTheme();

  const handleClick = () => {
    if (disabled) return;

    // Se há callback customizado, executá-lo
    if (onBack) {
      onBack();
      return;
    }

    // Caso contrário, usar o sistema de histórico
    const result = goBack(fallback);
    
    // O resultado contém a página para onde foi redirecionado
    // Pode ser usado para analytics ou debugging
    if (result) {
      console.log('[BackButton] Navegou para:', result);
    }
  };

  // Determinar tamanhos
  const sizes = {
    sm: { button: 'w-8 h-8', icon: 16 },
    md: { button: 'w-9 h-9', icon: 20 },
    lg: { button: 'w-11 h-11', icon: 24 },
  };

  const sizeConfig = sizes[size];

  // Determinar estilos baseados na variante
  const getVariantStyles = () => {
    const baseStyles = 'rounded-full flex items-center justify-center flex-shrink-0 transition-all';
    
    switch (variant) {
      case 'minimal':
        return `${baseStyles} hover:bg-gray-100 active:scale-95`;
      
      case 'outlined':
        return `${baseStyles} border-2 hover:bg-gray-50 active:scale-95 ${
          isDark 
            ? 'border-gray-600 hover:border-gray-500' 
            : 'border-gray-300 hover:border-gray-400'
        }`;
      
      case 'default':
      default:
        return `${baseStyles} bg-gray-100 hover:bg-gray-200 active:scale-95 ${
          isDark ? 'bg-gray-700 hover:bg-gray-600' : ''
        }`;
    }
  };

  // Determinar cor do ícone
  const getIconColor = () => {
    if (iconColor) return iconColor;
    if (disabled) return '#9CA3AF';
    return isDark ? '#E5E7EB' : '#1A1A1A';
  };

  // Ícone de seta para a esquerda
  const ArrowIcon = () => (
    <svg 
      width={sizeConfig.icon} 
      height={sizeConfig.icon} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke={getIconColor()}
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={`${sizeConfig.button} ${getVariantStyles()} ${className} ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      }`}
      style={style}
    >
      <ArrowIcon />
    </button>
  );
}

/**
 * Variante compacta do BackButton para headers
 */
export function BackButtonHeader({
  onBack,
  fallback,
  title,
  subtitle,
}: {
  onBack?: () => void;
  fallback?: FallbackConfig;
  title?: string;
  subtitle?: string;
}) {
  const { isDark } = useTheme();

  return (
    <div 
      className="flex items-center gap-3 px-4 pt-5 pb-4 sticky top-0 z-10 shadow-sm"
      style={{ 
        background: isDark ? '#1A1D27' : '#FFFFFF',
        fontFamily: 'Nunito, sans-serif' 
      }}
    >
      <BackButton 
        onBack={onBack}
        fallback={fallback}
        size="md"
        variant="default"
      />
      
      {(title || subtitle) && (
        <div className="min-w-0 flex-1">
          {subtitle && (
            <p 
              className="text-xs font-bold" 
              style={{ color: '#0077B6' }}
            >
              {subtitle}
            </p>
          )}
          {title && (
            <h1 
              className="text-base font-black truncate" 
              style={{ color: isDark ? '#F9FAFB' : '#1A1A1A' }}
            >
              {title}
            </h1>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Variante para desktop sidebar/drawer
 */
export function BackButtonSidebar({
  onBack,
  fallback,
  label = 'Voltar',
}: {
  onBack?: () => void;
  fallback?: FallbackConfig;
  label?: string;
}) {
  const { goBack } = useNavigationHistory();
  const { isDark } = useTheme();

  const handleClick = () => {
    if (onBack) {
      onBack();
    } else {
      goBack(fallback);
    }
  };

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors w-full"
      style={{
        background: isDark ? 'rgba(255,255,255,0.05)' : 'transparent',
      }}
    >
      <svg 
        width="18" 
        height="18" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke={isDark ? '#9CA3AF' : '#6B7280'}
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      >
        <polyline points="15 18 9 12 15 6" />
      </svg>
      <span 
        className="text-sm font-semibold"
        style={{ color: isDark ? '#D1D5DB' : '#374151' }}
      >
        {label}
      </span>
    </button>
  );
}
