/**
 * ProfileSetupScreen — configuração inicial de perfil para Turista.
 *
 * Reutiliza exactamente a mesma lógica, campos, validações e serviços de API
 * do EditProfile existente. A diferença é o contexto de navegação, controlado
 * pela prop `isInitialSetup`:
 *
 *  isInitialSetup=true  → cabeçalho de boas-vindas, botão «Pular por agora»,
 *                          encaminhamento para Home após guardar ou pular.
 *  isInitialSetup=false → comportamento idêntico ao EditProfile (sem pular,
 *                          sem encaminhamento automático para Home).
 *
 * Campos suportados (conforme UserUpdateRequest em openapi-schema-1):
 *   name, phone, dateOfBirth, bio
 *
 * Upload de avatar: POST /api/users/upload-avatar/ campo 'file'
 * (conforme AvatarUploadRequestRequest do OpenAPI)
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, Mail, Camera, Save,
  CheckCircle, AlertCircle, Loader2, SkipForward,
} from 'lucide-react';
import { usersApi } from '@/services/api';
import { useScrollTop } from '@/hooks/useScrollTop';

// ── Cores do design system ────────────────────────────────────────────────────
const BRAND    = '#1B5E3B';
const BLUE     = '#0077B6';
const BG       = '#F5F5F0';
const GRAY_50  = '#F8FAFC';
const GRAY_200 = '#E5E7EB';
const GRAY_400 = '#9CA3AF';
const GRAY_500 = '#6B7280';
const GRAY_700 = '#374151';
const GRAY_900 = '#1A1A1A';

// ── Props ─────────────────────────────────────────────────────────────────────
export interface ProfileSetupScreenProps {
  /** Callback quando o utilizador termina (guardou ou pulou). */
  onDone: () => void;
  /** Callback para voltar (sem header de boas-vindas no EditProfile normal). */
  onBack: () => void;
  /**
   * true  → contexto de configuração inicial (após cadastro):
   *          mostra cabeçalho de boas-vindas + botão «Pular por agora»,
   *          chama onDone após guardar ou pular.
   * false → contexto de edição normal (sem pular, botão «Guardar Alterações»).
   */
  isInitialSetup?: boolean;
  /**
   * Callback executado após guardar com sucesso.
   * No modo isInitialSetup, onDone é chamado automaticamente a seguir.
   */
  onSaveSuccess?: () => void;
}

// ── Formulário ────────────────────────────────────────────────────────────────
interface ProfileForm {
  name: string;
  phone: string;
  bio: string;
  dateOfBirth: string;
}

