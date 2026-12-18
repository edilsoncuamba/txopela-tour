/**
 * useOnboardingState — persiste o estado da configuração inicial de perfil.
 *
 * Utiliza localStorage com uma chave derivada do userId para garantir
 * que o estado de um utilizador não contamina o de outro.
 *
 * A configuração inicial aparece UMA única vez, após o primeiro registo.
 * Fica permanentemente marcada como concluída/ignorada depois disso.
 *
 * Não existe nenhum endpoint de API para este estado — é uma decisão
 * exclusivamente de cliente, conforme secção 6 do requisito.
 */

import { useCallback } from 'react';

const STORAGE_PREFIX = 'txopela_initial_setup_done_';

function storageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}

export interface OnboardingState {
  /** true se a configuração inicial já foi concluída ou ignorada. */
  isDone: boolean;
  /** Marcar configuração inicial como concluída (guardada ou ignorada). */
  markDone: () => void;
  /** Repor estado (apenas para testes / dev). */
  reset: () => void;
}

/**
 * Hook que gere a persistência do estado de configuração inicial.
 *
 * @param userId  ID do utilizador autenticado. Se null/undefined, isDone=false
 *                e markDone é no-op para evitar erros antes de ter sessão.
 */
export function useOnboardingState(userId: string | null | undefined): OnboardingState {
  const isDone = useCallback((): boolean => {
    if (!userId) return false;
    try {
      return localStorage.getItem(storageKey(userId)) === 'done';
    } catch {
      // Em contextos onde localStorage não está disponível (SSR, etc.)
      return false;
    }
  }, [userId]);

  const markDone = useCallback((): void => {
    if (!userId) return;
    try {
      localStorage.setItem(storageKey(userId), 'done');
    } catch {
      // Falha silenciosa — o utilizador verá a configuração novamente mas a conta não será duplicada
    }
  }, [userId]);

  const reset = useCallback((): void => {
    if (!userId) return;
    try {
      localStorage.removeItem(storageKey(userId));
    } catch { /* silencioso */ }
  }, [userId]);

  return {
    isDone: isDone(),
    markDone,
    reset,
  };
}

/**
 * Utilitários estáticos para usar fora de componentes React
 * (ex: logo após o registo antes de navegar para o ecrã de setup).
 */
export const onboardingStorage = {
  isDone(userId: string): boolean {
    try {
      return localStorage.getItem(storageKey(userId)) === 'done';
    } catch {
      return false;
    }
  },
  markDone(userId: string): void {
    try {
      localStorage.setItem(storageKey(userId), 'done');
    } catch { /* silencioso */ }
  },
  reset(userId: string): void {
    try {
      localStorage.removeItem(storageKey(userId));
    } catch { /* silencioso */ }
  },
};
