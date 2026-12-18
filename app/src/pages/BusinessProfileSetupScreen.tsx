/**
 * BusinessProfileSetupScreen — configuração inicial de perfil para local_business.
 *
 * Variante comercial da configuração inicial. Utiliza a mesma estrutura visual,
 * os mesmos componentes, as mesmas validações e os mesmos serviços de API
 * do ProfileSetupScreen (e do EditProfile subjacente).
 *
 * Campos editáveis (conforme UserUpdateRequest do OpenAPI — PUT /api/users/me/):
 *   name, phone, dateOfBirth, bio
 *
 * A API não expõe um endpoint separado para actualizar campos de negócio
 * (businessName, businessCategory, etc.) após o registo — esses campos fazem
 * parte exclusivamente do RegisterRequest e não do UserUpdateRequest.
 * Por isso, os dados do negócio fornecidos no cadastro são apresentados como
 * informação de contexto (só de leitura), sem campos fictícios.
 *
 * Upload de avatar/logótipo: POST /api/users/upload-avatar/ campo 'file'
 * (conforme AvatarUploadRequestRequest do OpenAPI).
 *
 * A diferença face ao ProfileSetupScreen é apenas visual/contextual:
 *  - Cabeçalho e cores de tema comercial (laranja/âmbar)
 *  - Painel de resumo do negócio (dados de registo, só leitura)
 *  - Rótulos adaptados ao contexto empresarial
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, Mail, Camera, Save,
  CheckCircle, AlertCircle, Loader2, SkipForward,
  Building2, MapPin, Globe, Phone as PhoneIcon,
} from 'lucide-react';
import { usersApi } from '@/services/api';
import { useScrollTop } from '@/hooks/useScrollTop';

// ── Cores do design system (variante comercial — laranja) ─────────────────────
const ACCENT   = '#EA580C';   // laranja comercial
const ACCENT_L = '#FFF7ED';   // fundo suave laranja
const BRAND    = '#1B5E3B';
const BG       = '#F5F5F0';
const GRAY_50  = '#F8FAFC';
const GRAY_200 = '#E5E7EB';
const GRAY_400 = '#9CA3AF';
const GRAY_500 = '#6B7280';
const GRAY_700 = '#374151';
const GRAY_900 = '#1A1A1A';
const BLUE     = '#0077B6';

// ── Props ─────────────────────────────────────────────────────────────────────
export interface BusinessProfileSetupScreenProps {
  /** Callback quando o utilizador termina (guardou ou pulou). */
  onDone: () => void;
  /** Callback para voltar ao ecrã anterior. */
  onBack: () => void;
  /**
   * true  → contexto de configuração inicial (após cadastro):
   *          cabeçalho de boas-vindas, botão «Pular por agora», encaminha para Home.
   * false → contexto de edição normal (sem pular).
   */
  isInitialSetup?: boolean;
  /** Callback após guardar com sucesso. */
  onSaveSuccess?: () => void;
}

// ── Formulário (campos editáveis via UserUpdateRequest) ───────────────────────
interface ProfileForm {
  name: string;
  phone: string;
  bio: string;
  dateOfBirth: string;
}

