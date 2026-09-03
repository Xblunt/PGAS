// Filters.styles.ts (обновленная часть для FiltersActions)
import styled from "styled-components";

export const FiltersContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
  /* Filters — прямой ребёнок .page и получает riseIn-анимацию по правилу
     ".page > *" (globals.css), а она анимирует opacity/transform — то есть
     сам компонент становится собственным контекстом наложения. Список ниже
     (тоже прямой ребёнок .page, через FadeSwitch) — тоже. Без явного z-index
     оба контекста без position всё равно участвуют в сравнении как flex-item
     родителя .page (для флекс-элементов z-index работает и без position) и
     складываются по порядку в DOM — значит список, идущий позже, красится
     ПОВЕРХ выпадающего списка внутри Filters, что бы там ни было выставлено
     у DropdownList (z-index:1000 действует только внутри контекста Filters).
     z-index здесь поднимает сам Filters над этим списком. */
  z-index: 2;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
`;

export const FiltersSearchSection = styled.div`
  flex: 1;
  min-width: 250px;
  max-width: 400px;

  @media (max-width: 768px) {
    max-width: 100%;
  }
`;

export const FiltersCheckboxSection = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    justify-content: flex-start;
  }
`;

export const FiltersActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: auto;
  
  @media (max-width: 768px) {
    margin-left: 0;
    width: 100%;
    justify-content: center;
  }
`;