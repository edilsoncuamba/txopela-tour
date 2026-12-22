import { useState, useEffect, useCallback } from 'react';
import { PLACEHOLDER_IMAGE, extractImages } from '@/utils/dataValidation';
import { translateLocalCategory, translateServiceCategory, translatePostCategory, postCategoryColor } from '@/utils/translations';
import { useTheme } from '@/context/ThemeContext';
import { useFavorites } from '@/context/FavoritesContext';
import { usePosts } from '@/context/PostsContext';
import { useRegisterPage } from '@/hooks/useNavigationHistory';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings, Camera, ChevronRight, X, ChevronLeft,
  Star, MapPin, Search, Users, Compass, Send, Heart, Bookmark,
  UserPlus, UserCheck, AlertCircle, FileText, Briefcase, Plus,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import DestinationDetail from '@/pages/DestinationDetail';
import PostDetail from '@/pages/PostDetail';
import ServiceDetail from '@/pages/ServiceDetail';
import PublicProfile from '@/pages/PublicProfile';
import { localsApi, usersApi, postsApi, servicesApi, searchApi } from '@/services/api';
import type { Local } from '@/types';
import { useScrollTop } from '@/hooks/useScrollTop';
import { useSuggest } from '@/hooks/useSuggest';
import { canCreateBusiness, shouldShowSuggestScreen } from '@/utils/permissions';
import MobileHeader from '@/components/MobileHeader';

interface ProfileProps {
  onSettings: () => void;
  onLocalPress: (local: Local) => void;
  onLogout: () => void;
  onAddPost: () => void;
  onEditProfile?: () => void;
  onSuggest?: () => void;
  onChat?: (query?: string) => void;
}

// ── Tipos internos ────────────────────────────────────────────────────────────

interface Post {
  id: string;
  title: string;
  content: string;
  image: string;
  category: string;
  catColor: string;
  province: string;
  date: string;
  likes: number;
  comments: number;
}

interface Review {
  id: string; place: string; rating: number; comment: string; date: string;
  image: string; category: string; catColor: string; desc: string;
  provincia: string; reviews: number;
}

interface Suggestion {
  id: string; place: string; desc: string; status: string; date: string;
  image: string; category: string; catColor: string; rating: number;
  reviews: number; provincia: string; ownerId?: string;
}

interface ServiceItem {
  id: string; title: string; desc: string; status: string; date: string;
  image: string; category: string; catColor: string; province: string;
  price: string; rating: number; reviews: number; contributor?: any; distrito?: string;
}

interface Destination {
  id: string; place: string; desc: string; date: string; image: string;
  category: string; catColor: string; rating: number; reviews: number; provincia: string; ownerId?: string;
}

interface SearchItem { id: string; query: string; date: string; }

// ── Estatísticas em tempo real — contagens vivas (fonte única por tipo) ──────
interface LiveStats {
  posts: number;
  locais: number;
  servicos: number;
  avaliacoes: number;
  following: number;
  suggestions: number; // perfis sugeridos (da API /suggestions/)
}

const CAT_COLOR: Record<string, string> = {
  Praias: '#2BB5C8', Natureza: '#1B5E3B', Cultura: '#7B5EA7',
  Gastronomia: '#E05A3A', Aventura: '#F4821F', default: '#6B7280',
};

const POST_CAT_COLOR: Record<string, string> = {
  praias:    '#2BB5C8',
  cultura:   '#7B5EA7',
  natureza:  '#22C55E',
  aventura:  '#F4821F',
  gastro:    '#E05A3A',
  outros:    '#6B7280',
  // chaves legacy do backend — mapeadas para as novas cores
  discovery: '#2BB5C8', review: '#7B5EA7', tip: '#1B5E3B',
  story: '#F4821F', other: '#6B7280',
};

const SERVICE_CAT_COLOR: Record<string, string> = {
  transport: '#2BB5C8', guide: '#1B5E3B', accommodation: '#7B5EA7',
  experience: '#F4821F', equipment: '#E05A3A', default: '#6B7280',
};

