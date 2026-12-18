/**
 * 🎨 MOCKUP VISUAL - NÃO FUNCIONAL
 * 
 * Cadastro da Direcção Provincial da Cultura e Turismo
 * 
 * ⚠️ IMPORTANTE:
 * - Este é apenas um mockup visual para demonstração
 * - Não envia dados para nenhuma API
 * - Não deve ser usado em produção
 */

import React, { useState } from 'react';
import { Building2, MapPin, User, Phone, Mail, FileText, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';

const PROVINCES = [
  'Niassa', 'Cabo Delgado', 'Nampula', 'Zambézia', 'Tete', 
  'Manica', 'Sofala', 'Inhambane', 'Gaza', 'Maputo Província', 'Maputo Cidade'
];

export default function ProvincialRegisterMockup() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // Dados da Instituição
    province: '',
    acronym: '',
    description: '',
    institutionalEmail: '',
    institutionalPhone: '',
    website: '',
    address: '',
    district: '',
    city: '',
    
    // Responsável
    responsibleName: '',
    responsiblePosition: '',
    responsiblePhone: '',
    
    // Acesso
    accessEmail: '',
    password: '',
    passwordConfirm: '',
    
    // Verificação
    acceptTerms: false,
  });

  const handleSubmit = () => {
    alert('🎨 MOCKUP: Formulário não envia dados de verdade!\n\nEm produção, criaria a conta e redirecionaria para o dashboard.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-slate-50 to-blue-50">
      {/* Banner de Aviso */}
      <div className="bg-amber-500 text-white px-4 py-2 text-center text-sm font-semibold">
        🎨 MOCKUP VISUAL - Formulário não funcional (apenas demonstração)
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg">
            <Building2 size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-2">
            Cadastro Institucional
          </h1>
          <p className="text-slate-600">
            Direcção Provincial da Cultura e Turismo
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          {[1, 2, 3].map(num => (
            <React.Fragment key={num}>
              <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm transition-all ${
                step >= num 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-slate-200 text-slate-500'
              }`}>
                {num}
              </div>
              {num < 3 && (
                <div className={`w-16 h-1 mx-2 transition-all ${
                  step > num ? 'bg-emerald-500' : 'bg-slate-200'
                }`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          {step === 1 && <Step1 formData={formData} setFormData={setFormData} />}
          {step === 2 && <Step2 formData={formData} setFormData={setFormData} />}
          {step === 3 && <Step3 formData={formData} setFormData={setFormData} />}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200">
            {step > 1 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <ArrowLeft size={18} />
                Voltar
              </button>
            ) : (
              <button
                onClick={() => alert('🎨 Mockup: Voltaria para login')}
                className="text-sm text-slate-500 hover:text-slate-700"
              >
                ← Voltar ao Login
              </button>
            )}

            {step < 3 ? (
              <button
                onClick={() => setStep(step + 1)}
                className="flex items-center gap-2 px-8 py-3 rounded-lg font-bold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all"
              >
                Continuar
                <ArrowRight size={18} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!formData.acceptTerms}
                className={`flex items-center gap-2 px-8 py-3 rounded-lg font-bold text-white shadow-lg hover:shadow-xl transition-all ${
                  formData.acceptTerms
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700'
                    : 'bg-slate-300 cursor-not-allowed'
                }`}
              >
                <CheckCircle size={18} />
                Finalizar Cadastro
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Step 1: Dados da Instituição
function Step1({ formData, setFormData }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 mb-1">Dados da Instituição</h2>
        <p className="text-sm text-slate-600">Informações oficiais da Direcção Provincial</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Província *
          </label>
          <select
            value={formData.province}
            onChange={e => setFormData({ ...formData, province: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
          >
            <option value="">Seleccionar província...</option>
            {PROVINCES.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <p className="text-xs text-slate-500 mt-1">
            Cada província só pode ter uma Direcção cadastrada
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Sigla (opcional)
          </label>
          <input
            type="text"
            placeholder="Ex: DPCTI"
            value={formData.acronym}
            onChange={e => setFormData({ ...formData, acronym: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Email Institucional *
          </label>
          <input
            type="email"
            placeholder="dpcti@provincia.gov.mz"
            value={formData.institutionalEmail}
            onChange={e => setFormData({ ...formData, institutionalEmail: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Telefone Institucional *
          </label>
          <input
            type="tel"
            placeholder="+258 ..."
            value={formData.institutionalPhone}
            onChange={e => setFormData({ ...formData, institutionalPhone: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Website (opcional)
          </label>
          <input
            type="url"
            placeholder="https://..."
            value={formData.website}
            onChange={e => setFormData({ ...formData, website: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Descrição Institucional (opcional)
          </label>
          <textarea
            rows={3}
            placeholder="Breve apresentação da Direcção..."
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all resize-none"
          />
        </div>
      </div>
    </div>
  );
}

// Step 2: Localização e Responsável
function Step2({ formData, setFormData }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 mb-1">Localização e Responsável</h2>
        <p className="text-sm text-slate-600">Localização física e responsável pela conta</p>
      </div>

      <div className="space-y-6">
        {/* Localização */}
        <div>
          <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
            <MapPin size={16} />
            Localização da Direcção
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Endereço *
              </label>
              <input
                type="text"
                placeholder="Avenida, número..."
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Distrito
              </label>
              <input
                type="text"
                value={formData.district}
                onChange={e => setFormData({ ...formData, district: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Cidade/Localidade
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={e => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Responsável */}
        <div className="pt-6 border-t border-slate-200">
          <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
            <User size={16} />
            Responsável pela Conta
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Nome Completo *
              </label>
              <input
                type="text"
                placeholder="Nome do responsável"
                value={formData.responsibleName}
                onChange={e => setFormData({ ...formData, responsibleName: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Cargo/Função *
              </label>
              <input
                type="text"
                placeholder="Ex: Director Provincial"
                value={formData.responsiblePosition}
                onChange={e => setFormData({ ...formData, responsiblePosition: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Telefone *
              </label>
              <input
                type="tel"
                placeholder="+258 ..."
                value={formData.responsiblePhone}
                onChange={e => setFormData({ ...formData, responsiblePhone: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Step 3: Credenciais de Acesso
function Step3({ formData, setFormData }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 mb-1">Credenciais de Acesso</h2>
        <p className="text-sm text-slate-600">Criar credenciais para aceder à plataforma</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Email de Acesso *
          </label>
          <input
            type="email"
            placeholder="email@exemplo.com"
            value={formData.accessEmail}
            onChange={e => setFormData({ ...formData, accessEmail: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
          />
          <p className="text-xs text-slate-500 mt-1">
            Email usado para login (pode ser diferente do institucional)
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Palavra-passe *
          </label>
          <input
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={e => setFormData({ ...formData, password: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Confirmar Palavra-passe *
          </label>
          <input
            type="password"
            placeholder="••••••••"
            value={formData.passwordConfirm}
            onChange={e => setFormData({ ...formData, passwordConfirm: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all"
          />
        </div>

        <div className="pt-6 border-t border-slate-200">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <h4 className="text-sm font-bold text-blue-900 mb-2">📋 Verificação Institucional</h4>
            <p className="text-xs text-blue-700">
              Após o cadastro, a sua conta ficará com status <strong>"Pendente de Verificação"</strong>.
              Um administrador irá verificar a documentação e aprovar a conta antes de poder publicar conteúdos.
            </p>
          </div>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.acceptTerms}
              onChange={e => setFormData({ ...formData, acceptTerms: e.target.checked })}
              className="mt-1 w-5 h-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-sm text-slate-700">
              Aceito os <button onClick={() => alert('🎨 Mockup: Abriria termos')} className="text-emerald-600 font-semibold hover:underline">termos de utilização</button> e confirmo que as informações fornecidas são verdadeiras.
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
