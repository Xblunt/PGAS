import styled from "styled-components";

/**
 * Категории: список слева, детали выбранной справа — вместо плотной сетки
 * узких карточек. Имя категории теперь не обрезается и не соревнуется за
 * ширину: список — это навигация, а не сама витрина данных.
 */
export const CategoryLayout = styled.div`
  display: grid;
  grid-template-columns: 300px 1fr;
  align-items: start;
  gap: 20px;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

/* Список «прилипает» при прокрутке длинной детальной панели — характерный
   приём master-detail интерфейсов (почта, настройки и т.п.). На мобильном
   экран слишком узкий для двух колонок одновременно — sticky там не нужен. */
export const ListPanel = styled.div`
  position: sticky;
  top: calc(var(--header-height) + 16px);

  @media (max-width: 860px) {
    position: static;
  }
`;

export const ListCard = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

export const ListSearchWrap = styled.div`
  padding: 12px;
  border-bottom: 1px solid var(--border);
`;

export const ListSummary = styled.div`
  padding: 2px 4px 0;
  font-size: 12px;
  color: var(--text-tertiary);
`;

export const ListScroll = styled.div`
  max-height: calc(100vh - var(--header-height) - 200px);
  overflow-y: auto;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;

  @media (max-width: 860px) {
    max-height: 360px;
  }
`;

export const CategoryRow = styled.button<{ $active?: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border: none;
  border-radius: var(--radius-sm);
  background: ${(p) => (p.$active ? "var(--accent-soft)" : "transparent")};
  cursor: pointer;
  text-align: left;
  font-family: var(--fontfamily);
  transition: background-color 0.15s ease;

  &:hover {
    background: ${(p) => (p.$active ? "var(--accent-soft)" : "var(--surface-hover)")};
  }
`;

export const CategoryRowMain = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const CategoryRowTitle = styled.div<{ $active?: boolean }>`
  font-size: 14px;
  font-weight: 600;
  color: ${(p) => (p.$active ? "var(--accent)" : "var(--text)")};
  overflow-wrap: anywhere;
`;

export const CategoryRowMeta = styled.div`
  font-size: 12px;
  color: var(--text-secondary);
`;

export const CategoryRowBadge = styled.span`
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 700;
  color: var(--text-secondary);
  background: var(--surface-active);
  border-radius: var(--radius-pill);
  padding: 2px 8px;
  white-space: nowrap;
`;

export const InlineHint = styled.div`
  padding: 20px 12px;
  text-align: center;
  font-size: 13px;
  color: var(--text-tertiary);
`;

/* --- Детальная панель --------------------------------------------------- */

export const DetailCard = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  min-height: 340px;
`;

export const DetailHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

export const DetailTitle = styled.h2`
  margin: 0 0 6px;
  font-family: var(--fontfamily);
  font-size: 22px;
  font-weight: 700;
  color: var(--text);
  overflow-wrap: anywhere;
`;

export const DetailPoints = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  color: var(--rank-strong);
  background: var(--rank-soft);
  border-radius: var(--radius-pill);
  padding: 4px 12px;
`;

export const DetailActions = styled.div`
  display: flex;
  gap: 8px;
  flex-shrink: 0;
`;

export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

export const SectionTitle = styled.h3`
  margin: 0;
  font-family: var(--fontfamily);
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
`;

export const SubcategoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 10px;

  & > * {
    animation: riseIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  & > *:nth-child(1) { animation-delay: 0.02s; }
  & > *:nth-child(2) { animation-delay: 0.05s; }
  & > *:nth-child(3) { animation-delay: 0.08s; }
  & > *:nth-child(n + 4) { animation-delay: 0.11s; }
`;

export const SubcategoryCard = styled.div`
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const SubcategoryTop = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
`;

export const SubcategoryName = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  overflow-wrap: anywhere;
`;

export const SubcategoryActions = styled.div`
  display: flex;
  gap: 4px;
  flex-shrink: 0;
`;

export const ValueChipsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

export const ValueChip = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  background: var(--surface-active);
  border-radius: var(--radius-pill);
  padding: 3px 10px;
  white-space: nowrap;
`;
