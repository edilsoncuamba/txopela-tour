# Header Persistente — Componentes

Este diretório contém os componentes do **Header Persistente com Barra de Pesquisa Contextual**.

## 📁 Componentes

### MobileHeader.tsx ⭐
**Função:** Header persistente principal para layout mobile

**Características:**
- Logo "Txopela Tour" sempre visível
- Barra de pesquisa integrada
- Placeholder contextual automático
- Posição sticky com z-index 50
- Suporte a tema claro/escuro

**Props:**
```typescript
interface MobileHeaderProps {
  activeTab: TabType;        // Tab ativa (home|explore|map|profile|culture)
  onSearch?: (query: string) => void;   // Handler submit pesquisa
  onAIClick?: () => void;                // Handler botão IA
}
```

**Uso:**
```tsx
<MobileHeader
  activeTab={activeTab}
  onSearch={(query) => handleSearch(query)}
  onAIClick={() => openChatbot()}
/>
```

**Placeholders por Tab:**
- `home` → "Que experiência procuras?"
- `explore` → "Explorar Moçambique..."
- `map` → "Pesquisar no mapa..."
- `profile` → "Pesquisar no perfil..."
- `culture` → "Pesquisar cultura e histórias..."

---

### GlobalSearchBar.tsx
**Função:** Barra de pesquisa reutilizável com design consistente

**Características:**
- Design idêntico à barra de referência
- Botão IA animado (bounce vertical)
- Botão submit ao digitar
- Suporte a tema claro/escuro
- Placeholder configurável

**Props:**
```typescript
interface GlobalSearchBarProps {
  placeholder?: string;              // Texto do placeholder
  onSearch?: (query: string) => void;  // Submit pesquisa
  onAIClick?: () => void;              // Click botão IA
  className?: string;                  // Classes adicionais
}
```

**Uso:**
```tsx
<GlobalSearchBar
  placeholder="Pesquisar hospedagens..."
  onSearch={(query) => handleSearch(query)}
  onAIClick={() => openChatbot()}
/>
```

**Estados Visuais:**
1. **Vazio:** Botão IA visível com animação
2. **Com texto:** Botão submit (→) visível

---

### GlobalLayout.tsx *(Não usado atualmente)*
**Função:** Layout wrapper genérico para páginas

**Características:**
- Logo Txopela Tour no topo
- Barra de pesquisa contextual
- Opções para ocultar elementos
- Suporte a tema claro/escuro

**Props:**
```typescript
interface GlobalLayoutProps {
  children: ReactNode;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  onAIClick?: () => void;
  hideSearchBar?: boolean;
  hideHeader?: boolean;
  className?: string;
}
```

**Uso:**
```tsx
<GlobalLayout
  searchPlaceholder="Pesquisar..."
  onSearch={handleSearch}
  onAIClick={openChatbot}
>
  <YourPageContent />
</GlobalLayout>
```

**Nota:** Criado para flexibilidade futura, atualmente não utilizado.

---

## 🎨 Design Visual

### Cores
- **Logo:** Gradiente `#0077B6` → `#2D6A4F`
- **Botão IA:** `#7B5EA7`
- **Submit:** `#7B5EA7`
- **Background Claro:** Gradiente `#e0f2fe` → `#eff6ff` → `#f0fdf4`
- **Background Escuro:** `rgba(26,29,39,0.97)`

### Dimensões
- **Logo:** 32px × 32px
- **Border Radius:** 16px (rounded-2xl)
- **Padding:** 16px horizontal
- **Gap:** 8px entre elementos

### Animações
- **Logo Hover:** Scale 1.02 (0.2s)
- **Botão IA:** Bounce vertical infinito (1.8s)
- **Submit:** Fade in/out (scale + opacity)
- **Header:** Fade in ao montar (0.3s)

---

## 🔗 Dependências

### Externas
- `framer-motion` — Animações
- `lucide-react` — Ícone de pesquisa

### Internas
- `@/context/ThemeContext` — Hook useTheme
- `@/types` — Tipo TabType

---

## 📖 Documentação Completa

Para documentação detalhada, consulte:

1. **[RESUMO_IMPLEMENTACAO_HEADER.md](../../../RESUMO_IMPLEMENTACAO_HEADER.md)** — Overview completo
2. **[GUIA_VISUAL_HEADER.md](../../../GUIA_VISUAL_HEADER.md)** — Guia visual detalhado
3. **[COMO_TESTAR_HEADER.md](../../../COMO_TESTAR_HEADER.md)** — Guia de testes
4. **[📑_INDICE_HEADER_PERSISTENTE.md](../../../📑_INDICE_HEADER_PERSISTENTE.md)** — Índice completo

---

## 🚀 Início Rápido

### Ver em Ação
```powershell
cd ../../..  # Voltar para app/
npm run dev
```

Abrir `http://localhost:5173` em modo mobile (DevTools: Ctrl+Shift+M)

### Modificar Placeholder
Editar `MobileHeader.tsx`, função `getPlaceholder()`:
```typescript
case 'minha_tab':
  return 'Meu placeholder...';
```

### Adicionar Novo Contexto
1. Adicionar caso no switch de `MobileHeader.tsx`
2. Passar nova tab como prop `activeTab`
3. Placeholder atualiza automaticamente

---

## 🐛 Troubleshooting

### Header não aparece
- Verificar se está em mobile (`md:hidden`)
- Confirmar prop `activeTab` está sendo passada
- Check console para erros

### Placeholder não muda
- Verificar se `activeTab` está mudando
- Console.log `activeTab` para debug
- Confirmar case existe no switch

### Botão IA não anima
- Verificar framer-motion instalado
- Confirmar prop `animate` no botão
- Check console para warnings

---

## 📝 Notas de Desenvolvimento

### Z-Index Hierarchy
- MobileHeader: `z-50`
- Modals/Overlays: `z-60`
- BottomNav: `z-40`

### Responsividade
- MobileHeader: Apenas mobile (`md:hidden`)
- Desktop: Não renderizado (sidebar existente)

### Performance
- Header renderiza 1× na montagem
- Re-renders apenas quando `activeTab` muda
- Animações GPU accelerated (transform, opacity)

---

**Componentes implementados e testados ✅**
