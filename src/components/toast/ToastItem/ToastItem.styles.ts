import styled, { css, keyframes } from 'styled-components';

const slideIn = keyframes`
  from { transform: translateY(16px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

const slideOut = keyframes`
  from { transform: translateY(0); opacity: 1; }
  to { transform: translateY(8px); opacity: 0; }
`;

export const Toast = styled.div<{ $type: 'success' | 'error' }>`
  position: relative;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px 14px 18px;
  min-width: 300px;
  max-width: 400px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  animation: ${slideIn} 0.24s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  box-shadow: var(--shadow-lg);
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background: ${props => (props.$type === 'error' ? 'var(--danger)' : 'var(--success)')};
  }

  &.exiting {
    animation: ${slideOut} 0.2s ease forwards;
  }

  @media (max-width: 768px) {
    min-width: auto;
    width: 100%;
    max-width: 100%;
  }
`;

export const ToastContent = styled.div`
  flex: 1;
  display: flex;
  align-items: flex-start;
  gap: 10px;
`;

export const ToastIcon = styled.div<{ $type: 'success' | 'error' }>`
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  margin-top: 1px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => (props.$type === 'error' ? 'var(--danger)' : 'var(--success)')};
`;

export const ToastMessage = styled.div`
  font-family: var(--fontfamily);
  font-size: 14px;
  color: var(--text);
  line-height: 1.45;
`;

export const ToastClose = styled.div`
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  cursor: pointer;
  border-radius: var(--radius-xs);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
  transition: background-color 0.12s ease, color 0.12s ease;

  &:hover {
    background: var(--surface-hover);
    color: var(--text);
  }

  svg { width: 14px; height: 14px; }
`;
