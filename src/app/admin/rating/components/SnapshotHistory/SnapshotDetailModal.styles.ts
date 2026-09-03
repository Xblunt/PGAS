import styled from "styled-components";

export const WinnerCard = styled.div`
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;

  &:not(:last-child) {
    margin-bottom: 12px;
  }
`;

export const WinnerHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
`;

export const WinnerRank = styled.div`
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-pill);
  background: var(--accent-soft);
  color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 13px;
`;

export const WinnerName = styled.div`
  font-weight: 600;
  color: var(--text);
`;

export const WinnerMeta = styled.div`
  font-size: 12px;
  color: var(--text-tertiary);
`;

export const WinnerPoints = styled.div`
  margin-left: auto;
  font-weight: 700;
  font-size: 16px;
  color: var(--text);
  white-space: nowrap;
`;

export const AchievementRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;

  &:not(:last-child) {
    border-bottom: 1px solid var(--border);
  }
`;

export const AchievementTitle = styled.div`
  font-size: 14px;
  color: var(--text);
`;

export const AchievementMeta = styled.div`
  font-size: 12px;
  color: var(--text-secondary);
`;

export const AchievementPoints = styled.div`
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
`;

export const FinishedAtNote = styled.p`
  font-size: 12px;
  color: var(--text-tertiary);
  margin: 4px 0 0;
  text-align: right;
`;
