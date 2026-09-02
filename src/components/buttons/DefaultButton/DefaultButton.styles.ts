import { ButtonSize, ButtonVariant } from '@/models/types';
import styled, { css } from 'styled-components';

export const StyledButton = styled.button<{
  $variant: ButtonVariant;
  $size: ButtonSize;
  $fullWidth: boolean;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  outline: none;
  cursor: pointer;
  font-family: var(--fontfamily);
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  border-radius: var(--radius-sm);
  height: 40px;
  transition: background-color 0.15s ease, box-shadow 0.15s ease, transform 0.05s ease, opacity 0.15s ease;

  ${props => props.$fullWidth && css`
    width: 100%;
  `}

  ${props => props.$size === 'small' && css`
    width: 40px;
    min-width: 40px;
    padding: 0;
    font-size: 14px;
  `}

  ${props => props.$size === 'medium' && css`
    padding: 0 18px;
    font-size: 15px;

    ${!props.$fullWidth && css`
      width: auto;
    `}
  `}

  ${props => props.$variant === 'primary' && css`
    background: var(--accent);
    color: var(--text-on-accent);

    &:hover:not(:disabled) {
      background: var(--accent-hover);
    }
    &:active:not(:disabled) {
      background: var(--accent-active);
    }
  `}

  ${props => props.$variant === 'outline' && css`
    background: var(--surface-active);
    color: var(--text);

    &:hover:not(:disabled) {
      background: #d8dadf;
    }
    &:active:not(:disabled) {
      background: #ccced4;
    }
  `}

  ${props => props.$variant === 'ghost' && css`
    background: transparent;
    color: var(--accent);
    border: 1px solid var(--border-strong);

    &:hover:not(:disabled) {
      background: var(--surface-hover);
      border-color: var(--accent);
    }
    &:active:not(:disabled) {
      background: var(--surface-active);
    }
  `}

  ${props => props.$variant === 'danger' && css`
    background: transparent;
    color: var(--danger);
    border: 1px solid var(--border-strong);

    &:hover:not(:disabled) {
      background: var(--danger-soft);
      border-color: var(--danger);
    }
    &:active:not(:disabled) {
      background: var(--danger-soft);
      border-color: var(--danger-hover);
    }
  `}

  ${props => props.$variant === 'text' && css`
    background: transparent;
    color: var(--text-secondary);
    padding-left: 12px;
    padding-right: 12px;

    &:hover:not(:disabled) {
      background: var(--surface-hover);
      color: var(--text);
    }
    &:active:not(:disabled) {
      background: var(--surface-active);
    }
  `}

  &:active:not(:disabled) {
    transform: scale(0.98);
  }

  &:focus-visible {
    box-shadow: var(--focus-ring);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
