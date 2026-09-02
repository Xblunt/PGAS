import styled from "styled-components";

export const SearchRow = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;

  & > *:first-child {
    flex: 1 1 280px;
    min-width: 0;
    max-width: 400px;
  }
`;

export const SummaryLine = styled.span`
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
`;

export const CategoryList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;

  & > * {
    animation: riseIn 0.36s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  & > *:nth-child(1) { animation-delay: 0.02s; }
  & > *:nth-child(2) { animation-delay: 0.05s; }
  & > *:nth-child(3) { animation-delay: 0.08s; }
  & > *:nth-child(4) { animation-delay: 0.11s; }
  & > *:nth-child(n + 5) { animation-delay: 0.14s; }
`;