// ── Componente ────────────────────────────────────────────────────────────────
export default function BusinessProfileSetupScreen({
  onDone,
  onBack,
  isInitialSetup = false,
  onSaveSuccess,
}: BusinessProfileSetupScreenProps) {
  useScrollTop();

  const [loading, setLoading]                 = useState(false);
  const [saving, setSaving]                   = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileData, setProfileData]         = useState<any>(null);
  const [toast, setToast]                     = useState<{ msg: string; ok: boolean } | null>(null);
  const mountedRef = useRef(true);
  useEffect(() => { return () => { mountedRef.current = false; }; }, []);

  const [profileForm, setProfileForm] = useState<ProfileForm>({
    name: '', phone: '', bio: '', dateOfBirth: '',
  });

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4000);
  };

  // ── Carregar perfil real — GET /api/users/me/ ───────────────────────────────
  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await usersApi.getProfile();
      if (res.data) {
        const profile = res.data.user ?? res.data;
        setProfileData(profile);
        setProfileForm({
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

  // ── Guardar — PUT /api/users/me/ com UserUpdateRequest ─────────────────────
  const handleSave = async () => {
    setSaving(true);
    try {
      // Apenas os campos definidos em UserUpdateRequest (OpenAPI)
      const payload: Record<string, string> = {};
      if (profileForm.name.trim())  payload.name        = profileForm.name.trim();
      if (profileForm.phone.trim()) payload.phone       = profileForm.phone.trim();
      if (profileForm.bio.trim())   payload.bio         = profileForm.bio.trim();
      if (profileForm.dateOfBirth)  payload.dateOfBirth = profileForm.dateOfBirth;

      const res = await usersApi.updateProfile(payload);
      if (res.data) {
        const updated = res.data.user ?? res.data;
        setProfileData(updated);
        showToast(
          isInitialSetup
            ? 'Perfil do negócio configurado com sucesso!'
            : 'Perfil actualizado com sucesso!',
          true,
        );
        onSaveSuccess?.();
        if (isInitialSetup) {
          setTimeout(() => { if (mountedRef.current) onDone(); }, 800);
        }
      } else if (res.error) {
        showToast(
          typeof res.error === 'string' ? res.error : 'Erro ao actualizar perfil.',
          false,
        );
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao actualizar.', false);
    } finally {
      setSaving(false);
    }
  };

  // ── Pular — não actualiza dados, não cria nada, encaminha para Home ─────────
  const handleSkip = () => { onDone(); };

  // ── Upload de avatar/logótipo — POST /api/users/upload-avatar/ campo 'file' ─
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
      const res = await usersApi.uploadAvatar(file);
      const avatarUrl = res.data?.avatarUrl;
      if (avatarUrl) {
        setProfileData((prev: any) => ({ ...prev, avatar: avatarUrl }));
        showToast('Imagem do negócio actualizada!', true);
      } else if (res.error) {
        showToast(typeof res.error === 'string' ? res.error : 'Erro ao enviar imagem.', false);
      } else {
        showToast('Imagem enviada, mas sem URL de retorno.', false);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao enviar imagem.', false);
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  // ── Extrair dados do negócio do perfil (fornecidos no registo, só leitura) ──
  // O GET /api/users/me/ pode devolver campos business* no payload do utilizador.
  // Apresentamos apenas o que estiver realmente disponível — sem inventar dados.
  const biz = profileData?.business ?? profileData?.businessInfo ?? null;
  const bizName        = biz?.name        ?? biz?.businessName        ?? profileData?.businessName        ?? null;
  const bizCategory    = biz?.category    ?? biz?.businessCategory    ?? profileData?.businessCategory    ?? null;
  const bizAddress     = biz?.address     ?? biz?.businessAddress     ?? profileData?.businessAddress     ?? null;
  const bizWebsite     = biz?.website     ?? biz?.businessWebsite     ?? profileData?.businessWebsite     ?? null;
  const bizPhone       = biz?.phone       ?? biz?.businessPhone       ?? profileData?.businessPhone       ?? null;
  const bizDescription = biz?.description ?? biz?.businessDescription ?? profileData?.businessDescription ?? null;
  const hasBizInfo     = bizName || bizCategory || bizAddress || bizWebsite || bizPhone;

  // ── Loading inicial ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: BG }}>
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} color={ACCENT} className="animate-spin" />
          <p className="text-sm font-semibold" style={{ color: GRAY_500 }}>
            A carregar o perfil do negócio…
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
            {toast.ok ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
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
            className="p-1.5 hover:bg-orange-50 rounded-lg transition-colors"
            aria-label="Voltar"
          >
            <ChevronLeft size={24} color={GRAY_900} strokeWidth={2.5} />
          </motion.button>
          <div>
            <h1 className="text-xl font-bold" style={{ color: GRAY_900 }}>
              {isInitialSetup ? 'Configurar Negócio' : 'Editar Perfil'}
            </h1>
            {isInitialSetup && (
              <p className="text-xs mt-0.5" style={{ color: GRAY_500 }}>
                Complete as informações do seu negócio
              </p>
            )}
          </div>
        </div>

        {isInitialSetup && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleSkip}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold"
            style={{ color: GRAY_400 }}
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
            background: ACCENT_L,
            border: `1px solid ${ACCENT}22`,
          }}
        >
          <p className="text-sm font-bold" style={{ color: ACCENT }}>
            🏪 Negócio registado com sucesso!
          </p>
          <p className="text-xs mt-1" style={{ color: GRAY_700 }}>
            Os dados do seu cadastro já estão preenchidos. Complete o perfil do
            responsável e adicione uma imagem para identificar o seu negócio.
          </p>
        </motion.div>
      )}

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">

        {/* ── Painel de dados do negócio (só leitura, se disponíveis) ──────── */}
        {isInitialSetup && hasBizInfo && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white rounded-2xl p-5 shadow-sm"
            style={{ border: `1.5px solid ${ACCENT}22` }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Building2 size={18} color={ACCENT} />
              <h2 className="text-base font-black" style={{ color: GRAY_900 }}>
                Dados do Negócio Registado
              </h2>
            </div>

            <p className="text-xs mb-3 px-3 py-2 rounded-xl" style={{ color: GRAY_500, background: GRAY_50, border: `1px solid ${GRAY_200}` }}>
              Estes dados foram fornecidos durante o registo. Para os actualizar,
              edite o local do negócio através do seu perfil.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bizName && (
                <InfoRow icon={<Building2 size={14} color={ACCENT} />} label="Nome" value={bizName} />
              )}
              {bizCategory && (
                <InfoRow icon={<Building2 size={14} color={ACCENT} />} label="Categoria" value={bizCategory} />
              )}
              {bizAddress && (
                <InfoRow icon={<MapPin size={14} color={ACCENT} />} label="Endereço" value={bizAddress} />
              )}
              {bizPhone && (
                <InfoRow icon={<PhoneIcon size={14} color={ACCENT} />} label="Telefone" value={bizPhone} />
              )}
              {bizWebsite && (
                <InfoRow icon={<Globe size={14} color={ACCENT} />} label="Website" value={bizWebsite} />
              )}
              {bizDescription && (
                <div className="sm:col-span-2">
                  <InfoRow icon={<Building2 size={14} color={ACCENT} />} label="Descrição" value={bizDescription} />
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ── Layout principal: Avatar + Formulário ───────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Coluna esquerda: Imagem do negócio */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm" style={{ border: `1px solid ${GRAY_200}` }}>
              <div className="flex flex-col items-center gap-4">

                {/* Avatar / Logótipo */}
                <div className="relative">
                  <div
                    className="w-32 h-32 rounded-2xl overflow-hidden flex items-center justify-center text-white text-5xl font-black relative"
                    style={{ background: `linear-gradient(135deg, ${ACCENT}, #F97316)` }}
                  >
                    {profileData?.avatar
                      ? (
                        <img
                          src={profileData.avatar}
                          alt={bizName || profileData?.name || 'logo'}
                          className="w-full h-full object-cover"
                        />
                      )
                      : (bizName || profileData?.name || 'N').charAt(0).toUpperCase()
                    }
                    {uploadingAvatar && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Loader2 size={24} color="white" className="animate-spin" />
                      </div>
                    )}
                  </div>

                  <label
                    className="absolute -bottom-3 -right-3 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg cursor-pointer"
                    style={{ border: `2px solid ${GRAY_200}` }}
                    aria-label="Alterar imagem do negócio"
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
                  <div className="flex items-center justify-center gap-1.5 text-sm" style={{ color: GRAY_500 }}>
                    <Mail size={14} />
                    <span className="truncate max-w-[160px]">{profileData?.email}</span>
                  </div>
                </div>

                <p className="text-xs text-center" style={{ color: GRAY_400 }}>
                  Clique no ícone de câmara para adicionar o logótipo ou imagem do negócio.
                </p>
              </div>
            </div>
          </div>

          {/* Coluna direita: Formulário do responsável */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-6 shadow-sm" style={{ border: `1px solid ${GRAY_200}` }}>
              <h2 className="text-lg font-black mb-1" style={{ color: GRAY_900 }}>
                Dados do Responsável
              </h2>
              <p className="text-xs mb-5" style={{ color: GRAY_500 }}>
                Informações pessoais do responsável pelo negócio.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">

                {/* Nome */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wide mb-2 block" style={{ color: GRAY_500 }}>
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="Nome do responsável"
                    className="w-full px-4 py-3 rounded-xl border outline-none text-sm"
                    style={{ borderColor: GRAY_200, background: GRAY_50, fontFamily: 'Nunito, sans-serif' }}
                    onFocus={e => { e.target.style.borderColor = ACCENT; e.target.style.boxShadow = `0 0 0 3px ${ACCENT}18`; }}
                    onBlur={e =>  { e.target.style.borderColor = GRAY_200; e.target.style.boxShadow = 'none'; }}
                  />
                </div>

                {/* Telefone */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wide mb-2 block" style={{ color: GRAY_500 }}>
                    Telefone
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))}
                    placeholder="+258 XX XXX XXXX"
                    className="w-full px-4 py-3 rounded-xl border outline-none text-sm"
                    style={{ borderColor: GRAY_200, background: GRAY_50, fontFamily: 'Nunito, sans-serif' }}
                    onFocus={e => { e.target.style.borderColor = ACCENT; e.target.style.boxShadow = `0 0 0 3px ${ACCENT}18`; }}
                    onBlur={e =>  { e.target.style.borderColor = GRAY_200; e.target.style.boxShadow = 'none'; }}
                  />
                </div>

                {/* Data de Nascimento */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wide mb-2 block" style={{ color: GRAY_500 }}>
                    Data de Nascimento
                  </label>
                  <input
                    type="date"
                    value={profileForm.dateOfBirth}
                    onChange={e => setProfileForm(p => ({ ...p, dateOfBirth: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border outline-none text-sm"
                    style={{ borderColor: GRAY_200, background: GRAY_50, fontFamily: 'Nunito, sans-serif' }}
                    onFocus={e => { e.target.style.borderColor = ACCENT; e.target.style.boxShadow = `0 0 0 3px ${ACCENT}18`; }}
                    onBlur={e =>  { e.target.style.borderColor = GRAY_200; e.target.style.boxShadow = 'none'; }}
                  />
                </div>

                {/* Biografia / Descrição do responsável */}
                <div className="md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wide mb-2 block" style={{ color: GRAY_500 }}>
                    Descrição / Bio do Responsável
                  </label>
                  <textarea
                    rows={4}
                    value={profileForm.bio}
                    onChange={e => setProfileForm(p => ({ ...p, bio: e.target.value }))}
                    placeholder="Apresente-se como responsável pelo negócio…"
                    className="w-full px-4 py-3 rounded-xl border outline-none text-sm resize-none"
                    style={{ borderColor: GRAY_200, background: GRAY_50, fontFamily: 'Nunito, sans-serif' }}
                    onFocus={e => { e.target.style.borderColor = ACCENT; e.target.style.boxShadow = `0 0 0 3px ${ACCENT}18`; }}
                    onBlur={e =>  { e.target.style.borderColor = GRAY_200; e.target.style.boxShadow = 'none'; }}
                  />
                </div>
              </div>

              {/* Botões de acção */}
              <div className={`flex gap-3 ${isInitialSetup ? 'flex-col sm:flex-row' : 'justify-end'}`}>

                {isInitialSetup && (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={handleSkip}
                    className="flex-1 sm:flex-none px-6 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                    style={{ border: `1.5px solid ${GRAY_200}`, background: 'white', color: GRAY_500 }}
                  >
                    <SkipForward size={16} />
                    Pular por agora
                  </motion.button>
                )}

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 sm:flex-none px-8 py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2"
                  style={{
                    background: saving
                      ? '#9CA3AF'
                      : `linear-gradient(135deg, ${ACCENT}, #F97316)`,
                    cursor: saving ? 'not-allowed' : 'pointer',
                    opacity: saving ? 0.7 : 1,
                  }}
                >
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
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

// ── Componente auxiliar: linha de informação só de leitura ────────────────────
function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2 px-3 py-2 rounded-xl" style={{ background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
      <span className="mt-0.5 flex-shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wide" style={{ color: '#9CA3AF' }}>{label}</p>
        <p className="text-sm font-semibold truncate" style={{ color: '#374151' }}>{value}</p>
      </div>
    </div>
  );
}
