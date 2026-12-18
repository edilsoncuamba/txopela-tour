import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Representa uma entrada no histórico de navegação
 */
export interface NavigationEntry {
  /** Identificador único da página/rota */
  path: string;
  /** Nome legível da página (para debug e analytics) */
  label: string;
  /** Timestamp de quando foi visitada */
  timestamp: number;
  /** Dados adicionais (IDs, parâmetros, estado) */
  metadata?: Record<string, any>;
}

/**
 * Configuração de fallback para quando não há histórico
 */
export interface FallbackConfig {
  /** Caminho padrão para redirecionar */
  path: string;
  /** Label do destino */
  label: string;
}

interface NavigationHistoryContextType {
  /** Stack de páginas visitadas (LIFO - Last In, First Out) */
  history: NavigationEntry[];
  
  /** Adiciona uma nova página ao histórico */
  push: (entry: Omit<NavigationEntry, 'timestamp'>) => void;
  
  /** Remove e retorna a página atual, revelando a anterior */
  pop: () => NavigationEntry | null;
  
  /** Retorna a página atual sem removê-la */
  peek: () => NavigationEntry | null;
  
  /** Retorna a página anterior (penúltima) sem alterar o histórico */
  getPrevious: () => NavigationEntry | null;
  
  /** Limpa todo o histórico */
  clear: () => void;
  
  /** Retorna o tamanho do histórico */
  size: () => number;
  
  /** 
   * Executa navegação para trás de forma inteligente.
   * Retorna a entrada para onde foi redirecionado, ou null se usou fallback
   */
  goBack: (fallback?: FallbackConfig) => NavigationEntry | FallbackConfig | null;
  
  /** 
   * Verifica se existe histórico para voltar 
   */
  canGoBack: () => boolean;
  
  /**
   * Define um fallback global para quando não há histórico
   */
  setDefaultFallback: (fallback: FallbackConfig) => void;
}

const NavigationHistoryContext = createContext<NavigationHistoryContextType | undefined>(undefined);

const DEFAULT_FALLBACK: FallbackConfig = {
  path: '/home',
  label: 'Início',
};

interface NavigationHistoryProviderProps {
  children: React.ReactNode;
  /** Máximo de entradas no histórico (evita memory leak) */
  maxHistorySize?: number;
  /** Fallback padrão quando não há histórico */
  defaultFallback?: FallbackConfig;
  /** Habilitar logs de debug */
  debug?: boolean;
}

