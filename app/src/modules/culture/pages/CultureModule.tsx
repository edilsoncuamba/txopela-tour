import { useState } from 'react';
import CultureHome from './CultureHome';
import HeritageList from './HeritageList';
import HeritageDetail from './HeritageDetail';
import type { ProvinceInfo, CulturalHeritage } from '../types';

interface CultureModuleProps {
  /** Query de pesquisa vinda do header centralizado */
  searchQuery?: string;
  onBack: () => void;
  onAuthorPress?: (author: { id: string; name: string; avatar?: string; type: string }) => void;
  /** Callback para notificar mudança de view no módulo */
  onViewChange?: (viewType: 'home' | 'list' | 'detail') => void;
}

type ViewState =
  | { type: 'home' }
  | { type: 'list'; province: ProvinceInfo }
  | { type: 'detail'; heritage: CulturalHeritage; province: ProvinceInfo };

export default function CultureModule({ searchQuery = '', onBack, onAuthorPress, onViewChange }: CultureModuleProps) {
  const [currentView, setCurrentView] = useState<ViewState>({ type: 'home' });

  // Notifica o App quando a view muda
  const changeView = (newView: ViewState) => {
    setCurrentView(newView);
    onViewChange?.(newView.type);
  };

  // Garante scroll ao topo em qualquer troca de view —
  // cobre tanto window como o contentor overflow-y-auto do App
  const scrollTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    // Percorre os elementos pai até encontrar o contentor com scroll
    let el: HTMLElement | null = document.activeElement as HTMLElement | null;
    while (el) {
      if (el.scrollTop > 0) { el.scrollTop = 0; }
      el = el.parentElement;
    }
    // Fallback: scroll de todos os elementos com overflow que possam estar no topo
    document.querySelectorAll<HTMLElement>('[class*="overflow-y"]').forEach(el => {
      el.scrollTop = 0;
    });
  };

  return (
    <>
      {currentView.type === 'home' && (
        <CultureHome
          searchQuery={searchQuery}
          onBack={onBack}
          onProvinceSelect={province => {
            scrollTop();
            changeView({ type: 'list', province });
          }}
        />
      )}

      {currentView.type === 'list' && (
        <HeritageList
          province={currentView.province}
          searchQuery={searchQuery}
          onBack={() => {
            scrollTop();
            changeView({ type: 'home' });
          }}
          onHeritageSelect={heritage => {
            scrollTop();
            changeView({ type: 'detail', heritage, province: currentView.province });
          }}
        />
      )}

      {currentView.type === 'detail' && (
        <HeritageDetail
          heritage={currentView.heritage}
          onBack={() => {
            scrollTop();
            changeView({ type: 'list', province: currentView.province });
          }}
        />
      )}
    </>
  );
}
