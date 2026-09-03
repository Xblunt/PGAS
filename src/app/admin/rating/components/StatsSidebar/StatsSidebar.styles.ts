import styled from "styled-components";

/**
 * Один квадрат вместо пяти отдельных карточек: показатели — это одна сводка,
 * а не пять независимых блоков, и как отдельные карточки они занимали
 * непропорционально много места сбоку от списка.
 */
export const SidebarCard = styled.aside`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
  padding: 6px 16px;
  display: flex;
  flex-direction: column;
`;

export const StatRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;

  &:not(:last-child) {
    border-bottom: 1px solid var(--border);
  }
`;

export const StatLabel = styled.div`
  font-size: 13px;
  color: var(--text-secondary);
`;

export const StatValue = styled.div`
  font-family: var(--fontfamily);
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
  display: flex;
  align-items: baseline;
  gap: 4px;
  white-space: nowrap;
`;

export const StatSuffix = styled.span`
  font-size: 12px;
  font-weight: 500;
  color: var(--text-tertiary);
`;
