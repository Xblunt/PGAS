import styled, { keyframes } from 'styled-components';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const wrapIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const wrapOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

export const LoaderWrapper = styled.div`
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
  z-index: 1000;
  animation: ${wrapIn} 0.2s ease both;

  &[data-exiting="true"] {
    animation: ${wrapOut} 0.3s ease forwards;
    pointer-events: none;
  }
`;

export const LoaderCircle = styled.div`
  display: inline-block;
  width: 48px;
  height: 48px;

  &:after {
    content: " ";
    display: block;
    width: 40px;
    height: 40px;
    margin: 4px;
    border-radius: 50%;
    border: 4px solid var(--accent);
    border-color: var(--accent) transparent var(--accent) transparent;
    animation: ${spin} 1.1s linear infinite;
  }

  @media (max-width: 768px) {
    width: 40px;
    height: 40px;

    &:after {
      width: 32px;
      height: 32px;
    }
  }
`;

export const ContentLoaderWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  flex: 1;
  min-height: 150px;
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

  @media (max-width: 768px) {
    width: 32px;
    height: 32px;

    &:after {
      width: 26px;
      height: 26px;
    }
  }
`;
