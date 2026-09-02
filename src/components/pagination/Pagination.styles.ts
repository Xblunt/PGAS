import styled from 'styled-components';

export const PaginationContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px 0;
  font-family: var(--fontfamily);
`;

export const PagesContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

export const PageButton = styled.button<{
  $active: boolean;
}>`
  font-family: var(--fontfamily);
  font-size: 14px;
  font-weight: ${props => (props.$active ? 700 : 500)};
  color: ${props => (props.$active ? 'var(--text-on-accent)' : 'var(--text)')};
  background: ${props => (props.$active ? 'var(--accent)' : 'transparent')};
  border: 1px solid ${props => (props.$active ? 'var(--accent)' : 'var(--border)')};
  border-radius: var(--radius-sm);
  padding: 0 10px;
  min-width: 36px;
  height: 36px;
  cursor: pointer;
  outline: none;
  transition: background-color 0.12s ease, border-color 0.12s ease;

  &:hover:not(:disabled) {
    background: ${props => (props.$active ? 'var(--accent-hover)' : 'var(--surface-hover)')};
    border-color: ${props => (props.$active ? 'var(--accent-hover)' : 'var(--border-strong)')};
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  &:focus-visible {
    box-shadow: var(--focus-ring);
  }
`;

export const Ellipsis = styled.span`
  font-family: var(--fontfamily);
  font-size: 14px;
  color: var(--text-tertiary);
  min-width: 24px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const PageInfo = styled.span`
  font-family: var(--fontfamily);
  font-size: 13px;
  color: var(--text-secondary);
  margin-right: 8px;
`;

export const LimitSelectContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 4px;
`;

export const LimitLabel = styled.span`
  font-family: var(--fontfamily);
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
`;

export const LimitSelect = styled.select`
  font-family: var(--fontfamily);
  font-size: 14px;
  color: var(--text);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  padding: 0 10px;
  height: 36px;
  cursor: pointer;
  outline: none;

  &:focus-visible {
    border-color: var(--accent);
    box-shadow: var(--focus-ring);
  }
`;

export const LimitInput = styled.input`
  font-family: var(--fontfamily);
  font-size: 14px;
  color: var(--text);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  padding: 0 8px;
  height: 36px;
  width: 56px;
  text-align: center;
  outline: none;
  transition: border-color 0.12s ease, box-shadow 0.12s ease;

  &:focus {
    border-color: var(--accent);
    box-shadow: var(--focus-ring);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
