/**
 * FavoritesContext — favoritos persistidos pela API (openapi-schema real).
 *
 * ENDPOINTS CONFIRMADOS (backend Django):
 *
 *   GET    /api/posts/saved/        → SavedPost[] (cada um com { id, post, created_at })
 *   GET    /api/locations/saved/    → SavedLocation[] (cada um com { id, location, created_at })
 *   POST   /api/posts/{id}/save/    → { success, saved: boolean, saves_count }
 *   DELETE /api/posts/{id}/save/    → { success, saved: boolean, saves_count }
 *   POST   /api/locals/{id}/save/   → { success, hasSaved: boolean }
 *   DELETE /api/locals/{id}/save/   → { success, hasSaved: boolean }
 *   POST   /api/services/{id}/save/ → { success, hasSaved: boolean }
 *   DELETE /api/services/{id}/save/ → { success, hasSaved: boolean }
 *
 * O QUE O BACKEND TEM:
 *   ✅ GET /api/posts/saved/ — retorna posts salvos do utilizador
 *   ✅ GET /api/locations/saved/ — retorna locais salvos do utilizador
 *   ✅ POST/DELETE para save/unsave de posts, locais e serviços
 *
 * O QUE O BACKEND NÃO TEM:
 *   ❌ GET /api/services/saved/ — não existe endpoint para serviços salvos
 *
 * ESTRATÉGIA DE PERSISTÊNCIA:
 *   Posts:    ao login → GET /api/posts/saved/ (fonte de verdade)
 *   Locais:   ao login → GET /api/locations/saved/ (fonte de verdade)
 *   Serviços: estado em memória durante a sessão; confirmado via resposta do toggle
 *             (POST/DELETE). Sem persistência entre sessões — limitação do backend.
 *
 * REGRAS:
 *   - Sem localStorage. Sem fallback de storage. A API é a única fonte de verdade.
 *   - Qualquer utilizador autenticado (tourist, local_resident, business) pode usar favoritos.
 *   - Atualização optimista com rollback automático em caso de erro da API.
 *   - Ao logout → limpa imediatamente (useEffect reage a user?.id === undefined).
 *   - Ao login → recarrega posts e locais guardados do backend via endpoints dedicados.
 *   - Pedidos duplicados são ignorados (idempotência garantida pelo optimistic update).
 */
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';
import { useAuthPrompt } from './AuthPromptContext';
import { favoritesApi } from '@/services/api';
import { PLACEHOLDER_IMAGE, extractImages } from '@/utils/dataValidation';
import { translatePostCategory } from '@/utils/translations';

// ── Tipos ─────────────────────────────────────────────────────────────────────

export type FavoriteType = 'local' | 'post' | 'service' | 'heritage';

export interface FavoriteItem {
  id: string;
  type: FavoriteType;
  name: string;
  image: string;
  tag?: string;
  tagBg?: string;
  rating?: number;
  provincia?: string;
  distrito?: string;
  categoryKey?: string;
  raw?: any;
}

