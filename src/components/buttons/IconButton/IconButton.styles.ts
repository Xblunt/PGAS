import styled from 'styled-components';

export const StyledIconButton = styled.button<{
  $size: number;
  $tone?: 'default' | 'success' | 'danger';
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  outline: none;
  cursor: pointer;
  background: transparent;
  padding: 0;
  border-radius: 50%;
  color: ${props =>
    props.$tone === 'success'
      ? 'var(--success)'
      : props.$tone === 'danger'
      ? 'var(--danger)'
      : 'var(--text-secondary)'};
  transition: background-color 0.15s ease, color 0.15s ease, transform 0.05s ease;

  width: ${props => props.$size}px;
  height: ${props => props.$size}px;
  min-width: ${props => props.$size}px;
  min-height: ${props => props.$size}px;

  &:hover:not(:disabled) {
    background: ${props =>
      props.$tone === 'success'
        ? 'var(--success-soft)'
        : props.$tone === 'danger'
        ? 'var(--danger-soft)'
        : 'var(--surface-hover)'};
    color: ${props =>
      props.$tone === 'success'
        ? 'var(--success)'
        : props.$tone === 'danger'
        ? 'var(--danger)'
        : 'var(--text)'};
  }

  &:active:not(:disabled) {
    background: var(--surface-active);
    transform: scale(0.94);
  }

  &:focus-visible {
    box-shadow: var(--focus-ring);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const IconContainer = styled.div<{
  $size: number;
}>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: inherit;

  svg {
    width: ${props => props.$size * 0.58}px;
    height: ${props => props.$size * 0.58}px;
    display: block;
    color: inherit;
    stroke: currentColor;

    /* иконки на заливке (без атрибутов stroke) — красим fill'ом */
    path:not([stroke]),
    circle:not([stroke]),
    rect:not([stroke]),
    polygon:not([stroke]) {
      fill: currentColor;
    }

    /* контурные иконки */
    [stroke] {
      stroke: currentColor;
    }
  }
`;
