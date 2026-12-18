import { useState, useCallback } from 'react';

export type SearchContext = 'home' | 'map' | 'favorites' | 'culture' | 'profile';

interface UseGlobalSearchReturn {
  /** Query de pesquisa actual */
  query: string;
  /** Contexto actual da pesquisa */
  context: SearchContext;
  /** Actualizar a query de pesquisa */
  setQuery: (query: string) => void;
  /** Actualizar o contexto da pesquisa */
  setContext: (context: SearchContext) => void;
  /** Limpar a pesquisa */
  clearQuery: () => void;
}

/**
 * Hook para gerenciar o estado global da pesquisa centralizada.
 * Permite que diferentes secções da app partilhem o mesmo estado de pesquisa.
 */
export function useGlobalSearch(): UseGlobalSearchReturn {
  const [query, setQuery] = useState('');
  const [context, setContext] = useState<SearchContext>('home');

  const clearQuery = useCallback(() => {
    setQuery('');
  }, []);

  return {
    query,
    context,
    setQuery,
    setContext,
    clearQuery,
  };
}
