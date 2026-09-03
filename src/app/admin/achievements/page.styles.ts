import styled, { keyframes } from "styled-components";

const fallOut = keyframes`
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(14px); }
`;

/**
 * Список очереди администратора. Анимации те же, что на экранах рейтинга и
 * пользователей — все три показывают вертикальный список карточек и не
 * должны вести себя по-разному.
 */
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

/** Обёртка для дропдауна статуса внутри <Filters>: без неё он сжимается до
 * ширины текста выбранной опции и "прыгает" при переключении. */
export const StatusFilterWrap = styled.div`
  min-width: 220px;

  @media (max-width: 768px) {
    min-width: 0;
    width: 100%;
  }
`;
