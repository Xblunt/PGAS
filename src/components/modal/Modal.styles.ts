import styled, { css, keyframes } from 'styled-components';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const overlayIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const modalIn = keyframes`
  from { opacity: 0; transform: translateY(8px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

const overlayOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const modalOut = keyframes`
  from { opacity: 1; transform: translateY(0) scale(1); }
  to { opacity: 0; transform: translateY(6px) scale(0.98); }
`;

export const ModalOverlay = styled.div<{ $closing?: boolean }>`
  position: fixed;
  inset: 0;
  background: rgba(11, 13, 18, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  animation: ${overlayIn} 0.16s ease both;

  ${props => props.$closing && css`
    animation: ${overlayOut} 0.19s ease forwards;
    pointer-events: none;
  `}

  @media (max-width: 768px) {
    padding: 12px;
    align-items: flex-end;
  }
`;

export const ModalContainer = styled.div<{
  $fullWidth: boolean;
  $maxWidth?: number;
  $closing?: boolean;
}>`
  background: var(--surface);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  max-height: 90vh;
  min-height: 180px;
  overflow: hidden;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  animation: ${modalIn} 0.18s ease both;

  ${props => css`
    width: ${props.$fullWidth ? '100%' : 'auto'};
    max-width: ${props.$maxWidth ? `${props.$maxWidth}px` : '500px'};
  `}

  ${props => props.$closing && css`
    animation: ${modalOut} 0.19s ease forwards;
  `}

  @media (max-width: 768px) {
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    max-height: 92vh;
  }
`;

export const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 16px 20px;
  border-bottom: 1px solid var(--divider);
  min-height: 56px;
  flex-shrink: 0;
`;

export const ModalTitle = styled.h2`
  font-family: var(--fontfamily);
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
  margin: 0;
`;

export const ModalCloseButton = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const ModalContent = styled.div`
  padding: 20px;
  overflow-y: auto;
  flex: 1;
  min-height: 96px;
  color: var(--text);
  font-family: var(--fontfamily);
  font-size: 15px;
  display: flex;
  flex-direction: column;
`;

export const ModalFooter = styled.div<{ $loading?: boolean }>`
  display: flex;
  gap: 10px;
  padding: 14px 20px;
  border-top: 1px solid var(--divider);
  background: var(--surface-2);
  justify-content: flex-end;
  flex-shrink: 0;

  ${props => props.$loading && css`
    opacity: 0.6;
    pointer-events: none;
  `}

  @media (max-width: 480px) {
    flex-direction: column-reverse;
  }
`;

export const ModalButton = styled.div`
  min-width: fit-content;

  @media (max-width: 480px) {
    width: 100%;
  }
`;

export const LoaderContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 100px;
`;

export const ContentLoaderCircle = styled.div`
  display: inline-block;
  width: 40px;
  height: 40px;

  &:after {
    content: " ";
    display: block;
    width: 32px;
    height: 32px;
    margin: 4px;
    border-radius: 50%;
    border: 3px solid var(--accent);
    border-color: var(--accent) transparent var(--accent) transparent;
    animation: ${spin} 1.1s linear infinite;
  }
`;
