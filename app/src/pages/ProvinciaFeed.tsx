import { useState, useEffect, useMemo } from 'react';
import { PLACEHOLDER_IMAGE, assignLocalBadge, extractImages, mapValidLocal } from '@/utils/dataValidation';
import { translateLocalCategory, translateServiceCategory, itemMatchesFilter } from '@/utils/translations';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Filter } from 'lucide-react';
import { IconStar, IconBookmark, CategoryIcon } from '@/components/icons';
import { useTheme } from '@/context/ThemeContext';
import { useSuggest } from '@/hooks/useSuggest';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useShuffle } from '@/context/ShuffleContext';

// ─── Filtros (mesmo padrão de AllDiscoveries e ServicesListing) ───────────────

const CATEGORIES = ['Todos', 'Locais', 'Serviços', 'Cultura'];

const CATEGORY_CONFIG = {
  'Todos': { color: '#1B5E3B', icon: 'todos' },
  'Locais': { color: '#0EA5E9', icon: 'locais' },
  'Serviços': { color: '#F59E0B', icon: 'servicos' },
  'Cultura': { color: '#7C3AED', icon: 'cultura' },
};

const FILTER_CATEGORIES = ['Praias', 'Cultura & História', 'Natureza', 'Aventura', 'Gastronomia', 'Mergulho', 'Ecoturismo'];

const FILTER_COLOR: Record<string, string> = {
  'Praias':             '#2BB5C8',
  'Cultura & História': '#7B5EA7',
  'Natureza':           '#22C55E',
  'Aventura':           '#F4821F',
  'Gastronomia':        '#E05A3A',
  'Mergulho':           '#0EA5E9',
  'Ecoturismo':         '#1B5E3B',
  'Outro':              '#6B7280',
};

function resolveFilterLabel(item: any): string {
  for (const cat of FILTER_CATEGORIES) {
    if (itemMatchesFilter(item, cat)) return cat;
  }
  return 'Outro';
}

// Função para embaralhar array (Fisher-Yates shuffle)
// NOTA: Esta função não deve ser usada directamente.
// Usar useShuffle() do ShuffleContext para embaralhamento por sessão.
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
import DestinationDetail from '@/pages/DestinationDetail';
import ServiceDetail from '@/pages/ServiceDetail';
import HeritageDetail from '@/modules/culture/pages/HeritageDetail';
import { localsApi, servicesApi } from '@/services/api';
import { cultureApi } from '@/modules/culture/api';
import { useScrollTop } from '@/hooks/useScrollTop';

interface ProvinciaFeedProps {
  provincia: string;
  onBack: () => void;
}

interface LocalItem {
  id: string; name: string; category: string; desc: string;
  image: string; rating: number; reviews: number;
  badge: string; badgeBg: string; melhorEpoca?: string;
  lat?: number; lng?: number; endereco?: string;
  // Localização — hierarquia completa (campos adicionais vindos de mapValidLocal)
  distrito?: string;
  administrative_post?: string;
  locality?: string;
  nearby_reference?: string;
  location?: {
    country?: string;
    province?: string;
    district?: string;
    administrative_post?: string;
    locality?: string;
    nearby_reference?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  };
  // Contribuidor — opcional, apenas se vier da API
  contributor?: {
    id?: string;
    name: string;
    avatar?: string;
    type?: string;
  };
  // Informações adicionais — opcionais, apenas se vierem da API
  tipo?: string;
  destaques?: string[];
  images?: string[];
  [key: string]: any; // permite campos extras de mapValidLocal
}

interface ServiceItem {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  rating: number;
  reviews: number;
  province?: string;
  [key: string]: any;
}

interface CultureItem {
  id: string;
  name: string;
  category: string;
  description: string;
  mainImage: string;
  images: string[];
  rating?: number;
  reviewsCount?: number;
  province: string;
  district: string;
  [key: string]: any;
}

