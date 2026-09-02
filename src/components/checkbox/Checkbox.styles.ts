import styled from 'styled-components';

export const CheckboxContainer = styled.label<{
  $disabled: boolean;
}>`
  display: inline-flex;
  align-items: center;
  cursor: ${props => (props.$disabled ? 'not-allowed' : 'pointer')};
  opacity: ${props => (props.$disabled ? 0.5 : 1)};
  gap: 9px;
  user-select: none;
  padding: 4px 6px;
  margin: -4px -6px;
  border-radius: var(--radius-sm);
  transition: background-color 0.12s ease;

  &:hover {
    background: ${props => (props.$disabled ? 'transparent' : 'var(--surface-hover)')};
  }
`;

export const CheckboxInput = styled.input`
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
`;

export const Checkmark = styled.span<{
  $checked: boolean;
  $disabled: boolean;
}>`
  position: relative;
  height: 19px;
  width: 19px;
  flex-shrink: 0;
  border: 2px solid ${props => (props.$checked ? 'var(--accent)' : 'var(--border-strong)')};
  border-radius: var(--radius-xs);
  background-color: ${props => (props.$checked ? 'var(--accent)' : 'var(--surface)')};
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;

  ${CheckboxInput}:focus-visible + & {
    box-shadow: var(--focus-ring);
  }

  &:active {
    transform: scale(0.9);
  }

  &:after {
    content: "";
    position: absolute;
    left: 5px;
    top: 1px;
    width: 5px;
    height: 10px;
    border: solid #fff;
    border-width: 0 2px 2px 0;
    transform-origin: center;
    transform: rotate(45deg) scale(${props => (props.$checked ? 1 : 0)});
    opacity: ${props => (props.$checked ? 1 : 0)};
    transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.12s ease;
  }
`;

export const CheckboxLabel = styled.span<{
  $disabled: boolean;
}>`
  font-family: var(--fontfamily);
  font-size: 14px;
  color: ${props => (props.$disabled ? 'var(--text-tertiary)' : 'var(--text)')};
`;
