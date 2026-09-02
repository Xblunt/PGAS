import styled, { keyframes } from "styled-components";
import { DefaultButton } from "@/components/buttons";

export const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const rowIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const AccordionGroup = styled.div`
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  background: var(--surface);
  transition: box-shadow 0.18s ease, border-color 0.18s ease;

  &:hover {
    box-shadow: var(--shadow-md);
  }
`;

export const GroupHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 14px;
  background: var(--surface);
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background: var(--surface-hover);
  }

  @media (max-width: 768px) {
    padding: 10px 12px;
    gap: 10px;
  }
`;

export const GroupHeaderText = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
`;

export const HeaderTitle = styled.div`
  font-family: var(--fontfamily);
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  @media (max-width: 768px) {
    font-size: 14px;
  }
`;

export const HeaderSubtitle = styled.div`
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  @media (max-width: 768px) {
    font-size: 12px;
  }
`;

export const GroupActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;

  @media (max-width: 768px) {
    gap: 6px;
  }
`;

export const SquareButton = styled(DefaultButton)`
  width: 38px;
  min-width: 38px;
  height: 38px;
  padding: 0;
  border-radius: var(--radius-sm);
  font-size: 20px;

  @media (max-width: 768px) {
    width: 34px;
    min-width: 34px;
    height: 34px;
  }
`;

export const CountBox = styled.div`
  min-width: 40px;
  height: 38px;
  padding: 0 10px;
  border-radius: var(--radius-pill);
  background: var(--surface-active);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--fontfamily);
  font-size: 14px;
  font-weight: 700;
  color: var(--text-secondary);

  @media (max-width: 768px) {
    min-width: 34px;
    height: 34px;
    font-size: 13px;
  }
`;

export const ChevronButton = styled.button<{ $isOpen?: boolean }>`
  width: 40px;
  min-width: 40px;
  height: 38px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background: var(--surface-hover);
    color: var(--text);
  }

  span {
    display: inline-flex;
    transition: transform 0.24s cubic-bezier(0.4, 0, 0.2, 1);
    transform: rotate(${props => (props.$isOpen ? "180deg" : "0deg")});
  }

  svg path {
    stroke: currentColor;
  }

  @media (max-width: 768px) {
    width: 36px;
    min-width: 36px;
    height: 34px;

    svg {
      width: 20px;
      height: 20px;
    }
  }
`;

/* Плавное раскрытие/сворачивание по высоте (grid 0fr → 1fr) без задания
   фиксированной высоты — работает с любым содержимым. */
export const GroupBodyOuter = styled.div`
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.28s cubic-bezier(0.4, 0, 0.2, 1);

  &[data-open] {
    grid-template-rows: 1fr;
  }
`;

export const GroupBodyInner = styled.div`
  overflow: hidden;
  min-height: 0;
`;

export const GroupBody = styled.div`
  border-top: 1px solid var(--divider);
  background: var(--surface-2);
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 88px;

  @media (max-width: 768px) {
    padding: 8px;
    gap: 6px;
    min-height: 72px;
  }
`;

export const EmptyHint = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 68px;
  font-family: var(--fontfamily);
  font-size: 13px;
  color: var(--text-tertiary);
  text-align: center;
`;

export const LoaderContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 88px;
  padding: 20px 0;
`;

export const LoaderSpinner = styled.div`
  display: inline-block;
  width: 36px;
  height: 36px;

  &:after {
    content: " ";
    display: block;
    width: 28px;
    height: 28px;
    margin: 4px;
    border-radius: 50%;
    border: 3px solid var(--accent);
    border-color: var(--accent) transparent var(--accent) transparent;
    animation: ${spin} 1.1s linear infinite;
  }
`;

export const AchievementRow = styled.div`
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  animation: ${rowIn} 0.28s ease both;
  transition: box-shadow 0.15s ease, border-color 0.15s ease;

  &:hover {
    box-shadow: var(--shadow-sm);
    border-color: var(--border-strong);
  }

  &:nth-child(2) { animation-delay: 0.03s; }
  &:nth-child(3) { animation-delay: 0.06s; }
  &:nth-child(4) { animation-delay: 0.09s; }
  &:nth-child(5) { animation-delay: 0.12s; }
  &:nth-child(n + 6) { animation-delay: 0.15s; }

  @media (max-width: 768px) {
    padding: 10px;
    gap: 10px;
  }
`;

export const AchievementIndex = styled.div`
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  background: var(--rank-soft);
  color: var(--rank-strong);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--fontfamily);
  font-size: 15px;
  font-weight: 700;
  flex-shrink: 0;

  @media (max-width: 768px) {
    width: 34px;
    height: 34px;
    font-size: 14px;
  }
`;

export const AchievementContent = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
`;

export const AchievementMain = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

export const AchievementTitle = styled.div`
  font-family: var(--fontfamily);
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const AchievementSubtitle = styled.div`
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  @media (max-width: 768px) {
    font-size: 12px;
  }
`;

export const AchievementRight = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;

  @media (max-width: 768px) {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 4px;

    -ms-overflow-style: none;
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

export const PointsChip = styled.div`
  border-radius: var(--radius-pill);
  height: 30px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 700;
  color: var(--rank-strong);
  background: var(--rank-soft);
  white-space: nowrap;
  flex-shrink: 0;

  @media (max-width: 768px) {
    height: 26px;
    font-size: 12px;
    padding: 0 10px;
  }
`;

export const TagsContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
`;

export const TagChip = styled.div`
  border-radius: var(--radius-pill);
  height: 30px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--fontfamily);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  background: var(--surface-active);
  white-space: nowrap;
  flex-shrink: 0;

  @media (max-width: 768px) {
    height: 26px;
    font-size: 11px;
    padding: 0 10px;
  }
`;

export const IconActions = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;

  @media (max-width: 768px) {
    margin-left: auto;

    button {
      width: 30px;
      height: 30px;
      min-width: 30px;

      svg {
        width: 16px;
        height: 16px;
      }
    }
  }
`;
