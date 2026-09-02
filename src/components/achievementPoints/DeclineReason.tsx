"use client";

import React from "react";
import { ReasonCard, ReasonTitle, ReasonText } from "./AchievementPointsInfo.styles";

export interface DeclineReasonProps {
  /** review_comment с бека: заполнен только у отклонённых достижений. */
  reason?: string;
}

/**
 * Причина отклонения, оставленная проверяющим.
 *
 * Если причины нет — показываем это явно, а не прячем блок: студент, увидевший
 * статус «Отклонен», должен понимать, что объяснения нет, а не гадать, куда
 * оно делось.
 */
const DeclineReason: React.FC<DeclineReasonProps> = ({ reason }) => {
  const text = (reason || "").trim();

  return (
    <ReasonCard>
      <ReasonTitle>Причина отклонения</ReasonTitle>
      <ReasonText>
        {text || "Проверяющий не указал причину. Уточните её в деканате."}
      </ReasonText>
    </ReasonCard>
  );
};

export default DeclineReason;
