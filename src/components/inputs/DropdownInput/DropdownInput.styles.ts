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

export const DropdownContainer = styled.div<{
  $isOpen: boolean;
  $hasError: boolean;
  $disabled: boolean;
  $fullWidth: boolean;
}>`
  position: relative;
  width: ${props => (props.$fullWidth ? '100%' : 'auto')};
`;

export const SelectedValue = styled.div<{
  $hasValue: boolean;
  $disabled: boolean;
}>`
  font-family: var(--fontfamily);
  font-size: 15px;
  padding: 11px 40px 11px 14px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: ${props => (props.$disabled ? 'var(--surface-2)' : 'var(--surface)')};
  color: ${props =>
    props.$disabled
      ? 'var(--text-secondary)'
      : props.$hasValue
      ? 'var(--text)'
      : 'var(--text-tertiary)'};
  cursor: ${props => (props.$disabled ? 'not-allowed' : 'pointer')};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    border-color: ${props => (props.$disabled ? 'var(--border-strong)' : 'var(--text-tertiary)')};
  }
`;

export const DropdownIcon = styled.div<{
  $isOpen: boolean;
  $disabled: boolean;
}>`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-secondary);
  pointer-events: ${props => (props.$disabled ? 'none' : 'auto')};
  cursor: ${props => (props.$disabled ? 'not-allowed' : 'pointer')};
  opacity: ${props => (props.$disabled ? 0.5 : 1)};
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 18px;
    height: 18px;
    transition: transform 0.15s ease;
  }
  svg path {
    stroke: currentColor;
  }
`;

export const DropdownList = styled.div`
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  max-height: 240px;
  overflow-y: auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  z-index: 1000;
  padding: 6px;
  animation: ddIn 0.14s ease;

  @keyframes ddIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

export const DropdownItem = styled.div<{
  $isSelected: boolean;
}>`
  font-family: var(--fontfamily);
  font-size: 15px;
  padding: 9px 12px;
  border-radius: var(--radius-xs);
  background: ${props => (props.$isSelected ? 'var(--accent-soft)' : 'transparent')};
  color: ${props => (props.$isSelected ? 'var(--accent)' : 'var(--text)')};
  font-weight: ${props => (props.$isSelected ? 600 : 400)};
  cursor: pointer;
  transition: background-color 0.12s ease;

  &:hover {
    background: ${props => (props.$isSelected ? 'var(--accent-soft)' : 'var(--surface-hover)')};
  }
`;

export const ErrorText = styled.span`
  font-family: var(--fontfamily);
  font-size: 12px;
  color: var(--danger);
`;
