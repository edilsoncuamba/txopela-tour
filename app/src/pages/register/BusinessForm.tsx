/**
 * BusinessForm — cadastro de Serviço / Negócio.
 *
 * Etapa 1 — Dados iniciais (businessName, email, password)
 * Etapa 2 — Informações do negócio (categoria, descrição)
 * Etapa 3 — Contactos (website, telefone, whatsapp)
 * Etapa 4 — Localização (mapa, endereço, lat/lng) + Criar conta
 *
 * NOTA: o estado `catOpen` (popup de categoria) vive no BusinessForm,
 * fora das motion.div filhas — assim não é resetado pela AnimatePresence.
 */

import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Store,
  Waves, Landmark, TreePine, Utensils, Hotel,
  Library, ShoppingBasket, Footprints,
  Briefcase, Zap, X, MapPin, Calendar,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import {
  AuthField,
  AuthSubmitButton,
  AuthErrorMessage,
} from '@/components/shared/AuthFieldWrapper';
import CommonFormFields from './CommonFormFields';
import { validateCommonFields } from './registerValidation';
import { BUSINESS_CATEGORIES } from './types';
import type { CommonFormData, BusinessFormData } from './types';
import LocationPicker, { type GeoFields } from '@/components/LocationPicker';

// ── Ícones inline ─────────────────────────────────────────────────────────────
function IconGlobe({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
    </svg>
  );
}
function IconPhone({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8a19.79 19.79 0 01-3.07-8.63A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
    </svg>
  );
}
function IconWhatsApp({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8">
      <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
    </svg>
  );
}
function IconBriefcase({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8">
      <rect x="2" y="7" width="20" height="14" rx="2.5" />
      <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
    </svg>
  );
}

// ── Categorias: ícones e cores ────────────────────────────────────────────────
const CAT_ICONS: Record<string, React.ReactNode> = {
  restaurant: <Utensils  size={20} strokeWidth={1.8} />,
  hotel:      <Hotel     size={20} strokeWidth={1.8} />,
  attraction: <Landmark  size={20} strokeWidth={1.8} />,
  shop:       <ShoppingBasket size={20} strokeWidth={1.8} />,
  service:    <Briefcase size={20} strokeWidth={1.8} />,
  beach:      <Waves     size={20} strokeWidth={1.8} />,
  nature:     <TreePine  size={20} strokeWidth={1.8} />,
  culture:    <Library   size={20} strokeWidth={1.8} />,
  adventure:  <Footprints size={20} strokeWidth={1.8} />,
  nightlife:  <Zap       size={20} strokeWidth={1.8} />,
};
const CAT_COLORS: Record<string, string> = {
  restaurant: '#E05A3A', hotel:     '#F4821F', attraction: '#7B5EA7',
  shop:       '#E67E22', service:   '#0077B6', beach:      '#2BB5C8',
  nature:     '#1B5E3B', culture:   '#9B59B6', adventure:  '#27AE60',
  nightlife:  '#E74C3C',
};

