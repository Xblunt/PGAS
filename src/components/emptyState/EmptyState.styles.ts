import styled, { keyframes } from "styled-components";

const wrapIn = keyframes`
  from { opacity: 0; transform: translateY(10px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

const iconFloat = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
`;

export const EmptyWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 8px;
  padding: 56px 24px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  animation: ${wrapIn} 0.36s cubic-bezier(0.16, 1, 0.3, 1) both;

  @media (max-width: 768px) {
    padding: 40px 16px;
  }
`;

export const EmptyIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--surface-2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
  margin-bottom: 4px;
  animation: ${iconFloat} 4s ease-in-out infinite;

  svg {
    width: 24px;
    height: 24px;
  }
  svg [stroke] {
    stroke: currentColor;
  }
`;

export const EmptyTitle = styled.div`
  font-family: var(--fontfamily);
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
`;

export const EmptyText = styled.div`
  font-family: var(--fontfamily);
  font-size: 14px;
  color: var(--text-secondary);
  max-width: 340px;
  line-height: 1.5;
`;
