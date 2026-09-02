import styled, { css } from 'styled-components';

export const TextAreaWrapper = styled.div<{
  $fullWidth: boolean;
}>`
  display: flex;
  flex-direction: column;
  gap: 6px;

  ${props => props.$fullWidth && css`
    width: 100%;
  `}
`;

export const TextAreaLabel = styled.label<{
  $hasError: boolean;
  $disabled?: boolean;
}>`
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 600;
  color: ${props =>
    props.$hasError ? 'var(--danger)' : props.$disabled ? 'var(--text-tertiary)' : 'var(--text-secondary)'};
`;

export const StyledTextArea = styled.textarea<{
  $hasError: boolean;
  $fullWidth: boolean;
}>`
  font-family: var(--fontfamily);
  font-size: 15px;
  line-height: 1.5;
  padding: 11px 14px;
  border: 1px solid ${props => (props.$hasError ? 'var(--danger)' : 'var(--border-strong)')};
  border-radius: var(--radius-sm);
  outline: none;
  background: var(--surface);
  color: var(--text);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  resize: vertical;
  min-height: 88px;

  ${props => props.$fullWidth && css`
    width: 100%;
  `}

  &::placeholder {
    color: var(--text-tertiary);
  }

  &:hover:not(:disabled):not(:focus) {
    border-color: ${props => (props.$hasError ? 'var(--danger)' : 'var(--text-tertiary)')};
  }

  &:focus {
    border-color: ${props => (props.$hasError ? 'var(--danger)' : 'var(--accent)')};
    box-shadow: ${props => (props.$hasError ? 'var(--focus-ring-danger)' : 'var(--focus-ring)')};
  }

  &:disabled {
    background: var(--surface-2);
    color: var(--text-secondary);
    cursor: not-allowed;
  }
`;

export const ErrorText = styled.span`
  font-family: var(--fontfamily);
  font-size: 12px;
  color: var(--danger);
`;
