import styled from "styled-components";

/**
 * Единственный прямой потомок `.page` для всей вкладки «История отборов» —
 * как и RatingLayout у текущего рейтинга. Если вместо этого отдавать наружу
 * фрагмент из нескольких элементов, каждый из них получит анимацию riseIn
 * по правилу «.page > *» из globals.css независимо и создаст свой контекст
 * наложения — тот же класс бага, что уже ловили на других вкладках.
 */
export const HistoryContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const FilterFields = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
  flex: 1;

  & > * {
    min-width: 160px;
  }
`;

export const ClearFiltersButton = styled.button`
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--fontfamily);
  font-size: 13px;
  cursor: pointer;
  padding: 10px 4px;
  text-decoration: underline;
  white-space: nowrap;
  align-self: center;

  &:hover {
    color: var(--text);
  }
`;
