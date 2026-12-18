/**
 * AuthPromptContext
 *
 * Fornece um mecanismo centralizado para solicitar autenticação a visitantes
 * quando tentam executar uma ação protegida.
 *
 * Uso:
 *   const { requireAuth } = useAuthPrompt();
 *   // Dentro de um handler:
 *   if (!requireAuth('Inicia sessão para gostar desta publicação.')) return;
 *   // ... continua com a ação protegida
 *
 * O modal apresenta as opções "Iniciar sessão" e "Criar conta".
 * O visitante pode cancelar e continuar a explorar sem autenticação.
 */
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';

// ── Tipos ─────────────────────────────────────────────────────────────────────

interface AuthPromptOptions {
  /** Mensagem apresentada no modal. */
  message?: string;
  /** Callback invocado após autenticação bem-sucedida (opcional). */
  onAuthenticated?: () => void;
}

interface AuthPromptContextValue {
  /**
   * Verifica se existe sessão autenticada.
   * Se sim → retorna true (ação pode prosseguir).
   * Se não → abre o modal de autenticação e retorna false.
   */
  requireAuth: (msgOrOptions?: string | AuthPromptOptions) => boolean;
  /** Abre o modal de autenticação directamente. */
  openAuthPrompt: (options?: AuthPromptOptions) => void;
  /** Fecha o modal de autenticação. */
  closeAuthPrompt: () => void;
  /** Estado do modal. */
  isOpen: boolean;
  promptMessage: string;
  onAuthenticatedCallback: (() => void) | null;
}

// ── Context ───────────────────────────────────────────────────────────────────

const AuthPromptContext = createContext<AuthPromptContextValue | null>(null);

// ── Provider ──────────────────────────────────────────────────────────────────

export function AuthPromptProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();

  const [isOpen,        setIsOpen]        = useState(false);
  const [promptMessage, setPromptMessage] = useState('Inicia sessão para utilizar esta funcionalidade.');
  const [onAuthenticatedCallback, setOnAuthenticatedCallback] = useState<(() => void) | null>(null);

  const openAuthPrompt = useCallback((options?: AuthPromptOptions) => {
    setPromptMessage(options?.message ?? 'Inicia sessão para utilizar esta funcionalidade.');
    // Guardar callback via setter funcional para evitar que React o invoque imediatamente
    setOnAuthenticatedCallback(options?.onAuthenticated ? () => options.onAuthenticated! : null);
    setIsOpen(true);
  }, []);

  const closeAuthPrompt = useCallback(() => {
    setIsOpen(false);
    setOnAuthenticatedCallback(null);
  }, []);

  const requireAuth = useCallback((msgOrOptions?: string | AuthPromptOptions): boolean => {
    if (isAuthenticated) return true;

    const options: AuthPromptOptions = typeof msgOrOptions === 'string'
      ? { message: msgOrOptions }
      : (msgOrOptions ?? {});

    openAuthPrompt(options);
    return false;
  }, [isAuthenticated, openAuthPrompt]);

  return (
    <AuthPromptContext.Provider value={{
      requireAuth,
      openAuthPrompt,
      closeAuthPrompt,
      isOpen,
      promptMessage,
      onAuthenticatedCallback,
    }}>
      {children}
    </AuthPromptContext.Provider>
  );
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useAuthPrompt() {
  const ctx = useContext(AuthPromptContext);
  if (!ctx) throw new Error('useAuthPrompt deve ser usado dentro de AuthPromptProvider');
  return ctx;
}