type ContentItem = (LocalItem | ServiceItem | CultureItem) & { 
  contentType: 'local' | 'service' | 'heritage';
};// ── SuggestButton — POST/DELETE /api/users/{id}/follow/ (OpenAPI) ────────────
function SuggestButton({ ownerId, currentUserId }: { ownerId: string | undefined | null; currentUserId?: string | null }) {
  const { isSuggested, isLoading, isSelf, toggle, errorMessage } = useSuggest(ownerId ?? null, false, currentUserId);
  if (isSelf) return null;
  return (
    <button
      className="flex items-center gap-0.5 transition-colors"
      style={{ color: isSuggested ? '#1B5E3B' : '#9CA3AF' }}
      onClick={e => { e.stopPropagation(); toggle(); }}
      disabled={isLoading}
      title={errorMessage ?? undefined}
      aria-label={isSuggested ? 'Sugerido' : 'Sugerir perfil do autor'}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
        stroke={isSuggested ? '#1B5E3B' : 'currentColor'} strokeWidth="2"
        style={{ opacity: isLoading ? 0.5 : 1 }}>
        <path d="M22 2L11 13" /><path d="M22 2L15 22 11 13 2 9l20-7z" />
      </svg>
      <span className="text-[9px] font-semibold">
        {isLoading ? 'Sugerindo…' : isSuggested ? 'Sugerido!' : 'Sugerir'}
      </span>
    </button>
  );
}

