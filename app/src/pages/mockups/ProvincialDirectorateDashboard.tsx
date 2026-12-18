/**
 * 🎨 MOCKUP VISUAL - NÃO FUNCIONAL
 * 
 * Dashboard da Direcção Provincial da Cultura e Turismo
 * 
 * ⚠️ IMPORTANTE:
 * - Este é apenas um mockup visual para demonstração
 * - Usa dados fictícios (não conecta à API)
 * - Não deve ser usado em produção
 * - Requer backend funcional para trabalhar de verdade
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, MapPin, FileText, Calendar, Landmark, 
  History, Plus, Eye, Edit, Trash2, BarChart3,
  CheckCircle, Clock, XCircle, Shield
} from 'lucide-react';

// ⚠️ DADOS FICTÍCIOS PARA DEMONSTRAÇÃO
const MOCK_DIRECTORATE = {
  id: 'demo-directorate-001',
  province: 'inhambane',
  provinceName: 'Inhambane',
  officialName: 'Direcção Provincial da Cultura e Turismo de Inhambane',
  acronym: 'DPCTI',
  logo: null,
  verificationStatus: 'verified',
  responsible: {
    name: 'Maria Santos',
    position: 'Directora Provincial',
    email: 'maria.santos@cultura.gov.mz',
  },
  stats: {
    posts: 12,
    cultureItems: 8,
    events: 5,
    hasHistory: true,
  },
};

const MOCK_RECENT_ITEMS = [
  {
    id: '1',
    type: 'culture',
    title: 'Fortaleza de Nossa Senhora da Conceição',
    status: 'published',
    date: '2024-01-10',
    views: 245,
  },
  {
    id: '2',
    type: 'event',
    title: 'Festival da Cultura de Inhambane 2024',
    status: 'draft',
    date: '2024-01-08',
    views: 0,
  },
  {
    id: '3',
    type: 'history',
    title: 'História de Inhambane',
    status: 'published',
    date: '2024-01-05',
    views: 1203,
  },
];

export default function ProvincialDirectorateDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'content'>('overview');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* ⚠️ Banner de Aviso - Mockup */}
      <div className="bg-amber-500 text-white px-4 py-2 text-center text-sm font-semibold">
        🎨 MOCKUP VISUAL - Dados fictícios para demonstração apenas
      </div>

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo e Nome */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                <Building2 size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-slate-900">
                  {MOCK_DIRECTORATE.acronym}
                </h1>
                <p className="text-xs text-slate-500">{MOCK_DIRECTORATE.provinceName}</p>
              </div>
            </div>

            {/* Status de Verificação */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
              <CheckCircle size={14} className="text-emerald-600" />
              <span className="text-xs font-semibold text-emerald-700">Verificada</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Título e Descrição */}
        <div className="mb-8">
          <h2 className="text-2xl font-black text-slate-900 mb-2">
            Painel de Gestão
          </h2>
          <p className="text-slate-600">
            Gere o património cultural, eventos e história de {MOCK_DIRECTORATE.provinceName}
          </p>
        </div>

        {/* Cards de Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<FileText size={20} />}
            label="Publicações"
            value={MOCK_DIRECTORATE.stats.posts}
            color="blue"
            onClick={() => alert('🎨 Mockup: Iria para lista de publicações')}
          />
          <StatCard
            icon={<Landmark size={20} />}
            label="Património Cultural"
            value={MOCK_DIRECTORATE.stats.cultureItems}
            color="purple"
            onClick={() => alert('🎨 Mockup: Iria para lista de bens culturais')}
          />
          <StatCard
            icon={<Calendar size={20} />}
            label="Eventos"
            value={MOCK_DIRECTORATE.stats.events}
            color="orange"
            onClick={() => alert('🎨 Mockup: Iria para lista de eventos')}
          />
          <StatCard
            icon={<History size={20} />}
            label="História"
            value={MOCK_DIRECTORATE.stats.hasHistory ? '1' : '0'}
            color="emerald"
            onClick={() => alert('🎨 Mockup: Iria para editar história')}
          />
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50">
            <div className="flex">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-3 text-sm font-semibold transition-all ${
                  activeTab === 'overview'
                    ? 'text-emerald-600 border-b-2 border-emerald-600 bg-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Visão Geral
              </button>
              <button
                onClick={() => setActiveTab('content')}
                className={`px-6 py-3 text-sm font-semibold transition-all ${
                  activeTab === 'content'
                    ? 'text-emerald-600 border-b-2 border-emerald-600 bg-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Conteúdos Recentes
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'overview' ? (
              <OverviewTab />
            ) : (
              <ContentTab items={MOCK_RECENT_ITEMS} />
            )}
          </div>
        </div>

        {/* Acções Rápidas */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <QuickAction
            icon={<Landmark size={24} />}
            title="Cadastrar Bem Cultural"
            description="Adicionar novo património à base de dados"
            color="purple"
            onClick={() => alert('🎨 Mockup: Abriria formulário de bem cultural')}
          />
          <QuickAction
            icon={<Calendar size={24} />}
            title="Criar Evento"
            description="Divulgar evento cultural ou turístico"
            color="orange"
            onClick={() => alert('🎨 Mockup: Abriria formulário de evento')}
          />
          <QuickAction
            icon={<History size={24} />}
            title={MOCK_DIRECTORATE.stats.hasHistory ? 'Editar História' : 'Criar História'}
            description={MOCK_DIRECTORATE.stats.hasHistory ? 'Actualizar história da província' : 'Escrever história oficial'}
            color="emerald"
            onClick={() => alert('🎨 Mockup: Abriria editor de história')}
          />
        </div>
      </div>
    </div>
  );
}

