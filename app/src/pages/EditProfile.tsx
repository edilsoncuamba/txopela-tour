/**
 * EditProfile.tsx — Edição de perfil premium por tipo de utilizador.
 *
 * Perfis suportados:
 *   tourist → name, phone, dateOfBirth, bio + avatar
 *     Endpoint de gravação: PUT /api/users/me/ (UserUpdateRequest)
 *     Endpoint de avatar:   POST /api/users/upload-avatar/ (campo: file)
 *
 *   local_business → dados comerciais do local associado
 *     Carregamento: GET /api/users/me/locals/ (primeiro local do owner)
 *     Endpoint de gravação: PATCH /api/locals/{id}/ (LocalWriteRequest — campos planos)
 *     Endpoint de avatar:   POST /api/users/upload-avatar/ (campo: file)
 *
 * Regras:
 *  - Identifica o perfil via user.role (vem do AuthContext).
 *  - Carrega dados reais da API — nunca mocks.
 *  - Campos sem suporte de actualização são apresentados como só-leitura.
 *  - As alterações persistem após actualizar a página (guardar na API).
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, Mail, Camera, Save,
  CheckCircle, AlertCircle, Loader2, Lock, Shield,
  Globe, Phone, MessageCircle, MapPin, Store,
  Building2, Tag, User, FileText, Compass,
  Calendar, AtSign,
} from 'lucide-react';
import { usersApi, authApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import ChangePassword from './ChangePassword';
import { useScrollTop } from '@/hooks/useScrollTop';

// ── Paleta ────────────────────────────────────────────────────────────────────
const BRAND      = '#1B5E3B';
const BRAND_LIGHT= '#EEF7F0';
const BLUE       = '#0077B6';
const BLUE_LIGHT = '#EFF6FF';
const ORANGE     = '#EA580C';
const ORANGE_LIGHT = '#FFF7ED';
const BG         = '#F4F6F8';
const WHITE      = '#FFFFFF';
const GRAY_50    = '#F9FAFB';
const GRAY_100   = '#F3F4F6';
const GRAY_200   = '#E5E7EB';
const GRAY_300   = '#D1D5DB';
const GRAY_400   = '#9CA3AF';
const GRAY_500   = '#6B7280';
const GRAY_600   = '#4B5563';
const GRAY_900   = '#111827';

// ── Tipos locais ──────────────────────────────────────────────────────────────
interface PersonalForm {
  name: string;
  phone: string;
  bio: string;
  dateOfBirth: string;
  language: string;
}

interface BusinessForm {
  businessName: string;
  businessCategory: string;
  businessDescription: string;
  businessPhone: string;
  businessWhatsapp: string;
  businessEmail: string;
  businessWebsite: string;
  businessAddress: string;
  latitude: string;
  longitude: string;
  businessFoundedDate: string;
}

interface EditProfileProps {
  onBack: () => void;
}

// ── Categorias ────────────────────────────────────────────────────────────────
const CATEGORY_LABELS: Record<string, string> = {
  restaurant: 'Restaurante / Alimentação',
  hotel:      'Hotel / Alojamento',
  attraction: 'Atracção turística',
  shop:       'Loja / Comércio',
  service:    'Serviço geral',
  beach:      'Praia / Litoral',
  nature:     'Natureza / Ecoturismo',
  culture:    'Cultura / Património',
  adventure:  'Aventura / Desporto',
  nightlife:  'Vida nocturna',
};

const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));

// ── Helpers ───────────────────────────────────────────────────────────────────
function isBusiness(role?: string | null) {
  return role === 'local_business' || role === 'business';
}

// ── Componentes de formulário ─────────────────────────────────────────────────

/** Label de campo com tipografia premium */
function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold mb-1.5 text-left tracking-wide"
      style={{ color: GRAY_500 }}>
      {children}
      {required && <span style={{ color: '#EF4444', marginLeft: 2 }}>*</span>}
    </label>
  );
}

/** Campo só-leitura — apresentação discreta */
function ReadonlyField({
  label, value, icon,
}: { label: string; value?: string; icon?: React.ReactNode }) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div
        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl"
        style={{
          background: GRAY_100,
          border: `1px solid ${GRAY_200}`,
        }}
      >
        {icon && (
          <span style={{ color: GRAY_400, flexShrink: 0, display: 'flex' }}>{icon}</span>
        )}
        <span className="text-sm truncate" style={{ color: GRAY_400 }}>
          {value || '—'}
        </span>
        <span className="ml-auto flex-shrink-0">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
            stroke={GRAY_300} strokeWidth="2.5">
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
        </span>
      </div>
    </div>
  );
}

