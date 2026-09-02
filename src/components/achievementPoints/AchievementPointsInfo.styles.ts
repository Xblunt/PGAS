import styled from "styled-components";

export const DecayCard = styled.div`
  border: 1px solid var(--border);
  border-left: 3px solid var(--rank);
  border-radius: var(--radius-sm);
  background: var(--rank-soft);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const DecayTitle = styled.div`
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--rank-strong);
`;

export const DecayRule = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--text-secondary);
`;

export const DecayRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
  color: var(--text);

  & > span:last-child {
    font-weight: 600;
    white-space: nowrap;
  }
`;

export const DecayBadge = styled.span<{ $muted?: boolean }>`
  font-weight: 600;
  color: ${(p) => (p.$muted ? "var(--text-tertiary)" : "var(--danger)")};
`;

/** Строка с итогом — визуально отделена от промежуточных множителей. */
export const DecayTotalRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-top: 8px;
  border-top: 1px dashed var(--border-strong);
  font-size: 13px;
  font-weight: 700;
  color: var(--text);

  & > span:last-child {
    white-space: nowrap;
  }
`;

/**
 * Врезка с причиной отклонения. Отдельный блок, а не строка в списке
 * множителей: это сообщение проверяющего, а не арифметика.
 */
export const ReasonCard = styled.div`
  border: 1px solid var(--border);
  border-left: 3px solid var(--danger);
  border-radius: var(--radius-sm);
  background: var(--danger-soft);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const ReasonTitle = styled.div`
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--danger);
`;

export const ReasonText = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--text);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;
