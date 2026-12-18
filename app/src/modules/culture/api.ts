// Culture API — usa dados estáticos locais
// Quando o backend implementar os endpoints /api/culture/*, basta trocar as
// funções abaixo por chamadas reais sem alterar nenhum componente.

import type { CulturalHeritage, CulturalHeritageListResponse, ProvinceListResponse } from './types';
import { getProvinces, getHeritage, getHeritageById } from './data';

interface ApiResponse<T> { data?: T; error?: string; }

function ok<T>(data: T): ApiResponse<T> {
  return { data };
}

export const cultureApi = {

  /** Lista de províncias com contagem de patrimónios */
  getProvinces: async (): Promise<ApiResponse<ProvinceListResponse>> => {
    console.time('cultureApi.getProvinces');
    const provinces = getProvinces();
    console.timeEnd('cultureApi.getProvinces');
    return ok({ success: true, data: { provinces } });
  },

  /** Lista patrimónios com filtros */
  getHeritageList: async (params?: {
    province?: string;
    district?: string;
    category?: string;
    criteria?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<CulturalHeritageListResponse>> => {
    console.time('cultureApi.getHeritageList');
    console.log('getHeritageList params:', params);
    // CORREÇÃO: Remover limite padrão artificial de 20
    // Se limit não for especificado, devolver TODOS os resultados
    const all = getHeritage(params);
    const total = all.length;
    console.log('Total heritage items found:', total);
    
    // Se limit for especificado, aplicar paginação
    if (params?.limit !== undefined) {
      const limit = params.limit;
      const page = params.page ?? 1;
      const start = (page - 1) * limit;
      const heritage = all.slice(start, start + limit);
      
      console.timeEnd('cultureApi.getHeritageList');
      return ok({
        success: true,
        data: {
          heritage,
          pagination: { page, limit, total, hasNext: start + limit < total },
        },
      });
    }
    
    // Sem limit especificado → devolver TUDO
    console.timeEnd('cultureApi.getHeritageList');
    return ok({
      success: true,
      data: {
        heritage: all,
        pagination: { page: 1, limit: total, total, hasNext: false },
      },
    });
  },

  /** Detalhes de um único património */
  getHeritageDetail: async (id: string): Promise<ApiResponse<{ success: boolean; data: CulturalHeritage }>> => {
    const item = getHeritageById(id);
    if (!item) return { error: 'Património não encontrado.' };
    return ok({ success: true, data: item });
  },

  /** Toggle favorito — apenas memória (sem backend) */
  toggleFavorite: async (_id: string): Promise<ApiResponse<{ success: boolean; isFavorite: boolean }>> => {
    return ok({ success: true, isFavorite: true });
  },

  /** Incrementar visualizações — silent no-op para dados estáticos */
  incrementView: async (_id: string): Promise<ApiResponse<{ success: boolean }>> => {
    return ok({ success: true });
  },
};