interface FavoritesContextValue {
  favorites: FavoriteItem[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (item: FavoriteItem) => Promise<void>;
  clearFavorites: () => void;
  countByType: (type: FavoriteType) => number;
  isLoading: boolean;
  error: string | null;
  /**
   * Sincroniza o estado de um post nos favoritos a partir de dados frescos
   * da API (GET /api/posts/{id}/ → userInteraction.hasSaved), SEM chamar a API
   * de save. Usado pelo PostDetail para reconciliar o coração azul quando o
   * post é aberto fora do feed (e.g. via notificação), mantendo feed e detalhe
   * sincronizados pela mesma fonte de verdade.
   */
  syncPostFromApi: (rawPost: any) => void;
}

// ── Context ───────────────────────────────────────────────────────────────────

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

// ── Mapper: PostList → FavoriteItem ───────────────────────────────────────────

function mapPostToFavorite(raw: any): FavoriteItem {
  const image = extractImages(raw)[0] ?? PLACEHOLDER_IMAGE;
  return {
    id:          String(raw.id),
    type:        'post',
    name:        raw.title ?? raw.content?.slice(0, 60) ?? 'Publicação',
    image,
    tag:         translatePostCategory(raw.category) ?? 'Publicação',
    rating:      0,
    provincia:   raw.province ?? raw.location?.province ?? '',
    distrito:    raw.location?.district ?? '',
    categoryKey: 'post',
    raw,
  };
}

// ── Mapper: Location → FavoriteItem ───────────────────────────────────────────

function mapLocalToFavorite(raw: any): FavoriteItem {
  const image = raw.image ?? extractImages(raw)[0] ?? PLACEHOLDER_IMAGE;
  return {
    id:          String(raw.id),
    type:        'local',
    name:        raw.name ?? 'Local',
    image,
    tag:         raw.category?.name ?? raw.category ?? 'Local',
    rating:      raw.rating ?? 0,
    provincia:   raw.address?.province ?? raw.province ?? '',
    distrito:    raw.address?.district ?? raw.district ?? '',
    categoryKey: 'local',
    raw,
  };
}

// ── Provider ──────────────────────────────────────────────────────────────────

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { requireAuth } = useAuthPrompt();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  // ── Reage a mudanças de sessão ─────────────────────────────────────────────
  // user?.id === undefined → logout → limpa favoritos imediatamente
  // user?.id definido → login → carrega posts E locais guardados do backend
  useEffect(() => {
    if (!user?.id) {
      // Logout ou sem sessão — limpar tudo imediatamente
      setFavorites([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    // Login — carregar posts E locais guardados via endpoints dedicados:
    // GET /api/posts/saved/ e GET /api/locations/saved/
    // Serviços NÃO têm endpoint GET /saved/ — estado em memória apenas.
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    Promise.all([
      favoritesApi.getSavedPosts(),
      favoritesApi.getSavedLocals(),
    ])
      .then(([posts, locals]) => {
        if (cancelled) return;
        const mappedPosts = posts.map(mapPostToFavorite);
        const mappedLocals = locals.map(mapLocalToFavorite);
        const allSaved = [...mappedPosts, ...mappedLocals];
        
        setFavorites(prev => {
          // Preserva serviços já em memória nesta sessão (e.g. de navegação anterior).
          // Substitui posts e locais pela resposta fresca do backend.
          const servicesOnly = prev.filter(f => f.type === 'service');
          const seenIds = new Set(servicesOnly.map(f => f.id));
          const newItems = allSaved.filter(f => !seenIds.has(f.id));
          return [...servicesOnly, ...newItems];
        });
      })
      .catch(() => {
        if (cancelled) return;
        // Falha de rede — não há fallback; favoritos ficam vazios até próxima tentativa.
        setError('Não foi possível carregar favoritos. Verifica a ligação.');
        setTimeout(() => setError(null), 5000);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    // Cleanup: se o user mudar antes de terminar o pedido, ignorar a resposta
    return () => { cancelled = true; };
  }, [user?.id]);

  // ── isFavorite ────────────────────────────────────────────────────────────
  const isFavorite = useCallback(
    (id: string) => favorites.some(f => f.id === id),
    [favorites],
  );

  // ── toggleFavorite ────────────────────────────────────────────────────────
  // Funciona para tourist, local_resident e business — sem restrição de role.
  // Todos os endpoints de save no schema(5) requerem apenas jwtAuth.
  // Visitantes não autenticados vêem o modal de autenticação.
  const toggleFavorite = useCallback(async (item: FavoriteItem): Promise<void> => {
    if (!user?.id) {
      requireAuth('Inicia sessão para guardar nos favoritos.');
      return;
    }

    // 'heritage' não tem endpoint no schema(5) — estado local apenas
    if (item.type === 'heritage') {
      setFavorites(prev =>
        prev.some(f => f.id === item.id)
          ? prev.filter(f => f.id !== item.id)
          : [...prev, item],
      );
      return;
    }

    const alreadySaved = favorites.some(f => f.id === item.id);

    // ── Atualização optimista — UI responde imediatamente ──────────────────
    setFavorites(prev =>
      alreadySaved ? prev.filter(f => f.id !== item.id) : [...prev, item],
    );

    try {
      let res: { data?: { success?: boolean; hasSaved?: boolean } | null; error?: string };

      if (item.type === 'post') {
        // POST /api/posts/{id}/save/  ou  DELETE /api/posts/{id}/save/
        res = alreadySaved
          ? await favoritesApi.unsavePost(item.id)
          : await favoritesApi.savePost(item.id);
      } else if (item.type === 'service') {
        // POST /api/services/{id}/save/  ou  DELETE /api/services/{id}/save/
        res = alreadySaved
          ? await favoritesApi.unsaveService(item.id)
          : await favoritesApi.saveService(item.id);
      } else {
        // 'local' — POST /api/locals/{id}/save/  ou  DELETE /api/locals/{id}/save/
        res = alreadySaved
          ? await favoritesApi.unsaveLocal(item.id)
          : await favoritesApi.saveLocal(item.id);
      }

      if (res.error) {
        // API recusou (e.g. 401, 403, 404) — rollback para estado anterior
        console.warn('[FavoritesContext] API recusou toggle:', res.error);
        setFavorites(prev =>
          alreadySaved ? [...prev, item] : prev.filter(f => f.id !== item.id),
        );
        setError(res.error);
        setTimeout(() => setError(null), 4000);
        return;
      }

      // ── Reconciliação com o servidor ────────────────────────────────────
      // Schema(5): { success: boolean, hasSaved: boolean }
      // hasSaved=true  → item guardado no servidor → deve estar nos favoritos
      // hasSaved=false → item removido no servidor → não deve estar nos favoritos
      const serverHasSaved = res.data?.hasSaved;
      if (serverHasSaved !== undefined) {
        setFavorites(prev => {
          const exists = prev.some(f => f.id === item.id);
          if (serverHasSaved && !exists) return [...prev, item];
          if (!serverHasSaved && exists) return prev.filter(f => f.id !== item.id);
          return prev; // já está no estado correto
        });
      }

      setError(null);

    } catch (e) {
      // Erro de rede — rollback imediato
      setFavorites(prev =>
        alreadySaved ? [...prev, item] : prev.filter(f => f.id !== item.id),
      );
      const msg = e instanceof Error ? e.message : 'Erro de rede';
      setError(msg);
      setTimeout(() => setError(null), 4000);
    }
  }, [user?.id, favorites, requireAuth]);

  // ── clearFavorites ────────────────────────────────────────────────────────
  const clearFavorites = useCallback(() => setFavorites([]), []);

  // ── countByType ───────────────────────────────────────────────────────────
  const countByType = useCallback(
    (type: FavoriteType) => favorites.filter(f => f.type === type).length,
    [favorites],
  );

  // ── syncPostFromApi ────────────────────────────────────────────────────────
  // Reconcilia o estado de favorito de um post a partir de dados da API, sem
  // chamar o endpoint de save. Mantém feed e detalhe sincronizados.
  const syncPostFromApi = useCallback((rawPost: any) => {
    if (!rawPost?.id) return;
    const id = String(rawPost.id);
    const hasSaved = rawPost?.userInteraction?.hasSaved === true;
    setFavorites(prev => {
      const exists = prev.some(f => f.id === id && f.type === 'post');
      if (hasSaved && !exists) {
        // A API confirma que está guardado → adiciona aos favoritos em memória
        const item = mapPostToFavorite(rawPost);
        return prev.some(f => f.id === id) ? prev : [...prev, item];
      }
      if (!hasSaved && exists) {
        // A API confirma que NÃO está guardado → remove dos favoritos em memória
        return prev.filter(f => !(f.id === id && f.type === 'post'));
      }
      return prev;
    });
  }, []);

  return (
    <FavoritesContext.Provider value={{
      favorites,
      isFavorite,
      toggleFavorite,
      clearFavorites,
      countByType,
      isLoading,
      error,
      syncPostFromApi,
    }}>
      {children}
    </FavoritesContext.Provider>
  );
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites deve ser usado dentro de FavoritesProvider');
  return ctx;
}