export default function ProvinciaFeed({
  provincia, onBack }: ProvinciaFeedProps) {
  useScrollTop();
  const { isDark } = useTheme();
  const dm = {
    bg:      isDark ? '#0F1117' : '#F5F5F0',
    surface: isDark ? '#1A1D27' : '#ffffff',
    border:  isDark ? 'rgba(255,255,255,0.07)' : '#F3F4F6',
    text:    isDark ? '#F0F4FF' : '#1A1A1A',
    text2:   isDark ? '#6B7A99' : '#9CA3AF',
    back:    isDark ? '#22263A' : '#F3F4F6',
    skel:    isDark ? '#22263A' : '#E5E7EB',
  };
  const [locais, setLocais] = useState<LocalItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [culture, setCulture] = useState<CultureItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLocal, setSelectedLocal] = useState<LocalItem | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedHeritage, setSelectedHeritage] = useState<CultureItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [showFilters, setShowFilters] = useState(false);
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { getShuffled } = useShuffle();

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        // CORREÇÃO: Carregar TODOS os conteúdos sem limites artificiais
        // Para locais e serviços: carregar todas as páginas se necessário
        // Para cultura: dados locais completos
        
        // === LOCAIS: Carregar todas as páginas (OpenAPI: GET /api/locals/) ===
        const allLocals: any[] = [];
        let localsPage = 1;
        let localsHasMore = true;
        
        while (localsHasMore) {
          const localsRes = await localsApi.list({ 
            page: localsPage, 
            limit: 50, // máximo permitido pelo OpenAPI
            province: provincia 
          });
          
          const localsData: any[] = Array.isArray(localsRes.data) 
            ? localsRes.data 
            : (localsRes.data?.locals ?? localsRes.data?.results ?? []);
          
          allLocals.push(...localsData);
          
          // Verificar se há mais páginas
          const pagination = localsRes.data?.pagination;
          localsHasMore = pagination?.hasNext ?? false;
          localsPage++;
          
          // Segurança: máximo 10 páginas (500 locais)
          if (localsPage > 10) break;
        }
        
        setLocais(
          allLocals
            .map((item: any) => mapValidLocal(item))
            .filter((item): item is LocalItem => item !== null)
        );

        // === SERVIÇOS: Carregar todas as páginas (OpenAPI: GET /api/services/) ===
        const allServices: any[] = [];
        let servicesPage = 1;
        let servicesHasMore = true;
        
        while (servicesHasMore) {
          const servicesRes = await servicesApi.list({ 
            page: servicesPage, 
            limit: 50, // máximo permitido pelo OpenAPI
            province: provincia 
          });
          
          const servicesData: any[] = Array.isArray(servicesRes.data)
            ? servicesRes.data
            : (servicesRes.data?.services ?? servicesRes.data?.results ?? []);
          
          allServices.push(...servicesData);
          
          // Verificar se há mais páginas
          const pagination = servicesRes.data?.pagination;
          servicesHasMore = pagination?.hasNext ?? false;
          servicesPage++;
          
          // Segurança: máximo 10 páginas (500 serviços)
          if (servicesPage > 10) break;
        }
        
        setServices(
          allServices
            .map((item: any) => ({
              id: item.id || item.uuid || `service-${Math.random()}`,
              title: item.title || item.name || 'Sem título',
              category: item.category || 'other',
              categoryPt: translateServiceCategory(item.category),
              description: item.description || item.desc || '',
              image: item.image || item.mainImage || item.images?.[0] || PLACEHOLDER_IMAGE,
              images: item.images || [],
              rating: item.rating || 0,
              reviews: item.reviews || item.reviewsCount || 0,
              province: item.province || provincia,
              contributor: item.contributor || item.owner || item.created_by,
              ...item,
            }))
            .filter((item): item is ServiceItem => !!item.id)
        );

        // === CULTURA: Dados locais completos (sem limite) ===
        const cultureRes = await cultureApi.getHeritageList({ 
          province: provincia 
          // SEM limit → devolve todos os 25 destinos de Inhambane
        });
        
        console.log('[ProvinciaFeed] Dados de cultura carregados:', cultureRes.data);
        
        const cultureData = cultureRes.data?.data?.heritage || [];
        setCulture(
          cultureData.map((item: any) => {
            console.log('[ProvinciaFeed] Mapeando item de cultura:', item);
            return {
              id: item.id,
              name: item.name,
              category: item.category || 'Monumento',
              description: item.description || '',
              mainImage: item.mainImage || item.images?.[0] || PLACEHOLDER_IMAGE,
              images: item.images || [],
              rating: item.rating,
              reviewsCount: item.reviewsCount,
              province: item.province,
              district: item.district,
              ...item,
            };
          })
        );
      } catch (error) {
        console.error('Erro ao carregar conteúdos:', error);
        setLocais([]);
        setServices([]);
        setCulture([]);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [provincia]);

  // Filtrar conteúdos baseado na opção selecionada
  // CORREÇÃO: Embaralhamento acontece 1 VEZ por sessão através do ShuffleContext
  // selectedCategory NÃO está nas dependências → mudança de filtro não causa re-embaralhamento
  const filteredContent: ContentItem[] = useMemo(() => {
    const localsWithType: ContentItem[] = locais.map(l => ({ ...l, contentType: 'local' as const }));
    const servicesWithType: ContentItem[] = services.map(s => ({ ...s, contentType: 'service' as const }));
    const cultureWithType: ContentItem[] = culture.map(c => ({ ...c, contentType: 'heritage' as const }));

    switch (selectedCategory) {
      case 'Locais':
        return localsWithType;
      case 'Serviços':
        return servicesWithType;
      case 'Cultura':
        return cultureWithType;
      case 'Todos':
      default:
        // CORREÇÃO: Usar ShuffleContext para embaralhar 1 VEZ por sessão
        // A chave inclui província para diferentes ordens por província
        const allContent = [...localsWithType, ...servicesWithType, ...cultureWithType];
        return getShuffled(allContent, `provincia-${provincia}-Todos`);
    }
  }, [locais, services, culture, selectedCategory, provincia, getShuffled]);

  if (selectedLocal) {
    return (
      <DestinationDetail
        destination={{
          ...selectedLocal,
          provincia,
        }}
        onBack={() => setSelectedLocal(null)}
        onExploreMore={() => setSelectedLocal(null)}
      />
    );
  }

  if (selectedService) {
    console.log('[ProvinciaFeed] Renderizando ServiceDetail com:', selectedService);
    
    try {
      // Garantir que todos os campos obrigatórios existam
      const serviceData: any = {
        id: selectedService.id,
        name: selectedService.title || 'Sem nome',
        category: selectedService.category || 'other',
        description: selectedService.description || 'Sem descrição disponível.',
        provincia: selectedService.province || provincia,
        distrito: selectedService.district || '',
        endereco: selectedService.location?.address || '',
        country: selectedService.location?.country || 'Moçambique',
        province: selectedService.province || provincia,
        district: selectedService.district || '',
        administrative_post: selectedService.location?.administrative_post || '',
        locality: selectedService.location?.locality || selectedService.location?.city || '',
        nearby_reference: selectedService.location?.nearby_reference || '',
        city: selectedService.location?.city || '',
        location: selectedService.location || {
          province: selectedService.province || provincia,
          district: selectedService.district || '',
          address: '',
        },
        telefone: selectedService.phone || '',
        whatsapp: selectedService.whatsapp || '',
        email: selectedService.email || '',
        horario: selectedService.hours || 'Não especificado',
        rating: selectedService.rating || 0,
        reviewsCount: selectedService.reviews || selectedService.reviewsCount || 0,
        image: selectedService.image || PLACEHOLDER_IMAGE,
        images: Array.isArray(selectedService.images) && selectedService.images.length > 0
          ? selectedService.images
          : [selectedService.image || PLACEHOLDER_IMAGE],
        lat: selectedService.location?.latitude,
        lng: selectedService.location?.longitude,
        contributor: selectedService.contributor || {
          id: '',
          name: 'Prestador',
          type: 'business',
        },
        subcategory: selectedService.subcategory,
        pricing: selectedService.pricing || null,
        availability: selectedService.availability || null,
        features: selectedService.features || [],
        requirements: selectedService.requirements || [],
      };
      
      return (
        <ServiceDetail
          service={serviceData}
          onBack={() => setSelectedService(null)}
        />
      );
    } catch (error) {
      console.error('[ProvinciaFeed] Erro ao renderizar ServiceDetail:', error);
      setSelectedService(null);
      return null;
    }
  }

  if (selectedHeritage) {
    console.log('[ProvinciaFeed] Renderizando HeritageDetail com:', selectedHeritage);
    
    try {
      // Garantir que a categoria seja válida
      const validCategory = ['Monumento', 'Conjunto', 'Sítio', 'Outros'].includes(selectedHeritage.category)
        ? selectedHeritage.category as 'Monumento' | 'Conjunto' | 'Sítio' | 'Outros'
        : 'Monumento' as const; // Mudado para 'Monumento' como padrão mais comum
      
      // Garantir que todos os campos obrigatórios existam
      const heritageData: any = {
        id: selectedHeritage.id,
        name: selectedHeritage.name || 'Sem nome',
        category: validCategory,
        description: selectedHeritage.description || 'Sem descrição disponível.',
        mainImage: selectedHeritage.mainImage || PLACEHOLDER_IMAGE,
        images: Array.isArray(selectedHeritage.images) && selectedHeritage.images.length > 0 
          ? selectedHeritage.images 
          : [selectedHeritage.mainImage || PLACEHOLDER_IMAGE],
        rating: selectedHeritage.rating || 0,
        reviewsCount: selectedHeritage.reviewsCount || 0,
        province: selectedHeritage.province || provincia,
        district: selectedHeritage.district || 'Desconhecido',
        registryNumber: '',
        classProposed: 'A',
        criteria: ['Cultural'],
        author: {
          id: '',
          name: 'Património Cultural',
          type: 'curator',
        },
        coordinates: {
          latitude: 0,
          longitude: 0,
        },
        administrativePost: '',
        locality: '',
        surroundingSpaceProperty: [],
        interpretationCenter: '',
        createdAt: new Date().toISOString(),
        views: 0,
        favorites: 0,
        comments: 0,
        shares: 0,
      };
      
      return (
        <HeritageDetail
          heritage={heritageData}
          onBack={() => setSelectedHeritage(null)}
        />
      );
    } catch (error) {
      console.error('[ProvinciaFeed] Erro ao renderizar HeritageDetail:', error);
      setSelectedHeritage(null);
      return null;
    }
  }

  return (
    <motion.div
      className="min-h-screen pb-24"
      style={{ background: dm.bg, fontFamily: 'Nunito, sans-serif', paddingTop: '60px' }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {/* Header */}
      <div className="px-4 pt-5 pb-4 sticky top-0 z-10 shadow-sm"
        style={{ background: dm.surface, borderBottom: `1px solid ${dm.border}` }}>
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: dm.back }}
          >
            <ChevronLeft size={20} strokeWidth={2.5} style={{ color: dm.text }} />
          </button>
          <h1 className="text-xl font-black flex-1 text-left" style={{ color: dm.text }}>{provincia}</h1>
          <button
            onClick={() => setShowFilters(f => !f)}
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: '#F3F4F6' }}
          >
            <Filter size={18} style={{ color: showFilters || selectedCategory !== 'Todos' ? '#1B5E3B' : '#6B7280' }} strokeWidth={2} />
          </button>
        </div>
        
        {/* Filtros por categoria */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                {CATEGORIES.map(cat => {
                  const config = CATEGORY_CONFIG[cat as keyof typeof CATEGORY_CONFIG];
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className="px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2"
                      style={{
                        background: isActive ? config.color + '18' : '#F3F4F6',
                        color: isActive ? config.color : '#6B7280',
                        border: isActive ? `1.5px solid ${config.color}60` : '1.5px solid transparent',
                      }}
                    >
                      {cat === 'Todos' ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                          stroke={isActive ? config.color : '#6B7280'} strokeWidth="2.2"
                          strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="3" width="7" height="7" rx="1" />
                          <rect x="14" y="3" width="7" height="7" rx="1" />
                          <rect x="3" y="14" width="7" height="7" rx="1" />
                          <rect x="14" y="14" width="7" height="7" rx="1" />
                        </svg>
                      ) : cat === 'Locais' ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                          stroke={isActive ? config.color : '#6B7280'} strokeWidth="2.2"
                          strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      ) : cat === 'Serviços' ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                          stroke={isActive ? config.color : '#6B7280'} strokeWidth="2.2"
                          strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                          stroke={isActive ? config.color : '#6B7280'} strokeWidth="2.2"
                          strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                        </svg>
                      )}
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 px-4 pt-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="rounded-3xl overflow-hidden shadow-sm animate-pulse"
              style={{ background: dm.surface }}>
              <div className="h-48" style={{ background: dm.skel }} />
              <div className="p-2.5 space-y-2">
                <div className="h-3 rounded w-3/4" style={{ background: dm.skel }} />
                <div className="h-3 rounded w-1/2" style={{ background: dm.skel }} />
              </div>
            </div>
          ))}
        </div>
      ) : filteredContent.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1.5">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <p className="text-sm font-bold" style={{ color: '#9CA3AF' }}>
            {selectedCategory === 'Todos' 
              ? `Ainda não há conteúdos em ${provincia}`
              : selectedCategory === 'Locais'
              ? `Ainda não há locais em ${provincia}`
              : selectedCategory === 'Serviços'
              ? `Ainda não há serviços em ${provincia}`
              : `Ainda não há património cultural em ${provincia}`
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 px-4 pt-4">
          {filteredContent.map((item) => {
            // Normalizar campos entre diferentes tipos de conteúdo
            const displayName = 'name' in item ? item.name : 'title' in item ? item.title : 'Sem nome';
            const displayImage = 'image' in item ? item.image : 'mainImage' in item ? item.mainImage : PLACEHOLDER_IMAGE;
            const displayRating = item.rating || 0;
            const displayReviews = 'reviews' in item ? item.reviews : 'reviewsCount' in item ? item.reviewsCount || 0 : 0;
            const displayImages = 'images' in item ? item.images : [];
            const displayCategory = item.category || 'Outro';
            
            return (
              <motion.div
                key={`${item.contentType}-${item.id}`}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  console.log('[ProvinciaFeed] Click no card:', item.contentType, item);
                  
                  if (item.contentType === 'local') {
                    setSelectedLocal(item as LocalItem);
                  } else if (item.contentType === 'service') {
                    setSelectedService(item as ServiceItem);
                  } else if (item.contentType === 'heritage') {
                    setSelectedHeritage(item as CultureItem);
                  }
                }}
                className="rounded-3xl overflow-hidden shadow-sm cursor-pointer"
                style={{ background: dm.surface }}
              >
                {/* Image */}
                <div className="relative" style={{ height: 200 }}>
                  <img
                    src={displayImage}
                    alt={displayName}
                    className="w-full h-full object-cover"
                    onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE; }}
                  />
                  <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 50%)' }} />

                  {/* Image count indicator */}
                  {displayImages.length > 1 && (
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-1 rounded-full"
                      style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)' }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                        stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21 15 16 10 5 21"/>
                      </svg>
                      <span className="text-white text-[10px] font-bold">{displayImages.length}</span>
                    </div>
                  )}

                  {/* Rating */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1.5 rounded-full"
                    style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
                    <IconStar size={12} fill={displayRating > 0 ? '#FBBF24' : 'none'} stroke={displayRating > 0 ? 'none' : '#9CA3AF'} />
                    <span className="text-white text-xs font-bold">
                      {displayRating > 0 ? displayRating.toFixed(1) : 'Novo'}
                    </span>
                    {displayRating > 0 && displayReviews > 0 && (
                      <span className="text-white/80 text-[10px]">({displayReviews})</span>
                    )}
                  </div>

                  {/* Badge de tipo de conteúdo */}
                  <span className="absolute top-3 left-3 text-[9px] font-bold px-2 py-0.5 rounded-full text-white"
                    style={{ 
                      background: item.contentType === 'local' ? '#0EA5E9' 
                        : item.contentType === 'service' ? '#F59E0B' 
                        : '#7C3AED' 
                    }}>
                    {item.contentType === 'local' ? 'Local' 
                      : item.contentType === 'service' ? 'Serviço' 
                      : 'Cultura'}
                  </span>
                </div>

                {/* Content */}
                <div className="p-2.5 text-left">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="text-sm font-black leading-tight flex-1" style={{ color: dm.text }}>
                      {displayName}
                    </h3>
                    <span className="ml-2 text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{ 
                        background: (FILTER_COLOR[displayCategory] || '#6B7280') + '18',
                        color: FILTER_COLOR[displayCategory] || '#6B7280'
                      }}>
                      {/* Usar categoria traduzida oficial */}
                      {item.contentType === 'local' 
                        ? translateLocalCategory((item as LocalItem).category)
                        : item.contentType === 'service'
                        ? translateServiceCategory((item as ServiceItem).category)
                        : displayCategory
                      }
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t"
                    style={{ borderColor: dm.border }}>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          toggleFavorite({
                            id: item.id,
                            type: item.contentType,
                            name: displayName,
                            image: displayImage,
                            tag: displayCategory,
                            rating: displayRating,
                            provincia: item.contentType === 'heritage' ? (item as CultureItem).province : provincia,
                            distrito: item.contentType === 'heritage' ? (item as CultureItem).district : undefined,
                            categoryKey: displayCategory,
                            raw: item,
                          });
                        }}
                        style={{ color: isFavorite(item.id) ? '#0EA5E9' : '#9CA3AF' }}
                        aria-label={isFavorite(item.id) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                      >
                        <IconBookmark size={13} fill={isFavorite(item.id) ? '#1B5E3B' : 'none'} color={isFavorite(item.id) ? '#1B5E3B' : 'currentColor'} />
                      </button>
                      {/* Sugerir - para locais e serviços */}
                      {(item.contentType === 'local' || item.contentType === 'service') && (
                        <SuggestButton 
                          ownerId={
                            item.contentType === 'local'
                              ? (item as LocalItem).contributor?.id
                              : (item as ServiceItem).contributor?.id
                          }
                          currentUserId={user?.id} 
                        />
                      )}
                    </div>
                    <button className="px-2.5 py-1 rounded-lg text-[9px] font-bold text-white"
                      style={{ background: '#1B5E3B' }}>
                      Ver detalhes
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}