/** Campo editável com ícone e estados de foco */
function EditField({
  label, value, onChange, type = 'text', placeholder, icon, accent = BLUE, required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  icon?: React.ReactNode;
  accent?: string;
  required?: boolean;
}) {
  return (
    <div>
      <FieldLabel required={required}>{label}</FieldLabel>
      <div className="relative">
        {icon && (
          <span
            className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: GRAY_400, display: 'flex' }}
          >
            {icon}
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border text-sm outline-none transition-all"
          style={{
            paddingTop: '0.625rem',
            paddingBottom: '0.625rem',
            paddingLeft: icon ? '2.625rem' : '0.875rem',
            paddingRight: '0.875rem',
            borderColor: GRAY_200,
            background: WHITE,
            fontFamily: 'Nunito, sans-serif',
            color: GRAY_900,
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
          }}
          onFocus={e => {
            e.target.style.borderColor = accent;
            e.target.style.boxShadow = `0 0 0 3px ${accent}1A, 0 1px 2px rgba(0,0,0,0.04)`;
          }}
          onBlur={e => {
            e.target.style.borderColor = GRAY_200;
            e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.04)';
          }}
        />
      </div>
    </div>
  );
}

/** Textarea com ícone e estados de foco */
function EditTextarea({
  label, value, onChange, placeholder, rows = 3, accent = BLUE, icon,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  accent?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div className="relative">
        {icon && (
          <span
            className="absolute left-3.5 top-3 pointer-events-none"
            style={{ color: GRAY_400, display: 'flex' }}
          >
            {icon}
          </span>
        )}
        <textarea
          rows={rows}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border text-sm outline-none resize-none transition-all"
          style={{
            paddingTop: '0.625rem',
            paddingBottom: '0.625rem',
            paddingLeft: icon ? '2.625rem' : '0.875rem',
            paddingRight: '0.875rem',
            borderColor: GRAY_200,
            background: WHITE,
            fontFamily: 'Nunito, sans-serif',
            color: GRAY_900,
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
          }}
          onFocus={e => {
            e.target.style.borderColor = accent;
            e.target.style.boxShadow = `0 0 0 3px ${accent}1A, 0 1px 2px rgba(0,0,0,0.04)`;
          }}
          onBlur={e => {
            e.target.style.borderColor = GRAY_200;
            e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.04)';
          }}
        />
      </div>
    </div>
  );
}

/** Select de categoria */
function CategorySelect({
  value, onChange, accent = BLUE,
}: {
  value: string;
  onChange: (v: string) => void;
  accent?: string;
}) {
  return (
    <div>
      <FieldLabel>Categoria</FieldLabel>
      <div className="relative">
        <span
          className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: GRAY_400, display: 'flex' }}
        >
          <Tag size={14} />
        </span>
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full rounded-xl border text-sm outline-none appearance-none transition-all"
          style={{
            paddingTop: '0.625rem',
            paddingBottom: '0.625rem',
            paddingLeft: '2.625rem',
            paddingRight: '2.25rem',
            borderColor: GRAY_200,
            background: WHITE,
            fontFamily: 'Nunito, sans-serif',
            color: value ? GRAY_900 : GRAY_400,
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
          }}
          onFocus={e => {
            (e.target as HTMLSelectElement).style.borderColor = accent;
            (e.target as HTMLSelectElement).style.boxShadow =
              `0 0 0 3px ${accent}1A, 0 1px 2px rgba(0,0,0,0.04)`;
          }}
          onBlur={e => {
            (e.target as HTMLSelectElement).style.borderColor = GRAY_200;
            (e.target as HTMLSelectElement).style.boxShadow = '0 1px 2px rgba(0,0,0,0.04)';
          }}
        >
          <option value="">Seleccionar categoria…</option>
          {CATEGORY_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <span
          className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: GRAY_400 }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </div>
    </div>
  );
}