// ── Modal do picker de categorias ─────────────────────────────────────────────
// Recebe `open` e `onClose` do pai — o estado NÃO vive aqui, evitando reset
function CategoryModal({
  open, onClose, value, onChange,
}: {
  open: boolean;
  onClose: () => void;
  value: string;
  onChange: (v: string) => void;
}) {
  const [tempValue, setTempValue] = useState(value);
  
  const handleConfirm = () => {
    if (tempValue) {
      onChange(tempValue);
      onClose();
    }
  };

  if (!open) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-full max-w-md rounded-3xl overflow-hidden"
        style={{
          background: 'white',
          boxShadow: '0 24px 60px rgba(0,0,0,0.3)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100">
          <h3 className="font-bold text-lg" style={{ color: '#1A1A1A' }}>
            Categoria
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <X size={18} color="#6B7280" />
          </button>
        </div>

        {/* Lista de categorias */}
        <div className="px-6 py-4 space-y-2 max-h-[60vh] overflow-y-auto">
          {BUSINESS_CATEGORIES.map(cat => {
            const sel = tempValue === cat.value;
            const color = CAT_COLORS[cat.value] ?? '#6B7280';
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setTempValue(cat.value)}
                className="w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all hover:bg-gray-50"
                style={{
                  borderColor: sel ? color : '#E5E7EB',
                  background: sel ? `${color}08` : 'white',
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: `${color}15`,
                    color,
                  }}
                >
                  {CAT_ICONS[cat.value] ?? <Briefcase size={20} strokeWidth={1.8} />}
                </div>
                <span
                  className="flex-1 text-left text-sm font-semibold"
                  style={{ color: sel ? color : '#1A1A1A' }}
                >
                  {cat.label}
                </span>
                {sel && (
                  <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: color }}>
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="white" strokeWidth="2">
                      <polyline points="1 5 4 8 9 2" />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Botão Confirmar */}
        <div className="px-6 py-4 border-t border-gray-100">
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!tempValue}
            className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{
              background: tempValue ? '#1B5E3B' : '#9CA3AF',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Confirmar
          </button>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

// ── Botão de selecção de categoria ────────────────────────────────────────────
function CategoryTrigger({
  value, onClick,
}: {
  value: string;
  onClick: () => void;
}) {
  const sel = BUSINESS_CATEGORIES.find(c => c.value === value);
  return (
    <div>
      <label className="block text-xs font-semibold mb-1.5 text-left" style={{ color: 'rgba(255,255,255,0.85)' }}>
        Categoria do negócio
      </label>
      <button
        type="button"
        onClick={onClick}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all"
        style={{ background: 'rgba(255,255,255,0.18)', borderColor: 'rgba(255,255,255,0.3)' }}
      >
        {sel ? (
          <>
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: `${CAT_COLORS[sel.value]}25`, color: CAT_COLORS[sel.value] }}
            >
              {CAT_ICONS[sel.value]}
            </div>
            <span className="flex-1 text-sm text-left font-semibold" style={{ color: 'white' }}>
              {sel.label}
            </span>
          </>
        ) : (
          <>
            <div className="w-6 h-6 rounded-lg flex-shrink-0" style={{ background: 'rgba(255,255,255,0.1)' }} />
            <span className="flex-1 text-sm text-left" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Seleccionar categoria…
            </span>
          </>
        )}
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" className="flex-shrink-0 pointer-events-none">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
    </div>
  );
}

// ── DatePicker Modal ───────────────────────────────────────────────────────────
function DatePickerModal({
  open, onClose, value, onChange,
}: {
  open: boolean;
  onClose: () => void;
  value: string;
  onChange: (v: string) => void;
}) {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentDay = today.getDate();

  const [year, setYear] = useState(() => {
    if (value) return parseInt(value.split('-')[0]);
    return currentYear;
  });
  const [month, setMonth] = useState(() => {
    if (value) return parseInt(value.split('-')[1]) - 1;
    return currentMonth;
  });
  const [selectedDate, setSelectedDate] = useState(value);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                     'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  
  // Gerar lista de anos (1900 até ano atual)
  const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => 1900 + i).reverse();

  // Verificar se uma data é futura
  const isFutureDate = (day: number) => {
    if (year > currentYear) return true;
    if (year === currentYear && month > currentMonth) return true;
    if (year === currentYear && month === currentMonth && day > currentDay) return true;
    return false;
  };

  // Verificar se pode avançar mês
  const canGoNextMonth = () => {
    if (year > currentYear) return false;
    if (year === currentYear && month >= currentMonth) return false;
    return true;
  };

  // Verificar se pode avançar ano
  const canGoNextYear = () => {
    return year < currentYear;
  };
  
  const handleDateClick = (day: number) => {
    if (isFutureDate(day)) return; // Não permitir selecionar datas futuras
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
  };

  const handleConfirm = () => {
    if (selectedDate) {
      onChange(selectedDate);
      onClose();
    }
  };

  const handlePrevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const handleNextMonth = () => {
    if (!canGoNextMonth()) return;
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  if (!open) return null;
  
  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-full max-w-sm rounded-3xl overflow-hidden"
        style={{
          background: 'rgba(10,22,14,0.97)',
          backdropFilter: 'blur(28px)',
          border: '1px solid rgba(255,255,255,0.14)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.7)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="px-6 pt-5 pb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base" style={{ color: 'white' }}>
              Data de Fundação
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <X size={18} color="rgba(255,255,255,0.7)" />
            </button>
          </div>

          {/* Navegação mês/ano */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors flex-shrink-0"
            >
              <ChevronLeft size={18} color="white" />
            </button>

            <div className="flex-1 flex items-center justify-center gap-2">
              {/* Mês */}
              <span className="font-bold text-sm" style={{ color: 'white' }}>
                {monthNames[month]}
              </span>
              
              {/* Ano com dropdown */}
              <button
                type="button"
                onClick={() => setShowYearPicker(!showYearPicker)}
                className="font-bold text-sm px-2 py-1 rounded-lg hover:bg-white/10 transition-colors flex items-center gap-1"
                style={{ color: '#34D399' }}
              >
                {year}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              disabled={!canGoNextMonth()}
              className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed flex-shrink-0"
            >
              <ChevronRight size={18} color="white" />
            </button>
          </div>

          {/* Dropdown de anos */}
          <AnimatePresence>
            {showYearPicker && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 overflow-hidden"
              >
                <div 
                  className="max-h-48 overflow-y-auto rounded-xl p-2 space-y-1"
                  style={{ background: 'rgba(255,255,255,0.05)' }}
                >
                  {years.map(y => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => {
                        setYear(y);
                        setShowYearPicker(false);
                        // Se o ano selecionado é o atual e o mês é futuro, ajustar para mês atual
                        if (y === currentYear && month > currentMonth) {
                          setMonth(currentMonth);
                        }
                      }}
                      className="w-full text-center py-2 rounded-lg text-sm font-semibold transition-colors"
                      style={{
                        background: year === y ? 'rgba(27,94,59,0.3)' : 'transparent',
                        color: year === y ? '#34D399' : 'rgba(255,255,255,0.7)',
                      }}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Grid do calendário */}
        <div className="px-6 pb-4">
          {/* Dias da semana */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, i) => (
              <div key={i} className="text-center text-xs font-bold py-2" style={{ color: 'rgba(255,255,255,0.4)' }}>
                {day}
              </div>
            ))}
          </div>

          {/* Dias do mês */}
          <div className="grid grid-cols-7 gap-1">
            {/* Espaços vazios antes do primeiro dia */}
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            
            {/* Dias do mês */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = selectedDate === dateStr;
              const isToday = today.toISOString().split('T')[0] === dateStr;
              const isFuture = isFutureDate(day);
              
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDateClick(day)}
                  disabled={isFuture}
                  className="aspect-square rounded-xl text-sm font-semibold transition-all hover:scale-105 disabled:cursor-not-allowed disabled:hover:scale-100"
                  style={{
                    background: isSelected 
                      ? '#1B5E3B'
                      : isToday 
                      ? 'rgba(27,94,59,0.2)' 
                      : 'rgba(255,255,255,0.05)',
                    color: isFuture
                      ? 'rgba(255,255,255,0.2)'
                      : isSelected 
                      ? 'white' 
                      : isToday 
                      ? '#34D399' 
                      : 'rgba(255,255,255,0.7)',
                    border: isToday && !isSelected ? '1px solid #34D399' : 'none',
                    opacity: isFuture ? 0.3 : 1,
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Botão Confirmar */}
        <div className="px-6 py-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!selectedDate}
            className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{
              background: selectedDate ? '#1B5E3B' : '#6B7280',
            }}
          >
            <Calendar size={16} />
            Confirmar
          </button>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

// ── Botão de selecção de data ──────────────────────────────────────────────────
function DateTrigger({
  value, onClick,
}: {
  value: string;
  onClick: () => void;
}) {
  const formatDate = (dateStr: string) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split('-');
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 
                       'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    return `${day} ${monthNames[parseInt(month) - 1]} ${year}`;
  };

  const formatted = value ? formatDate(value) : null;

  return (
    <div>
      <label className="block text-xs font-semibold mb-1.5 text-left" style={{ color: 'rgba(255,255,255,0.85)' }}>
        Data de fundação
      </label>
      <button
        type="button"
        onClick={onClick}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all"
        style={{ background: 'rgba(255,255,255,0.18)', borderColor: 'rgba(255,255,255,0.3)' }}
      >
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: formatted ? 'rgba(27,94,59,0.25)' : 'rgba(255,255,255,0.1)', color: formatted ? '#34D399' : 'rgba(255,255,255,0.4)' }}
        >
          <Calendar size={14} strokeWidth={2} />
        </div>
        <span className="flex-1 text-sm text-left font-semibold" style={{ color: formatted ? 'white' : 'rgba(255,255,255,0.4)' }}>
          {formatted || 'Seleccionar data…'}
        </span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" className="flex-shrink-0 pointer-events-none">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
    </div>
  );
}

// ── TextareaField ─────────────────────────────────────────────────────────────
function TextareaField({ label, value, onChange, placeholder, rows = 3 }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; rows?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold mb-1.5 text-left" style={{ color: 'rgba(255,255,255,0.85)' }}>
        {label}
      </label>
      <div
        className="px-4 py-3 rounded-xl border transition-all focus-within:border-white focus-within:shadow-[0_0_0_3px_rgba(255,255,255,0.2)]"
        style={{ background: 'rgba(255,255,255,0.18)', borderColor: 'rgba(255,255,255,0.3)' }}
      >
        <textarea
          value={value} onChange={e => onChange(e.target.value)}
          rows={rows} placeholder={placeholder}
          className="auth-input w-full text-sm focus:outline-none resize-none placeholder:text-white/40"
          style={{ color: 'white', background: 'transparent', backgroundColor: 'transparent', boxShadow: 'none', caretColor: 'white', colorScheme: 'dark' as any, border: 'none', outline: 'none' }}
        />
      </div>
    </div>
  );
}

// ── Cabeçalho sem subtítulo ───────────────────────────────────────────────────
function BusinessHeader() {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: 'rgba(234,88,12,0.25)', border: '1.5px solid rgba(251,146,60,0.4)' }}
      >
        <Store size={18} color="#FB923C" strokeWidth={1.8} />
      </div>
      <h2
        className="font-black"
        style={{ fontSize: '1.2rem', color: 'white', letterSpacing: '-0.025em', textShadow: '0 1px 8px rgba(0,0,0,0.3)' }}
      >
        Serviço / Negócio
      </h2>
    </div>
  );
}