// Componente de Card de Estatística
function StatCard({ 
  icon, 
  label, 
  value, 
  color,
  onClick 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: number | string; 
  color: string;
  onClick: () => void;
}) {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
    emerald: 'from-emerald-500 to-emerald-600',
  };

  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] text-left"
    >
      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} flex items-center justify-center mb-3`}>
        <div className="text-white">{icon}</div>
      </div>
      <div className="text-3xl font-black text-slate-900 mb-1">{value}</div>
      <div className="text-sm text-slate-600">{label}</div>
    </button>
  );
}

// Tab de Visão Geral
function OverviewTab() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-4">Informações da Direcção</h3>
        <div className="space-y-3">
          <InfoRow label="Nome Oficial" value={MOCK_DIRECTORATE.officialName} />
          <InfoRow label="Província" value={MOCK_DIRECTORATE.provinceName} />
          <InfoRow label="Responsável" value={MOCK_DIRECTORATE.responsible.name} />
          <InfoRow label="Cargo" value={MOCK_DIRECTORATE.responsible.position} />
          <InfoRow label="Email" value={MOCK_DIRECTORATE.responsible.email} />
        </div>
      </div>

      <div className="pt-6 border-t border-slate-200">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Acesso aos Módulos</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ModuleLink icon={<FileText size={18} />} label="Publicações" badge={MOCK_DIRECTORATE.stats.posts} />
          <ModuleLink icon={<Landmark size={18} />} label="Património Cultural" badge={MOCK_DIRECTORATE.stats.cultureItems} />
          <ModuleLink icon={<Calendar size={18} />} label="Eventos" badge={MOCK_DIRECTORATE.stats.events} />
          <ModuleLink icon={<History size={18} />} label="História da Província" />
          <ModuleLink icon={<BarChart3 size={18} />} label="Estatísticas" />
          <ModuleLink icon={<Shield size={18} />} label="Configurações" />
        </div>
      </div>
    </div>
  );
}

// Tab de Conteúdos Recentes
function ContentTab({ items }: { items: typeof MOCK_RECENT_ITEMS }) {
  return (
    <div>
      <h3 className="text-lg font-bold text-slate-900 mb-4">Conteúdos Recentes</h3>
      <div className="space-y-3">
        {items.map(item => (
          <ContentItem key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}

// Item de Conteúdo
function ContentItem({ item }: { item: typeof MOCK_RECENT_ITEMS[0] }) {
  const typeConfig = {
    culture: { icon: Landmark, label: 'Património', color: 'purple' },
    event: { icon: Calendar, label: 'Evento', color: 'orange' },
    history: { icon: History, label: 'História', color: 'emerald' },
  };

  const config = typeConfig[item.type as keyof typeof typeConfig];
  const Icon = config.icon;

  const statusConfig = {
    published: { label: 'Publicado', color: 'emerald', icon: CheckCircle },
    draft: { label: 'Rascunho', color: 'slate', icon: Clock },
    archived: { label: 'Arquivado', color: 'red', icon: XCircle },
  };

  const status = statusConfig[item.status as keyof typeof statusConfig];
  const StatusIcon = status.icon;

  return (
    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors">
      <div className={`w-10 h-10 rounded-lg bg-${config.color}-100 flex items-center justify-center flex-shrink-0`}>
        <Icon size={18} className={`text-${config.color}-600`} />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="font-semibold text-slate-900 text-sm truncate">{item.title}</h4>
          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold bg-${status.color}-100 text-${status.color}-700 flex items-center gap-1`}>
            <StatusIcon size={12} />
            {status.label}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>{config.label}</span>
          <span>•</span>
          <span>{new Date(item.date).toLocaleDateString('pt-PT')}</span>
          {item.views > 0 && (
            <>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Eye size={12} />
                {item.views} visualizações
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button 
          onClick={() => alert('🎨 Mockup: Abriria visualização')}
          className="p-2 hover:bg-slate-200 rounded-lg transition-colors"
        >
          <Eye size={16} className="text-slate-600" />
        </button>
        <button 
          onClick={() => alert('🎨 Mockup: Abriria editor')}
          className="p-2 hover:bg-slate-200 rounded-lg transition-colors"
        >
          <Edit size={16} className="text-slate-600" />
        </button>
        <button 
          onClick={() => alert('🎨 Mockup: Confirmaria eliminação')}
          className="p-2 hover:bg-red-50 rounded-lg transition-colors"
        >
          <Trash2 size={16} className="text-red-600" />
        </button>
      </div>
    </div>
  );
}

// Componentes Auxiliares
function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-slate-100">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <span className="text-sm text-slate-900">{value}</span>
    </div>
  );
}

function ModuleLink({ icon, label, badge }: { icon: React.ReactNode; label: string; badge?: number }) {
  return (
    <button
      onClick={() => alert(`🎨 Mockup: Iria para ${label}`)}
      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 hover:border-slate-300 transition-all"
    >
      <div className="flex items-center gap-2">
        <div className="text-slate-600">{icon}</div>
        <span className="text-sm font-semibold text-slate-900">{label}</span>
      </div>
      {badge !== undefined && (
        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
          {badge}
        </span>
      )}
    </button>
  );
}

function QuickAction({ 
  icon, 
  title, 
  description, 
  color,
  onClick 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string; 
  color: string;
  onClick: () => void;
}) {
  const colorClasses = {
    purple: 'from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700',
    orange: 'from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700',
    emerald: 'from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700',
  };

  return (
    <button
      onClick={onClick}
      className={`p-6 rounded-xl bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} text-white text-left shadow-lg hover:shadow-xl transition-all hover:scale-[1.02]`}
    >
      <div className="mb-3">{icon}</div>
      <h3 className="text-lg font-bold mb-1">{title}</h3>
      <p className="text-sm text-white/80">{description}</p>
    </button>
  );
}
