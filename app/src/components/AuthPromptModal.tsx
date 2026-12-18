/**
 * AuthPromptModal
 *
 * Modal apresentado a visitantes não autenticados quando tentam executar
 * uma acção protegida.
 *
 * IMPLEMENTAÇÃO:
 * - Usa ReactDOM.createPortal para montar directamente no document.body,
 *   garantindo que nenhum elemento pai (transform, filter, overflow, etc.)
 *   interfere com o posicionamento.
 * - Centrado no viewport com position:fixed + inset:0 + flex + items-center
 *   + justify-center — funciona em mobile, tablet e desktop.
 * - Bloqueia o scroll do fundo enquanto está aberto.
 * - Fecha com Escape ou ao clicar no overlay.
 * - Não redirige automaticamente — só ao clicar em "Iniciar sessão" ou
 *   "Criar conta gratuita".
 */
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuthPrompt } from '@/context/AuthPromptContext';
import { useAuth } from '@/context/AuthContext';

interface AuthPromptModalProps {
  onLogin: () => void;
  onRegister: () => void;
}

function AuthPromptModalInner({ onLogin, onRegister }: AuthPromptModalProps) {
  const { isOpen, promptMessage, closeAuthPrompt, onAuthenticatedCallback } = useAuthPrompt();
  const { isAuthenticated } = useAuth();

  // Fechar e invocar callback quando o utilizador autentica com o modal aberto
  useEffect(() => {
    if (isAuthenticated && isOpen) {
      const cb = onAuthenticatedCallback;
      closeAuthPrompt();
      if (cb) setTimeout(() => cb(), 100);
    }
  }, [isAuthenticated, isOpen, closeAuthPrompt, onAuthenticatedCallback]);

  // Fechar com Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') closeAuthPrompt(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, closeAuthPrompt]);

  // Bloquear scroll do fundo enquanto o modal está aberto
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [isOpen]);

  const handleLogin = () => { closeAuthPrompt(); onLogin(); };
  const handleRegister = () => { closeAuthPrompt(); onRegister(); };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay — cobre todo o viewport, bloqueia cliques no fundo */}
          <motion.div
            key="auth-prompt-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9998,
              background: 'rgba(0,0,0,0.55)',
              backdropFilter: 'blur(2px)',
            }}
            onClick={closeAuthPrompt}
            aria-hidden="true"
          />

          {/* Contentor de centrar — position:fixed, inset:0, flex */}
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
              pointerEvents: 'none', // deixa o overlay receber o clique
            }}
          >
            {/* Modal — apenas este recebe pointer events */}
            <motion.div
              key="auth-prompt-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Autenticação necessária"
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              style={{
                width: '100%',
                maxWidth: 420,
                fontFamily: 'Nunito, sans-serif',
                pointerEvents: 'auto',
              }}
              onClick={e => e.stopPropagation()}
            >
              <div
                style={{
                  borderRadius: 24,
                  overflow: 'hidden',
                  boxShadow: '0 24px 64px rgba(0,0,0,0.28)',
                  background: '#FFFFFF',
                }}
              >
                {/* Cabeçalho */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '28px 24px 20px',
                    background: 'linear-gradient(135deg, #E8F4FD 0%, #F0FFF4 100%)',
                  }}
                >
                  {/* Ícone de cadeado */}
                  <div
                    style={{
                      width: 56, height: 56,
                      borderRadius: 16,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: '#1B5E3B',
                      marginBottom: 16,
                    }}
                  >
                    <svg
                      width="26" height="26" viewBox="0 0 24 24"
                      fill="none" stroke="white" strokeWidth="2.2"
                      strokeLinecap="round" strokeLinejoin="round"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>

                  <h2 style={{ fontSize: 18, fontWeight: 900, color: '#1A1A1A', margin: '0 0 6px', textAlign: 'center' }}>
                    Inicia sessão para continuar
                  </h2>
                  <p style={{ fontSize: 14, color: '#6B7280', margin: 0, textAlign: 'center', lineHeight: 1.5 }}>
                    {promptMessage}
                  </p>
                </div>

                {/* Botões */}
                <div style={{ padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <button
                    onClick={handleLogin}
                    style={{
                      width: '100%',
                      padding: '14px 0',
                      borderRadius: 16,
                      border: 'none',
                      background: 'linear-gradient(135deg, #0F4C2A 0%, #1B7A45 100%)',
                      color: 'white',
                      fontSize: 16,
                      fontWeight: 900,
                      fontFamily: 'Nunito, sans-serif',
                      cursor: 'pointer',
                      boxShadow: '0 4px 16px rgba(27,94,59,0.35)',
                      transition: 'transform 0.1s',
                    }}
                    onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.97)')}
                    onMouseUp={e => (e.currentTarget.style.transform = '')}
                    onMouseLeave={e => (e.currentTarget.style.transform = '')}
                  >
                    Iniciar sessão
                  </button>

                  <button
                    onClick={handleRegister}
                    style={{
                      width: '100%',
                      padding: '14px 0',
                      borderRadius: 16,
                      border: '2px solid #1B5E3B',
                      background: 'transparent',
                      color: '#1B5E3B',
                      fontSize: 16,
                      fontWeight: 900,
                      fontFamily: 'Nunito, sans-serif',
                      cursor: 'pointer',
                      transition: 'transform 0.1s',
                    }}
                    onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.97)')}
                    onMouseUp={e => (e.currentTarget.style.transform = '')}
                    onMouseLeave={e => (e.currentTarget.style.transform = '')}
                  >
                    Criar conta gratuita
                  </button>

                  <button
                    onClick={closeAuthPrompt}
                    style={{
                      width: '100%',
                      padding: '12px 0',
                      borderRadius: 16,
                      border: 'none',
                      background: 'transparent',
                      color: '#9CA3AF',
                      fontSize: 14,
                      fontWeight: 700,
                      fontFamily: 'Nunito, sans-serif',
                      cursor: 'pointer',
                    }}
                  >
                    Agora não, continuar a explorar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

export default function AuthPromptModal(props: AuthPromptModalProps) {
  // Portal: monta directamente no document.body, fora de qualquer contexto CSS
  // que possa afetar position:fixed (transform, filter, will-change, etc.)
  if (typeof document === 'undefined') return null;
  return createPortal(<AuthPromptModalInner {...props} />, document.body);
}
