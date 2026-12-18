import type { TabType } from '@/types';

/**
 * Hook que retorna o placeholder contextual da barra de pesquisa
 * baseado na tab/página atual.
 * 
 * Cada página tem seu próprio placeholder, mas todas as barras
 * de pesquisa mantêm o mesmo design visual.
 */
export function useSearchContext(activeTab?: TabType, currentPage?: string) {
  const getPlaceholder = (): string => {
    // Se foi fornecida uma página específica, usar isso primeiro
    if (currentPage) {
      if (currentPage.includes('hospedagem') || currentPage.includes('accommodations')) {
        return 'Pesquisar hospedagens...';
      }
      if (currentPage.includes('restaurante') || currentPage.includes('restaurants')) {
        return 'Pesquisar restaurantes...';
      }
      if (currentPage.includes('guias') || currentPage.includes('guides')) {
        return 'Pesquisar guias turísticos...';
      }
      if (currentPage.includes('experiencia') || currentPage.includes('experiences')) {
        return 'Pesquisar experiências...';
      }
      if (currentPage.includes('transporte') || currentPage.includes('transport')) {
        return 'Pesquisar transportes...';
      }
      if (currentPage.includes('servicos') || currentPage.includes('services')) {
        return 'Pesquisar serviços...';
      }
      if (currentPage.includes('destinos') || currentPage.includes('destinations')) {
        return 'Pesquisar destinos...';
      }
    }

    // Baseado na tab ativa
    if (activeTab === 'explore') {
      return 'Explorar Moçambique...';
    }
    if (activeTab === 'map') {
      return 'Pesquisar no mapa...';
    }
    if (activeTab === 'culture') {
      return 'Pesquisar cultura e histórias...';
    }
    if (activeTab === 'profile') {
      return 'Pesquisar no perfil...';
    }

    // Default: placeholder do Home
    return 'Que experiência procuras?';
  };

  return {
    placeholder: getPlaceholder(),
  };
}
