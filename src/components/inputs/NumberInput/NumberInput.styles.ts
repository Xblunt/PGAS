import styled, { css } from 'styled-components';

export const InputWrapper = styled.div<{
  $fullWidth: boolean;
}>`
  display: flex;
  flex-direction: column;
  gap: 6px;

  ${props => props.$fullWidth && css`
    width: 100%;
  `}
`;

export const InputLabel = styled.label<{
  $hasError: boolean;
}>`
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 600;
  color: ${props => (props.$hasError ? 'var(--danger)' : 'var(--text-secondary)')};
`;

export const ControlsContainer = styled.div`
  position: relative;
  width: 100%;
`;

export const StyledNumberInput = styled.input<{
  $hasError: boolean;
  $fullWidth: boolean;
}>`
  font-family: var(--fontfamily);
  font-size: 15px;
  font-weight: 600;
  /* см. тот же комментарий в DefaultInput.styles.ts — input не наследует
     line-height: 1.5 от body, как это делают div/textarea. */
  line-height: 1.5;
  text-align: center;
  padding: 11px 48px;
  border-radius: var(--radius-sm);
  border: 1px solid ${props => (props.$hasError ? 'var(--danger)' : 'var(--border-strong)')};
  outline: none;
  background: var(--surface);
  color: var(--text);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  width: 100%;
  -moz-appearance: textfield;

  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  &::placeholder {
    color: var(--text-tertiary);
    font-weight: 400;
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

export const ControlButton = styled.button<{
  $position: 'left' | 'right';
}>`
  position: absolute;
  top: 4px;
  bottom: 4px;
  ${props => (props.$position === 'left' ? 'left: 4px;' : 'right: 4px;')}
  width: 38px;
  border: none;
  border-radius: var(--radius-xs);
  background: var(--surface-2);
  color: var(--text);
  font-family: var(--fontfamily);
  font-size: 20px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease;

  &:hover:not(:disabled) {
    background: var(--surface-active);
  }

  &:active:not(:disabled) {
    background: #d8dadf;
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const ErrorText = styled.span`
  font-family: var(--fontfamily);
  font-size: 12px;
  color: var(--danger);
`;