/** Cabeçalho de secção dentro do cartão */
function SectionHeader({
  icon, title, accent,
}: { icon: React.ReactNode; title: string; accent: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-3 pb-2.5"
      style={{ borderBottom: `1px solid ${GRAY_100}` }}>
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: `${accent}14` }}
      >
        <span style={{ color: accent, display: 'flex' }}>{icon}</span>
      </div>
      <h3 className="text-sm font-bold" style={{ color: GRAY_900 }}>{title}</h3>
    </div>
  );
}

/** Cartão de secção reutilizável */
function SectionCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`bg-white rounded-2xl p-4 ${className}`}
      style={{
        border: `1px solid ${GRAY_200}`,
        boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
      }}
    >
      {children}
    </div>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────
export default function EditProfile({ onBack }: EditProfileProps) {
  console.log('[EditProfile] ===== COMPONENTE MONTADO =====');
  
  useScrollTop();
  const { user, updateUser } = useAuth();
  
  console.log('[EditProfile] user do AuthContext:', user);

  const [loading, setLoading]                   = useState(true);
  const [saving, setSaving]                     = useState(false);
  const [uploadingAvatar, setUploadingAvatar]   = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  const [profileData, setProfileData] = useState<any>(null);
  const [toast, setToast]             = useState<{ msg: string; ok: boolean } | null>(null);

  const [personalForm, setPersonalForm] = useState<PersonalForm>({
    name: '', phone: '', bio: '', dateOfBirth: '', language: 'pt',
  });

  const [businessForm, setBusinessForm] = useState<BusinessForm>({
    businessName: '', businessCategory: '', businessDescription: '',
    businessPhone: '', businessWhatsapp: '', businessEmail: '',
    businessWebsite: '', businessAddress: '', latitude: '', longitude: '',
    businessFoundedDate: '',
  });

  const role   = user?.type ?? user?.role ?? '';
  const isBiz  = isBusiness(role);
  const accent = isBiz ? ORANGE : BLUE;

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4000);
  };

  // ── Carregar dados da API ─────────────────────────────────────────────────
  useEffect(() => { 
    console.log('[EditProfile] useEffect chamado - iniciando loadProfile');
    loadProfile(); 
  }, []);

  const loadProfile = async () => {
    console.log('[EditProfile] loadProfile iniciado');
    setLoading(true);
    try {
      // ── Chamada única: GET /api/users/me/ retorna TODOS os dados ──
      console.log('[EditProfile] Fazendo request GET /api/users/me/');
      const res = await usersApi.getProfile();
      
      console.log('[EditProfile] Resposta recebida:', res);

      if (!res.data) {
        console.error('[EditProfile] res.data é undefined/null');
        showToast('Não foi possível carregar o perfil.', false);
        setLoading(false);
        return;
      }

      // Extrair user do envelope de resposta
      const profile = res.data.user ?? res.data;
      
      console.log('[EditProfile] Profile extraído:', profile);
      
      if (!profile) {
        console.error('[EditProfile] profile é undefined/null');
        showToast('Dados do perfil não encontrados.', false);
        setLoading(false);
        return;
      }

      console.log('[EditProfile] Dados carregados:', profile);
      console.log('[EditProfile] profile.type:', profile.type);
      console.log('[EditProfile] user?.role:', user?.role);
      console.table({
        'profile.type': profile.type,
        'profile.business_name': profile.business_name,
        'profile.business_category': profile.business_category,
        'profile.email': profile.email,
        'user.role': user?.role,
      });
      
      setProfileData(profile);

      if (isBusiness(profile.type ?? user?.role)) {
        console.log('[EditProfile] É conta BUSINESS - carregando campos business');
        // ── Negócio: usar campos business_ do User ──────────────────────────
        setBusinessForm({
          businessName:        profile.business_name ?? '',
          businessCategory:    profile.business_category ?? '',
          businessDescription: profile.business_description ?? '',
          businessPhone:       profile.business_phone ?? '',
          businessWhatsapp:    profile.business_whatsapp ?? '',
          businessEmail:       profile.email ?? '',
          businessWebsite:     profile.business_website ?? '',
          businessAddress:     profile.business_address ?? '',
          latitude:            profile.latitude ? String(profile.latitude) : '',
          longitude:           profile.longitude ? String(profile.longitude) : '',
          businessFoundedDate: profile.business_founded_date 
            ? String(profile.business_founded_date).split('T')[0] 
            : '',
        });
        console.log('[EditProfile] businessForm preenchido:', {
          businessName: profile.business_name,
          businessCategory: profile.business_category,
          businessDescription: profile.business_description,
        });
      } else {
        // ── Turista ──────────────────────────────────────────────────────────
        const dob = profile.date_of_birth 
          ? String(profile.date_of_birth).split('T')[0] 
          : '';
        setPersonalForm({
          name:        profile.name ?? '',
          phone:       profile.phone ?? '',
          bio:         profile.bio ?? '',
          dateOfBirth: dob,
          language:    profile.language ?? 'pt',
        });
      }
    } catch (err) {
      console.error('[EditProfile] Erro ao carregar:', err);
      showToast('Erro ao carregar dados do perfil.', false);
    } finally {
      setLoading(false);
    }
  };

  // ── Guardar perfil pessoal ────────────────────────────────────────────────
  const savePersonal = async () => {
    if (!personalForm.name.trim()) {
      showToast('O nome completo é obrigatório.', false);
      return;
    }
    setSaving(true);
    try {
      // ── 1. Guardar name, phone, dateOfBirth, bio via PUT /api/users/me/ ──
      const payload: Record<string, any> = {
        name:  personalForm.name.trim(),
        phone: personalForm.phone.trim() || undefined,
        bio:   personalForm.bio.trim()   || undefined,
      };
      if (personalForm.dateOfBirth) payload.dateOfBirth = personalForm.dateOfBirth;

      const res = await usersApi.updateProfile(payload);
      if (res.error) {
        showToast(typeof res.error === 'string' ? res.error : 'Erro ao guardar.', false);
        return;
      }

      // ── 2. Guardar language via PATCH /api/auth/me/ (se diferente) ──────
      const originalLang = profileData?.language ?? 'pt';
      if (personalForm.language && personalForm.language !== originalLang) {
        const langRes = await authApi.patchMe({ language: personalForm.language as any });
        if (langRes.error) {
          showToast('Perfil guardado, mas erro ao actualizar o idioma.', false);
        }
      }

      const updated = res.data?.user ?? res.data;
      if (updated) {
        setProfileData((prev: any) => ({
          ...prev,
          ...updated,
          language: personalForm.language,
        }));
        await updateUser({
          name: updated.name || updated.username,
          phone: updated.phone,
          bio: updated.bio,
          dateOfBirth: updated.dateOfBirth,
        } as any);
      }
      showToast('Perfil actualizado com sucesso!');
    } catch {
      showToast('Erro inesperado ao guardar.', false);
    } finally {
      setSaving(false);
    }
  };

  // ── Guardar dados comerciais ──────────────────────────────────────────────
  const saveBusiness = async () => {
    if (!businessForm.businessName.trim()) {
      showToast('O nome do negócio é obrigatório.', false);
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, any> = {
        businessName:        businessForm.businessName.trim(),
        businessDescription: businessForm.businessDescription.trim() || undefined,
        businessCategory:    businessForm.businessCategory || undefined,
        businessPhone:       businessForm.businessPhone.trim()       || undefined,
        businessWhatsapp:    businessForm.businessWhatsapp.trim()   || undefined,
        businessWebsite:     businessForm.businessWebsite.trim()    || undefined,
        businessAddress:     businessForm.businessAddress.trim()    || undefined,
        latitude:            businessForm.latitude ? parseFloat(businessForm.latitude) : undefined,
        longitude:           businessForm.longitude ? parseFloat(businessForm.longitude) : undefined,
        businessFoundedDate: businessForm.businessFoundedDate || undefined,
      };
      Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);

      console.log('[EditProfile] Payload enviado (camelCase):', payload);

      const res = await usersApi.updateProfile(payload);
      
      console.log('[EditProfile] Resposta do backend:', res);

      if (res.error) {
        console.error('[EditProfile] Erro do backend:', res.error);
        showToast(typeof res.error === 'string' ? res.error : 'Erro ao guardar.', false);
        return;
      }
      
      const updated = res.data?.user ?? res.data;
      console.log('[EditProfile] Dados atualizados recebidos:', updated);
      
      if (updated) {
        setProfileData((prev: any) => ({ ...prev, ...updated }));
        
        // Atualizar businessForm com os dados retornados
        setBusinessForm({
          businessName:        updated.business_name ?? '',
          businessCategory:    updated.business_category ?? '',
          businessDescription: updated.business_description ?? '',
          businessPhone:       updated.business_phone ?? '',
          businessWhatsapp:    updated.business_whatsapp ?? '',
          businessEmail:       updated.email ?? '',
          businessWebsite:     updated.business_website ?? '',
          businessAddress:     updated.business_address ?? '',
          latitude:            updated.latitude ? String(updated.latitude) : '',
          longitude:           updated.longitude ? String(updated.longitude) : '',
          businessFoundedDate: updated.business_founded_date 
            ? String(updated.business_founded_date).split('T')[0] 
            : '',
        });
        
        await updateUser({
          ...updated,
          businessName: updated.business_name,
        } as any);
      }
      showToast('Dados do negócio actualizados com sucesso!');
    } catch (err) {
      console.error('[EditProfile] Erro ao guardar:', err);
      showToast('Erro inesperado ao guardar.', false);
    } finally {
      setSaving(false);
    }
  };

  // ── Upload de avatar ──────────────────────────────────────────────────────
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { showToast('Selecciona uma imagem válida.', false); return; }
    if (file.size > 5 * 1024 * 1024)    { showToast('A imagem é muito grande (máx. 5 MB).', false); return; }

    setUploadingAvatar(true);
    try {
      const res = await usersApi.uploadAvatar(file);
      const avatarUrl = res.data?.avatarUrl;
      if (avatarUrl) {
        setProfileData((prev: any) => ({ ...prev, avatar: avatarUrl }));
        await updateUser({ avatar: avatarUrl } as any);
        showToast('Foto actualizada com sucesso!');
      } else {
        showToast(res.error ?? 'Erro ao enviar a foto.', false);
      }
    } catch {
      showToast('Erro ao enviar a foto.', false);
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  // ── ChangePassword ────────────────────────────────────────────────────────
  if (showChangePassword) {
    return <ChangePassword onBack={() => setShowChangePassword(false)} />;
  }

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: BG }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: `${accent}14` }}>
            <Loader2 size={20} color={accent} className="animate-spin" />
          </div>
          <p className="text-sm font-semibold" style={{ color: GRAY_500 }}>
            A carregar perfil…
          </p>
        </div>
      </div>
    );
  }

  // ── Valores derivados ─────────────────────────────────────────────────────
  const avatarSrc     = profileData?.avatar ?? null;
  const displayName   = isBiz
    ? (businessForm.businessName || profileData?.name || 'Negócio')
    : (personalForm.name || profileData?.name || 'Utilizador');
  const avatarInitial = displayName.charAt(0).toUpperCase();
  const displayEmail  = profileData?.email ?? user?.email ?? '—';

  const roleLabel = isBiz
    ? 'Negócio'
    : 'Turista';

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen pb-6" style={{ background: BG, fontFamily: 'Nunito, sans-serif' }}>

      {/* ── Toast ──────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl"
            style={{
              background: toast.ok ? '#F0FDF4' : '#FEF2F2',
              border: `1px solid ${toast.ok ? '#BBF7D0' : '#FECACA'}`,
              color: toast.ok ? '#166534' : '#991B1B',
              boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
              minWidth: 280,
              maxWidth: 'calc(100vw - 2.5rem)',
            }}
          >
            {toast.ok
              ? <CheckCircle size={16} style={{ flexShrink: 0 }} />
              : <AlertCircle size={16} style={{ flexShrink: 0 }} />}
            <span className="text-sm font-semibold">{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Cabeçalho ──────────────────────────────────────────────────────── */}
      <div
        className="sticky top-0 z-10 px-4 border-b"
        style={{
          background: WHITE,
          borderColor: GRAY_100,
          boxShadow: '0 1px 0 rgba(0,0,0,0.06)',
        }}
      >
        <div className="max-w-2xl mx-auto flex items-center gap-3 py-2.5">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onBack}
            className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-colors"
            style={{ background: GRAY_100 }}
          >
            <ChevronLeft size={18} color={GRAY_600} strokeWidth={2.5} />
          </motion.button>

          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold leading-tight" style={{ color: GRAY_900 }}>
              Editar perfil
            </h1>
          </div>
        </div>
      </div>

      {/* ── Conteúdo ───────────────────────────────────────────────────────── */}
      <div className="max-w-2xl mx-auto px-4 pt-4 space-y-3">

        {/* ════════════════════════════════════════════════════════════════════
            CARTÃO DE IDENTIDADE
        ════════════════════════════════════════════════════════════════════ */}
        <SectionCard>
          <div className="flex items-center gap-4">

            {/* Avatar + botão câmara */}
            <div className="relative flex-shrink-0">
              <div
                className="w-16 h-16 rounded-2xl overflow-hidden flex items-center justify-center text-white text-2xl font-black"
                style={{
                  background: isBiz
                    ? 'linear-gradient(135deg, #EA580C 0%, #F97316 100%)'
                    : 'linear-gradient(135deg, #1B5E3B 0%, #2BB5C8 100%)',
                  boxShadow: isBiz
                    ? '0 4px 12px rgba(234,88,12,0.3)'
                    : '0 4px 12px rgba(27,94,59,0.25)',
                }}
              >
                {avatarSrc
                  ? <img src={avatarSrc} alt={displayName} className="w-full h-full object-cover" />
                  : avatarInitial
                }
                {uploadingAvatar && (
                  <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
                    <Loader2 size={18} color="white" className="animate-spin" />
                  </div>
                )}
              </div>

              <label
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-white flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                style={{
                  border: `1.5px solid ${GRAY_200}`,
                  boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
                }}
                title="Alterar foto"
              >
                <Camera size={13} color={GRAY_600} />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                  disabled={uploadingAvatar}
                />
              </label>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="font-bold text-base leading-tight truncate" style={{ color: GRAY_900 }}>
                {displayName}
              </p>
              <span
                className="inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-md"
                style={{
                  background: isBiz ? ORANGE_LIGHT : BLUE_LIGHT,
                  color: isBiz ? ORANGE : BLUE,
                }}
              >
                {roleLabel}
              </span>
            </div>
          </div>


        </SectionCard>

        {/* ════════════════════════════════════════════════════════════════════
            PERFIL PESSOAL — tourist
        ════════════════════════════════════════════════════════════════════ */}
        {!isBiz && (
          <>
            {/* Informações pessoais */}
            <SectionCard>
              <SectionHeader icon={<User size={14} />} title="Informações pessoais" accent={BLUE} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <EditField
                  label="Nome completo"
                  value={personalForm.name}
                  onChange={v => setPersonalForm(p => ({ ...p, name: v }))}
                  placeholder="Ex: Carlos Machava"
                  icon={<User size={14} />}
                  accent={BLUE}
                  required
                />
                <ReadonlyField
                  label="E-mail"
                  value={displayEmail}
                  icon={<Mail size={14} />}
                />
                <div>
                  <FieldLabel>Data de nascimento</FieldLabel>
                  <div className="relative">
                    <span
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{ color: GRAY_400, display: 'flex' }}
                    >
                      <Calendar size={14} />
                    </span>
                    <input
                      type="date"
                      value={personalForm.dateOfBirth}
                      onChange={e => setPersonalForm(p => ({ ...p, dateOfBirth: e.target.value }))}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full rounded-xl border text-sm outline-none transition-all"
                      style={{
                        paddingTop: '0.625rem',
                        paddingBottom: '0.625rem',
                        paddingLeft: '2.625rem',
                        paddingRight: '0.875rem',
                        borderColor: GRAY_200,
                        background: WHITE,
                        fontFamily: 'Nunito, sans-serif',
                        color: personalForm.dateOfBirth ? GRAY_900 : GRAY_400,
                        boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                      }}
                      onFocus={e => {
                        e.target.style.borderColor = BLUE;
                        e.target.style.boxShadow = `0 0 0 3px ${BLUE}1A, 0 1px 2px rgba(0,0,0,0.04)`;
                      }}
                      onBlur={e => {
                        e.target.style.borderColor = GRAY_200;
                        e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.04)';
                      }}
                    />
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* Contactos */}
            <SectionCard>
              <SectionHeader icon={<Phone size={14} />} title="Contactos" accent={BLUE} />
              <EditField
                label="Telefone"
                value={personalForm.phone}
                onChange={v => setPersonalForm(p => ({ ...p, phone: v }))}
                type="tel"
                placeholder="+258 84 000 0000"
                icon={<Phone size={14} />}
                accent={BLUE}
              />
            </SectionCard>

            {/* Sobre mim */}
            <SectionCard>
              <SectionHeader icon={<FileText size={14} />} title="Sobre mim" accent={BLUE} />
              <EditTextarea
                label="Biografia"
                value={personalForm.bio}
                onChange={v => setPersonalForm(p => ({ ...p, bio: v }))}
                placeholder="Conta um pouco sobre ti, os teus interesses e experiências de viagem…"
                rows={3}
                accent={BLUE}
                icon={<FileText size={14} />}
              />
              {/* Idioma */}
              <div className="mt-3">
                <FieldLabel>Idioma</FieldLabel>
                <div className="relative">
                  <span
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: GRAY_400, display: 'flex' }}
                  >
                    <Globe size={14} />
                  </span>
                  <select
                    value={personalForm.language}
                    onChange={e => setPersonalForm(p => ({ ...p, language: e.target.value }))}
                    className="w-full rounded-xl border text-sm outline-none appearance-none transition-all"
                    style={{
                      paddingTop: '0.625rem',
                      paddingBottom: '0.625rem',
                      paddingLeft: '2.625rem',
                      paddingRight: '2.25rem',
                      borderColor: GRAY_200,
                      background: WHITE,
                      fontFamily: 'Nunito, sans-serif',
                      color: GRAY_900,
                      boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                    }}
                    onFocus={e => {
                      (e.target as HTMLSelectElement).style.borderColor = BLUE;
                      (e.target as HTMLSelectElement).style.boxShadow =
                        `0 0 0 3px ${BLUE}1A, 0 1px 2px rgba(0,0,0,0.04)`;
                    }}
                    onBlur={e => {
                      (e.target as HTMLSelectElement).style.borderColor = GRAY_200;
                      (e.target as HTMLSelectElement).style.boxShadow = '0 1px 2px rgba(0,0,0,0.04)';
                    }}
                  >
                    <option value="pt">Português</option>
                    <option value="en">English</option>
                  </select>
                  <span
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: GRAY_400 }}
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2.5">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </span>
                </div>
              </div>
            </SectionCard>

            {/* Segurança */}
            <SectionCard>
              <SectionHeader icon={<Shield size={14} />} title="Segurança da conta" accent={BLUE} />
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-sm font-semibold" style={{ color: GRAY_900 }}>
                    Palavra-passe
                  </p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowChangePassword(true)}
                  className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                  style={{
                    background: BLUE_LIGHT,
                    color: BLUE,
                    border: `1px solid ${BLUE}22`,
                  }}
                >
                  <Lock size={13} />
                  Alterar
                </motion.button>
              </div>
            </SectionCard>

            {/* Barra de acções */}
            <div
              className="flex items-center justify-end gap-3 pt-1 pb-3"
            >
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onBack}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                style={{
                  background: GRAY_100,
                  color: GRAY_600,
                  border: `1px solid ${GRAY_200}`,
                }}
              >
                Cancelar
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={savePersonal}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
                style={{
                  background: saving ? GRAY_400 : BLUE,
                  cursor: saving ? 'not-allowed' : 'pointer',
                  boxShadow: saving ? 'none' : `0 4px 12px ${BLUE}40`,
                  opacity: saving ? 0.75 : 1,
                }}
              >
                {saving
                  ? <Loader2 size={14} className="animate-spin" />
                  : <Save size={14} />
                }
                {saving ? 'A guardar…' : 'Guardar alterações'}
              </motion.button>
            </div>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            PERFIL COMERCIAL — local_business
        ════════════════════════════════════════════════════════════════════ */}
        {isBiz && (
          <>
            {/* Informações comerciais */}
            <SectionCard>
              <SectionHeader icon={<Store size={14} />} title="Informações comerciais" accent={ORANGE} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <EditField
                  label="Nome do negócio"
                  value={businessForm.businessName}
                  onChange={v => setBusinessForm(p => ({ ...p, businessName: v }))}
                  placeholder="Ex: Restaurante Baobab"
                  icon={<Building2 size={14} />}
                  accent={ORANGE}
                  required
                />
                <ReadonlyField
                  label="E-mail comercial"
                  value={displayEmail}
                  icon={<Mail size={14} />}
                />
                <div className="sm:col-span-2">
                  <CategorySelect
                    value={businessForm.businessCategory}
                    onChange={v => setBusinessForm(p => ({ ...p, businessCategory: v }))}
                    accent={ORANGE}
                  />
                </div>
                <div className="sm:col-span-2">
                  <EditTextarea
                    label="Descrição"
                    value={businessForm.businessDescription}
                    onChange={v => setBusinessForm(p => ({ ...p, businessDescription: v }))}
                    placeholder="Descreve o teu negócio ou serviço…"
                    rows={3}
                    accent={ORANGE}
                    icon={<FileText size={14} />}
                  />
                </div>
              </div>
            </SectionCard>

            {/* Contactos comerciais */}
            <SectionCard>
              <SectionHeader icon={<Phone size={14} />} title="Contactos comerciais" accent={ORANGE} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <EditField
                  label="Telefone"
                  value={businessForm.businessPhone}
                  onChange={v => setBusinessForm(p => ({ ...p, businessPhone: v }))}
                  type="tel"
                  placeholder="+258 84 000 0000"
                  icon={<Phone size={14} />}
                  accent={ORANGE}
                />
                <EditField
                  label="WhatsApp"
                  value={businessForm.businessWhatsapp}
                  onChange={v => setBusinessForm(p => ({ ...p, businessWhatsapp: v }))}
                  type="tel"
                  placeholder="+258 84 000 0000"
                  icon={<MessageCircle size={14} />}
                  accent={ORANGE}
                />
                <div className="sm:col-span-2">
                  <EditField
                    label="Website"
                    value={businessForm.businessWebsite}
                    onChange={v => setBusinessForm(p => ({ ...p, businessWebsite: v }))}
                    type="url"
                    placeholder="https://meunegocio.co.mz"
                    icon={<Globe size={14} />}
                    accent={ORANGE}
                  />
                </div>
              </div>
            </SectionCard>

            {/* Localização */}
            <SectionCard>
              <SectionHeader icon={<Compass size={14} />} title="Localização" accent={ORANGE} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <EditField
                    label="Morada"
                    value={businessForm.businessAddress}
                    onChange={v => setBusinessForm(p => ({ ...p, businessAddress: v }))}
                    placeholder="Rua, bairro, cidade…"
                    icon={<MapPin size={14} />}
                    accent={ORANGE}
                  />
                </div>
                <EditField
                  label="Latitude"
                  value={businessForm.latitude}
                  onChange={v => setBusinessForm(p => ({ ...p, latitude: v }))}
                  type="text"
                  placeholder="-25.966667"
                  icon={<AtSign size={14} />}
                  accent={ORANGE}
                />
                <EditField
                  label="Longitude"
                  value={businessForm.longitude}
                  onChange={v => setBusinessForm(p => ({ ...p, longitude: v }))}
                  type="text"
                  placeholder="32.583333"
                  icon={<AtSign size={14} />}
                  accent={ORANGE}
                />
              </div>
            </SectionCard>

            {/* Informação adicional */}
            <SectionCard>
              <SectionHeader icon={<Calendar size={14} />} title="Informação adicional" accent={ORANGE} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <EditField
                  label="Data de fundação"
                  value={businessForm.businessFoundedDate}
                  onChange={v => setBusinessForm(p => ({ ...p, businessFoundedDate: v }))}
                  type="date"
                  icon={<Calendar size={14} />}
                  accent={ORANGE}
                />
              </div>
            </SectionCard>

            {/* Segurança */}
            <SectionCard>
              <SectionHeader icon={<Shield size={14} />} title="Segurança da conta" accent={ORANGE} />
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-sm font-semibold" style={{ color: GRAY_900 }}>
                    Palavra-passe
                  </p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowChangePassword(true)}
                  className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
                  style={{
                    background: ORANGE_LIGHT,
                    color: ORANGE,
                    border: `1px solid ${ORANGE}22`,
                  }}
                >
                  <Lock size={13} />
                  Alterar
                </motion.button>
              </div>
            </SectionCard>

            {/* Barra de acções */}
            <div className="flex items-center justify-end gap-3 pt-1 pb-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onBack}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold"
                style={{
                  background: GRAY_100,
                  color: GRAY_600,
                  border: `1px solid ${GRAY_200}`,
                }}
              >
                Cancelar
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={saveBusiness}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
                style={{
                  background: saving ? GRAY_400 : ORANGE,
                  cursor: saving ? 'not-allowed' : 'pointer',
                  boxShadow: saving ? 'none' : `0 4px 12px ${ORANGE}40`,
                  opacity: saving ? 0.75 : 1,
                }}
              >
                {saving
                  ? <Loader2 size={14} className="animate-spin" />
                  : <Save size={14} />
                }
                {saving ? 'A guardar…' : 'Guardar alterações'}
              </motion.button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
