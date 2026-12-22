import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import './App.css';

// ── Transições padrão — usadas em todo o App ──────────────────────────────────
// Ecrãs de detalhe (desktop): fade + deslize subtil para cima
const TX = { duration: 0.2, ease: 'easeOut' } as const;
// Props standard para motion.div de ecrã completo
const SCREEN_ANIM = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: 6 },
  transition: TX,
} as const;

// Contexts
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AppProvider } from '@/context/AppContext';
import { TourismProvider } from '@/context/TourismContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { PostsProvider } from '@/context/PostsContext';
import { ThemeProvider, useTheme, AppShell } from '@/context/ThemeContext';
import { MapProvider, useMapContext } from '@/context/MapContext';
import { AuthPromptProvider, useAuthPrompt } from '@/context/AuthPromptContext';
import { NavigationHistoryProvider } from '@/context/NavigationHistoryContext';
import { ShuffleProvider } from '@/context/ShuffleContext';
import AuthPromptModal from '@/components/AuthPromptModal';

// Services
import { postsApi } from '@/services/api';
import { PLACEHOLDER_IMAGE } from '@/utils/dataValidation';
import { shouldShowSuggestScreen } from '@/utils/permissions';

// Components
import BottomNav from '@/components/BottomNav';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import MobileHeader from '@/components/MobileHeader';

// Pages — Auth
import Login from '@/pages/Login';
import LoginAdmin from '@/pages/LoginAdmin';
import LoginApurador from '@/pages/LoginApurador';

// Pages — App
import SplashScreen from '@/pages/SplashScreen';
import Onboarding from '@/pages/Onboarding';
import Register from '@/pages/Register';
import VerifyEmail from '@/pages/VerifyEmail';
import ForgotPassword from '@/pages/ForgotPassword';
import OAuthCallback from '@/pages/OAuthCallback';
import Home from '@/pages/Home';
import Explore from '@/pages/Explore';
import AddLocal from '@/pages/AddLocal';
import AddPost from '@/pages/AddPost';
import AddService from '@/pages/AddService';
import Map from '@/pages/Map';
import type { PlacePin } from '@/pages/Map';
import Profile from '@/pages/Profile';
import LocalDetail from '@/pages/LocalDetail';
import PostDetail from '@/pages/PostDetail';
import DestinationDetail from '@/pages/DestinationDetail';
import Favorites from '@/pages/Favorites';
import Notifications from '@/pages/Notifications';
import Chatbot from '@/pages/Chatbot';
import SmartSearch from '@/pages/SmartSearch';
import Settings from '@/pages/Settings';
import Bookings from '@/pages/Bookings';
import BookingForm from '@/pages/BookingForm';
import Chat from '@/pages/Chat';
import { CultureModule } from '@/modules/culture';
import AdminDashboard from '@/pages/AdminDashboard';
import ApuradorDashboard from '@/pages/ApuradorDashboard';
import EditProfile from '@/pages/EditProfile';
import ProfileSetupScreen from '@/pages/ProfileSetupScreen';
import BusinessProfileSetupScreen from '@/pages/BusinessProfileSetupScreen';
import NotificationSettings from '@/pages/NotificationSettings';
import PrivacySettings from '@/pages/PrivacySettings';
import PublicProfile from '@/pages/PublicProfile';
import EditPost from '@/pages/EditPost';
import SuggestScreen from '@/pages/SuggestScreen';
import { onboardingStorage } from '@/hooks/useOnboardingState';
// Approver legacy removido — usar ApuradorDashboard