// ── DestCard (igual ao original) ──────────────────────────────────────────────
function DestCard({ item, onLike, liked, onClick }: {
  item: Destination; onLike?: () => void; liked?: boolean; onClick?: () => void;
}) {
  const { user } = useAuth();
  const { isSuggested, isLoading: isSuggestLoading, toggle: toggleSuggest, errorMessage: suggestError, isSelf } =
    useSuggest(item.ownerId || null, false, user?.id);
  const { isDark } = useTheme();
  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      className="rounded-3xl overflow-hidden shadow-sm cursor-pointer"
      style={{ background: isDark ? '#1A1D27' : '#ffffff' }}
      onClick={onClick}
    >
      <div className="relative" style={{ height: 200 }}>
        <img src={item.image} alt={item.place} className="w-full h-full object-cover"
          onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE; }} />
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 50%)' }} />
        <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1.5 rounded-full"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
          <Star size={12} fill={item.rating > 0 ? '#FBBF24' : 'none'} stroke={item.rating > 0 ? 'none' : '#9CA3AF'} />
          <span className="text-white text-xs font-bold">
            {item.rating > 0 ? item.rating.toFixed(1) : 'Novo'}
          </span>
          {item.rating > 0 && <span className="text-white/80 text-[10px]">({item.reviews})</span>}
        </div>
        {item.category && (
          <span className="absolute top-3 left-3 text-[9px] font-bold px-2 py-0.5 rounded-full text-white"
            style={{ background: item.catColor || '#1B5E3B' }}>
            {translateLocalCategory(item.category)}
          </span>
        )}
      </div>
      <div className="p-2.5 text-left">
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-sm font-black leading-tight flex-1" style={{ color: '#1A1A1A' }}>{item.place}</h3>
          {item.provincia && (
            <span className="ml-2 text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
              style={{ background: (item.catColor || '#1B5E3B') + '18', color: item.catColor || '#1B5E3B' }}>
              {item.provincia}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between pt-1 border-t"
          style={{ borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#F3F4F6' }}>
          <div className="flex items-center gap-2">
            <button onClick={e => { e.stopPropagation(); onLike?.(); }}
              style={{ color: liked ? '#0EA5E9' : '#9CA3AF' }}>
              <Heart size={13} fill={liked ? 'currentColor' : 'none'} />
            </button>
            {!isSelf && (
              <button className="flex items-center gap-0.5 transition-colors"
                style={{ color: isSuggested ? '#1B5E3B' : '#9CA3AF' }}
                onClick={e => { e.stopPropagation(); toggleSuggest(); }}
                disabled={isSuggestLoading} title={suggestError ?? undefined}
                aria-label={isSuggested ? 'Sugerido' : 'Sugerir perfil do autor'}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                  stroke={isSuggested ? '#1B5E3B' : 'currentColor'} strokeWidth="2"
                  style={{ opacity: isSuggestLoading ? 0.5 : 1 }}>
                  <path d="M22 2L11 13" /><path d="M22 2L15 22 11 13 2 9l20-7z" />
                </svg>
                <span className="text-[9px] font-semibold">
                  {isSuggestLoading ? 'Sugerindo…' : isSuggested ? 'Sugerido!' : 'Sugerir'}
                </span>
              </button>
            )}
          </div>
          <button className="px-2.5 py-1 rounded-lg text-[9px] font-bold text-white"
            style={{ background: '#1B5E3B' }}
            onClick={e => { e.stopPropagation(); onClick?.(); }}>
            Ver detalhes
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ── PostsScreen ── Publicações criadas pelo utilizador autenticado ────────────
function PostsScreen({ onBack, onCountReady, onChat }: { onBack: () => void; onCountReady?: (n: number) => void; onChat?: (query?: string) => void }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [searchQuery, setSearchQuery] = useState(''); // Estado de pesquisa local
  const { isDark } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { getLike, toggleLike, isToggling } = usePosts();
  const dm = {
    bg:      isDark ? '#0F1117' : '#F5F5F0',
    surface: isDark ? '#1A1D27' : '#ffffff',
    border:  isDark ? 'rgba(255,255,255,0.07)' : '#F3F4F6',
    text:    isDark ? '#F0F4FF' : '#1A1A1A',
    text2:   isDark ? '#6B7A99' : '#9CA3AF',
    back:    isDark ? '#22263A' : '#F3F4F6',
    skel:    isDark ? '#22263A' : '#E5E7EB',
  };

  useEffect(() => {
    if (!user?.id) return;
    const load = async () => {
      try {
        const { data } = await postsApi.list({ userId: user.id, limit: 50, sortBy: 'recent' });
        const items: any[] = Array.isArray(data) ? data : (data?.results ?? data?.posts ?? []);
        const mapped: Post[] = items.map((p: any) => ({
          id: String(p.id),
          title: p.title || 'Publicação',
          content: p.content || p.text || '',
          image: extractImages(p)[0] ?? PLACEHOLDER_IMAGE,
          category: p.category || 'other',
          catColor: POST_CAT_COLOR[p.category] || POST_CAT_COLOR.other,
          province: p.location?.province || p.province || '',
          date: p.createdAt || p.created_at
            ? new Date(p.createdAt ?? p.created_at).toLocaleDateString('pt-PT') : '',
          likes: p.stats?.likesCount ?? p.stats?.likes_count ?? 0,
          comments: p.stats?.commentsCount ?? p.stats?.comments_count ?? 0,
          _raw: p,
        }));
        setPosts(mapped);
        onCountReady?.(mapped.length);
      } catch {
        setPosts([]);
        onCountReady?.(0);
      } finally { setIsLoading(false); }
    };
    load();
  }, [user?.id]);

  // Mapeamento de categoria do backend → label UI e cor
  const POST_CAT_LABEL: Record<string, string> = {
    praias:    'Praias',
    cultura:   'Cultura & História',
    natureza:  'Natureza',
    aventura:  'Aventura',
    gastro:    'Gastronomia',
    gastronomia: 'Gastronomia',
    outros:    'Outros',
    other:     'Outros',
    // legacy
    discovery: 'Praias',
    review:    'Cultura & História',
    tip:       'Outros',
    story:     'Aventura',
  };
  const POST_BADGE_COLOR: Record<string, string> = {
    praias:    '#2BB5C8',
    cultura:   '#7B5EA7',
    natureza:  '#22C55E',
    aventura:  '#F4821F',
    gastro:    '#E05A3A',
    gastronomia: '#E05A3A',
    outros:    '#6B7280',
    other:     '#6B7280',
    discovery: '#2BB5C8',
    review:    '#7B5EA7',
    tip:       '#6B7280',
    story:     '#F4821F',
  };

  // Render condicional — detalhe do post seleccionado
  if (selectedPost) {
    const raw = (selectedPost as any)._raw || {};
    const loc = raw.location || {};
    return (
      <>
        {/* Header com filtragem local */}
        <div className="sticky top-0 z-10" style={{ borderBottom: '2px solid #E5E7EB' }}>
          <MobileHeader
            searchContext="profile-posts"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onAIClick={() => onChat?.()}
          />
        </div>
        <PostDetail
          post={{
            id:             selectedPost.id,
            author:         {
              id:     raw.author?.id || '',
              name:   raw.author?.name || raw.autor?.name || user?.name || 'Utilizador',
              avatar: raw.author?.avatar,
              type:   raw.author?.type || raw.autor?.type || user?.role || '',
            },
            title:          raw.title || selectedPost.title || '',
            category:       raw.category || selectedPost.category || '',
            tags:           Array.isArray(raw.tags) ? raw.tags : [],
            description:    raw.description || raw.content || raw.text || selectedPost.content || '',
            image:          selectedPost.image,
            images:         raw.images?.length ? raw.images : [selectedPost.image],
            likes_count:    getLike(selectedPost.id).likesCount,
            comments_count: raw.comments_count ?? raw.stats?.commentsCount ?? 0,
            shares_count:   raw.shares_count ?? 0,
            saves_count:    raw.saves_count ?? 0,
            is_liked:       getLike(selectedPost.id).isLiked,
            is_saved:       isFavorite(selectedPost.id),
            created_at:     raw.created_at || raw.createdAt || '',
            province:       raw.province || loc.province || selectedPost.province || '',
            district:       raw.district || loc.district || '',
            city:           raw.city || loc.city || '',
            address:        raw.address || loc.address || '',
            local_address:  raw.address || loc.address || '',
            local_lat:      raw.lat ? String(raw.lat) : undefined,
            local_lng:      raw.lng ? String(raw.lng) : undefined,
            location:       loc,
          }}
          onBack={() => setSelectedPost(null)}
          onLike={() => {}}
          onSave={() => {}}
          onShare={() => {
            const title = selectedPost.title;
            const text  = `${selectedPost.content}\nDescobre mais em Txopela Tour!`;
            if (navigator.share) navigator.share({ title, text, url: window.location.origin });
            else navigator.clipboard?.writeText(`${title}\n${text}\n${window.location.origin}`);
          }}
        />
      </>
    );
  }

  return (
    <motion.div className="min-h-screen pb-24"
      style={{ background: dm.bg, fontFamily: 'Nunito, sans-serif' }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}>

      {/* Header com filtragem local */}
      <div className="sticky top-0 z-10" style={{ borderBottom: '2px solid #E5E7EB' }}>
        <MobileHeader
          searchContext="profile-posts"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAIClick={() => onChat?.()}
        />
      </div>

      {/* Botão voltar - abaixo do header */}
      <div className="px-4 pt-4">
        <button 
          onClick={onBack}
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: dm.back }}
        >
          <ChevronLeft size={20} strokeWidth={2.5} style={{ color: dm.text }} />
        </button>
      </div>

      {/* Grid 2 colunas — filtrado por searchQuery */}
      {isLoading && posts.length === 0 ? (
        <div className="grid grid-cols-2 gap-3 px-4 pt-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="rounded-3xl overflow-hidden shadow-sm animate-pulse"
              style={{ background: dm.surface }}>
              <div style={{ height: 200, background: dm.skel }} />
              <div className="p-2.5 space-y-2">
                <div className="h-3 rounded w-3/4" style={{ background: dm.skel }} />
                <div className="h-3 rounded w-1/2" style={{ background: dm.skel }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 px-4 pt-4">
          {posts.length === 0 ? (
            <div className="col-span-2 flex flex-col items-center py-16 gap-2">
              <FileText size={40} color="#D1D5DB" strokeWidth={1.5} />
              <p className="text-sm font-bold" style={{ color: '#9CA3AF' }}>Ainda não criaste nenhuma publicação</p>
            </div>
          ) : posts
              .filter(p => !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase()))
              .map(p => {
            const catKey   = (p.category || 'outros').toLowerCase();
            const badgeLabel = POST_CAT_LABEL[catKey]  || 'Outros';
            const badgeColor = POST_BADGE_COLOR[catKey] || '#6B7280';
            return (
              <motion.div key={p.id} whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedPost(p)}
                className="rounded-3xl overflow-hidden shadow-sm cursor-pointer"
                style={{ background: dm.surface }}>

                {/* Imagem */}
                <div className="relative" style={{ height: 200 }}>
                  <img src={p.image} alt={p.title} className="w-full h-full object-cover"
                    onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE; }} />
                  <div className="absolute inset-0"
                    style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 50%)' }} />

                  {/* Like pill — bottom left, clicável */}
                  <button
                    className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1.5 rounded-full"
                    style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
                    onClick={e => { e.stopPropagation(); toggleLike(p.id); }}
                    disabled={isToggling(p.id)}
                    aria-label={getLike(p.id).isLiked ? 'Retirar like' : 'Dar like'}>
                    <Heart
                      size={11}
                      fill={getLike(p.id).isLiked ? '#EF4444' : 'none'}
                      color={getLike(p.id).isLiked ? '#EF4444' : '#9CA3AF'}
                      style={{ opacity: isToggling(p.id) ? 0.5 : 1 }}
                    />
                    <span className="text-white text-xs font-bold">
                      {getLike(p.id).likesCount > 0 ? getLike(p.id).likesCount : 'Novo'}
                    </span>
                  </button>

                  {/* Badge categoria — top left */}
                  {/* removido — categoria aparece apenas no conteúdo abaixo */}
                </div>

                {/* Conteúdo */}
                <div className="p-2.5 text-left">
                  {/* Linha 1: título + badge categoria */}
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="text-sm font-black leading-tight flex-1" style={{ color: dm.text }}>{p.title}</h3>
                    <span className="ml-2 text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{ background: badgeColor + '18', color: badgeColor }}>
                      {badgeLabel}
                    </span>
                  </div>

                  {/* Linha 2: favorito + localização + Ver detalhes */}
                  <div className="flex items-center justify-between pt-2 border-t"
                    style={{ borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#F3F4F6' }}>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={e => { e.stopPropagation(); toggleFavorite({ id: p.id, type: 'post', name: p.title, image: p.image, tag: p.category, rating: 0 }); }}
                        style={{ color: isFavorite(p.id) ? '#1B5E3B' : '#9CA3AF' }}
                        aria-label={isFavorite(p.id) ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
                      >
                        <Bookmark size={13} fill={isFavorite(p.id) ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    {p.province && (
                      <div className="flex items-center gap-1 flex-1 justify-center px-1">
                        <MapPin size={9} style={{ color: '#9CA3AF', flexShrink: 0 }} />
                        <span className="text-[10px] truncate" style={{ color: '#9CA3AF' }}>{p.province}</span>
                      </div>
                    )}
                    <button
                      className="px-2.5 py-1 rounded-lg text-[9px] font-bold text-white"
                      style={{ background: '#1B5E3B' }}
                      onClick={e => { e.stopPropagation(); setSelectedPost(p); }}>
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

// ── ReviewsScreen ── Avaliações feitas pelo utilizador ───────────────────────
function ReviewsScreen({ onBack, onCountReady, onChat }: { onBack: () => void; onCountReady?: (n: number) => void; onChat?: (query?: string) => void }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Review | null>(null);
  const [searchQuery, setSearchQuery] = useState(''); // Estado de pesquisa local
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

  useEffect(() => {
    const load = async () => {
      try {
        // GET /api/users/me/reviews/ — avaliações do utilizador autenticado
        const { data } = (await usersApi.myReviews()) ?? { data: null };
        const items: any[] = Array.isArray(data) ? data : (data?.results ?? data?.reviews ?? []);
        const mapped = items.map((r: any) => ({
          id: String(r.id),
          place: r.local?.name || r.service?.name || r.service?.title || r.place || 'Local',
          rating: parseFloat(r.rating ?? 0) || 5,
          comment: r.comment || r.text || '',
          date: r.createdAt ? new Date(r.createdAt).toLocaleDateString('pt-PT') : '',
          image: extractImages(r.local ?? r.service ?? {})[0] ?? PLACEHOLDER_IMAGE,
          category: translateLocalCategory(r.local?.category?.name || r.category || ''),
          catColor: CAT_COLOR[r.local?.category?.name] || CAT_COLOR.default,
          desc: r.local?.description || r.service?.description || '',
          provincia: r.local?.location?.province || '',
          reviews: r.local?.rating?.count ?? 0,
        }));
        setReviews(mapped);
        onCountReady?.(mapped.length);
      } catch {
        setReviews([]);
        onCountReady?.(0);
      } finally { setIsLoading(false); }
    };
    load();
  }, []);

  if (selected) {
    return (
      <>
        {/* Header com filtragem local */}
        <div className="sticky top-0 z-10" style={{ borderBottom: '2px solid #E5E7EB' }}>
          <MobileHeader
            searchContext="profile-reviews"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onAIClick={() => onChat?.()}
          />
        </div>
        <DestinationDetail
          destination={{
            id: selected.id, name: selected.place, category: selected.category,
            provincia: selected.provincia, desc: selected.desc, image: selected.image,
            rating: selected.rating, reviews: selected.reviews, melhorEpoca: 'Todo o ano',
          }}
          onBack={() => setSelected(null)} onExploreMore={() => setSelected(null)} />
      </>
    );
  }

  return (
    <motion.div className="min-h-screen pb-24"
      style={{ background: dm.bg, fontFamily: 'Nunito, sans-serif' }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}>
      {/* Header com filtragem local */}
      <div className="sticky top-0 z-10" style={{ borderBottom: '2px solid #E5E7EB' }}>
        <MobileHeader
          searchContext="profile-reviews"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAIClick={() => onChat?.()}
        />
      </div>

      {/* Botão voltar - abaixo do header */}
      <div className="px-4 pt-4">
        <button 
          onClick={onBack}
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: dm.back }}
        >
          <ChevronLeft size={20} strokeWidth={2.5} style={{ color: dm.text }} />
        </button>
      </div>
      
      <div className="px-4 pt-4 space-y-3">
        {isLoading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="rounded-2xl h-24 animate-pulse" style={{ background: dm.surface }} />
          ))
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center py-16 gap-2">
            <Star size={40} color="#D1D5DB" strokeWidth={1.5} />
            <p className="text-sm font-bold" style={{ color: '#9CA3AF' }}>Ainda não fizeste nenhuma avaliação</p>
          </div>
        ) : reviews
            .filter(r => !searchQuery || r.place.toLowerCase().includes(searchQuery.toLowerCase()))
            .map((r, index) => (
          <motion.div key={r.id}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, type: 'spring', stiffness: 200, damping: 20 }}
            whileHover={{ scale: 1.02, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelected(r)}
            className="rounded-2xl overflow-hidden shadow-sm cursor-pointer"
            style={{ background: dm.surface }}>
            <div className="flex gap-3 p-3">
              <div className="relative flex-shrink-0 overflow-hidden rounded-xl" style={{ width: 72, height: 72 }}>
                <motion.img whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}
                  src={r.image} alt={r.place} className="w-full h-full object-cover" />
                <span className="absolute bottom-1 left-1 text-[8px] font-bold px-1.5 py-0.5 rounded-full"
                  style={{ background: r.catColor, color: 'white' }}>{translateLocalCategory(r.category)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black mb-1" style={{ color: '#1A1A1A' }}>{r.place}</p>
                <div className="flex items-center gap-0.5 mb-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <motion.div key={star} initial={{ scale: 0 }} animate={{ scale: 1 }}
                      transition={{ delay: index * 0.1 + star * 0.05 }}>
                      <Star size={12}
                        fill={r.rating >= star ? '#FBBF24' : 'none'}
                        stroke={r.rating >= star ? '#FBBF24' : '#D1D5DB'} strokeWidth={1.5} />
                    </motion.div>
                  ))}
                </div>
                <p className="text-xs leading-snug" style={{ color: '#6B7280' }}>{r.comment}</p>
                <p className="text-[10px] mt-1" style={{ color: '#C7C7CC' }}>{r.date}</p>
              </div>
              <motion.div whileHover={{ x: 4 }} transition={{ duration: 0.2 }}>
                <ChevronRight size={16} className="flex-shrink-0 self-center" style={{ color: '#D1D5DB' }} />
              </motion.div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ── SuggestionCard (componente de cartão de local) ───────────────────────────
function SuggestionCard({ item, index, liked, onLike, onClick, statusColor, statusBg }: {
  item: Suggestion; index: number; liked: boolean;
  onLike: () => void; onClick: () => void;
  statusColor: Record<string, string>; statusBg: Record<string, string>;
}) {
  const { user } = useAuth();
  const { isSuggested, isLoading: isSuggestLoading, toggle: toggleSuggest, errorMessage: suggestError, isSelf } =
    useSuggest(item.ownerId || null, false, user?.id);
  const { isDark } = useTheme();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.08, type: 'spring', stiffness: 200, damping: 15 }}
      whileTap={{ scale: 0.98 }} onClick={onClick}
      className="rounded-3xl overflow-hidden shadow-sm cursor-pointer"
      style={{ background: isDark ? '#1A1D27' : '#ffffff' }}>
      <div className="relative" style={{ height: 200 }}>
        <img src={item.image || PLACEHOLDER_IMAGE} alt={item.place}
          className="w-full h-full object-cover"
          onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE; }} />
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 50%)' }} />
        <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1.5 rounded-full"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
          <Star size={12} fill={item.rating > 0 ? '#FBBF24' : 'none'} stroke={item.rating > 0 ? 'none' : '#9CA3AF'} />
          <span className="text-white text-xs font-bold">
            {item.rating > 0 ? item.rating.toFixed(1) : 'Novo'}
          </span>
          {item.rating > 0 && <span className="text-white/80 text-[10px]">({item.reviews})</span>}
        </div>
        <span className="absolute top-3 left-3 text-[9px] font-bold px-2 py-0.5 rounded-full"
          style={{ background: statusBg[item.status] || '#F3F4F6', color: statusColor[item.status] || '#6B7280' }}>
          {item.status}
        </span>
      </div>
      <div className="p-2.5 text-left">
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-sm font-black leading-tight flex-1" style={{ color: '#1A1A1A' }}>{item.place}</h3>
          {item.provincia && (
            <span className="ml-2 text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
              style={{ background: (item.catColor || '#1B5E3B') + '18', color: item.catColor || '#1B5E3B' }}>
              {item.provincia}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between pt-1 border-t"
          style={{ borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#F3F4F6' }}>
          <div className="flex items-center gap-2">
            <button onClick={e => { e.stopPropagation(); onLike(); }}
              style={{ color: liked ? '#0EA5E9' : '#9CA3AF' }}>
              <Heart size={13} fill={liked ? 'currentColor' : 'none'} />
            </button>
            {!isSelf && (
              <button className="flex items-center gap-0.5 transition-colors"
                style={{ color: isSuggested ? '#1B5E3B' : '#9CA3AF' }}
                onClick={e => { e.stopPropagation(); toggleSuggest(); }}
                disabled={isSuggestLoading} title={suggestError ?? undefined}
                aria-label={isSuggested ? 'Sugerido' : 'Sugerir perfil do autor'}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                  stroke={isSuggested ? '#1B5E3B' : 'currentColor'} strokeWidth="2"
                  style={{ opacity: isSuggestLoading ? 0.5 : 1 }}>
                  <path d="M22 2L11 13" /><path d="M22 2L15 22 11 13 2 9l20-7z" />
                </svg>
                <span className="text-[9px] font-semibold">
                  {isSuggestLoading ? 'Sugerindo…' : isSuggested ? 'Sugerido!' : 'Sugerir'}
                </span>
              </button>
            )}
          </div>
          <button className="px-2.5 py-1 rounded-lg text-[9px] font-bold text-white"
            style={{ background: '#1B5E3B' }}
            onClick={e => { e.stopPropagation(); onClick(); }}>
            Ver detalhes
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ── SuggestionsScreen ── Locais sugeridos pelo utilizador ────────────────────
function SuggestionsScreen({ onBack, onCountReady, onChat }: { onBack: () => void; onCountReady?: (n: number) => void; onChat?: (query?: string) => void }) {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState(''); // Estado de pesquisa local
  const dm = {
    bg:      isDark ? '#0F1117' : '#F5F5F0',
    surface: isDark ? '#1A1D27' : '#ffffff',
    border:  isDark ? 'rgba(255,255,255,0.07)' : '#F3F4F6',
    text:    isDark ? '#F0F4FF' : '#1A1A1A',
    text2:   isDark ? '#6B7A99' : '#9CA3AF',
    back:    isDark ? '#22263A' : '#F3F4F6',
    skel:    isDark ? '#22263A' : '#E5E7EB',
  };
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'Aprovado' | 'Em revisão' | 'Cancelado'>('Aprovado');
  const [selected, setSelected] = useState<Suggestion | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        // GET /api/locals/ — documentado no OpenAPI (operationId: locals_list)
        // Nota: o OpenAPI não documenta filtro por owner/userId em /api/locals/
        // Os locais retornados pertencem ao utilizador autenticado conforme o backend
        const { data, error } = await localsApi.list({ limit: 50, sortBy: 'recent' });
        if (error) throw new Error(error);
        const allLocals: any[] = Array.isArray(data) ? data : (data?.locals ?? data?.results ?? []);
        const mapped = allLocals.map((s: any) => ({
          id: String(s.id),
          place: s.name || 'Local',
          desc: s.description || '',
          status: s.status === 'approved' ? 'Aprovado' : s.status === 'rejected' ? 'Cancelado' : 'Em revisão',
          date: s.createdAt || s.created_at
            ? new Date(s.createdAt ?? s.created_at).toLocaleDateString('pt-PT') : '',
          image: extractImages(s)[0] ?? PLACEHOLDER_IMAGE,
          category: s.category?.name || s.category || 'Local',
          catColor: CAT_COLOR[s.category?.name ?? s.category] || CAT_COLOR.default,
          rating: typeof s.rating === 'number' ? s.rating : (s.rating?.average ?? 0),
          reviews: s.reviews_count ?? s.rating?.count ?? 0,
          provincia: s.location?.province || s.address || '',
          ownerId: s.author?.id || s.owner?.id || '',
        }));
        setSuggestions(mapped);
        onCountReady?.(mapped.length);
      } catch (err: any) {
        setSuggestions([]);
        onCountReady?.(0);
        console.error('[SuggestionsScreen] erro API:', err?.message ?? err);
      } finally { setIsLoading(false); }
    };
    load();
  }, [user?.id]);

  const statusColor: Record<string, string> = { 'Aprovado': '#1B5E3B', 'Em revisão': '#F4821F', 'Cancelado': '#EF4444' };
  const statusBg:    Record<string, string> = { 'Aprovado': '#EEF7F0', 'Em revisão': '#FFF3E0', 'Cancelado': '#FEF2F2' };
  const filters = ['Aprovado', 'Em revisão', 'Cancelado'] as const;
  const filtered = suggestions.filter(s => s.status === filter);

  if (selected) {
    return (
      <>
        {/* Header com filtragem local */}
        <div className="sticky top-0 z-10" style={{ borderBottom: '2px solid #E5E7EB' }}>
          <MobileHeader
            searchContext="profile-locals"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onAIClick={() => onChat?.()}
          />
        </div>
        <DestinationDetail
          destination={{ id: selected.id, name: selected.place, category: selected.category,
            provincia: selected.provincia, desc: selected.desc, image: selected.image,
            rating: selected.rating, reviews: selected.reviews, melhorEpoca: 'Todo o ano' }}
          onBack={() => setSelected(null)} onExploreMore={() => setSelected(null)} />
      </>
    );
  }

  return (
    <motion.div className="min-h-screen pb-24"
      style={{ background: dm.bg, fontFamily: 'Nunito, sans-serif' }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}>
      
      {/* Header com filtragem local */}
      <div className="sticky top-0 z-10" style={{ borderBottom: '2px solid #E5E7EB' }}>
        <MobileHeader
          searchContext="profile-locals"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAIClick={() => onChat?.()}
        />
      </div>

      {/* Botão voltar - abaixo do header */}
      <div className="px-4 pt-4">
        <button 
          onClick={onBack}
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: dm.back }}
        >
          <ChevronLeft size={20} strokeWidth={2.5} style={{ color: dm.text }} />
        </button>
      </div>
      
      <div className="px-4 pt-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filters.map(f => (
            <motion.button key={f} whileTap={{ scale: 0.95 }} onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap"
              style={{ background: filter === f ? '#1B5E3B' : dm.back, color: filter === f ? 'white' : dm.text2 }}>
              {f}
            </motion.button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 px-4 pt-4">
        {isLoading
          ? [1, 2].map(i => <div key={i} className="rounded-2xl h-48 animate-pulse" style={{ background: dm.surface }} />)
          : filtered.filter(s => !searchQuery || s.place.toLowerCase().includes(searchQuery.toLowerCase())).length === 0
            ? (
              <div className="col-span-2 flex flex-col items-center py-16 gap-2">
                <Send size={40} color="#D1D5DB" strokeWidth={1.5} />
                <p className="text-sm font-bold" style={{ color: '#9CA3AF' }}>
                  {searchQuery ? `Nenhum resultado para "${searchQuery}"` : `Nenhum local "${filter}"`}
                </p>
              </div>
            )
            : filtered.filter(s => !searchQuery || s.place.toLowerCase().includes(searchQuery.toLowerCase())).map((s, index) => (
              <SuggestionCard key={s.id} item={s} index={index}
                liked={liked[s.id]} onLike={() => setLiked(prev => ({ ...prev, [s.id]: !prev[s.id] }))}
                onClick={() => setSelected(s)} statusColor={statusColor} statusBg={statusBg} />
            ))
        }
      </div>
    </motion.div>
  );
}