// ── Props ─────────────────────────────────────────────────────────────────────
export interface BusinessFormProps {
  commonData: Partial<CommonFormData>;
  businessData: Partial<BusinessFormData>;
  onChangeCommon:  (field: keyof CommonFormData,  value: string | boolean) => void;
  onChangeBusiness:(field: keyof BusinessFormData, value: string) => void;
  showPassword: boolean;
  showConfirm:  boolean;
  onTogglePassword: () => void;
  onToggleConfirm:  () => void;
  onSubmit: () => void;
  onBack:   () => void;
  isLoading: boolean;
  error?: string;
  businessStep: 1 | 2 | 3 | 4;
  onBusinessStepChange: (step: 1 | 2 | 3 | 4) => void;
  step1Error?: string;
  onClearStep1Error: () => void;
}

// ── Componente principal ──────────────────────────────────────────────────────
export default function BusinessForm({
  commonData, businessData,
  onChangeCommon, onChangeBusiness,
  showPassword, showConfirm,
  onTogglePassword, onToggleConfirm,
  onSubmit, onBack,
  isLoading, error,
  businessStep, onBusinessStepChange,
  step1Error, onClearStep1Error,
}: BusinessFormProps) {
  const anchorRef = useRef<HTMLDivElement>(null);

  // ── Estado do popup de categoria elevado para fora das motion.div ──────────
  // Se ficasse dentro da motion.div, o AnimatePresence mode="wait" resetava-o
  // ao desmontar o child anterior antes de montar o novo.
  const [catOpen, setCatOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);

  const handleNextStep1 = () => {
    onClearStep1Error();
    
    // Validar campos obrigatórios da etapa 1 para Business
    const businessName = businessData.businessName?.trim();
    const email = commonData.email?.trim();
    const password = commonData.password?.trim();
    const confirmPassword = commonData.confirmPassword?.trim();
    
    if (!businessName) {
      window.dispatchEvent(new CustomEvent('business-step1-error', { detail: 'Nome do negócio é obrigatório.' }));
      return;
    }
    
    if (!email) {
      window.dispatchEvent(new CustomEvent('business-step1-error', { detail: 'E-mail é obrigatório.' }));
      return;
    }
    
    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      window.dispatchEvent(new CustomEvent('business-step1-error', { detail: 'E-mail inválido.' }));
      return;
    }
    
    if (!password) {
      window.dispatchEvent(new CustomEvent('business-step1-error', { detail: 'Palavra-passe é obrigatória.' }));
      return;
    }
    
    if (password.length < 8) {
      window.dispatchEvent(new CustomEvent('business-step1-error', { detail: 'A palavra-passe deve ter no mínimo 8 caracteres.' }));
      return;
    }
    
    if (!confirmPassword) {
      window.dispatchEvent(new CustomEvent('business-step1-error', { detail: 'Confirmação de palavra-passe é obrigatória.' }));
      return;
    }
    
    if (password !== confirmPassword) {
      window.dispatchEvent(new CustomEvent('business-step1-error', { detail: 'As palavras-passe não coincidem.' }));
      return;
    }
    
    onBusinessStepChange(2);
  };

  // ── Portal do modal de categoria — renderizado fora de qualquer motion.div ─
  // Fica fora do AnimatePresence para não ser desmontado com as etapas
  const catModal = (
    <CategoryModal
      open={catOpen}
      onClose={() => setCatOpen(false)}
      value={businessData.businessCategory ?? ''}
      onChange={v => { onChangeBusiness('businessCategory', v); }}
    />
  );

  const dateModal = (
    <DatePickerModal
      open={dateOpen}
      onClose={() => setDateOpen(false)}
      value={businessData.businessFoundedDate ?? ''}
      onChange={v => { onChangeBusiness('businessFoundedDate', v); }}
    />
  );

  return (
    <>
      {/* Modais — sempre montados, controlados por estados */}
      {catModal}
      {dateModal}

      <AnimatePresence mode="wait">

        {/* ── ETAPA 1: Dados do responsável ────────────────────────────── */}
        {businessStep === 1 && (
          <motion.div key="biz-1"
            initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="mb-3">
              <button type="button" onClick={onBack}
                className="flex items-center gap-1 text-xs font-semibold hover:opacity-70 transition-opacity"
                style={{ color: 'rgba(255,255,255,0.7)' }}>
                <ChevronLeft size={14} /> Tipo de perfil
              </button>
            </div>

            <BusinessHeader />

            <div ref={anchorRef} className="space-y-3">
              {/* Nome do negócio */}
              <AuthField
                label="Nome do negócio"
                icon={<IconBriefcase />}
                type="text"
                placeholder="Ex: Restaurante Baobab"
                value={businessData.businessName ?? ''}
                onChange={e => onChangeBusiness('businessName', e.target.value)}
              />

              {/* E-mail */}
              <AuthField
                label="E-mail"
                icon={
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                }
                type="email"
                placeholder="exemplo@email.com"
                value={commonData.email ?? ''}
                onChange={e => onChangeCommon('email', e.target.value)}
              />

              {/* Senha */}
              <AuthField
                label="Palavra-passe"
                icon={
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0110 0v4"/>
                  </svg>
                }
                type={showPassword ? 'text' : 'password'}
                placeholder="Mínimo 8 caracteres"
                value={commonData.password ?? ''}
                onChange={e => onChangeCommon('password', e.target.value)}
                onTogglePassword={onTogglePassword}
                showPassword={showPassword}
              />

              {/* Confirmar senha */}
              <AuthField
                label="Confirmar palavra-passe"
                icon={
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0110 0v4"/>
                  </svg>
                }
                type={showConfirm ? 'text' : 'password'}
                placeholder="Repita a palavra-passe"
                value={commonData.confirmPassword ?? ''}
                onChange={e => onChangeCommon('confirmPassword', e.target.value)}
                onTogglePassword={onToggleConfirm}
                showPassword={showConfirm}
              />
            </div>

            <AnimatePresence>
              {step1Error && (
                <motion.div key="s1err"
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }} className="mt-3 overflow-hidden">
                  <AuthErrorMessage message={step1Error} />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-4">
              <AuthSubmitButton type="button" onClick={handleNextStep1}>
                <span className="flex items-center justify-center gap-2">
                  Próximo <ChevronRight size={15} />
                </span>
              </AuthSubmitButton>
            </div>
          </motion.div>
        )}

        {/* ── ETAPA 2: Informações do negócio ─────────────────────────── */}
        {businessStep === 2 && (
          <motion.div key="biz-2"
            initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="mb-3">
              <button type="button" onClick={() => onBusinessStepChange(1)}
                className="flex items-center gap-1 text-xs font-semibold hover:opacity-70 transition-opacity"
                style={{ color: 'rgba(255,255,255,0.7)' }}>
                <ChevronLeft size={14} /> Dados iniciais
              </button>
            </div>

            <BusinessHeader />

            <div className="space-y-3">
              {/* Categoria — botão abre modal controlado pelo pai */}
              <CategoryTrigger
                value={businessData.businessCategory ?? ''}
                onClick={() => setCatOpen(true)}
              />

              {/* Data de fundação — botão abre modal de calendário */}
              <DateTrigger
                value={businessData.businessFoundedDate ?? ''}
                onClick={() => setDateOpen(true)}
              />

              {/* Descrição */}
              <TextareaField
                label="Descrição"
                value={businessData.businessDescription ?? ''}
                onChange={v => onChangeBusiness('businessDescription', v)}
                placeholder="Descreve o teu negócio ou serviço…"
                rows={3}
              />

              {/* Termos */}
              <div
                className="flex items-start gap-2.5 cursor-pointer select-none pt-1"
                onClick={() => onChangeCommon('termsAccepted', !commonData.termsAccepted)}
                role="checkbox" aria-checked={!!commonData.termsAccepted} tabIndex={0}
                onKeyDown={e => (e.key === ' ' || e.key === 'Enter') && onChangeCommon('termsAccepted', !commonData.termsAccepted)}
              >
                <div
                  className="w-[17px] h-[17px] rounded flex-shrink-0 flex items-center justify-center mt-0.5 transition-all"
                  style={{ background: commonData.termsAccepted ? '#1B5E3B' : 'rgba(255,255,255,0.15)', border: `2px solid ${commonData.termsAccepted ? '#1B5E3B' : 'rgba(255,255,255,0.4)'}` }}
                >
                  {commonData.termsAccepted && (
                    <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="white" strokeWidth="2">
                      <polyline points="1 4.5 3.5 7 8 2" />
                    </svg>
                  )}
                </div>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.8)' }}>
                  Aceito os{' '}
                  <span className="font-bold" style={{ color: '#7DDCE8' }}>Termos de Uso</span>
                  {' '}e a{' '}
                  <span className="font-bold" style={{ color: '#7DDCE8' }}>Política de Privacidade</span>
                </p>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div key="biz2err"
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }} className="mt-3 overflow-hidden">
                  <AuthErrorMessage message={error} />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-4">
              <AuthSubmitButton type="button" onClick={() => onBusinessStepChange(3)}>
                <span className="flex items-center justify-center gap-2">
                  Próximo <ChevronRight size={15} />
                </span>
              </AuthSubmitButton>
            </div>
          </motion.div>
        )}

        {/* ── ETAPA 3: Contactos ───────────────────────────────────────── */}
        {businessStep === 3 && (
          <motion.div key="biz-3"
            initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="mb-3">
              <button type="button" onClick={() => onBusinessStepChange(2)}
                className="flex items-center gap-1 text-xs font-semibold hover:opacity-70 transition-opacity"
                style={{ color: 'rgba(255,255,255,0.7)' }}>
                <ChevronLeft size={14} /> Informações do negócio
              </button>
            </div>

            <BusinessHeader />

            <div className="space-y-3">
              {/* Contactos em coluna */}
              <AuthField
                label="Website"
                icon={<IconGlobe />}
                type="url"
                placeholder="https://meunegocio.co.mz"
                value={businessData.businessWebsite ?? ''}
                onChange={e => onChangeBusiness('businessWebsite', e.target.value)}
              />
              <AuthField
                label="Telefone"
                icon={<IconPhone />}
                type="tel"
                placeholder="+258 84 000 0000"
                value={businessData.businessPhone ?? ''}
                onChange={e => onChangeBusiness('businessPhone', e.target.value)}
              />
              <AuthField
                label="WhatsApp"
                icon={<IconWhatsApp />}
                type="tel"
                placeholder="+258 84 000 0000"
                value={businessData.businessWhatsapp ?? ''}
                onChange={e => onChangeBusiness('businessWhatsapp', e.target.value)}
              />
            </div>

            <div className="mt-4">
              <AuthSubmitButton type="button" onClick={() => onBusinessStepChange(4)}>
                <span className="flex items-center justify-center gap-2">
                  Próximo <ChevronRight size={15} />
                </span>
              </AuthSubmitButton>
            </div>
          </motion.div>
        )}

        {/* ── ETAPA 4: Localização ─────────────────────────────────────── */}
        {businessStep === 4 && (
          <motion.div key="biz-3"
            initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="mb-3">
              <button type="button" onClick={() => onBusinessStepChange(3)}
                className="flex items-center gap-1 text-xs font-semibold hover:opacity-70 transition-opacity"
                style={{ color: 'rgba(255,255,255,0.7)' }}>
                <ChevronLeft size={14} /> Contactos
              </button>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(27,94,59,0.25)', border: '1.5px solid rgba(52,211,153,0.4)' }}>
                <MapPin size={16} color="#34D399" strokeWidth={1.8} />
              </div>
              <h2 className="font-black" style={{ fontSize: '1.1rem', color: 'white', letterSpacing: '-0.025em' }}>
                Localização do negócio
              </h2>
            </div>

            <div className="rounded-2xl overflow-hidden mb-4"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <LocationPicker
                initialLat={businessData.businessLatitude  || ''}
                initialLng={businessData.businessLongitude || ''}
                onChange={(fields: GeoFields) => {
                  onChangeBusiness('businessLatitude',  fields.lat);
                  onChangeBusiness('businessLongitude', fields.lng);
                  if (fields.address) onChangeBusiness('businessAddress', fields.address);
                }}
                mapHeight={240}
              />
            </div>

            {(businessData.businessLatitude || businessData.businessLongitude) && (
              <div className="flex gap-2 mb-4">
                <div className="flex-1 px-3 py-2.5 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                  <p className="text-[10px] font-semibold mb-0.5" style={{ color: 'rgba(255,255,255,0.5)' }}>Latitude</p>
                  <p className="text-xs font-bold" style={{ color: 'white' }}>{businessData.businessLatitude}</p>
                </div>
                <div className="flex-1 px-3 py-2.5 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                  <p className="text-[10px] font-semibold mb-0.5" style={{ color: 'rgba(255,255,255,0.5)' }}>Longitude</p>
                  <p className="text-xs font-bold" style={{ color: 'white' }}>{businessData.businessLongitude}</p>
                </div>
              </div>
            )}

            <AuthSubmitButton
              type="button" onClick={onSubmit}
              loading={isLoading} loadingText="A criar conta…" disabled={isLoading}
            >
              Criar conta
            </AuthSubmitButton>
          </motion.div>
        )}

      </AnimatePresence>
    </>
  );
}