export function NavigationHistoryProvider({
  children,
  maxHistorySize = 50,
  defaultFallback = DEFAULT_FALLBACK,
  debug = false,
}: NavigationHistoryProviderProps) {
  const [history, setHistory] = useState<NavigationEntry[]>([]);
  const [globalFallback, setGlobalFallback] = useState<FallbackConfig>(defaultFallback);
  const location = useLocation();
  const isFirstRender = useRef(true);
  
  // Log helper
  const log = useCallback((...args: any[]) => {
    if (debug) {
      console.log('[NavigationHistory]', ...args);
    }
  }, [debug]);

  /**
   * Push: adiciona nova entrada ao histórico
   * Previne duplicações consecutivas (mesma página visitada duas vezes seguidas)
   */
  const push = useCallback((entry: Omit<NavigationEntry, 'timestamp'>) => {
    setHistory(prev => {
      // Verificar se a última entrada é idêntica (prevenir duplicação por re-render)
      const lastEntry = prev[prev.length - 1];
      if (lastEntry && lastEntry.path === entry.path) {
        log('Push ignorado (duplicação):', entry.path);
        return prev;
      }

      const newEntry: NavigationEntry = {
        ...entry,
        timestamp: Date.now(),
      };

      // Limitar tamanho do histórico (remover entradas mais antigas)
      const newHistory = [...prev, newEntry];
      if (newHistory.length > maxHistorySize) {
        log('Histórico truncado (max size)');
        return newHistory.slice(newHistory.length - maxHistorySize);
      }

      log('Push:', entry.path, `(total: ${newHistory.length})`);
      return newHistory;
    });
  }, [maxHistorySize, log]);

  /**
   * Pop: remove e retorna a entrada atual
   */
  const pop = useCallback((): NavigationEntry | null => {
    let poppedEntry: NavigationEntry | null = null;
    
    setHistory(prev => {
      if (prev.length === 0) {
        log('Pop falhou: histórico vazio');
        return prev;
      }
      
      poppedEntry = prev[prev.length - 1];
      const newHistory = prev.slice(0, -1);
      log('Pop:', poppedEntry.path, `(restante: ${newHistory.length})`);
      return newHistory;
    });
    
    return poppedEntry;
  }, [log]);

  /**
   * Peek: retorna a entrada atual sem removê-la
   */
  const peek = useCallback((): NavigationEntry | null => {
    return history.length > 0 ? history[history.length - 1] : null;
  }, [history]);

  /**
   * GetPrevious: retorna a penúltima entrada (para onde voltaremos)
   */
  const getPrevious = useCallback((): NavigationEntry | null => {
    return history.length > 1 ? history[history.length - 2] : null;
  }, [history]);

  /**
   * Clear: limpa todo o histórico
   */
  const clear = useCallback(() => {
    log('Clear: histórico limpo');
    setHistory([]);
  }, [log]);

  /**
   * Size: retorna tamanho do histórico
   */
  const size = useCallback(() => {
    return history.length;
  }, [history]);

  /**
   * CanGoBack: verifica se há páginas no histórico para voltar
   */
  const canGoBack = useCallback((): boolean => {
    // Precisa ter pelo menos 2 entradas: atual + anterior
    return history.length > 1;
  }, [history]);

  /**
   * GoBack: navega para a página anterior de forma inteligente
   */
  const goBack = useCallback((fallback?: FallbackConfig): NavigationEntry | FallbackConfig | null => {
    // Remove a página atual
    pop();
    
    // Pega a página anterior
    const previous = getPrevious();
    
    if (previous) {
      log('GoBack: navegando para', previous.path);
      return previous;
    }
    
    // Sem histórico: usar fallback
    const targetFallback = fallback || globalFallback;
    log('GoBack: sem histórico, usando fallback', targetFallback.path);
    return targetFallback;
  }, [pop, getPrevious, globalFallback, log]);

  /**
   * SetDefaultFallback: define fallback global
   */
  const setDefaultFallback = useCallback((fallback: FallbackConfig) => {
    log('SetDefaultFallback:', fallback.path);
    setGlobalFallback(fallback);
  }, [log]);

  // Sincronizar com mudanças de rota do React Router (apenas para detecção)
  useEffect(() => {
    // Ignorar primeira renderização
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    
    log('Detecção de mudança de rota:', location.pathname);
    // NOTA: Não fazemos push automático aqui pois as páginas devem
    // registrar explicitamente quando são montadas (evita duplicações)
  }, [location, log]);

  const value: NavigationHistoryContextType = {
    history,
    push,
    pop,
    peek,
    getPrevious,
    clear,
    size,
    goBack,
    canGoBack,
    setDefaultFallback,
  };

  return (
    <NavigationHistoryContext.Provider value={value}>
      {children}
    </NavigationHistoryContext.Provider>
  );
}

/**
 * Hook para acessar o histórico de navegação
 */
export function useNavigationHistory() {
  const context = useContext(NavigationHistoryContext);
  if (!context) {
    throw new Error('useNavigationHistory must be used within NavigationHistoryProvider');
  }
  return context;
}

/**
 * Hook auxiliar: registra automaticamente a página atual no histórico
 * quando o componente é montado
 * 
 * @param path Identificador único da página (ex: 'home', 'profile', 'post-detail-123')
 * @param label Nome legível da página (ex: 'Início', 'Perfil', 'Detalhes da Publicação')
 * @param metadata Dados adicionais opcionais
 */
export function useRegisterPage(
  path: string,
  label: string,
  metadata?: Record<string, any>
) {
  const { push } = useNavigationHistory();
  const hasRegistered = useRef(false);

  useEffect(() => {
    // Registrar apenas uma vez por montagem
    if (!hasRegistered.current) {
      push({ path, label, metadata });
      hasRegistered.current = true;
    }

    // Cleanup: não fazemos nada ao desmontar
    // (a página permanece no histórico até ser "popada")
  }, [path, label, metadata, push]);
}

/**
 * Hook auxiliar: implementação completa de navegação para trás
 * com fallback automático
 * 
 * Retorna uma função que executa a navegação
 */
export function useSmartGoBack(fallback?: FallbackConfig) {
  const { goBack, canGoBack } = useNavigationHistory();
  
  return useCallback((customCallback?: () => void) => {
    const result = goBack(fallback);
    
    if (customCallback) {
      customCallback();
    }
    
    return result;
  }, [goBack, fallback]);
}
