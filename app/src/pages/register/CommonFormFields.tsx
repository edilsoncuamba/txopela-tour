/**
 * CommonFormFields — campos partilhados por todos os formulários de cadastro.
 *
 * Inclui: Nome, E-mail, Senha (+ indicador de força), Confirmar senha,
 *         Telefone, Data, Aceitar termos.
 *
 * Os labels e placeholders são configuráveis para reutilização no BusinessForm
 * com terminologia empresarial.
 */

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  AuthField,
  IconEmail,
  IconLock,
  IconUser,
  IconPhone,
} from '@/components/shared/AuthFieldWrapper';
import {
  passwordStrength,
  STRENGTH_COLORS,
  STRENGTH_LABELS,
} from './registerValidation';
import type { CommonFormData } from './types';

// ── DatePicker Modal (compatível com data de nascimento) ─────────────────────
function DatePickerModal({
  open, onClose, value, onChange, title = 'Data de Nascimento', maxDate,
}: {
  open: boolean;
  onClose: () => void;
  value: string;
  onChange: (v: string) => void;
  title?: string;
  maxDate?: string; // YYYY-MM-DD format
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

  // Verificar se uma data é futura ou ultrapassa maxDate
  const isFutureDate = (day: number) => {
    const dateToCheck = new Date(year, month, day);
    if (maxDate) {
      const [maxY, maxM, maxD] = maxDate.split('-').map(Number);
      const maxDateObj = new Date(maxY, maxM - 1, maxD);
      if (dateToCheck > maxDateObj) return true;
    }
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
    if (isFutureDate(day)) return;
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
              {title}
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
  value, onClick, label = 'Data de nascimento',
}: {
  value: string;
  onClick: () => void;
  label?: string;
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
        {label}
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

interface CommonFormFieldsProps {
  data: Partial<CommonFormData>;
  onChange: (field: keyof CommonFormData, value: string | boolean) => void;
  showPassword: boolean;
  showConfirm: boolean;
  onTogglePassword: () => void;
  onToggleConfirm: () => void;
  /** Referência ao container pai — necessária para o DatePicker posicionar o painel */
  datePickerAnchorRef: React.RefObject<HTMLDivElement | null>;
  /** Rótulo e placeholder do campo Nome */
  nameLabel?: string;
  namePlaceholder?: string;
  /** Rótulo e placeholder do campo E-mail */
  emailLabel?: string;
  emailPlaceholder?: string;
  /** Rótulo e placeholder do campo Telefone */
  phoneLabel?: string;
  phonePlaceholder?: string;
  /** Rótulo e placeholder do campo Data */
  dateLabel?: string;
  datePlaceholder?: string;
  /** Esconder campo confirmar senha */
  hideConfirm?: boolean;
  /** Esconder bloco de aceitar termos (business etapa 1 — termos aparecem na etapa 2) */
  hideTerms?: boolean;
}

export default function CommonFormFields({
  data,
  onChange,
  showPassword,
  showConfirm,
  onTogglePassword,
  onToggleConfirm,
  datePickerAnchorRef,
  nameLabel = 'Nome completo',
  namePlaceholder = 'Ex: Carlos Machava',
  emailLabel = 'E-mail',
  emailPlaceholder = 'exemplo@email.com',
  phoneLabel = 'Telefone',
  phonePlaceholder = '+258 84 000 0000',
  dateLabel = 'Data de nascimento',
  datePlaceholder = 'A tua data de nascimento',
  hideConfirm = false,
  hideTerms = false,
}: CommonFormFieldsProps) {
  const [dateOpen, setDateOpen] = useState(false);
  const strength = passwordStrength(data.password ?? '');

  const StrengthBar = () =>
    (data.password?.length ?? 0) > 0 ? (
      <div className="mt-1.5 flex items-center gap-2">
        <div className="flex gap-1 flex-1">
          {[1, 2, 3, 4].map(i => (
            <div
              key={i}
              className="h-1 flex-1 rounded-full transition-all duration-300"
              style={{
                background: i <= strength ? STRENGTH_COLORS[strength] : 'rgba(255,255,255,0.15)',
              }}
            />
          ))}
        </div>
        <span className="text-[10px] font-semibold" style={{ color: STRENGTH_COLORS[strength] }}>
          {STRENGTH_LABELS[strength]}
        </span>
      </div>
    ) : null;

  const passwordsMismatch = !!(data.confirmPassword && data.password !== data.confirmPassword);

  return (
    <>
      {/* Modal de data */}
      <DatePickerModal
        open={dateOpen}
        onClose={() => setDateOpen(false)}
        value={data.dateOfBirth ?? ''}
        onChange={v => { onChange('dateOfBirth', v); }}
        title="Data de Nascimento"
        maxDate={new Date().toISOString().split('T')[0]}
      />

      <div className="space-y-3">
        {/* Nome */}
        <AuthField
          label={nameLabel}
          icon={<IconUser />}
          type="text"
          placeholder={namePlaceholder}
          value={data.name ?? ''}
          onChange={e => onChange('name', e.target.value)}
          autoComplete="name"
        />

        {/* E-mail */}
        <AuthField
          label={emailLabel}
          icon={<IconEmail />}
          type="email"
          placeholder={emailPlaceholder}
          value={data.email ?? ''}
          onChange={e => onChange('email', e.target.value)}
          autoComplete="email"
        />

        {/* Senha */}
        <AuthField
          label="Senha"
          icon={<IconLock />}
          type={showPassword ? 'text' : 'password'}
          placeholder="Mínimo 8 caracteres"
          value={data.password ?? ''}
          onChange={e => onChange('password', e.target.value)}
          autoComplete="new-password"
          showPassword={showPassword}
          onTogglePassword={onTogglePassword}
          extra={<StrengthBar />}
        />

        {/* Confirmar senha */}
        {!hideConfirm && (
          <AuthField
            label="Confirmar senha"
            icon={<IconLock />}
            type={showConfirm ? 'text' : 'password'}
            placeholder="Repete a senha"
            value={data.confirmPassword ?? ''}
            onChange={e => onChange('confirmPassword', e.target.value)}
            autoComplete="new-password"
            showPassword={showConfirm}
            onTogglePassword={onToggleConfirm}
            invalid={passwordsMismatch}
            error={passwordsMismatch ? 'As senhas não coincidem.' : undefined}
          />
        )}

        {/* Telefone */}
        <AuthField
          label={phoneLabel}
          icon={<IconPhone />}
          type="tel"
          placeholder={phonePlaceholder}
          value={data.phone ?? ''}
          onChange={e => onChange('phone', e.target.value)}
          autoComplete="tel"
        />

        {/* Data - agora com modal igual ao de fundação */}
        <DateTrigger
          value={data.dateOfBirth ?? ''}
          onClick={() => setDateOpen(true)}
          label={dateLabel}
        />

        {/* Termos */}
        {!hideTerms && (
          <div
            className="flex items-start gap-2.5 cursor-pointer select-none pt-1"
            onClick={() => onChange('termsAccepted', !data.termsAccepted)}
            role="checkbox"
            aria-checked={!!data.termsAccepted}
            tabIndex={0}
            onKeyDown={e => (e.key === ' ' || e.key === 'Enter') && onChange('termsAccepted', !data.termsAccepted)}
          >
            <div
              className="w-[17px] h-[17px] rounded flex-shrink-0 flex items-center justify-center mt-0.5 transition-all"
              style={{
                background: data.termsAccepted ? '#1B5E3B' : 'rgba(255,255,255,0.15)',
                border: `2px solid ${data.termsAccepted ? '#1B5E3B' : 'rgba(255,255,255,0.4)'}`,
              }}
            >
              {data.termsAccepted && (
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
        )}
      </div>
    </>
  );
}
