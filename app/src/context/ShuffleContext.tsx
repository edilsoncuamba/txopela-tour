/**
 * ShuffleContext — Embaralhamento centralizado por sessão de login
 * 
 * Garante que a ordem embaralhada é gerada APENAS 1 VEZ por sessão,
 * permanecendo estável durante toda a navegação.
 * 
 * - Novo login → nova ordem
 * - Logout → limpa ordem
 * - Navegação/filtros → mantém ordem
 */

import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface ShuffleContextType {
  /**
   * Devolve versão embaralhada do array fornecido.
   * Se já foi embaralhado nesta sessão, devolve a ordem guardada.
   * Se é novo conteúdo, embaralha e guarda.
   */
  getShuffled: <T extends { id: string | number }>(
    items: T[],
    key: string
  ) => T[];
  
  /**
   * Limpa todas as ordens guardadas (chamado no logout)
   */
  clearAll: () => void;
}

const ShuffleContext = createContext<ShuffleContextType | undefined>(undefined);

// Fisher-Yates shuffle — algoritmo eficiente
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function ShuffleProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  
  // Mapa de ordens embaralhadas por chave (ex: "provincia-Inhambane-Todos")
  // Estrutura: { chave: { ids: string[], timestamp: number } }
  const [shuffledOrders, setShuffledOrders] = useState<Record<string, { 
    ids: (string | number)[];
    timestamp: number;
  }>>({});

  // Limpar ordens quando o utilizador faz logout
  useEffect(() => {
    if (!user) {
      setShuffledOrders({});
    }
  }, [user]);

  const getShuffled = useCallback(<T extends { id: string | number }>(
    items: T[],
    key: string
  ): T[] => {
    if (items.length === 0) return items;

    // Criar IDs ordenados do input actual
    const currentIds = items.map(item => item.id);
    const currentIdsSet = new Set(currentIds);

    // Verificar se já temos ordem guardada para esta chave
    const existing = shuffledOrders[key];
    
    if (existing) {
      // Validar que a ordem guardada ainda corresponde aos items actuais
      const existingIdsSet = new Set(existing.ids);
      const sameContent = 
        existing.ids.length === currentIds.length &&
        existing.ids.every(id => currentIdsSet.has(id));

      if (sameContent) {
        // Ordem guardada é válida — usar para reordenar items
        const itemsById = new Map(items.map(item => [item.id, item]));
        return existing.ids
          .map(id => itemsById.get(id))
          .filter((item): item is T => item !== undefined);
      }
    }

    // Não existe ordem guardada ou conteúdo mudou — embaralhar agora
    const shuffled = shuffleArray(items);
    const newIds = shuffled.map(item => item.id);
    
    // Guardar nova ordem
    setShuffledOrders(prev => ({
      ...prev,
      [key]: {
        ids: newIds,
        timestamp: Date.now(),
      },
    }));

    return shuffled;
  }, [shuffledOrders]);

  const clearAll = useCallback(() => {
    setShuffledOrders({});
  }, []);

  return (
    <ShuffleContext.Provider value={{ getShuffled, clearAll }}>
      {children}
    </ShuffleContext.Provider>
  );
}

export function useShuffle() {
  const context = useContext(ShuffleContext);
  if (!context) {
    throw new Error('useShuffle deve ser usado dentro de ShuffleProvider');
  }
  return context;
}
