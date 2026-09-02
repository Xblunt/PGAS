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
  $disabled?: boolean;
}>`
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 600;
  color: ${props =>
    props.$hasError ? 'var(--danger)' : props.$disabled ? 'var(--text-tertiary)' : 'var(--text-secondary)'};
`;

export const StyledInput = styled.input<{
  $hasError: boolean;
  $fullWidth: boolean;
}>`
  font-family: var(--fontfamily);
  font-size: 15px;
  /* Браузерная таблица стилей задаёт полям ввода line-height: normal, а не
     наследует 1.5 от body (как это делают div/textarea) — из-за этого при
     одинаковых padding и border инпут получался на ~4px ниже, чем соседний
     DropdownInput (тот рендерится через div и 1.5 наследует). В строке фильтров,
     где оба выровнены по нижнему краю (align-items: flex-end), это давало
     видимый сдвиг верхних краёв. Явно фиксируем то же значение, что и везде. */
  line-height: 1.5;
  padding: 11px 14px;
  border: 1px solid ${props => (props.$hasError ? 'var(--danger)' : 'var(--border-strong)')};
  border-radius: var(--radius-sm);
  outline: none;
  background: var(--surface);
  color: var(--text);
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;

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

export const PasswordToggle = styled.button`
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  border-radius: var(--radius-xs);
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  color: var(--accent);
  padding: 4px 6px;

  &:hover {
    background: var(--accent-soft);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const ChangePasswordLink = styled.button<{
  disabled?: boolean;
}>`
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 600;
  color: ${props => (props.disabled ? 'var(--text-tertiary)' : 'var(--accent)')};
  background: none;
  border: none;
  text-align: left;
  padding: 0;
  align-self: flex-start;
  cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};

  &:hover {
    text-decoration: ${props => (props.disabled ? 'none' : 'underline')};
  }
`;
