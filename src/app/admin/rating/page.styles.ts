import styled, { keyframes } from "styled-components";

const fallOut = keyframes`
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(14px); }
`;

/**
 * Список рейтинга + сводка сбоку (StatsSidebar) в двух колонках: основной
 * блок гибкий, сводка — фиксированной ширины и не растягивается. На узких
 * экранах колонки складываются в одну — сводка уходит под список, а не
 * сжимается до нечитаемой ширины.
 */
export const RatingLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 260px;
  align-items: start;
  gap: 20px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

export const RatingMain = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
`;

/** Переключатель «Текущий рейтинг» / «История отборов» над списком. */
export const TabsRow = styled.div`
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--surface-2);
  border-radius: var(--radius-md);
  width: fit-content;
  margin-bottom: 4px;
`;

export const TabButton = styled.button<{ $active?: boolean }>`
  border: none;
  cursor: pointer;
  padding: 8px 18px;
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
  font-family: var(--fontfamily);
  transition: background 0.15s ease, color 0.15s ease;
  background: ${({ $active }) => ($active ? "var(--surface)" : "transparent")};
  color: ${({ $active }) => ($active ? "var(--text)" : "var(--text-secondary)")};
  box-shadow: ${({ $active }) => ($active ? "var(--shadow-xs)" : "none")};

  &:hover {
    color: var(--text);
  }
`;

/** Строка «семестр + год» в форме завершения отбора (children ConfirmModal). */
export const FinishSelectionFields = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 16px;

  & > * {
    flex: 1;
  }
`;

export const ListArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;

  & > * {
    animation: riseIn 0.36s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  & > *:nth-child(1) { animation-delay: 0.02s; }
  & > *:nth-child(2) { animation-delay: 0.05s; }
  & > *:nth-child(3) { animation-delay: 0.08s; }
  & > *:nth-child(4) { animation-delay: 0.11s; }
  & > *:nth-child(5) { animation-delay: 0.14s; }
  & > *:nth-child(6) { animation-delay: 0.17s; }
  & > *:nth-child(n + 7) { animation-delay: 0.2s; }

  /* Уход: панели улетают вниз в обратном порядке (последняя — первой),
     когда FadeSwitch уводит слой со списком. */
  [data-fade="out"] & > * {
    animation: ${fallOut} 0.3s cubic-bezier(0.4, 0, 1, 1) both;
  }
  [data-fade="out"] & > *:nth-last-child(1) { animation-delay: 0s; }
  [data-fade="out"] & > *:nth-last-child(2) { animation-delay: 0.035s; }
  [data-fade="out"] & > *:nth-last-child(3) { animation-delay: 0.07s; }
  [data-fade="out"] & > *:nth-last-child(4) { animation-delay: 0.105s; }
  [data-fade="out"] & > *:nth-last-child(5) { animation-delay: 0.14s; }
  [data-fade="out"] & > *:nth-last-child(n + 6) { animation-delay: 0.16s; }
`;
