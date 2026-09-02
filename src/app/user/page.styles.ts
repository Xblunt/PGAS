import styled from "styled-components";

export const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

export const SectionTitle = styled.h2`
  margin: 8px 0 0;
  font-family: var(--fontfamily);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--text);
`;

export const InfoCard = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  padding: 16px 18px;
  display: flex;
  align-items: center;
  gap: 16px;
`;

export const RankBox = styled.div`
  width: 52px;
  height: 52px;
  border-radius: var(--radius-sm);
  background: var(--rank-soft);
  color: var(--rank-strong);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--fontfamily);
  font-size: 20px;
  font-weight: 700;
  flex-shrink: 0;
`;

export const AchievementsBlock = styled.div`
  display: flex;
  flex-direction: column;
`;

export const DividerSpace = styled.div`
  height: 12px;
`;
