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

/* --- Карточка достижения на главном экране студента ---------------------- */

export const AchievementList = styled.div`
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

export const AchievementCardBox = styled.article`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const CardTop = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
`;

export const CardIndex = styled.div`
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: var(--radius-xs);
  background: var(--surface-2);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 700;
`;

export const CardMain = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

export const CardTitleText = styled.div`
  font-family: var(--fontfamily);
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
  overflow-wrap: anywhere;
`;

export const CardSubtitle = styled.div`
  font-size: 13px;
  color: var(--text-secondary);
  overflow-wrap: anywhere;
`;

export const CardPoints = styled.div`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
`;

export const PointsValue = styled.span`
  font-family: var(--fontfamily);
  font-size: 17px;
  font-weight: 700;
  color: var(--rank-strong);
  white-space: nowrap;
`;

/** Баллы до понижений — показываем перечёркнутыми, если итог меньше. */
export const PointsBase = styled.span`
  font-size: 12px;
  color: var(--text-tertiary);
  text-decoration: line-through;
  white-space: nowrap;
`;

export const ChipsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

type ChipTone = "neutral" | "success" | "danger" | "warning" | "rank";

const chipColors: Record<ChipTone, { bg: string; fg: string }> = {
  neutral: { bg: "var(--surface-2)", fg: "var(--text-secondary)" },
  success: { bg: "var(--success-soft)", fg: "var(--success)" },
  danger: { bg: "var(--danger-soft)", fg: "var(--danger)" },
  warning: { bg: "var(--warning-soft)", fg: "var(--warning)" },
  rank: { bg: "var(--rank-soft)", fg: "var(--rank-strong)" },
};

export const Chip = styled.span<{ $tone?: ChipTone }>`
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: var(--radius-pill);
  background: ${(p) => chipColors[p.$tone || "neutral"].bg};
  color: ${(p) => chipColors[p.$tone || "neutral"].fg};
  font-family: var(--fontfamily);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
`;

export const CardBottom = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

export const CardLink = styled.a`
  font-size: 13px;
  color: var(--accent);
  text-decoration: none;
  overflow-wrap: anywhere;

  &:hover {
    text-decoration: underline;
  }
`;

export const CardActions = styled.div`
  display: flex;
  gap: 8px;
  margin-left: auto;
`;

/** Причина отклонения прямо в карточке — чтобы не открывать достижение ради неё. */
export const InlineReason = styled.div`
  border-radius: var(--radius-sm);
  background: var(--danger-soft);
  border-left: 3px solid var(--danger);
  padding: 9px 11px;
  font-size: 13px;
  line-height: 1.45;
  color: var(--text);
  overflow-wrap: anywhere;

  & b {
    color: var(--danger);
  }
`;

/**
 * Пояснение про черновик — в карточке и в форме редактирования. Нейтральный
 * тон (не danger/warning): это не проблема, а просто ожидаемое состояние до
 * явной подачи.
 */
export const DraftNote = styled.div`
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  border-left: 3px solid var(--border-strong);
  padding: 9px 11px;
  font-size: 13px;
  line-height: 1.45;
  color: var(--text-secondary);
`;

/* --- Блок «сколько не хватает до прохождения» ---------------------------- */

export const ProgressCard = styled.div<{ $passing?: boolean }>`
  background: var(--surface);
  border: 1px solid var(--border);
  border-left: 3px solid ${(p) => (p.$passing ? "var(--success)" : "var(--rank)")};
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const ProgressTitle = styled.div`
  font-family: var(--fontfamily);
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
`;

export const ProgressText = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--text-secondary);

  & b {
    color: var(--text);
    font-weight: 700;
  }
`;

export const ProgressBarTrack = styled.div`
  height: 8px;
  border-radius: var(--radius-pill);
  background: var(--surface-active);
  overflow: hidden;
`;

export const ProgressBarFill = styled.div<{ $percent: number; $passing?: boolean }>`
  height: 100%;
  width: ${(p) => Math.max(0, Math.min(100, p.$percent))}%;
  border-radius: var(--radius-pill);
  background: ${(p) => (p.$passing ? "var(--success)" : "var(--rank)")};
  transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
`;

export const FiltersRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
  /* Тот же приём, что у Filters.styles.ts::FiltersContainer: прямой ребёнок
     .page получает riseIn-анимацию (opacity/transform) и становится
     собственным контекстом наложения, а AchievementList ниже — тоже; без
     явного z-index список красится поверх открытого дропдауна статуса,
     несмотря на z-index:1000 у DropdownList (он действует только внутри
     контекста самого FiltersRow). z-index работает без position, т.к. .page
     — flex-контейнер, а FiltersRow — его flex-элемент. */
  z-index: 2;

  & > * {
    flex: 1 1 220px;
    min-width: 0;
  }
`;