// Types
import type { Local, TabType } from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// Ecrã de acesso não autorizado
// ─────────────────────────────────────────────────────────────────────────────
function UnauthorizedScreen({ message, onBack }: { message: string; onBack: () => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      style={{ background: '#F8FAFC', fontFamily: 'Nunito, sans-serif' }}>
      <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
        style={{ background: '#FEE2E2' }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
      </div>
      <h2 className="text-lg font-black mb-2" style={{ color: '#1A1A1A' }}>Acesso não autorizado</h2>
      <p className="text-sm mb-6" style={{ color: '#6B7280' }}>{message}</p>
      <button onClick={onBack}
        className="px-6 py-3 rounded-2xl text-white font-black text-sm"
        style={{ background: '#1B5E3B' }}>
        Voltar ao login
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tela de detalhe de SERVIÇO vinda do mapa
// ─────────────────────────────────────────────────────────────────────────────
function MapServiceDetail({ pin, onBack }: { pin: PlacePin; onBack: () => void }) {
  return (
    <div className="min-h-screen overflow-y-auto" style={{ background: '#F2F2F7', fontFamily: 'Nunito, sans-serif' }}>
      <div className="bg-white px-4 pt-5 pb-4 sticky top-0 z-10 shadow-sm flex items-center gap-3">
        <button onClick={onBack} className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div className="min-w-0">
          <p className="text-xs font-bold" style={{ color: '#0077B6' }}>Serviço</p>
          <h1 className="text-base font-black truncate" style={{ color: '#1A1A1A' }}>{pin.name}</h1>
        </div>
      </div>
      <div className="max-w-2xl mx-auto px-4 pt-4 pb-20 space-y-4">
        {pin.image && (
          <div className="rounded-2xl overflow-hidden shadow-md" style={{ height: 200 }}>
            <img src={pin.image} alt={pin.name} className="w-full h-full object-cover"
              onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE; }} />
          </div>
        )}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black text-white" style={{ background: '#0077B6' }}>
              {pin.category}
            </span>
            {pin.rating > 0 && (
              <div className="flex items-center gap-0.5">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="#FBBF24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <span className="text-sm font-bold" style={{ color: '#1A1A1A' }}>{pin.rating.toFixed(1)}</span>
                <span className="text-xs" style={{ color: '#9CA3AF' }}>({pin.reviews})</span>
              </div>
            )}
          </div>
          <h2 className="text-lg font-black mb-2" style={{ color: '#1A1A1A' }}>{pin.name}</h2>
          {pin.desc && <p className="text-sm leading-relaxed" style={{ color: '#4B5563' }}>{pin.desc}</p>}
        </div>
        {pin.provincia && (
          <div className="bg-white rounded-2xl p-3 shadow-sm flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0077B6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
            <p className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>{pin.provincia}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tela de detalhe de POST vinda do mapa
// ─────────────────────────────────────────────────────────────────────────────
function MapPostDetail({
  pin, postData, loading, onBack, onAuthorPress,
}: {
  pin: PlacePin;
  postData: any | null;
  loading: boolean;
  onBack: () => void;
  onAuthorPress: (author: { id: string; name: string; avatar?: string; type: string }) => void;
}) {
  const postsApiRef = useRef(postsApi);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#F2F2F7' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#7B5EA7]/30 border-t-[#7B5EA7] rounded-full animate-spin" />
          <p className="text-sm font-bold" style={{ color: '#7B5EA7' }}>A carregar publicação...</p>
        </div>
      </div>
    );
  }

  if (!postData) {
    // Fallback — dados não chegaram
    return (
      <div className="min-h-screen overflow-y-auto" style={{ background: '#F2F2F7', fontFamily: 'Nunito, sans-serif' }}>
        <div className="bg-white px-4 pt-5 pb-4 sticky top-0 z-10 shadow-sm flex items-center gap-3">
          <button onClick={onBack} className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div className="min-w-0">
            <p className="text-xs font-bold" style={{ color: '#7B5EA7' }}>Publicação</p>
            <h1 className="text-base font-black truncate" style={{ color: '#1A1A1A' }}>{pin.name}</h1>
          </div>
        </div>
        <div className="max-w-2xl mx-auto px-4 pt-4 pb-20 space-y-4">
          {pin.image && (
            <div className="rounded-2xl overflow-hidden shadow-md" style={{ height: 220 }}>
              <img src={pin.image} alt={pin.name} className="w-full h-full object-cover"
                onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE; }} />
            </div>
          )}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="text-lg font-black mb-2" style={{ color: '#1A1A1A' }}>{pin.name}</h2>
            {pin.content && <p className="text-sm leading-relaxed" style={{ color: '#4B5563' }}>{pin.content}</p>}
          </div>
        </div>
      </div>
    );
  }

  const post = {
    id:             postData.id ?? pin.id.replace('post-', ''),
    title:          postData.title ?? pin.name,
    description:    postData.content ?? pin.desc ?? '',
    content:        postData.content ?? pin.desc ?? '',
    image:          pin.image ?? undefined,
    images:         postData.images ?? (pin.image ? [pin.image] : []),
    likes_count:    postData.stats?.likes ?? 0,
    comments_count: postData.stats?.comments ?? 0,
    shares_count:   postData.stats?.shares ?? 0,
    saves_count:    postData.stats?.saves ?? 0,
    is_liked:       postData.userInteraction?.hasLiked ?? false,
    is_saved:       postData.userInteraction?.hasSaved ?? false,
    created_at:     postData.createdAt ?? '',
    province:       postData.province ?? pin.provincia,
    location:       postData.location ?? { latitude: pin.lat, longitude: pin.lng },
    author: postData.author
      ? { 
          id: postData.author.id, 
          name: postData.author.name, 
          avatar: postData.author.avatar, 
          type: postData.author.role || postData.author.type || '' 
        }
      : pin.author && (pin.author.role || pin.author.type)
        ? { id: pin.author.id, name: pin.author.name, avatar: pin.author.avatar, type: (pin.author.role || pin.author.type)! }
        : { id: '', name: 'Anónimo', avatar: undefined, type: 'tourist' },
  };

  return (
    <PostDetail
      post={post}
      onBack={onBack}
      onLike={(id) => {
        postsApiRef.current.like(id).catch(() => {});
      }}
      onSave={(id) => {
        postsApiRef.current.save(id).catch(() => {});
      }}
      onShare={(id) => {
        const url = `${window.location.origin}#post-${id}`;
        if (navigator.share) { navigator.share({ title: post.title, text: post.description, url }).catch(() => {}); }
        else { navigator.clipboard?.writeText(url).catch(() => {}); }
      }}
      onAuthorPress={onAuthorPress}
    />
  );
}

// App Content Component
function AppContent() {
  const { isAuthenticated, isLoading, logout, user } = useAuth();
  const { isDark } = useTheme();
  
  // Label dinâmico para navegação (Sidebar e BottomNav)
  // - Visitante (sem login): "Fazer sugestão"
  // - Business autenticado: "Sugerir"
  // - Outros autenticados: "Fazer publicação"
  const isBusiness = shouldShowSuggestScreen(user?.role, user?.type);
  const bottomNavLabel = !isAuthenticated 
    ? 'Fazer sugestão' 
    : (isBusiness ? 'Sugerir' : 'Fazer publicação');
  
  // ── Determinar painel activo via URL hash ──────────────────────────────────
  // #admin       → painel admin
  // #apurador    → painel aprovador
  // (sem hash)   → app normal
  const getInitialPortal = (): 'app' | 'admin' | 'apurador' => {
    const hash = window.location.hash;
    if (hash === '#admin')    return 'admin';
    if (hash === '#apurador') return 'apurador';
    return 'app';
  };
  const [portal, setPortal] = useState<'app' | 'admin' | 'apurador'>(getInitialPortal);

  // Actualiza portal quando o hash muda
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#admin')    setPortal('admin');
      else if (hash === '#apurador') setPortal('apurador');
      else setPortal('app');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  
  // Check if we're on an OAuth callback page
  const isOAuthCallback = window.location.pathname.includes('/auth/');
  
  // App State
  const [showSplash, setShowSplash] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  // loginMode: qual formulário de login mostrar
  const [loginMode, setLoginMode] = useState<'user' | 'admin' | 'apurador'>(() => {
    if (portal === 'admin') return 'admin';
    if (portal === 'apurador') return 'apurador';
    return 'user';
  });
  const [authScreen, setAuthScreen] = useState<'login' | 'register' | 'forgot' | 'verify'>('login');
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [homeRefreshKey, setHomeRefreshKey] = useState(0);

  // ── Configuração inicial de perfil (após cadastro) ────────────────────────
  // true  → mostrar ecrã de configuração inicial (rota exclusiva do registo)
  // false → fluxo normal da app
  const [showInitialSetup, setShowInitialSetup] = useState(false);
  
  // Estado de acesso negado
  const [accessDenied, setAccessDenied] = useState<string | null>(null);

  // ── Acesso público (modo visitante) ───────────────────────────────────────
  // showAuthOverlay=true → ecrã de login/registo sobreposto à app
  // isGuestMode=true     → visitante não autenticado a navegar livremente
  const [showAuthOverlay, setShowAuthOverlay] = useState(false);
  const isGuestMode = !isAuthenticated;

  // Ações para abrir o ecrã de auth a partir do modal de prompt
  const openLoginFromPrompt = useCallback(() => {
    setAuthScreen('login');
    setShowAuthOverlay(true);
  }, []);
  const openRegisterFromPrompt = useCallback(() => {
    setAuthScreen('register');
    setShowAuthOverlay(true);
  }, []);

  // Quando o utilizador autentica, fechar o overlay de auth
  useEffect(() => {
    if (isAuthenticated && showAuthOverlay) {
      setShowAuthOverlay(false);
    }
  }, [isAuthenticated, showAuthOverlay]);

  // Navigation State
  const [selectedLocal, setSelectedLocal] = useState<Local | null>(null);
  const [previousTab, setPreviousTab] = useState<TabType>('home');
  const [showFavorites, setShowFavorites] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatInitialQuery, setChatInitialQuery] = useState<string | undefined>(undefined);
  const [showSmartSearch, setShowSmartSearch] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showProfileView, setShowProfileView] = useState(false);
  const [showAddPost, setShowAddPost] = useState(false);
  const [editPostId, setEditPostId] = useState<string | null>(null);
  /** ID do post mais recentemente criado — passado ao <Map> para zoom automático */
  const [newPostId, setNewPostId] = useState<string | null>(null);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);
  const [showPrivacySettings, setShowPrivacySettings] = useState(false);
  const [showBookings, setShowBookings] = useState(false);
  const [bookingLocal, setBookingLocal] = useState<Local | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [selectedAuthor, setSelectedAuthor] = useState<{ id: string; name: string; avatar?: string; type: string } | null>(null);
  const [showCulture, setShowCulture] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // ── Estado Global de Pesquisa Centralizada ────────────────────────────────
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [globalSearchContext, setGlobalSearchContext] = useState<'home' | 'map' | 'favorites' | 'culture-home' | 'culture-heritage' | 'profile' | 'detail'>('home');
  const [cultureViewType, setCultureViewType] = useState<'home' | 'list' | 'detail'>('home');

  /**
   * Sub-fluxo de sugestão — apenas para LOCAL_BUSINESS no tab 'add'.
   * null       → mostra SuggestScreen (seleção)
   * 'local'    → abre AddLocal
   * 'service'  → abre AddService
   * 'post'     → abre AddPost
   * Quando activeTab !== 'add', este estado é ignorado.
   */
  const [suggestFlow, setSuggestFlow] = useState<'local' | 'service' | 'post' | null>(null);

  // ── Detalhe a partir do mapa — pin seleccionado e dados do post ────────────
  const [mapDetail,            setMapDetail]            = useState<PlacePin | null>(null);
  const [mapPostDetailData,    setMapPostDetailData]    = useState<any | null>(null);
  const [mapPostDetailLoading, setMapPostDetailLoading] = useState(false);

  // Actualizar contexto de pesquisa baseado no tab activo e navegação
  useEffect(() => {
    // Se estamos a mostrar um detalhe (selectedLocal, mapDetail, selectedAuthor ou cultura em modo detalhe),
    // usar o contexto 'detail'
    const isInDetailView = selectedLocal !== null || 
                          mapDetail !== null || 
                          selectedAuthor !== null ||
                          (showCulture && cultureViewType === 'detail');
    
    if (isInDetailView) {
      setGlobalSearchContext('detail');
    } else {
      // Não estamos em detalhes, usar o contexto normal baseado na navegação
      if (showCulture) {
        setGlobalSearchContext(cultureViewType === 'home' ? 'culture-home' : 'culture-heritage');
      } else if (activeTab === 'map') {
        setGlobalSearchContext('map');
      } else if (activeTab === 'explore') {
        setGlobalSearchContext('favorites');
      } else {
        // Profile usa a pesquisa do home (não tem pesquisa própria)
        setGlobalSearchContext('home');
      }
    }
  }, [activeTab, showCulture, cultureViewType, selectedLocal, mapDetail, selectedAuthor]);

  useEffect(() => {
    // Onboarding visto — marca em memória apenas (sem storage)
  }, []);

  const { notifyNewResource } = useMapContext();

  /**
   * Handler partilhado para AddPost.onSuccess nos dois layouts.
   * - Guarda o postId para o mapa fazer zoom automático.
   * - Se o post tiver localização válida, navega para o tab do mapa.
   * - Caso contrário, vai para o home como antes.
   */
  const handleAddPostSuccess = useCallback((_postId?: string, _hasLocation?: boolean) => {
    setShowAddPost(false);
    setSuggestFlow(null);
    setHomeRefreshKey(prev => prev + 1);
    // Sempre navegar directo ao home, sem passar pelo mapa ou detalhes do post
    setActiveTab('home');
  }, []);

  /**
   * Chamado pelo Map quando o utilizador clica num pin ou card.
   * Abre a tela de detalhe correspondente (local, serviço ou post).
   * Para posts, faz fetch via GET /api/posts/{id}/ para obter dados completos.
   */
  const handleMapDetailPress = useCallback((pin: PlacePin) => {
    setMapDetail(pin);
    setMapPostDetailData(null);
    if (pin.pinType === 'post') {
      const postId = pin.id.replace('post-', '');
      setMapPostDetailLoading(true);
      postsApi.get(postId)
        .then(res => { if (res.data) setMapPostDetailData(res.data); })
        .finally(() => setMapPostDetailLoading(false));
    }
  }, []);

  const handleMapDetailBack = useCallback(() => {
    setMapDetail(null);
    setMapPostDetailData(null);
    setMapPostDetailLoading(false);
    // Garantir que voltamos ao tab do mapa
    setActiveTab('map');
  }, []);

  // ── Após login bem-sucedido, redireciona conforme role ────────────────────
  // O AuthContext actualiza `user` — quando muda e estamos autenticados,
  // verificamos o role e navegamos para o portal correcto
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const role = user.role || '';

    // Painel admin
    if (loginMode === 'admin') {
      if (role === 'admin') {
        setPortal('admin');
      } else {
        setAccessDenied(`A tua conta tem role "${role}". O painel admin requer role "admin".`);
        logout();
      }
      return;
    }

    // Painel apurador
    if (loginMode === 'apurador') {
      if (role === 'curator' || role === 'admin') {
        setPortal('apurador');
      } else {
        setAccessDenied(`A tua conta tem role "${role}". O painel do aprovador requer role "curator" ou "admin".`);
        logout();
      }
      return;
    }

    // App normal — bloqueia admin/curator de entrar no app normal
    if (loginMode === 'user') {
      if (role === 'admin') {
        setPortal('admin');
      } else if (role === 'curator') {
        setPortal('apurador');
      }
      // Outros roles (tourist, guide, business, etc.) ficam no app normal
    }
  }, [isAuthenticated, user, loginMode]);

  // Actualiza loginMode quando portal muda (sincroniza os dois)
  useEffect(() => {
    if (portal === 'admin')    setLoginMode('admin');
    else if (portal === 'apurador') setLoginMode('apurador');
    else setLoginMode('user');
  }, [portal]);

  const handleLogout = async () => {
    await logout();
    setAccessDenied(null);
    setPortal('app');
    setLoginMode('user');
    window.location.hash = '';
    setShowFavorites(false);
    setShowNotifications(false);
    setShowSettings(false);
    setSelectedAuthor(null);
    setAuthScreen('login');  // garante que o destino é sempre Login, independentemente de como o utilizador entrou
    setActiveTab('home');
    setShowAuthOverlay(false);
  };

  // Handle tab change — tabs privados requerem autenticação
  const handleTabChange = (tab: TabType) => {
    // Tabs que requerem autenticação
    const privateTabs: TabType[] = ['explore', 'add', 'profile'];
    if (!isAuthenticated && privateTabs.includes(tab)) {
      setAuthScreen('login');
      setShowAuthOverlay(true);
      return;
    }
    if (tab === 'culture') {
      setShowCulture(true);
      return;
    }
    setShowCulture(false);
    // Limpar detalhe do mapa quando se navega para outro tab
    setMapDetail(null);
    setMapPostDetailData(null);
    setMapPostDetailLoading(false);
    // Repor sub-fluxo de sugestão quando se sai do tab 'add'
    if (tab !== 'add') setSuggestFlow(null);
    setPreviousTab(activeTab);
    setActiveTab(tab);
  };

  // Handle local press
  const handleLocalPress = (local: Local) => {
    setPreviousTab(activeTab);
    setSelectedLocal(local);
  };

  // Handle back from local detail
  const handleBackFromDetail = () => {
    setSelectedLocal(null);
    setActiveTab(previousTab);
  };

  // Preview de UI (dev) — permite inspeccionar ecrãs atrás do login
  if (import.meta.env.DEV && window.location.hash === '#dev-privacy') {
    return (
      <AppShell>
        <PrivacySettings onBack={() => { window.location.hash = ''; }} />
      </AppShell>
    );
  }

  // Loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-[#1B5E3B]/30 border-t-[#1B5E3B] rounded-full animate-spin" />
      </div>
    );
  }

  // OAuth callback
  if (isOAuthCallback) {
    return <OAuthCallback />;
  }

  // ── PAINEL ADMIN ────────────────────────────────────────────────────────────
  if (portal === 'admin') {
    if (!isAuthenticated) {
      return (
        <LoginAdmin
          onSuccess={() => { /* tratado no useEffect de role */ }}
          onWrongRole={() => setAccessDenied('Não possui permissão para este painel.')}
        />
      );
    }
    return (
      <AppShell>
        <ProtectedRoute
          requiredRole="admin"
          onUnauthorized={(reason) => {
            const msg = reason === 'no_token'
              ? 'Sessão expirada. Faz login novamente.'
              : 'Acesso não autorizado para este painel. Requer role "admin".';
            setAccessDenied(msg);
            if (reason === 'no_token') logout();
          }}
        >
          <AdminDashboard onLogout={handleLogout} />
        </ProtectedRoute>
      </AppShell>
    );
  }

  // ── PAINEL APURADOR ─────────────────────────────────────────────────────────
  if (portal === 'apurador') {
    if (!isAuthenticated) {
      return (
        <LoginApurador
          onSuccess={() => { /* tratado no useEffect de role */ }}
          onWrongRole={() => setAccessDenied('Não possui permissão para este painel.')}
        />
      );
    }
    return (
      // forceLight=true: apurador é SEMPRE tema claro, sem excepção
      <AppShell forceLight>
        <ProtectedRoute
          requiredRole="curator"
          onUnauthorized={(reason) => {
            const msg = reason === 'no_token'
              ? 'Sessão expirada. Faz login novamente.'
              : 'Acesso não autorizado para este painel. Requer role "curator" ou "admin".';
            setAccessDenied(msg);
            if (reason === 'no_token') logout();
          }}
        >
          <ApuradorDashboard onLogout={handleLogout} />
        </ProtectedRoute>
      </AppShell>
    );
  }

  // ── ECRÃ DE ACESSO NEGADO ───────────────────────────────────────────────────
  if (accessDenied) {
    return (
      <UnauthorizedScreen
        message={accessDenied}
        onBack={() => {
          setAccessDenied(null);
          setPortal('app');
          setLoginMode('user');
          window.location.hash = '';
        }}
      />
    );
  }

  // Splash / Onboarding — sem tema (pré-autenticação)
  if (showSplash) return <SplashScreen onComplete={() => setShowSplash(false)} />;
  if (showOnboarding) return (
    <Onboarding onComplete={() => { setShowOnboarding(false); }} />
  );

  // ── AUTH SCREENS (app normal) — apresentados como overlay sobre a app pública ──
  // Quando showAuthOverlay=true, a app fica por baixo e o ecrã de auth sobrepõe-se.
  // Isto permite que o visitante regresse ao ponto onde estava após autenticar.
  // NOTA: os wrappers NÃO podem usar transform/opacity no motion.div directamente
  // pois isso criaria um novo stacking context que confina os `position:fixed`
  // das imagens de fundo. Usamos um div wrapper sem estilo.
  if (!isAuthenticated && showAuthOverlay) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 100 }}>
        <AnimatePresence mode="wait">
          {authScreen === 'login' && (
            <div key="login" style={{ position: 'absolute', inset: 0 }}>
              <Login
                onLogin={() => { /* tratado no useEffect de role */ }}
                onRegister={() => setAuthScreen('register')}
                onForgotPassword={() => setAuthScreen('forgot')}
                onBack={isGuestMode ? () => setShowAuthOverlay(false) : undefined}
              />
            </div>
          )}
          {authScreen === 'register' && (
            <div key="register" style={{ position: 'absolute', inset: 0 }}>
              <Register
                onRegister={() => {
                  // Fechar overlay e encaminhar para a configuração inicial
                  // (nunca directamente para Home após um novo registo)
                  setShowAuthOverlay(false);
                  setShowInitialSetup(true);
                  setActiveTab('home');
                }}
                onBack={() => setAuthScreen('login')}
                onOTPRequired={(email) => { setVerifyEmail(email); setAuthScreen('verify'); }}
              />
            </div>
          )}
          {authScreen === 'verify' && verifyEmail && (
            <div key="verify" style={{ position: 'absolute', inset: 0 }}>
              <VerifyEmail email={verifyEmail} onVerified={() => { setVerifyEmail(null); setAuthScreen('login'); }}
                onBack={() => setAuthScreen('login')} />
            </div>
          )}
          {authScreen === 'forgot' && (
            <div key="forgot" style={{ position: 'absolute', inset: 0 }}>
              <ForgotPassword onBack={() => setAuthScreen('login')} />
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ── CONFIGURAÇÃO INICIAL DE PERFIL ─────────────────────────────────────────
  // Apresentada exclusivamente após o primeiro registo bem-sucedido.
  // Condições de entrada:
  //   1. Utilizador autenticado (registo concluído com tokens em memória)
  //   2. showInitialSetup=true (activado pelo onRegister callback)
  //   3. Onboarding ainda não marcado como concluído para este userId
  // O ecrã é dismissível via «Guardar e continuar» ou «Pular por agora».
  if (isAuthenticated && showInitialSetup && user && !onboardingStorage.isDone(user.id)) {
    const handleSetupDone = () => {
      onboardingStorage.markDone(user.id);
      setShowInitialSetup(false);
      setActiveTab('home');
    };
    const handleSetupBack = () => {
      // Voltar ao login/registo não faz sentido após a conta já ter sido criada —
      // encaminhar simplesmente para Home (mesma acção que Pular)
      handleSetupDone();
    };

    const isBusiness = user.role === 'local_business' || user.role === 'business' || user.type === 'business';
    const isCurator = user.role === 'guide' || user.role === 'curator' || user.type === 'curator';

    return (
      <AppShell>
        {isBusiness ? (
          <BusinessProfileSetupScreen
            isInitialSetup
            onDone={handleSetupDone}
            onBack={handleSetupBack}
          />
        ) : (
          <ProfileSetupScreen
            isInitialSetup
            onDone={handleSetupDone}
            onBack={handleSetupBack}
          />
        )}
      </AppShell>
    );
  }

  // Se showInitialSetup=true mas o onboarding já estava marcado (userId já completou
  // o setup antes), o bloco acima não renderiza e chegamos aqui com showInitialSetup=true.
  // Não chamamos setShowInitialSetup dentro do render — a condição acima simplesmente
  // não corresponde e a app renderiza normalmente. O flag será limpo na próxima interacção.

  // ── MAIN APP — envolvido em AppShell para aplicar data-theme ───────────────
  // Visitantes não autenticados vêem a app pública normalmente.
  // showAuthOverlay=false significa que o visitante está a navegar livremente.
  return (
    <AppShell>
      {/* ── DESKTOP LAYOUT ─────────────────────────────────────────────────── */}
      <div className="hidden md:flex min-h-screen" style={{ background: isDark ? '#0F1117' : '#F8F9FB' }}>

        {/* Sidebar colapsável */}
        {(()=> {
          const collapsed = sidebarCollapsed;
          const setCollapsed = setSidebarCollapsed;
          const W = collapsed ? 64 : 240;
          
          // Detecta preferência de movimento reduzido
          const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          
          return (
            <motion.aside
              animate={{ width: W }}
              transition={{
                duration: prefersReducedMotion ? 0.15 : 0.38,
                ease: [0.32, 0.72, 0, 1], // cubic-bezier suave e profissional
              }}
              className="fixed left-0 top-0 h-full z-40 flex flex-col overflow-hidden group"
              style={{
                background: isDark
                  ? 'linear-gradient(165deg, rgba(26,29,39,0.98) 0%, rgba(20,23,31,0.99) 100%)'
                  : 'linear-gradient(165deg, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.97) 100%)',
                backdropFilter: 'blur(24px)',
                borderRight: isDark
                  ? '1px solid rgba(255,255,255,0.06)'
                  : '1px solid rgba(0,0,0,0.06)',
                boxShadow: isDark
                  ? '4px 0 24px rgba(0,0,0,0.3)'
                  : '4px 0 24px rgba(0,0,0,0.04)',
                fontFamily: 'Inter, sans-serif',
                willChange: 'width',
              }}
            >
              {/* Topo: Logo + Txopela Tour (fora do home) + Hamburger */}
              <div 
                className="flex items-center px-4 pt-4 pb-3"
                style={{ 
                  justifyContent: 'center',
                  minHeight: 58, // Altura fixa para evitar saltos
                }}
              >
                {/* Logo fixo — sempre presente */}
                <div 
                  className="w-10 h-10 rounded-2xl overflow-hidden flex-shrink-0 shadow-sm relative"
                >
                  <img src="/images/Logo2.png" alt="Txopela Tour" className="w-full h-full object-contain" />
                  
                  {/* Botão abrir (hover sobre toda a navbar quando colapsada) */}
                  {collapsed && (
                    <button
                      onClick={() => setCollapsed(false)}
                      className="absolute inset-0 flex items-center justify-center rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      title="Abrir barra lateral"
                      style={{
                        background: isDark 
                          ? 'rgba(42,48,60,0.95)' 
                          : 'rgba(248,250,252,0.95)',
                        backdropFilter: 'blur(8px)',
                      }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="7 18 13 12 7 6" />
                        <polyline points="13 18 19 12 13 6" />
                      </svg>
                    </button>
                  )}
                </div>

                {/* Texto e botão fechar — apenas quando expandido */}
                <AnimatePresence mode="wait">
                  {!collapsed && (
                    <motion.div
                      key="header-expanded"
                      initial={{ 
                        opacity: 0, 
                        x: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : -8,
                      }}
                      animate={{ 
                        opacity: 1, 
                        x: 0,
                      }}
                      exit={{ 
                        opacity: 0, 
                        x: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : -4,
                      }}
                      transition={{ 
                        duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.15 : 0.32,
                        ease: [0.32, 0.72, 0, 1],
                      }}
                      className="flex items-center gap-2.5 flex-1 ml-2.5"
                    >
                      {/* Botão fechar */}
                      <button
                        onClick={() => setCollapsed(true)}
                        className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 flex-shrink-0 ml-auto"
                        title="Fechar barra lateral"
                        style={{
                          transition: 'background-color 0.2s ease',
                        }}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="11 18 5 12 11 6" />
                          <polyline points="17 18 11 12 17 6" />
                        </svg>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Divider */}
              <div className="mx-3 mb-2" style={{ height: 1, background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }} />

              {/* Nav items — ordem: Início, Cultura, Mapa, Favoritos, Perfil, Sugerir */}
              <nav className="flex-1 px-2 space-y-0.5">
                {(() => {
                  // Itens principais unificados (inclui Cultura na posição correcta)
                  const allItems: { key: string; label: string; onClick: () => void; isActive: () => boolean; icon: (a: boolean) => React.ReactNode }[] = [
                    {
                      key: 'home',
                      label: 'Início',
                      onClick: () => { setShowCulture(false); handleTabChange('home'); },
                      isActive: () => !showCulture && activeTab === 'home',
                      icon: (a) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={a ? '#0077B6' : '#64748B'} strokeWidth={a ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H5a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/></svg>,
                    },
                    {
                      key: 'culture',
                      label: 'Cultura',
                      onClick: () => setShowCulture(true),
                      isActive: () => showCulture,
                      icon: (a) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={a ? '#0077B6' : '#64748B'} strokeWidth={a ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/></svg>,
                    },
                    {
                      key: 'map',
                      label: 'Mapa',
                      onClick: () => { setShowCulture(false); handleTabChange('map'); },
                      isActive: () => !showCulture && activeTab === 'map',
                      icon: (a) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={a ? '#0077B6' : '#64748B'} strokeWidth={a ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>,
                    },
                    {
                      key: 'explore',
                      label: 'Favoritos',
                      onClick: () => { setShowCulture(false); handleTabChange('explore'); },
                      isActive: () => !showCulture && activeTab === 'explore',
                      icon: (a) => <svg width="18" height="18" viewBox="0 0 24 24" fill={a ? '#0077B6' : 'none'} stroke={a ? '#0077B6' : '#64748B'} strokeWidth={a ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>,
                    },
                    {
                      key: 'profile',
                      label: 'Perfil',
                      onClick: () => { setShowCulture(false); handleTabChange('profile'); },
                      isActive: () => !showCulture && activeTab === 'profile',
                      icon: (a) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={a ? '#0077B6' : '#64748B'} strokeWidth={a ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
                    },
                  ];

                  return (
                    <>
                      {allItems.map(item => {
                        const active = item.isActive();
                        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                        
                        return (
                          <motion.button key={item.key}
                            onClick={item.onClick}
                            whileTap={{ scale: 0.98 }}
                            title={collapsed ? item.label : undefined}
                            className="w-full flex items-center rounded-xl"
                            style={{
                              gap: 12,
                              padding: '10px 12px',
                              justifyContent: collapsed ? 'center' : 'flex-start',
                              background: active
                                ? (isDark ? 'rgba(56,189,248,0.12)' : 'rgba(0,119,182,0.1)')
                                : 'transparent',
                              color: active
                                ? (isDark ? '#38BDF8' : '#0077B6')
                                : (isDark ? '#6B7A99' : '#475569'),
                              fontWeight: active ? 600 : 500,
                              transition: 'background-color 0.2s ease, color 0.2s ease',
                              height: 38,
                            }}>
                            {/* Ícone com largura fixa */}
                            <span 
                              className="flex-shrink-0" 
                              style={{ 
                                width: 18, 
                                height: 18, 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                              }}
                            >
                              {item.icon(active)}
                            </span>
                            
                            {/* Label com animação suave */}
                            <AnimatePresence mode="wait">
                              {!collapsed && (
                                <motion.span
                                  key={`${item.key}-label`}
                                  initial={{ 
                                    opacity: 0, 
                                    x: prefersReducedMotion ? 0 : -8,
                                  }}
                                  animate={{ 
                                    opacity: 1, 
                                    x: 0,
                                  }}
                                  exit={{ 
                                    opacity: 0, 
                                    x: prefersReducedMotion ? 0 : -4,
                                  }}
                                  transition={{ 
                                    duration: prefersReducedMotion ? 0.15 : 0.32,
                                    ease: [0.32, 0.72, 0, 1],
                                  }}
                                  className="text-sm whitespace-nowrap"
                                  style={{ 
                                    overflow: 'hidden',
                                    display: 'block',
                                  }}
                                >
                                  {item.label}
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </motion.button>
                        );
                      })}

                      {/* Divider antes do Sugerir */}
                      <div className="my-2 mx-1" style={{ height: 1, background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }} />

                      {/* Sugerir local / serviço */}
                      <motion.button 
                        onClick={() => { setShowCulture(false); handleTabChange('add'); }} 
                        whileTap={{ scale: 0.98 }}
                        title={collapsed ? bottomNavLabel : undefined}
                        className="w-full flex items-center rounded-xl text-white"
                        style={{
                          gap: 10,
                          padding: '10px 12px',
                          justifyContent: collapsed ? 'center' : 'flex-start',
                          background: 'linear-gradient(135deg, #0F4C2A 0%, #1B7A45 100%)',
                          boxShadow: '0 2px 10px rgba(15,76,42,0.3)',
                          transition: 'box-shadow 0.2s ease',
                          height: 38, // Altura fixa
                        }}
                      >
                        {/* Ícone com largura fixa */}
                        <span 
                          style={{ 
                            width: 16, 
                            height: 16, 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                          </svg>
                        </span>
                        
                        {/* Label com animação */}
                        <AnimatePresence mode="wait">
                          {!collapsed && (
                            <motion.span
                              key="sugerir-label"
                              initial={{ 
                                opacity: 0, 
                                x: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : -8,
                              }}
                              animate={{ 
                                opacity: 1, 
                                x: 0,
                              }}
                              exit={{ 
                                opacity: 0, 
                                x: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : -4,
                              }}
                              transition={{ 
                                duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.15 : 0.32,
                                ease: [0.32, 0.72, 0, 1],
                              }}
                              className="text-sm font-semibold whitespace-nowrap"
                              style={{ 
                                overflow: 'hidden',
                                display: 'block',
                              }}
                            >
                              {bottomNavLabel}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </>
                  );
                })()}
              </nav>

              {/* Bottom — logout ou login para visitantes */}
              <div className="px-2 pb-5 pt-2" style={{ borderTop: isDark ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(0,0,0,0.05)' }}>
                {isAuthenticated ? (
                  <motion.button 
                    onClick={handleLogout} 
                    whileTap={{ scale: 0.98 }}
                    title={collapsed ? 'Sair' : undefined}
                    className="w-full flex items-center rounded-xl hover:bg-red-50"
                    style={{
                      gap: 12,
                      padding: '10px 12px',
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      transition: 'background-color 0.2s ease',
                      height: 38,
                    }}
                  >
                    {/* Ícone com largura fixa */}
                    <span 
                      style={{ 
                        width: 16, 
                        height: 16, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                      </svg>
                    </span>
                    
                    {/* Label */}
                    <AnimatePresence mode="wait">
                      {!collapsed && (
                        <motion.span 
                          key="logout-label" 
                          initial={{ 
                            opacity: 0, 
                            x: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : -8,
                          }}
                          animate={{ 
                            opacity: 1, 
                            x: 0,
                          }}
                          exit={{ 
                            opacity: 0, 
                            x: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : -4,
                          }}
                          transition={{ 
                            duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.15 : 0.32,
                            ease: [0.32, 0.72, 0, 1],
                          }}
                          className="text-sm font-bold whitespace-nowrap" 
                          style={{ 
                            color: '#DC2626',
                            overflow: 'hidden',
                            display: 'block',
                          }}
                        >
                          Sair
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                ) : (
                  /* Visitante — pill outline glass */
                  <motion.button
                    onClick={openLoginFromPrompt}
                    whileHover={{
                      scale: 1.02,
                      background: isDark ? 'rgba(21,128,61,0.14)' : 'rgba(21,128,61,0.08)',
                    }}
                    whileTap={{ scale: 0.96 }}
                    title={collapsed ? "Entrar" : undefined}
                    className="w-full flex items-center font-black"
                    style={{
                      gap: 8,
                      padding: '11px 20px',
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      borderRadius: 100,
                      fontSize: 13,
                      letterSpacing: '0.02em',
                      color: isDark ? '#4ade80' : '#166534',
                      background: isDark ? 'rgba(21,128,61,0.07)' : 'rgba(21,128,61,0.05)',
                      border: `1.5px solid ${isDark ? 'rgba(74,222,128,0.30)' : 'rgba(22,101,52,0.25)'}`,
                      backdropFilter: 'blur(8px)',
                      transition: 'background-color 0.2s ease, border-color 0.2s ease',
                      height: 40,
                    }}
                  >
                    {/* Ícone com largura fixa */}
                    <span
                      style={{ 
                        width: 17, 
                        height: 15, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <svg
                        width="17" height="15" viewBox="0 0 27 24"
                        fill="none" stroke="currentColor" strokeWidth="2.3"
                        strokeLinecap="round" strokeLinejoin="round"
                      >
                        <path d="M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                        <circle cx="10" cy="7" r="4"/>
                        <line x1="23" y1="8" x2="23" y2="14"/>
                        <line x1="26" y1="11" x2="20" y2="11"/>
                      </svg>
                    </span>

                    {/* Label */}
                    <AnimatePresence mode="wait">
                      {!collapsed && (
                        <motion.span
                          key="entrar-label"
                          initial={{ 
                            opacity: 0, 
                            x: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : -8,
                          }}
                          animate={{ 
                            opacity: 1, 
                            x: 0,
                          }}
                          exit={{ 
                            opacity: 0, 
                            x: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : -4,
                          }}
                          transition={{ 
                            duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.15 : 0.32,
                            ease: [0.32, 0.72, 0, 1],
                          }}
                          className="whitespace-nowrap"
                          style={{ 
                            overflow: 'hidden',
                            display: 'block',
                          }}
                        >
                          Entrar
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                )}
              </div>
            </motion.aside>
          );
        })()}

        {/* Main content */}
        <motion.main
          animate={{ marginLeft: sidebarCollapsed ? 64 : 240 }}
          transition={{ 
            duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.15 : 0.38,
            ease: [0.32, 0.72, 0, 1],
          }}
          className={activeTab === 'map' && !mapDetail ? 'flex-1 h-screen overflow-hidden relative' : 'flex-1 min-h-screen overflow-y-auto relative'}
          style={{ '--sidebar-w': `${sidebarCollapsed ? 64 : 240}px` } as React.CSSProperties}
        >
          {/* Header Unificado - Mobile, Tablet e Desktop */}
          {/* Escondido em páginas que possuem o seu próprio header (Settings, Profile, etc.) */}
          {/* Profile NÃO mostra header para começar direto da capa */}
          {!showSettings && !showEditProfile && !showNotificationSettings && !showPrivacySettings && activeTab !== 'add' && activeTab !== 'profile' && !selectedAuthor && (
            <MobileHeader 
              searchContext={globalSearchContext}
              searchQuery={globalSearchQuery}
              onSearchChange={(query) => setGlobalSearchQuery(query)}
              onAIClick={() => setShowChatbot(true)}
            />
          )}
          
          <AnimatePresence mode="wait">
            {!selectedLocal && !showFavorites && !showNotifications && !showChatbot && !showSmartSearch && !showSettings && !showEditProfile && !showProfileView && !showNotificationSettings && !showPrivacySettings && !showBookings && !bookingLocal && !showChat && !selectedAuthor && !showCulture && !showAddPost && !editPostId && !mapDetail && activeTab !== 'add' && (
              <motion.div
                key={activeTab}
                initial={{ opacity: activeTab === 'map' ? 1 : 0, y: 0 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: activeTab === 'map' ? 0 : 6 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                {activeTab === 'home' && <Home refreshKey={homeRefreshKey} sidebarCollapsed={sidebarCollapsed} onLocalPress={handleLocalPress} onNotifications={() => setShowNotifications(true)} onChat={(query) => { if (query) setChatInitialQuery(query); setShowChatbot(true); }} onMyProfile={() => setActiveTab('profile')} onAuthorPress={(author) => setSelectedAuthor(author)} onEditPost={(postId) => setEditPostId(postId)} onCulture={() => setShowCulture(true)} />}
                {activeTab === 'explore' && <Favorites searchQuery={globalSearchQuery} onLocalPress={handleLocalPress} onNotifications={() => setShowNotifications(true)} onChat={() => setShowChatbot(true)} onAuthorPress={(author) => setSelectedAuthor(author)} />}
                {activeTab === 'map' && <Map searchQuery={globalSearchQuery} onLocalPress={handleLocalPress} onBack={() => setActiveTab('home')} newPostId={newPostId} onNewPostIdConsumed={() => setNewPostId(null)} onDetailPress={handleMapDetailPress} onAuthorPress={(author) => setSelectedAuthor(author)} />}
                {activeTab === 'profile' && <Profile onSettings={() => setShowSettings(true)} onLocalPress={handleLocalPress} onLogout={handleLogout} onAddPost={() => setShowAddPost(true)} onEditProfile={() => setShowEditProfile(true)} onSuggest={() => setActiveTab('add')} onChat={(query) => { if (query) setChatInitialQuery(query); setShowChatbot(true); }} />}
              </motion.div>
            )}
            {activeTab === 'add' && !selectedLocal && (
              <motion.div key="add" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {/* Negócio: SuggestScreen (seleção) → sub-fluxo escolhido
                    Outros perfis: vai directamente para AddPost (sem aprovação) */}
                {shouldShowSuggestScreen(user?.role, user?.type) ? (
                  suggestFlow === 'local'   ? (
                    <AddLocal
                      onSuccess={() => { setHomeRefreshKey(prev => prev + 1); setSuggestFlow(null); setActiveTab('home'); }}
                      onBack={() => setSuggestFlow(null)}
                    />
                  ) : suggestFlow === 'service' ? (
                    <AddService
                      onSuccess={() => { setHomeRefreshKey(prev => prev + 1); setSuggestFlow(null); setActiveTab('home'); }}
                      onBack={() => setSuggestFlow(null)}
                    />
                  ) : suggestFlow === 'post' ? (
                    <AddPost
                      onSuccess={(postId, hasLocation) => {
                        setSuggestFlow(null);
                        handleAddPostSuccess(postId, hasLocation);
                      }}
                      onBack={() => { setSuggestFlow(null); setActiveTab('home'); }}
                    />
                  ) : (
                    <SuggestScreen
                      onSuggestLocal={() => setSuggestFlow('local')}
                      onSuggestService={() => setSuggestFlow('service')}
                      onSuggestPost={() => setSuggestFlow('post')}
                      onBack={() => { setSuggestFlow(null); setActiveTab('home'); }}
                    />
                  )
                ) : (
                  /* Viajante / Guia → só publicações, sem aprovação */
                  <AddPost onSuccess={handleAddPostSuccess} onBack={() => setActiveTab('home')} />
                )}
              </motion.div>
            )}
            {selectedLocal && <motion.div key="detail" {...SCREEN_ANIM}><LocalDetail local={selectedLocal} onBack={handleBackFromDetail} onAuthorPress={(author) => { setSelectedLocal(null); setSelectedAuthor(author); }} /></motion.div>}
            {showFavorites && <motion.div key="favorites" {...SCREEN_ANIM}><Favorites onLocalPress={handleLocalPress} onNotifications={() => { setShowFavorites(false); setShowNotifications(true); }} onChat={() => { setShowFavorites(false); setShowChatbot(true); }} onAuthorPress={(author) => { setShowFavorites(false); setSelectedAuthor(author); }} /></motion.div>}
            {showNotifications && <motion.div key="notifications" {...SCREEN_ANIM}><Notifications onNotifications={() => setShowNotifications(false)} onChat={() => { setShowNotifications(false); setShowChatbot(true); }} /></motion.div>}
            {showChatbot && <motion.div key="chatbot" {...SCREEN_ANIM}><Chatbot onBack={() => { setShowChatbot(false); setChatInitialQuery(undefined); }} initialQuery={chatInitialQuery} /></motion.div>}
            {showEditProfile && <motion.div key="edit-profile" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} className="fixed inset-0 z-[60] bg-white overflow-y-auto"><EditProfile onBack={() => setShowEditProfile(false)} /></motion.div>}
            {showAddPost && <motion.div key="add-post" {...SCREEN_ANIM}><AddPost onBack={() => setShowAddPost(false)} onSuccess={handleAddPostSuccess} /></motion.div>}
            {editPostId && <motion.div key="edit-post" {...SCREEN_ANIM}><EditPost postId={editPostId} onBack={() => setEditPostId(null)} onSuccess={() => { setEditPostId(null); setHomeRefreshKey(prev => prev + 1); }} /></motion.div>}
            {showNotificationSettings && <motion.div key="notif-settings" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} className="fixed inset-0 z-[60] bg-white overflow-y-auto"><NotificationSettings onBack={() => setShowNotificationSettings(false)} /></motion.div>}
            {showPrivacySettings && <motion.div key="privacy" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} className="fixed inset-0 z-[60] overflow-y-auto" style={{ background: isDark ? '#0F1117' : '#F5F5F0' }}><PrivacySettings onBack={() => setShowPrivacySettings(false)} /></motion.div>}
            {showSettings && <div key="settings" className="fixed inset-0 bg-white overflow-y-auto" style={{ zIndex: 50 }}><Settings onBack={() => setShowSettings(false)} onLogout={handleLogout} onViewProfile={() => { setShowSettings(false); setActiveTab('profile'); }} onEditProfile={() => setShowEditProfile(true)} onNotifications={() => setShowNotificationSettings(true)} onPrivacy={() => setShowPrivacySettings(true)} /></div>}
            {showBookings && <motion.div key="bookings" {...SCREEN_ANIM}><Bookings onBack={() => setShowBookings(false)} onLocalPress={(local) => { setShowBookings(false); handleLocalPress(local); }} /></motion.div>}
            {bookingLocal && <motion.div key="booking-form" {...SCREEN_ANIM}><BookingForm local={bookingLocal} onBack={() => setBookingLocal(null)} onSuccess={() => { setBookingLocal(null); setShowBookings(true); }} /></motion.div>}
            {showChat && <motion.div key="chat" {...SCREEN_ANIM}><Chat onBack={() => setShowChat(false)} /></motion.div>}
            {selectedAuthor && <motion.div key="public-profile" {...SCREEN_ANIM}><PublicProfile author={selectedAuthor} onBack={() => setSelectedAuthor(null)} /></motion.div>}
            {showCulture && <motion.div key="culture" className="absolute inset-0 bg-white overflow-y-auto" {...SCREEN_ANIM}><CultureModule searchQuery={globalSearchQuery} onBack={() => setShowCulture(false)} onAuthorPress={(author) => { setShowCulture(false); setSelectedAuthor(author); }} onViewChange={setCultureViewType} /></motion.div>}

            {/* ── DETALHES DO MAPA — telas separadas, sem overlay ── */}
            {mapDetail && mapDetail.pinType === 'local' && (
              <motion.div key="map-local-detail" className="overflow-y-auto" {...SCREEN_ANIM}>
                <DestinationDetail
                  destination={{
                    id:          mapDetail.id.replace('local-', ''),
                    name:        mapDetail.name,
                    category:    mapDetail.category,
                    provincia:   mapDetail.provincia,
                    desc:        mapDetail.desc,
                    image:       mapDetail.image ?? '',
                    rating:      mapDetail.rating,
                    reviews:     mapDetail.reviews,
                    badge:       'Local',
                    badgeBg:     mapDetail.color,
                    melhorEpoca: mapDetail.melhorEpoca ?? '',
                  }}
                  onBack={handleMapDetailBack}
                  onExploreMore={handleMapDetailBack}
                  onAuthorPress={(author) => { handleMapDetailBack(); setSelectedAuthor(author); }}
                />
              </motion.div>
            )}
            {mapDetail && mapDetail.pinType === 'service' && (
              <motion.div key="map-service-detail" className="overflow-y-auto" {...SCREEN_ANIM}>
                <MapServiceDetail pin={mapDetail} onBack={handleMapDetailBack} />
              </motion.div>
            )}
            {mapDetail && mapDetail.pinType === 'post' && (
              <motion.div key="map-post-detail" className="overflow-y-auto" {...SCREEN_ANIM}>
                <MapPostDetail
                  pin={mapDetail}
                  postData={mapPostDetailData}
                  loading={mapPostDetailLoading}
                  onBack={handleMapDetailBack}
                  onAuthorPress={(author) => { handleMapDetailBack(); setSelectedAuthor(author); }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.main>
      </div>

      {/* ── MOBILE LAYOUT ──────────────────────────────────────────────────── */}
      <div className={`md:hidden w-full shadow-xl ${activeTab === 'map' && !mapDetail ? 'h-screen overflow-hidden' : 'min-h-screen'}`}
        style={{ background: isDark ? '#0F1117' : '#ffffff' }}>
        
        {/* Header Global Persistente */}
        {!showSettings && !showEditProfile && !showNotificationSettings && !showPrivacySettings && (
          <MobileHeader 
            searchContext={globalSearchContext}
            searchQuery={globalSearchQuery}
            onSearchChange={(query) => setGlobalSearchQuery(query)}
            onAIClick={() => setShowChatbot(true)}
          />
        )}

        <AnimatePresence mode="wait">
          {!selectedLocal && !showFavorites && !showNotifications && !showChatbot && !showSmartSearch && !showSettings && !showEditProfile && !showProfileView && !showNotificationSettings && !showPrivacySettings && !showBookings && !bookingLocal && !showChat && !selectedAuthor && !showCulture && !showAddPost && !editPostId && !mapDetail && activeTab !== 'add' && (
            <motion.div
              key={activeTab}
              initial={{ opacity: activeTab === 'map' ? 1 : 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'home' && (
                <Home
                  refreshKey={homeRefreshKey}
                  onLocalPress={handleLocalPress}
                  onNotifications={() => setShowNotifications(true)}
                  onChat={(query) => { if (query) setChatInitialQuery(query); setShowChatbot(true); }}
                  onMyProfile={() => setActiveTab('profile')}
                  onAuthorPress={(author) => setSelectedAuthor(author)}
                  onEditPost={(postId) => setEditPostId(postId)}
                  onCulture={() => setShowCulture(true)}
                />
              )}
              {activeTab === 'explore' && (
                <Favorites
                  searchQuery={globalSearchQuery}
                  onLocalPress={handleLocalPress}
                  onNotifications={() => setShowNotifications(true)}
                  onChat={() => setShowChatbot(true)}
                  onAuthorPress={(author) => setSelectedAuthor(author)}
                />
              )}
              {activeTab === 'map' && (
                <Map
                  searchQuery={globalSearchQuery}
                  onLocalPress={handleLocalPress}
                  onBack={() => setActiveTab('home')}
                  newPostId={newPostId}
                  onNewPostIdConsumed={() => setNewPostId(null)}
                  onDetailPress={handleMapDetailPress}
                  onAuthorPress={(author) => setSelectedAuthor(author)}
                />
              )}
              {activeTab === 'profile' && (
                <Profile
                  onSettings={() => setShowSettings(true)}
                  onLocalPress={handleLocalPress}
                  onLogout={handleLogout}
                  onAddPost={() => setShowAddPost(true)}
                  onEditProfile={() => setShowEditProfile(true)}
                  onSuggest={() => setActiveTab('add')}
                  onChat={(query) => { if (query) setChatInitialQuery(query); setShowChatbot(true); }}
                />
              )}
            </motion.div>
          )}

          {activeTab === 'add' && !selectedLocal && (
            <motion.div key="add" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
              {/* Negócio mobile: SuggestScreen → sub-fluxo
                  Outros perfis: vai directamente para AddPost (sem aprovação) */}
              {shouldShowSuggestScreen(user?.role, user?.type) ? (
                suggestFlow === 'local'   ? (
                  <AddLocal
                    onSuccess={() => { setHomeRefreshKey(prev => prev + 1); setSuggestFlow(null); setActiveTab('home'); }}
                    onBack={() => setSuggestFlow(null)}
                  />
                ) : suggestFlow === 'service' ? (
                  <AddService
                    onSuccess={() => { setHomeRefreshKey(prev => prev + 1); setSuggestFlow(null); setActiveTab('home'); }}
                    onBack={() => setSuggestFlow(null)}
                  />
                ) : suggestFlow === 'post' ? (
                  <AddPost
                    onSuccess={(postId, hasLocation) => {
                      setSuggestFlow(null);
                      handleAddPostSuccess(postId, hasLocation);
                    }}
                    onBack={() => { setSuggestFlow(null); setActiveTab('home'); }}
                  />
                ) : (
                  <SuggestScreen
                    onSuggestLocal={() => setSuggestFlow('local')}
                    onSuggestService={() => setSuggestFlow('service')}
                    onSuggestPost={() => setSuggestFlow('post')}
                    onBack={() => { setSuggestFlow(null); setActiveTab('home'); }}
                  />
                )
              ) : (
                <AddPost onSuccess={handleAddPostSuccess} onBack={() => setActiveTab('home')} />
              )}
            </motion.div>
          )}

          {selectedLocal && <motion.div key="detail" {...SCREEN_ANIM}><LocalDetail local={selectedLocal} onBack={handleBackFromDetail} onAuthorPress={(author) => { setSelectedLocal(null); setSelectedAuthor(author); }} /></motion.div>}
          {showFavorites && <motion.div key="favorites" {...SCREEN_ANIM}><Favorites onLocalPress={handleLocalPress} onNotifications={() => { setShowFavorites(false); setShowNotifications(true); }} onChat={() => { setShowFavorites(false); setShowChatbot(true); }} onAuthorPress={(author) => { setShowFavorites(false); setSelectedAuthor(author); }} /></motion.div>}
          {showNotifications && <motion.div key="notifications" {...SCREEN_ANIM}><Notifications onNotifications={() => setShowNotifications(false)} onChat={() => { setShowNotifications(false); setShowChatbot(true); }} /></motion.div>}
          {showChatbot && <motion.div key="chatbot" {...SCREEN_ANIM}><Chatbot onBack={() => { setShowChatbot(false); setChatInitialQuery(undefined); }} initialQuery={chatInitialQuery} /></motion.div>}
          {showSmartSearch && <motion.div key="smartsearch" {...SCREEN_ANIM}><SmartSearch onBack={() => setShowSmartSearch(false)} onLocalPress={handleLocalPress} onAuthorPress={(author) => { setShowSmartSearch(false); setSelectedAuthor(author); }} /></motion.div>}
          {showEditProfile && <motion.div key="edit-profile" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} className="fixed inset-0 z-[60] bg-white overflow-y-auto"><EditProfile onBack={() => setShowEditProfile(false)} /></motion.div>}
          {showAddPost && <motion.div key="add-post" {...SCREEN_ANIM}><AddPost onBack={() => setShowAddPost(false)} onSuccess={handleAddPostSuccess} /></motion.div>}
          {editPostId && <motion.div key="edit-post" {...SCREEN_ANIM}><EditPost postId={editPostId} onBack={() => setEditPostId(null)} onSuccess={() => { setEditPostId(null); setHomeRefreshKey(prev => prev + 1); }} /></motion.div>}
          {showNotificationSettings && <motion.div key="notif-settings" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} className="fixed inset-0 z-[60] bg-white overflow-y-auto"><NotificationSettings onBack={() => setShowNotificationSettings(false)} /></motion.div>}
          {showPrivacySettings && <motion.div key="privacy" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} className="fixed inset-0 z-[60] overflow-y-auto" style={{ background: isDark ? '#0F1117' : '#F5F5F0' }}><PrivacySettings onBack={() => setShowPrivacySettings(false)} /></motion.div>}
          {showSettings && <div key="settings" className="fixed inset-0 bg-white overflow-y-auto" style={{ zIndex: 50 }}><Settings onBack={() => setShowSettings(false)} onLogout={handleLogout} onViewProfile={() => { setShowSettings(false); setActiveTab('profile'); }} onEditProfile={() => setShowEditProfile(true)} onNotifications={() => setShowNotificationSettings(true)} onPrivacy={() => setShowPrivacySettings(true)} /></div>}
          {showBookings && <motion.div key="bookings" {...SCREEN_ANIM}><Bookings onBack={() => setShowBookings(false)} onLocalPress={(local) => { setShowBookings(false); handleLocalPress(local); }} /></motion.div>}
          {bookingLocal && <motion.div key="booking-form" {...SCREEN_ANIM}><BookingForm local={bookingLocal} onBack={() => setBookingLocal(null)} onSuccess={() => { setBookingLocal(null); setShowBookings(true); }} /></motion.div>}
          {showChat && <motion.div key="chat" {...SCREEN_ANIM}><Chat onBack={() => setShowChat(false)} /></motion.div>}
          {selectedAuthor && <motion.div key="public-profile" {...SCREEN_ANIM}><PublicProfile author={selectedAuthor} onBack={() => setSelectedAuthor(null)} /></motion.div>}
          {showCulture && <motion.div key="culture" className="fixed inset-0 z-40 bg-white overflow-y-auto" style={{ paddingBottom: 'max(72px, env(safe-area-inset-bottom))' }} {...SCREEN_ANIM}><CultureModule searchQuery={globalSearchQuery} onBack={() => setShowCulture(false)} onAuthorPress={(author) => { setShowCulture(false); setSelectedAuthor(author); }} onViewChange={setCultureViewType} /></motion.div>}

          {/* ── DETALHES DO MAPA — telas separadas, sem overlay ── */}
          {mapDetail && mapDetail.pinType === 'local' && (
            <motion.div key="map-local-detail-m" className="overflow-y-auto" {...SCREEN_ANIM}>
              <DestinationDetail
                destination={{
                  id:          mapDetail.id.replace('local-', ''),
                  name:        mapDetail.name,
                  category:    mapDetail.category,
                  provincia:   mapDetail.provincia,
                  desc:        mapDetail.desc,
                  image:       mapDetail.image ?? '',
                  rating:      mapDetail.rating,
                  reviews:     mapDetail.reviews,
                  badge:       'Local',
                  badgeBg:     mapDetail.color,
                  melhorEpoca: mapDetail.melhorEpoca ?? '',
                }}
                onBack={handleMapDetailBack}
                onExploreMore={handleMapDetailBack}
                onAuthorPress={(author) => { handleMapDetailBack(); setSelectedAuthor(author); }}
              />
            </motion.div>
          )}
          {mapDetail && mapDetail.pinType === 'service' && (
            <motion.div key="map-service-detail-m" className="overflow-y-auto" {...SCREEN_ANIM}>
              <MapServiceDetail pin={mapDetail} onBack={handleMapDetailBack} />
            </motion.div>
          )}
          {mapDetail && mapDetail.pinType === 'post' && (
            <motion.div key="map-post-detail-m" className="overflow-y-auto" {...SCREEN_ANIM}>
              <MapPostDetail
                pin={mapDetail}
                postData={mapPostDetailData}
                loading={mapPostDetailLoading}
                onBack={handleMapDetailBack}
                onAuthorPress={(author) => { handleMapDetailBack(); setSelectedAuthor(author); }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom nav — mobile only */}
        {!selectedLocal && !showFavorites && !showNotifications && !showChatbot && !showSmartSearch && !showSettings && !showEditProfile && !showProfileView && !showNotificationSettings && !showPrivacySettings && !showBookings && !bookingLocal && !showChat && !selectedAuthor && !showAddPost && !editPostId && !mapDetail && activeTab !== 'add' && (
          <BottomNav activeTab={showCulture ? 'culture' : activeTab} onTabChange={handleTabChange} addLabel={bottomNavLabel} isGuest={isGuestMode} onGuestLogin={openLoginFromPrompt} />
        )}
      </div>

      {/* ── Modal de autenticação para visitantes (todas as plataformas) ── */}
      <AuthPromptModal
        onLogin={openLoginFromPrompt}
        onRegister={openRegisterFromPrompt}
      />
    </AppShell>
  );
}

// Main App with Providers
function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ShuffleProvider>
          <NavigationHistoryProvider 
            maxHistorySize={50}
            debug={import.meta.env.DEV}
            defaultFallback={{ path: '/home', label: 'Início' }}
          >
            <MapProvider>
              <AppProvider>
                <AuthPromptProvider>
                  <PostsProvider>
                    <FavoritesProvider>
                      <TourismProvider>
                        <AppContent />
                      </TourismProvider>
                    </FavoritesProvider>
                  </PostsProvider>
                </AuthPromptProvider>
              </AppProvider>
            </MapProvider>
          </NavigationHistoryProvider>
        </ShuffleProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