// ── ServicesScreen ── Serviços criados pelo negócio ───────────────────────────
function ServicesScreen({ onBack, onCountReady, onChat }: { onBack: () => void; onCountReady?: (n: number) => void; onChat?: (query?: string) => void }) {
  const { user } = useAuth();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'Todos' | 'Aprovado' | 'Em revisão' | 'Cancelado'>('Todos');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [searchQuery, setSearchQuery] = useState(''); // Estado de pesquisa local
  const { isDark } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const dm = {
    bg:      isDark ? '#0F1117' : '#F5F5F0',
    surface: isDark ? '#1A1D27' : '#ffffff',
    border:  isDark ? 'rgba(255,255,255,0.07)' : '#F3F4F6',
    text:    isDark ? '#F0F4FF' : '#1A1A1A',
    text2:   isDark ? '#6B7A99' : '#9CA3AF',
    back:    isDark ? '#22263A' : '#F3F4F6',
    skel:    isDark ? '#22263A' : '#E5E7EB',
  };

  useEffect(() => {
    const load = async () => {
      try {
        // GET /api/services/ — documentado no OpenAPI (operationId: services_list)
        // Nota: o OpenAPI não documenta filtro por owner/provider em /api/services/
        const { data, error } = await servicesApi.list({ limit: 50, sortBy: 'recent' });
        if (error) throw new Error(error);
        const allServices: any[] = Array.isArray(data) ? data : (data?.services ?? data?.results ?? []);

        const mapped: ServiceItem[] = allServices.map((s: any) => ({
          id: String(s.id),
          title: s.title || s.name || 'Serviço',
          desc: s.description || '',
          status: s.status === 'approved' ? 'Aprovado' : s.status === 'rejected' ? 'Cancelado' : 'Em revisão',
          date: s.createdAt || s.created_at
            ? new Date(s.createdAt ?? s.created_at).toLocaleDateString('pt-PT') : '',
          image: extractImages(s)[0] ?? PLACEHOLDER_IMAGE,
          category: s.category?.name || s.category || 'service',
          catColor: SERVICE_CAT_COLOR[s.category?.name ?? s.category] || SERVICE_CAT_COLOR.default,
          province: s.location?.province || s.province || s.address || '',
          price: s.pricing?.basePrice
            ? `${s.pricing.basePrice} ${s.pricing.currency ?? 'MZN'}`
            : s.price || '',
          rating: typeof s.rating === 'number' ? s.rating : (s.rating?.average ?? 0),
          reviews: s.reviews_count ?? s.rating?.count ?? 0,
          contributor: s.provider || s.owner || s.author || null,
          distrito: s.location?.district || s.distrito || '',
        }));
        setServices(mapped);
        onCountReady?.(mapped.length);
      } catch (err: any) {
        setServices([]);
        onCountReady?.(0);
        console.error('[ServicesScreen] erro API:', err?.message ?? err);
      } finally { setIsLoading(false); }
    };
    load();
  }, [user?.id]);

  const SERVICE_BADGE_COLORS: Record<string, string> = {
    'Hospedagem':     '#2563EB',
    'Guia Turístico': '#F4821F',
    'Experiência':    '#E05A3A',
    'Transporte':     '#1B5E3B',
    'Outro':          '#7B5EA7',
  };

  const filters = ['Todos', 'Aprovado', 'Em revisão', 'Cancelado'] as const;
  const filtered = filter === 'Todos' ? services : services.filter(s => s.status === filter);

  // Render condicional — detalhe do serviço seleccionado
  if (selectedService) {
    return (
      <>
        {/* Header com filtragem local */}
        <div className="sticky top-0 z-10" style={{ borderBottom: '2px solid #E5E7EB' }}>
          <MobileHeader
            searchContext="profile-services"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onAIClick={() => onChat?.()}
          />
        </div>
        <ServiceDetail
          service={{
            id:          selectedService.id,
            name:        selectedService.title,
            category:    selectedService.category,
            description: selectedService.desc,
            provincia:   selectedService.province || '',
            distrito:    selectedService.distrito || '',
            endereco:    '',
            telefone:    '',
            whatsapp:    '',
            email:       '',
            horario:     '',
            rating:      selectedService.rating,
            image:       selectedService.image,
            reviewsCount: selectedService.reviews,
            contributor: selectedService.contributor,
          }}
          onBack={() => setSelectedService(null)}
        />
      </>
    );
  }

  return (
    <motion.div className="min-h-screen pb-24"
      style={{ background: dm.bg, fontFamily: 'Nunito, sans-serif' }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}>

      {/* Header com filtragem local */}
      <div className="sticky top-0 z-10" style={{ borderBottom: '2px solid #E5E7EB' }}>
        <MobileHeader
          searchContext="profile-services"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAIClick={() => onChat?.()}
        />
      </div>

      {/* Botão voltar - abaixo do header */}
      <div className="px-4 pt-4">
        <button 
          onClick={onBack}
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: dm.back }}
        >
          <ChevronLeft size={20} strokeWidth={2.5} style={{ color: dm.text }} />
        </button>
      </div>

      <div className="px-4 pt-3">
        {/* Filtros de estado */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filters.map(f => (
            <motion.button key={f} whileTap={{ scale: 0.95 }} onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap"
              style={{ background: filter === f ? '#2BB5C8' : dm.back, color: filter === f ? 'white' : dm.text2 }}>
              {f}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Grid 2 colunas — filtrado */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 px-4 pt-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="rounded-3xl overflow-hidden shadow-sm animate-pulse"
              style={{ background: dm.surface }}>
              <div style={{ height: 200, background: dm.skel }} />
              <div className="p-2.5 space-y-2">
                <div className="h-3 rounded w-3/4" style={{ background: dm.skel }} />
                <div className="h-3 rounded w-1/2" style={{ background: dm.skel }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 px-4 pt-4">
          {filtered.filter(s => !searchQuery || s.title.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 ? (
            <div className="col-span-2 flex flex-col items-center py-16 gap-2">
              <Briefcase size={40} color="#D1D5DB" strokeWidth={1.5} />
              <p className="text-sm font-bold" style={{ color: '#9CA3AF' }}>
                {searchQuery ? `Nenhum resultado para "${searchQuery}"` : filter === 'Todos' ? 'Ainda não criaste nenhum serviço' : `Nenhum serviço "${filter}"`}
              </p>
            </div>
          ) : filtered.filter(s => !searchQuery || s.title.toLowerCase().includes(searchQuery.toLowerCase())).map(s => {
            const catLabel = translateServiceCategory(s.category);
            const badgeBg  = SERVICE_BADGE_COLORS[catLabel] || '#1B5E3B';
            return (
              <motion.div key={s.id} whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedService(s)}
                className="rounded-3xl overflow-hidden shadow-sm cursor-pointer"
                style={{ background: dm.surface }}>

                {/* Imagem — altura 200px igual ao ServicesListing */}
                <div className="relative" style={{ height: 200 }}>
                  <img src={s.image} alt={s.title} className="w-full h-full object-cover"
                    onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE; }} />
                  <div className="absolute inset-0"
                    style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 50%)' }} />

                  {/* Badge de status — top left */}
                  <span className="absolute top-2.5 left-2.5 text-[9px] font-bold px-2 py-0.5 rounded-full"
                    style={{
                      background: s.status === 'Aprovado' ? '#EEF7F0' : s.status === 'Cancelado' ? '#FEF2F2' : '#FFF3E0',
                      color:      s.status === 'Aprovado' ? '#1B5E3B' : s.status === 'Cancelado' ? '#EF4444' : '#F4821F',
                    }}>
                    {s.status}
                  </span>

                  {/* Rating pill — bottom left */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1.5 rounded-full"
                    style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
                    <Star size={12} fill={s.rating > 0 ? '#FBBF24' : 'none'} stroke={s.rating > 0 ? 'none' : '#9CA3AF'} />
                    <span className="text-white text-xs font-bold">
                      {s.rating > 0 ? s.rating.toFixed(1) : 'Novo'}
                    </span>
                    {s.rating > 0 && <span className="text-white/80 text-[10px]">({s.reviews})</span>}
                  </div>
                </div>

                {/* Conteúdo */}
                <div className="p-2.5 text-left">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="text-sm font-black leading-tight flex-1" style={{ color: dm.text }}>{s.title}</h3>
                    <span className="ml-2 text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{ background: badgeBg + '18', color: badgeBg }}>
                      {catLabel}
                    </span>
                  </div>

                  {/* Acções */}
                  <div className="flex items-center justify-between pt-2 border-t"
                    style={{ borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#F3F4F6' }}>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={e => { e.stopPropagation(); toggleFavorite({ id: s.id, type: 'service', name: s.title, image: s.image ?? PLACEHOLDER_IMAGE, tag: catLabel, rating: s.rating, provincia: s.province, categoryKey: s.category }); }}
                        title={isFavorite(s.id) ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
                        aria-label={isFavorite(s.id) ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
                      >
                        <Bookmark size={13} fill={isFavorite(s.id) ? '#1B5E3B' : 'none'} color={isFavorite(s.id) ? '#1B5E3B' : '#9CA3AF'} />
                      </button>
                    </div>
                    {(s.distrito || s.province) && (
                      <div className="flex items-center gap-1 flex-1 justify-center px-1">
                        <MapPin size={9} style={{ color: '#9CA3AF', flexShrink: 0 }} />
                        <span className="text-[10px] truncate" style={{ color: '#9CA3AF' }}>
                          {[s.distrito, s.province].filter(Boolean).join(' · ')}
                        </span>
                      </div>
                    )}
                    <button className="px-2.5 py-1 rounded-lg text-[9px] font-bold text-white"
                      style={{ background: '#1B5E3B' }}
                      onClick={e => { e.stopPropagation(); setSelectedService(s); }}>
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

// ── DestinationsScreen ── Locais do utilizador (reutiliza SuggestionsScreen data) ──
// Para turistas/moradores: "Destinos explorados" = locais que o utilizador sugeriu/adicionou
// (não existe endpoint separado para "explorados" — reutiliza myLocals como fonte honesta)
function DestinationsScreen({ onBack, onChat }: { onBack: () => void; onChat?: (query?: string) => void }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Destination | null>(null);
  const { isDark } = useTheme();
  const dm = {
    bg:      isDark ? '#0F1117' : '#F5F5F0',
    surface: isDark ? '#1A1D27' : '#ffffff',
    border:  isDark ? 'rgba(255,255,255,0.07)' : '#F3F4F6',
    text:    isDark ? '#F0F4FF' : '#1A1A1A',
    back:    isDark ? '#22263A' : '#F3F4F6',
  };

  useEffect(() => {
    const load = async () => {
      try {
        // Usa myLocals em vez do feed global — mostra só os locais do utilizador
        const { data } = await usersApi.myLocals();
        const allLocals: any[] = Array.isArray(data) ? data : (data?.locals ?? data?.results ?? []);

        const userId = user?.id;
        const mine = userId
          ? allLocals.filter((l: any) =>
              l.owner?.id === userId || l.author?.id === userId || l.created_by?.id === userId
            )
          : allLocals;

        setDestinations(mine.map((d: any) => ({
          id: String(d.id), place: d.name || 'Local', desc: d.description || '',
          date: d.createdAt ? new Date(d.createdAt).toLocaleDateString('pt-PT') : '',
          image: extractImages(d)[0] ?? PLACEHOLDER_IMAGE,
          category: d.category || 'Local', catColor: CAT_COLOR[d.category] || CAT_COLOR.default,
          rating: d.rating?.average ?? 0, reviews: d.rating?.count ?? 0,
          provincia: d.location?.province || '',
          ownerId: d.owner?.id || d.author?.id || d.created_by?.id || '',
        })));
      } catch { setDestinations([]); }
      finally { setIsLoading(false); }
    };
    load();
  }, [user?.id]);

  if (selected) {
    return (
      <DestinationDetail
        destination={{ id: selected.id, name: selected.place, category: selected.category,
          provincia: selected.provincia, desc: selected.desc, image: selected.image,
          rating: selected.rating, reviews: selected.reviews, melhorEpoca: 'Todo o ano' }}
        onBack={() => setSelected(null)} onExploreMore={() => setSelected(null)} />
    );
  }

  return (
    <motion.div className="min-h-screen pb-24"
      style={{ background: dm.bg, fontFamily: 'Nunito, sans-serif' }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}>
      <div className="px-4 pt-5 pb-4 sticky top-0 z-10 shadow-sm flex items-center gap-3"
        style={{ background: dm.surface, borderBottom: `1px solid ${dm.border}` }}>
        <button onClick={onBack} className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: dm.back }}>
          <ChevronLeft size={20} strokeWidth={2.5} style={{ color: dm.text }} />
        </button>
        <h1 className="text-lg font-black" style={{ color: dm.text }}>Destinos explorados</h1>
      </div>
      <div className="grid grid-cols-2 gap-3 px-4 pt-4">
        {isLoading
          ? [1, 2, 3, 4].map(i => <div key={i} className="rounded-2xl h-48 animate-pulse" style={{ background: dm.surface }} />)
          : destinations.length === 0
            ? (
              <div className="col-span-2 flex flex-col items-center py-16 gap-2">
                <Compass size={40} color="#D1D5DB" strokeWidth={1.5} />
                <p className="text-sm font-bold" style={{ color: '#9CA3AF' }}>Ainda não exploraste destinos</p>
              </div>
            )
            : destinations.map(d => (
              <DestCard key={d.id} item={d} liked={liked[d.id]}
                onLike={() => setLiked(p => ({ ...p, [d.id]: !p[d.id] }))}
                onClick={() => setSelected(d)} />
            ))
        }
      </div>
    </motion.div>
  );
}

// ── SearchesScreen ── Pesquisas recentes (IA) ────────────────────────────────
function SearchesScreen({ onBack, onChat }: { onBack: () => void; onChat?: (query?: string) => void }) {
  const { isDark } = useTheme();
  const dm = {
    bg: isDark ? '#0F1117' : '#F5F5F0', surface: isDark ? '#1A1D27' : '#ffffff',
    border: isDark ? 'rgba(255,255,255,0.07)' : '#F3F4F6',
    text: isDark ? '#F0F4FF' : '#1A1A1A', back: isDark ? '#22263A' : '#F3F4F6',
  };
  return (
    <motion.div className="min-h-screen pb-24"
      style={{ background: dm.bg, fontFamily: 'Nunito, sans-serif' }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}>
      <div className="px-4 pt-5 pb-4 sticky top-0 z-10 shadow-sm flex items-center gap-3"
        style={{ background: dm.surface, borderBottom: `1px solid ${dm.border}` }}>
        <button onClick={onBack} className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: dm.back }}>
          <ChevronLeft size={20} strokeWidth={2.5} style={{ color: dm.text }} />
        </button>
        <h1 className="text-lg font-black" style={{ color: dm.text }}>Pesquisas recentes (IA)</h1>
      </div>
      <div className="flex flex-col items-center py-16 gap-2">
        <Search size={40} color="#D1D5DB" strokeWidth={1.5} />
        <p className="text-sm font-bold" style={{ color: '#9CA3AF' }}>Ainda não fizeste pesquisas</p>
      </div>
    </motion.div>
  );
}

// ── Labels de role ────────────────────────────────────────────────────────────
const ROLE_LABEL: Record<string, string> = {
  tourist:        'Turista',
  local_business: 'Negócio Local',
  curator:        'Curador',
  admin:          'Admin',
  business:       'Negócio Local',
};

interface UserSuggestion {
  id: string; name: string; avatar?: string; role: string;
  bio?: string; followersCount: number; isFollowing: boolean;
}

// ── FollowingScreen ── Perfis que o utilizador sugeriu (seguiu) ──────────────
function FollowingScreen({ onBack, onChat }: { onBack: () => void; onChat?: (query?: string) => void }) {
  const [users, setUsers] = useState<UserSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProfile, setSelectedProfile] = useState<{ id: string; name: string; avatar?: string; type: string } | null>(null);
  const { isDark } = useTheme();
  const dm = {
    bg:      isDark ? '#0F1117' : '#F5F5F0',
    surface: isDark ? '#1A1D27' : '#ffffff',
    border:  isDark ? 'rgba(255,255,255,0.07)' : '#F3F4F6',
    text:    isDark ? '#F0F4FF' : '#1A1A1A',
    text2:   isDark ? '#6B7A99' : '#6B7280',
    back:    isDark ? '#22263A' : '#F3F4F6',
    input:   isDark ? '#22263A' : '#F3F4F6',
    skel:    isDark ? '#22263A' : '#E5E7EB',
  };

  useEffect(() => {
    // ── ENDPOINT NÃO DOCUMENTADO ──────────────────────────────────────────────
    // Funcionalidade: listar os perfis que o utilizador autenticado segue.
    // Endpoint necessário: GET /api/users/me/following/ (ou equivalente)
    // Método HTTP: GET
    // Parâmetros esperados: limit, page
    // Resposta esperada: { users: [{ id, name, avatar, role, bio, followersCount }] }
    // Estado: não existe no openapi-schema-1. Implementação suspensa.
    // ─────────────────────────────────────────────────────────────────────────
    setLoading(false);
  }, []);

  const filtered = users.filter(u => !search || u.name.toLowerCase().includes(search.toLowerCase()));

  if (selectedProfile) {
    return <PublicProfile author={selectedProfile} onBack={() => setSelectedProfile(null)} />;
  }

  return (
    <motion.div className="min-h-screen pb-24"
      style={{ background: dm.bg, fontFamily: 'Nunito, sans-serif' }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}>

      {/* Cabeçalho */}
      <div className="px-4 pt-5 pb-3 sticky top-0 z-10 shadow-sm"
        style={{ background: dm.surface, borderBottom: `1px solid ${dm.border}` }}>
        <div className="flex items-center gap-3 mb-3">
          <button onClick={onBack} className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: dm.back }}>
            <ChevronLeft size={20} strokeWidth={2.5} style={{ color: dm.text }} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-black" style={{ color: dm.text }}>Perfis que sugeriste</h1>
            {!loading && (
              <p className="text-xs" style={{ color: dm.text2 }}>
                Funcionalidade indisponível
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 pt-16 flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: isDark ? 'rgba(255,255,255,0.06)' : '#F3F4F6' }}>
          <Users size={24} color="#9CA3AF" strokeWidth={1.5} />
        </div>
        <p className="text-sm font-black text-center" style={{ color: dm.text }}>
          Endpoint não disponível
        </p>
        <p className="text-xs text-center leading-relaxed" style={{ color: dm.text2 }}>
          A listagem de perfis sugeridos requer o endpoint{' '}
          <span className="font-mono font-bold">GET /api/users/me/following/</span>
          {' '}que não está documentado no openapi-schema-1.
        </p>
      </div>
    </motion.div>
  );
}

// ── SuggestedProfilesScreen ── Perfis sugeridos para seguir ──────────────────
function SuggestedProfilesScreen({ onBack, onCountReady, onChat }: { onBack: () => void; onCountReady?: (n: number) => void; onChat?: (query?: string) => void }) {
  const [users, setUsers] = useState<UserSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState<Record<string, boolean>>({});
  const [loadingFollow, setLoadingFollow] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<{ id: string; name: string; avatar?: string; type: string } | null>(null);
  const { isDark } = useTheme();
  const dm = {
    bg:      isDark ? '#0F1117' : '#F5F5F0',
    surface: isDark ? '#1A1D27' : '#ffffff',
    border:  isDark ? 'rgba(255,255,255,0.07)' : '#F3F4F6',
    text:    isDark ? '#F0F4FF' : '#1A1A1A',
    text2:   isDark ? '#6B7A99' : '#6B7280',
    back:    isDark ? '#22263A' : '#F3F4F6',
    input:   isDark ? '#22263A' : '#F3F4F6',
    skel:    isDark ? '#22263A' : '#E5E7EB',
  };

  useEffect(() => {
    // ── ENDPOINT NÃO DOCUMENTADO ──────────────────────────────────────────────
    // Funcionalidade: listar sugestões de perfis para seguir.
    // Endpoint necessário: GET /api/users/suggestions/
    // Método HTTP: GET
    // Parâmetros esperados: limit, page
    // Resposta esperada: { users: [{ id, name, avatar, role, bio, isFollowing, followersCount }] }
    // Estado: não existe no openapi-schema-1. Implementação suspensa.
    // ─────────────────────────────────────────────────────────────────────────
    onCountReady?.(0);
    setLoading(false);
  }, []);

  const handleToggleFollow = useCallback(async (userId: string) => {
    const isNowFollowing = following[userId] ?? users.find(u => u.id === userId)?.isFollowing ?? false;
    setLoadingFollow(p => ({ ...p, [userId]: true }));
    try {
      if (isNowFollowing) { await usersApi.unfollow(userId); setFollowing(p => ({ ...p, [userId]: false })); }
      else { await usersApi.follow(userId); setFollowing(p => ({ ...p, [userId]: true })); }
    } catch (e: any) { setError(e?.message || 'Erro ao seguir'); }
    finally { setLoadingFollow(p => ({ ...p, [userId]: false })); }
  }, [following, users]);

  const filtered = users.filter(u => !search || u.name.toLowerCase().includes(search.toLowerCase()));

  if (selectedProfile) {
    return (
      <PublicProfile author={selectedProfile} onBack={() => setSelectedProfile(null)} />
    );
  }

  return (
    <motion.div className="min-h-screen pb-24"
      style={{ background: dm.bg, fontFamily: 'Nunito, sans-serif' }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}>
      <div className="px-4 pt-5 pb-3 sticky top-0 z-10 shadow-sm"
        style={{ background: dm.surface, borderBottom: `1px solid ${dm.border}` }}>
        <div className="flex items-center gap-3 mb-3">
          <button onClick={onBack} className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: dm.back }}>
            <ChevronLeft size={20} strokeWidth={2.5} style={{ color: dm.text }} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-black" style={{ color: dm.text }}>Perfis Sugeridos</h1>
            {!loading && (
              <p className="text-xs" style={{ color: dm.text2 }}>
                {users.length} {users.length === 1 ? 'perfil' : 'perfis'}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl" style={{ background: dm.input }}>
          <Search size={15} color="#9CA3AF" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Pesquisar utilizadores..."
            className="flex-1 bg-transparent text-sm outline-none" style={{ color: dm.text }} />
          {search && <button onClick={() => setSearch('')}><X size={14} color="#9CA3AF" /></button>}
        </div>
      </div>
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="mx-4 mt-3 flex items-center gap-2 px-4 py-3 rounded-xl"
            style={{ background: isDark ? 'rgba(248,113,113,0.12)' : '#FEF2F2', color: '#DC2626' }}>
            <AlertCircle size={16} /><p className="text-xs flex-1">{error}</p>
            <button onClick={() => setError(null)}><X size={14} /></button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="px-4 pt-4 space-y-3">
        {loading
          ? [1, 2, 3].map(i => (
              <div key={i} className="rounded-2xl p-4 flex items-center gap-3 animate-pulse"
                style={{ background: dm.surface }}>
                <div className="w-14 h-14 rounded-full" style={{ background: dm.skel }} />
                <div className="flex-1 space-y-2">
                  <div className="h-4 rounded w-2/3" style={{ background: dm.skel }} />
                  <div className="h-3 rounded w-1/2" style={{ background: dm.skel }} />
                </div>
                <div className="w-20 h-9 rounded-xl" style={{ background: dm.skel }} />
              </div>
            ))
          : filtered.length === 0
            ? (
              <div className="flex flex-col items-center py-16 gap-3">
                <Users size={32} color="#D1D5DB" strokeWidth={1.5} />
                <p className="text-sm font-bold text-center" style={{ color: '#9CA3AF' }}>
                  {search ? `Nenhum resultado para "${search}"` : 'Sem sugestões de momento'}
                </p>
              </div>
            )
            : filtered.map((u, index) => {
                const isFollowingUser = following[u.id] ?? u.isFollowing;
                const isBtnLoading = loadingFollow[u.id] ?? false;
                return (
                  <motion.div key={u.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    className="rounded-2xl p-4 flex items-center gap-3 shadow-sm"
                    style={{ background: dm.surface }}>
                    <button
                      className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 focus:outline-none"
                      style={{ border: `2px solid ${dm.border}`, background: 'transparent', padding: 0 }}
                      onClick={() => setSelectedProfile({ id: u.id, name: u.name, avatar: u.avatar, type: u.role })}
                      aria-label={`Ver perfil de ${u.name}`}>
                      {u.avatar
                        ? <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-xl font-black"
                            style={{ background: 'linear-gradient(135deg,#2BB5C8,#1B5E3B)', color: 'white' }}>
                            {u.name.charAt(0).toUpperCase()}
                          </div>}
                    </button>
                    <div className="flex-1 min-w-0">
                      <button
                        className="text-sm font-black truncate text-left focus:outline-none w-full"
                        style={{ color: dm.text, background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                        onClick={() => setSelectedProfile({ id: u.id, name: u.name, avatar: u.avatar, type: u.role })}>
                        {u.name}
                      </button>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: isDark ? 'rgba(74,222,128,0.12)' : '#EEF7F0', color: '#1B5E3B' }}>
                        {ROLE_LABEL[u.role] ?? u.role}
                      </span>
                      {u.bio && <p className="text-xs mt-1 line-clamp-1" style={{ color: dm.text2 }}>{u.bio}</p>}
                    </div>
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleToggleFollow(u.id)} disabled={isBtnLoading}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold flex-shrink-0"
                      style={{ background: isFollowingUser ? dm.back : '#1B5E3B', color: isFollowingUser ? dm.text2 : 'white' }}>
                      {isBtnLoading
                        ? <div className="w-3 h-3 border-2 rounded-full animate-spin" style={{ borderTopColor: 'currentColor' }} />
                        : isFollowingUser ? <UserCheck size={13} strokeWidth={2.5} /> : <UserPlus size={13} strokeWidth={2.5} />}
                      <span>{isBtnLoading ? '...' : isFollowingUser ? 'A seguir' : 'Seguir'}</span>
                    </motion.button>
                  </motion.div>
                );
              })
        }
      </div>
    </motion.div>
  );
}

// ── Componente principal Profile ──────────────────────────────────────────────
export default function Profile({
  onSettings, onLogout: _onLogout, onAddPost, onEditProfile, onSuggest, onChat,
}: ProfileProps) {
  useScrollTop();
  
  // Registrar página no histórico de navegação
  useRegisterPage('profile', 'Perfil', { 
    section: 'user-profile'
  });
  
  const { user } = useAuth();
  const { isDark } = useTheme();
  const dm = {
    bg:      isDark ? '#0F1117' : '#F5F5F0',
    surface: isDark ? '#1A1D27' : '#ffffff',
    border:  isDark ? 'rgba(255,255,255,0.07)' : '#F3F4F6',
    text:    isDark ? '#F0F4FF' : '#1A1A1A',
    text2:   isDark ? '#6B7A99' : '#9CA3AF',
    skel:    isDark ? '#22263A' : '#E5E7EB',
  };
  
  // Estado para pesquisa na barra do Profile
  const [searchQuery, setSearchQuery] = useState('');
  
  // Handlers para a barra de pesquisa
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() && onChat) {
      onChat(searchQuery);
      setSearchQuery(''); // Limpar após enviar
    }
  };
  
  const handleAIClick = () => {
    if (onChat) {
      onChat(); // Abrir chatbot sem query
    }
  };
  
  // Tipo de ecrã activo (null = ecrã principal do perfil)
  type ActiveScreen = 'posts' | 'reviews' | 'suggestions' | 'services' | 'destinations' | 'searches' | 'people' | 'following' | null;
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>(null);

  const name = user?.name || user?.email?.split('@')[0] || 'Utilizador';

  // ── Estatísticas em tempo real ────────────────────────────────────────────
  // Estratégia: as contagens são derivadas da MESMA chamada API que alimenta
  // cada ecrã de listagem — isso garante que o número e a lista nunca divergem.
  //
  // Fontes por indicador:
  //  Publicações  → postsApi.list({ userId })      → conta items retornados
  //  Locais       → usersApi.myLocals()             → conta items filtrados por owner
  //  Serviços     → usersApi.myServices()           → conta items filtrados por provider
  //  Avaliações   → usersApi.myReviews()            → conta items retornados
  //  A seguir     → user.following_count (backend stats) — não existe endpoint de listagem
  //  Perfis sug.  → usersApi.getSuggestions()       → conta items retornados
  const [liveStats, setLiveStats] = useState<LiveStats>({
    posts: 0, locais: 0, servicos: 0, avaliacoes: 0,
    following: 0, suggestions: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);
  // Versão usada para forçar re-fetch das stats (incrementado após CRUD)
  const [statsVersion, setStatsVersion] = useState(0);

  const isBusiness = canCreateBusiness(user?.role, user?.type);

  // Callback que os sub-ecrãs chamam quando carregam os seus dados
  // — actualiza apenas o campo correspondente nas liveStats
  const updateStat = useCallback((field: keyof LiveStats, value: number) => {
    setLiveStats(prev => ({ ...prev, [field]: value }));
  }, []);

  // Função exposta para forçar re-fetch após operações CRUD
  const refreshStats = useCallback(() => {
    setStatsVersion(v => v + 1);
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;

    const load = async () => {
      try {
        setStatsLoading(true);

        // ── Endpoint documentado: GET /api/posts/?userId= ─────────────────────
        // operationId: posts_list — parâmetro userId documentado no OpenAPI
        const postsRes = await postsApi.list({ userId: user.id, limit: 50, sortBy: 'recent' });

        if (cancelled) return;

        // Contagem de publicações — fonte: GET /api/posts/?userId=
        let postsCount = 0;
        if (!postsRes.error && postsRes.data) {
          const d = postsRes.data;
          const items: any[] = Array.isArray(d) ? d : (d?.results ?? d?.posts ?? []);
          postsCount = items.length;
        }

        // ── Endpoints não documentados no OpenAPI — contagens do AuthContext ──
        // GET /api/users/me/locals/   → não existe no openapi-schema-1
        // GET /api/users/me/services/ → não existe no openapi-schema-1
        // GET /api/users/me/reviews/  → não existe no openapi-schema-1
        // GET /api/users/suggestions/ → não existe no openapi-schema-1
        // Fonte: stats do utilizador autenticado via GET /api/users/me/ (AuthContext)
        const locaisCount    = user.locals_count    ?? 0;
        const servicosCount  = user.services_count  ?? 0;
        const followingCount = user.following_count ?? 0;

        setLiveStats({
          posts:       postsCount,
          locais:      locaisCount,
          servicos:    servicosCount,
          avaliacoes:  0,          // endpoint não documentado
          following:   followingCount,
          suggestions: 0,          // endpoint não documentado
        });
      } catch (e) {
        console.error('[Profile] erro ao carregar stats:', e);
        if (!cancelled) {
          setLiveStats({
            posts:       user.posts_count     ?? 0,
            locais:      user.locals_count    ?? 0,
            servicos:    user.services_count  ?? 0,
            avaliacoes:  0,
            following:   user.following_count ?? 0,
            suggestions: 0,
          });
        }
      } finally {
        if (!cancelled) setStatsLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [user?.id, isBusiness, statsVersion]);

  // Skeleton para stats durante carregamento
  const StatVal = ({ v }: { v: number }) => statsLoading
    ? <span className="inline-block w-7 h-5 rounded-md animate-pulse align-middle"
        style={{ background: dm.skel }} />
    : <>{v}</>;

  // ── Definição dos chips de estatística principais ─────────────────────────
  //
  // TURISTA → Publicações | Locais | A seguir | Avaliações
  // NEGÓCIO → Publicações | Locais | Serviços  | Avaliações
  //
  // Cada chip: { label, value, screen, icon, bg }
  // O campo `screen` determina exactamente qual ecrã de listagem é aberto.

  const stats = isBusiness
    ? [
        {
          icon: <FileText size={20} color="#1B5E3B" strokeWidth={1.8} />,
          value: liveStats.posts,
          label: 'Publicações',
          bg: '#EEF7F0',
          screen: 'posts' as ActiveScreen,
        },
        {
          icon: <MapPin size={20} color="#2BB5C8" strokeWidth={1.8} />,
          value: liveStats.locais,
          label: 'Locais',
          bg: '#EBF8FB',
          screen: 'suggestions' as ActiveScreen,
        },
        {
          icon: <Briefcase size={20} color="#F4821F" strokeWidth={1.8} />,
          value: liveStats.servicos,
          label: 'Serviços',
          bg: '#FFF3E0',
          screen: 'services' as ActiveScreen,
        },
        {
          icon: <Send size={20} color="#7B5EA7" strokeWidth={1.8} />,
          value: liveStats.locais,
          label: 'Sugestões',
          bg: '#F3F0FF',
          screen: 'suggestions' as ActiveScreen,
        },
      ]
    : [
        {
          icon: <FileText size={20} color="#1B5E3B" strokeWidth={1.8} />,
          value: liveStats.posts,
          label: 'Publicações',
          bg: '#EEF7F0',
          screen: 'posts' as ActiveScreen,
        },
        {
          icon: <Send size={20} color="#7B5EA7" strokeWidth={1.8} />,
          value: liveStats.locais,
          label: 'Sugestões',
          bg: '#F3F0FF',
          screen: 'suggestions' as ActiveScreen,
        },
        {
          icon: <Users size={20} color="#2BB5C8" strokeWidth={1.8} />,
          value: liveStats.following,
          label: 'A sugerir',
          bg: '#EBF8FB',
          screen: 'people' as ActiveScreen,
        },
      ];

  // ── Atalhos de actividade ─────────────────────────────────────────────────
  const activities = isBusiness
    ? [
        {
          icon: <FileText  size={18} color="#1B5E3B" />, bg: '#EEF7F0',
          title: 'Minhas publicações',       desc: 'Publicações que partilhaste',
          screen: 'posts' as ActiveScreen,       count: liveStats.posts,
        },
        {
          icon: <MapPin    size={18} color="#2BB5C8" />, bg: '#EBF8FB',
          title: 'Meu local',                desc: 'Local turístico que sugeriste',
          screen: 'suggestions' as ActiveScreen, count: null,
        },
        {
          icon: <Briefcase size={18} color="#F4821F" />, bg: '#FFF3E0',
          title: 'Meus serviços',            desc: 'Serviços que sugeriste',
          screen: 'services' as ActiveScreen,    count: liveStats.servicos,
        },
        {
          icon: <Users     size={18} color="#2BB5C8" />, bg: '#EBF8FB',
          title: 'Perfis Sugeridos',         desc: 'Perfis Sugeridos',
          screen: 'following' as ActiveScreen,   count: liveStats.suggestions,
        },
        {
          icon: <Search    size={18} color="#6B7280" />, bg: '#F3F4F6',
          title: 'Pesquisas recentes (IA)',  desc: 'Últimas buscas que fizeste',
          screen: 'searches' as ActiveScreen,    count: 0,
        },
      ]
    : [
        {
          icon: <FileText  size={18} color="#1B5E3B" />, bg: '#EEF7F0',
          title: 'Minhas publicações',       desc: 'Publicações que partilhaste',
          screen: 'posts' as ActiveScreen,       count: liveStats.posts,
        },
        {
          icon: <Users     size={18} color="#2BB5C8" />, bg: '#EBF8FB',
          title: 'Perfis Sugeridos',         desc: 'Perfis Sugeridos',
          screen: 'following' as ActiveScreen,   count: liveStats.suggestions,
        },
        {
          icon: <Search    size={18} color="#6B7280" />, bg: '#F3F4F6',
          title: 'Pesquisas recentes (IA)',  desc: 'Últimas buscas que fizeste',
          screen: 'searches' as ActiveScreen,    count: 0,
        },
      ];

  // ── Renderização dos sub-ecrãs ────────────────────────────────────────────
  // onCountReady: quando o sub-ecrã termina de carregar os dados, actualiza
  // a contagem correspondente nas liveStats — garante sincronização total.
  if (activeScreen === 'posts')
    return <PostsScreen        onBack={() => setActiveScreen(null)} onCountReady={n => updateStat('posts', n)} onChat={onChat} />;
  if (activeScreen === 'reviews')
    return <ReviewsScreen      onBack={() => setActiveScreen(null)} onCountReady={n => updateStat('avaliacoes', n)} onChat={onChat} />;
  if (activeScreen === 'suggestions')
    return <SuggestionsScreen  onBack={() => setActiveScreen(null)} onCountReady={n => updateStat('locais', n)} onChat={onChat} />;
  if (activeScreen === 'services')
    return <ServicesScreen     onBack={() => setActiveScreen(null)} onCountReady={n => updateStat('servicos', n)} onChat={onChat} />;
  if (activeScreen === 'destinations')
    return <DestinationsScreen onBack={() => setActiveScreen(null)} onChat={onChat} />;
  if (activeScreen === 'searches')
    return <SearchesScreen     onBack={() => setActiveScreen(null)} onChat={onChat} />;
  if (activeScreen === 'people')
    return <SuggestedProfilesScreen onBack={() => setActiveScreen(null)} onCountReady={n => updateStat('suggestions', n)} onChat={onChat} />;
  if (activeScreen === 'following')
    return <FollowingScreen onBack={() => setActiveScreen(null)} onChat={onChat} />;

  // ── Ecrã principal do perfil ──────────────────────────────────────────────
  return (
    <div className="min-h-screen pb-24 relative" style={{ background: dm.bg, fontFamily: 'Nunito, sans-serif' }}>
      
      {/* Área unificada: Header + Capa com mesmo fundo splash-bg.jpg */}
      <div className="relative w-full" style={{ height: 168 }}>
        {/* Background splash-bg.jpg unificado */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'url(/images/splash-bg.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        />
        {/* Overlay semi-transparente */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0.15) 100%)',
          }}
        />
        
        {/* Header integrado - mesma estrutura do MobileHeader mas sem fundo próprio */}
        <div className="relative px-4 sm:px-6 md:px-8" style={{ paddingTop: '10px', paddingBottom: '10px' }}>
          <div className="max-w-full mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4">
            {/* Logótipo "Txopela Tour" */}
            <h1 
              className="text-white font-bold tracking-wide flex-shrink-0"
              style={{ 
                fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)',
                fontFamily: 'cursive, "Brush Script MT", "Lucida Handwriting", "Apple Chancery", fantasy',
                textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)'
              }}
            >
              Txopela Tour
            </h1>

            {/* Barra de pesquisa integrada - funcional */}
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center rounded-2xl shadow-lg w-full flex-1 border transition-all duration-200 focus-within:border-white/40"
              style={{ 
                background: 'rgba(255,255,255,0.18)',
                backdropFilter: 'blur(28px)',
                WebkitBackdropFilter: 'blur(28px)',
                borderColor: 'rgba(255,255,255,0.25)',
                height: '38px',
                paddingLeft: '12px',
                paddingRight: '12px',
                gap: '8px',
              }}
            >
              {/* Lupa - desaparece ao começar a escrever */}
              <AnimatePresence>
                {!searchQuery && (
                  <motion.div
                    initial={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ duration: 0.1, ease: 'easeOut' }}
                    className="flex-shrink-0"
                  >
                    <Search 
                      size={16}
                      style={{ color: 'rgba(255,255,255,0.85)' }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
              
              <input
                type="text"
                placeholder="Que experiência procuras?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent focus:outline-none min-w-0 text-sm placeholder:text-white/50"
                style={{ 
                  fontFamily: 'Nunito, sans-serif',
                  color: '#ffffff',
                }}
              />
              
              {/* Botão enviar ou IA */}
              {searchQuery.trim() ? (
                <motion.button
                  type="submit"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.1, ease: 'easeOut' }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-shrink-0"
                  aria-label="Pesquisar"
                >
                  {/* Ícone de enviar - paper plane */}
                  <svg 
                    width="18" 
                    height="18" 
                    viewBox="0 0 24 24" 
                    fill="none"
                    stroke="rgba(255,255,255,0.95)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ transform: 'rotate(45deg)' }}
                  >
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  onClick={handleAIClick}
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  whileTap={{ scale: 0.9 }}
                  className="flex items-center gap-1 flex-shrink-0 rounded-full"
                  style={{ 
                    background: 'transparent',
                    padding: '3px 7px',
                  }}
                  aria-label="Assistente IA"
                >
                  <svg 
                    width="14" 
                    height="14" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="rgba(255,255,255,0.9)" 
                    strokeWidth="2"
                  >
                    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
                  </svg>
                  <span 
                    className="font-bold text-xs"
                    style={{ 
                      color: 'rgba(255,255,255,0.9)',
                    }}
                  >
                    IA
                  </span>
                </motion.button>
              )}
            </form>
          </div>
        </div>
        
        {/* Botão settings posicionado no canto */}
        <button onClick={onSettings}
          className="absolute top-16 right-4 w-10 h-10 rounded-full flex items-center justify-center border border-white/30 backdrop-blur-sm"
          style={{ background: 'rgba(255,255,255,0.15)' }}
          aria-label="Configurações">
          <Settings size={20} className="text-white" strokeWidth={1.8} />
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-4">

        {/* Avatar + Nome */}
        <div className="flex items-end -mt-12 mb-5 relative z-10">
          <div className="flex items-end gap-3">
            <div className="relative flex-shrink-0">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-white shadow-lg"
                style={{ border: '4px solid white' }}>
                {user?.avatar
                  ? <img src={user.avatar} alt={name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-3xl font-black"
                      style={{ background: 'linear-gradient(135deg,#2BB5C8,#1B5E3B)', color: 'white' }}>
                      {name.charAt(0).toUpperCase()}
                    </div>}
              </div>
              {shouldShowSuggestScreen(user?.role, user?.type) ? (
                <button onClick={onSuggest}
                  className="absolute bottom-0.5 right-0.5 w-7 h-7 rounded-full flex items-center justify-center shadow border-2 border-white"
                  style={{ background: '#2BB5C8' }}
                  aria-label="Sugerir local">
                  <Plus size={13} className="text-white" />
                </button>
              ) : (
                <button onClick={onAddPost}
                  className="absolute bottom-0.5 right-0.5 w-7 h-7 rounded-full flex items-center justify-center shadow border-2 border-white"
                  style={{ background: '#2BB5C8' }}
                  aria-label="Fazer publicação">
                  <Plus size={13} className="text-white" />
                </button>
              )}
            </div>
            <div className="pb-1">
              <h1 className="text-lg font-black leading-tight" style={{ color: dm.text }}>{name}</h1>
            </div>
          </div>
        </div>

        {/* ── Chips de estatística ── */}
        {/* Negócio: 4 chips (2x2); Outros: 4 chips (2x2) */}
        <div className="grid grid-cols-4 gap-2 mb-5">
          {stats.map(s => (
            <div key={s.label}
              className="rounded-2xl py-3 px-1 flex flex-col items-center gap-0.5 shadow-sm"
              style={{
                background: isDark ? '#1A1D27' : s.bg,
                border: isDark ? `1px solid rgba(255,255,255,0.06)` : 'none',
              }}>
              <span className="text-xl font-black leading-tight" style={{ color: dm.text }}>
                <StatVal v={s.value} />
              </span>
              <span className="text-[10px] font-semibold text-center leading-tight" style={{ color: dm.text2 }}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Atalhos de actividade */}
        <div className="space-y-2 mb-5">
          {activities.map(a => (
            <motion.button key={a.title} whileTap={{ scale: 0.98 }}
              onClick={() => setActiveScreen(a.screen)}
              className="w-full flex items-center gap-4 rounded-2xl p-4 shadow-sm text-left"
              style={{ background: dm.surface }}
              aria-label={a.title}>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: a.bg }}>
                {a.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black truncate" style={{ color: dm.text }}>{a.title}</p>
                <p className="text-xs mt-0.5 truncate" style={{ color: dm.text2 }}>{a.desc}</p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {statsLoading
                  ? <span className="inline-block w-5 h-4 rounded animate-pulse" style={{ background: dm.skel }} />
                  : a.count !== null && <span className="text-sm font-black" style={{ color: dm.text }}>{a.count}</span>
                }
                <ChevronRight size={15} style={{ color: isDark ? '#3A4460' : '#D1D5DB' }} />
              </div>
            </motion.button>
          ))}
        </div>

      </div>
    </div>
  );
}