// ── Componente ────────────────────────────────────────────────────────────────
export default function ProfileSetupScreen({
  onDone,
  onBack,
  isInitialSetup = false,
  onSaveSuccess,
}: ProfileSetupScreenProps) {
  useScrollTop();

  const [loading, setLoading]               = useState(false);
  const [saving, setSaving]                 = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileData, setProfileData]       = useState<any>(null);
  const [toast, setToast]                   = useState<{ msg: string; ok: boolean } | null>(null);
  // Ref para evitar setState após desmontagem do componente
  const mountedRef = useRef(true);
  useEffect(() => { return () => { mountedRef.current = false; }; }, []);

  const [profileForm, setProfileForm] = useState<ProfileForm>({
    name: '', phone: '', bio: '', dateOfBirth: '',
  });

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4000);
  };

  // ── Carregar perfil real da conta criada ────────────────────────────────────
  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await usersApi.getProfile();
      if (res.data) {
        // Suporta envelope { status, code, data } ou resposta directa
        const profile = res.data.user ?? res.data;
        setProfileData(profile);
        setProfileForm({
          // OpenAPI: UserUpdateRequest usa 'name'; backend armazena como 'username'
          name:        profile.name        || profile.username || '',
          phone:       profile.phone       || '',
          bio:         profile.bio         || '',
          dateOfBirth: profile.dateOfBirth
            ? profile.dateOfBirth.split('T')[0]
            : profile.date_of_birth
              ? profile.date_of_birth.split('T')[0]
              : '',
        });
      } else {
        showToast('Não foi possível carregar os dados do perfil.', false);
      }
    } catch {
      showToast('Erro ao carregar perfil.', false);
    } finally {
      setLoading(false);
    }
  };

  // ── Guardar alterações — PUT /api/users/me/ ─────────────────────────────────
  const handleSave = async () => {
    setSaving(true);
    try {
      // Conforme UserUpdateRequest do OpenAPI: name?, phone?, dateOfBirth?, bio?
      const payload: Record<string, string> = {};
      if (profileForm.name.trim())       payload.name        = profileForm.name.trim();
      if (profileForm.phone.trim())      payload.phone       = profileForm.phone.trim();
      if (profileForm.bio.trim())        payload.bio         = profileForm.bio.trim();
      if (profileForm.dateOfBirth)       payload.dateOfBirth = profileForm.dateOfBirth;

      const res = await usersApi.updateProfile(payload);
      if (res.data) {
        const updated = res.data.user ?? res.data;
        setProfileData(updated);
        showToast(
          isInitialSetup
            ? 'Perfil configurado com sucesso!'
            : 'Perfil atualizado com sucesso!',
          true,
        );
        onSaveSuccess?.();
        // No modo de configuração inicial, encaminha para Home após breve pausa
        if (isInitialSetup) {
          setTimeout(() => { if (mountedRef.current) onDone(); }, 800);
        }
      } else if (res.error) {
        showToast(
          typeof res.error === 'string' ? res.error : 'Erro ao actualizar perfil.',
          false,
        );
        // Nunca marcamos como concluído em caso de falha
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao actualizar.', false);
    } finally {
      setSaving(false);
    }
  };

  // ── Pular por agora ─────────────────────────────────────────────────────────
  const handleSkip = () => {
    // Não actualiza dados, não cria nova conta, encaminha directamente para Home
    onDone();
  };

  // ── Upload de avatar — POST /api/users/upload-avatar/ campo 'file' ──────────
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Seleccione uma imagem válida.', false); return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Imagem demasiado grande (máx. 5 MB).', false); return;
    }

    setUploadingAvatar(true);
    try {
      // Conforme AvatarUploadRequestRequest do OpenAPI: campo 'file'
      const res = await usersApi.uploadAvatar(file);
      // Conforme AvatarUploadResponse: { success, avatarUrl }
      const avatarUrl = res.data?.avatarUrl;
      if (avatarUrl) {
        setProfileData((prev: any) => ({ ...prev, avatar: avatarUrl }));
        showToast('Fotografia actualizada com sucesso!', true);
      } else if (res.error) {
        showToast(
          typeof res.error === 'string' ? res.error : 'Erro ao enviar fotografia.',
          false,
        );
      } else {
        showToast('Fotografia enviada, mas sem URL de retorno.', false);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao enviar fotografia.', false);
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  // ── Cabeçalho dinâmico conforme contexto ────────────────────────────────────
  const headerTitle = isInitialSetup ? 'Configurar Perfil' : 'Editar Perfil';
  const headerSubtitle = isInitialSetup
    ? 'Complete as suas informações para uma melhor experiência'
    : undefined;

  // ── Loading inicial ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: BG }}>
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} color={BRAND} className="animate-spin" />
          <p className="text-sm font-semibold" style={{ color: GRAY_500 }}>
            A carregar o seu perfil…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: BG, fontFamily: 'Nunito, sans-serif' }}>

      {/* ── Toast ─────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -60 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-4 rounded-2xl shadow-lg flex items-center gap-3"
            style={{
              background: toast.ok ? '#ECFDF5' : '#FEF2F2',
              border: `1px solid ${toast.ok ? '#D1FAE5' : '#FECACA'}`,
              color: toast.ok ? '#065F46' : '#991B1B',
              minWidth: 300,
            }}
          >
            {toast.ok
              ? <CheckCircle size={18} />
              : <AlertCircle size={18} />}
            <span className="text-sm font-semibold">{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Cabeçalho ─────────────────────────────────────────────────────── */}
      <motion.div
        className="px-4 py-4 flex items-center justify-between border-b border-gray-100 bg-white"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={onBack}
            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
            aria-label="Voltar"
          >
            <ChevronLeft size={24} color={GRAY_900} strokeWidth={2.5} />
          </motion.button>
          <div>
            <h1 className="text-xl font-bold" style={{ color: GRAY_900 }}>
              {headerTitle}
            </h1>
            {headerSubtitle && (
              <p className="text-xs mt-0.5" style={{ color: GRAY_500 }}>
                {headerSubtitle}
              </p>
            )}
          </div>
        </div>

        {/* Botão «Pular por agora» no cabeçalho (apenas modo inicial) */}
        {isInitialSetup && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleSkip}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition-colors"
            style={{ color: GRAY_400, background: 'transparent' }}
          >
            <SkipForward size={15} />
            Pular
          </motion.button>
        )}
      </motion.div>

      {/* ── Banner de boas-vindas (apenas modo inicial) ───────────────────── */}
      {isInitialSetup && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mx-4 mt-4 px-5 py-4 rounded-2xl"
          style={{
            background: `linear-gradient(135deg, ${BRAND}14, ${BLUE}10)`,
            border: `1px solid ${BRAND}22`,
          }}
        >
          <p className="text-sm font-bold" style={{ color: BRAND }}>
            🎉 Conta criada com sucesso!
          </p>
          <p className="text-xs mt-1" style={{ color: GRAY_700 }}>
            Os dados do seu cadastro já estão preenchidos. Pode actualizar
            as informações, adicionar uma fotografia e completar o seu perfil.
          </p>
        </motion.div>
      )}

      {/* ── Conteúdo ──────────────────────────────────────────────────────── */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Coluna esquerda: Avatar ──────────────────────────────────── */}
          <div className="lg:col-span-1">
            <div
              className="bg-white rounded-2xl p-6 shadow-sm"
              style={{ border: `1px solid ${GRAY_200}` }}
            >
              <div className="flex flex-col items-center gap-4">

                {/* Avatar */}
                <div className="relative">
                  <div
                    className="w-32 h-32 rounded-2xl overflow-hidden flex items-center justify-center text-white text-5xl font-black relative"
                    style={{ background: 'linear-gradient(135deg,#1B5E3B,#2BB5C8)' }}
                  >
                    {profileData?.avatar
                      ? (
                        <img
                          src={profileData.avatar}
                          alt={profileData.name || profileData.username || 'avatar'}
                          className="w-full h-full object-cover"
                        />
                      )
                      : (profileData?.name || profileData?.username || 'A').charAt(0).toUpperCase()
                    }
                    {uploadingAvatar && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Loader2 size={24} color="white" className="animate-spin" />
                      </div>
                    )}
                  </div>

                  {/* Botão câmara */}
                  <label
                    className="absolute -bottom-3 -right-3 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg cursor-pointer"
                    style={{ border: `2px solid ${GRAY_200}` }}
                    aria-label="Alterar fotografia de perfil"
                  >
                    <Camera size={18} color={GRAY_700} />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                      disabled={uploadingAvatar}
                    />
                  </label>
                </div>

                {/* Nome + email */}
                <div className="text-center mt-2">
                  <h3 className="text-lg font-black mb-1" style={{ color: GRAY_900 }}>
                    {profileData?.name || profileData?.username || 'Sem nome'}
                  </h3>
                  <div
                    className="flex items-center justify-center gap-1.5 text-sm"
                    style={{ color: GRAY_500 }}
                  >
                    <Mail size={14} />
                    <span className="truncate max-w-[160px]">{profileData?.email}</span>
                  </div>
                </div>

                {/* Dica de fotografia */}
                <p className="text-xs text-center" style={{ color: GRAY_400 }}>
                  Clique no ícone de câmara para adicionar ou alterar a fotografia.
                </p>
              </div>
            </div>
          </div>

          {/* ── Coluna direita: Formulário ───────────────────────────────── */}
          <div className="lg:col-span-2">
            <div
              className="bg-white rounded-2xl p-6 shadow-sm"
              style={{ border: `1px solid ${GRAY_200}` }}
            >
              <h2 className="text-lg font-black mb-6" style={{ color: GRAY_900 }}>
                Informações Pessoais
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">

                {/* Nome */}
                <div>
                  <label
                    className="text-xs font-bold uppercase tracking-wide mb-2 block"
                    style={{ color: GRAY_500 }}
                  >
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="O seu nome completo"
                    className="w-full px-4 py-3 rounded-xl border outline-none text-sm"
                    style={{
                      borderColor: GRAY_200,
                      background: GRAY_50,
                      fontFamily: 'Nunito, sans-serif',
                    }}
                    onFocus={e => {
                      e.target.style.borderColor = BLUE;
                      e.target.style.boxShadow = `0 0 0 3px ${BLUE}18`;
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = GRAY_200;
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                {/* Telefone */}
                <div>
                  <label
                    className="text-xs font-bold uppercase tracking-wide mb-2 block"
                    style={{ color: GRAY_500 }}
                  >
                    Telefone
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))}
                    placeholder="+258 XX XXX XXXX"
                    className="w-full px-4 py-3 rounded-xl border outline-none text-sm"
                    style={{
                      borderColor: GRAY_200,
                      background: GRAY_50,
                      fontFamily: 'Nunito, sans-serif',
                    }}
                    onFocus={e => {
                      e.target.style.borderColor = BLUE;
                      e.target.style.boxShadow = `0 0 0 3px ${BLUE}18`;
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = GRAY_200;
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                {/* Data de Nascimento */}
                <div>
                  <label
                    className="text-xs font-bold uppercase tracking-wide mb-2 block"
                    style={{ color: GRAY_500 }}
                  >
                    Data de Nascimento
                  </label>
                  <input
                    type="date"
                    value={profileForm.dateOfBirth}
                    onChange={e => setProfileForm(p => ({ ...p, dateOfBirth: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border outline-none text-sm"
                    style={{
                      borderColor: GRAY_200,
                      background: GRAY_50,
                      fontFamily: 'Nunito, sans-serif',
                    }}
                    onFocus={e => {
                      e.target.style.borderColor = BLUE;
                      e.target.style.boxShadow = `0 0 0 3px ${BLUE}18`;
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = GRAY_200;
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                {/* Biografia */}
                <div className="md:col-span-2">
                  <label
                    className="text-xs font-bold uppercase tracking-wide mb-2 block"
                    style={{ color: GRAY_500 }}
                  >
                    Biografia
                  </label>
                  <textarea
                    rows={4}
                    value={profileForm.bio}
                    onChange={e => setProfileForm(p => ({ ...p, bio: e.target.value }))}
                    placeholder="Conte um pouco sobre si e as suas experiências de viagem…"
                    className="w-full px-4 py-3 rounded-xl border outline-none text-sm resize-none"
                    style={{
                      borderColor: GRAY_200,
                      background: GRAY_50,
                      fontFamily: 'Nunito, sans-serif',
                    }}
                    onFocus={e => {
                      e.target.style.borderColor = BLUE;
                      e.target.style.boxShadow = `0 0 0 3px ${BLUE}18`;
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = GRAY_200;
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              {/* ── Botões de acção ────────────────────────────────────── */}
              <div className={`flex gap-3 ${isInitialSetup ? 'flex-col sm:flex-row' : 'justify-end'}`}>

                {/* Pular por agora (apenas modo inicial) */}
                {isInitialSetup && (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={handleSkip}
                    className="flex-1 sm:flex-none px-6 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                    style={{
                      border: `1.5px solid ${GRAY_200}`,
                      background: 'white',
                      color: GRAY_500,
                      cursor: 'pointer',
                    }}
                  >
                    <SkipForward size={16} />
                    Pular por agora
                  </motion.button>
                )}

                {/* Guardar */}
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 sm:flex-none px-8 py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2"
                  style={{
                    background: saving
                      ? '#9CA3AF'
                      : `linear-gradient(135deg, ${BRAND}, #2BB5C8)`,
                    cursor: saving ? 'not-allowed' : 'pointer',
                    opacity: saving ? 0.7 : 1,
                  }}
                >
                  {saving
                    ? <Loader2 size={16} className="animate-spin" />
                    : <Save size={16} />
                  }
                  {saving
                    ? 'A guardar…'
                    : isInitialSetup
                      ? 'Guardar e continuar'
                      : 'Guardar Alterações'
                  }
                </motion.button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
