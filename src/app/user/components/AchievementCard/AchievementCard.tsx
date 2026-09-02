"use client";

import React from "react";
import { DefaultButton } from "@/components/buttons";
import { ButtonSize, ButtonVariant } from "@/models/types";
import { AchievementStatus, SimpleAchievement } from "@/models/Achievement";
import {
  AchievementCardBox,
  CardTop,
  CardIndex,
  CardMain,
  CardTitleText,
  CardSubtitle,
  CardPoints,
  PointsValue,
  PointsBase,
  ChipsRow,
  Chip,
  CardBottom,
  CardLink,
  CardActions,
  InlineReason,
} from "../../page.styles";

export interface AchievementCardProps {
  index: number;
  achievement: SimpleAchievement;
  onEdit: (uuid: string) => void;
  onDelete: (uuid: string) => void;
  deleting?: boolean;
}

/** Цвет плашки статуса: подтверждено — зелёный, отклонено — красный и т.д. */
const statusTone = (status: string) => {
  switch (status) {
    case AchievementStatus.APPROVED:
      return "success" as const;
    case AchievementStatus.DECLINED:
      return "danger" as const;
    case AchievementStatus.USED:
      return "rank" as const;
    default:
      return "warning" as const;
  }
};

const fmt = (value: number) => {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
};

/**
 * Карточка одного достижения в списке студента.
 *
 * Показывает всё, ради чего раньше приходилось открывать модалку: категорию,
 * итоговые баллы (и исходные, если они были понижены), статус и — для
 * отклонённых — причину отказа.
 */
const AchievementCard: React.FC<AchievementCardProps> = (props) => {
  const { achievement } = props;

  const points = Number(achievement.point_amount) || 0;
  const basePoints = Number(achievement.base_point_amount) || 0;
  const reduced = basePoints > 0 && basePoints - points > 0.005;

  const isDeclined = achievement.status === AchievementStatus.DECLINED;
  // Бек разрешает править только непроверенные и отклонённые достижения;
  // остальные открываются на просмотр.
  const editable =
    achievement.status === AchievementStatus.UNAPPROVED || isDeclined;

  return (
    <AchievementCardBox>
      <CardTop>
        <CardIndex>{props.index}</CardIndex>

        <CardMain>
          <CardTitleText>{achievement.comment || achievement.category_name}</CardTitleText>
          {!!achievement.comment && <CardSubtitle>{achievement.category_name}</CardSubtitle>}
        </CardMain>

        <CardPoints>
          <PointsValue>{fmt(points)}</PointsValue>
          {reduced && <PointsBase>{fmt(basePoints)}</PointsBase>}
        </CardPoints>
      </CardTop>

      <ChipsRow>
        <Chip $tone={statusTone(achievement.status)}>{achievement.status}</Chip>
        {achievement.is_used && <Chip $tone="rank">Учтено в отборе</Chip>}
      </ChipsRow>

      {isDeclined && (
        <InlineReason>
          <b>Причина отклонения: </b>
          {achievement.review_comment?.trim() ||
            "проверяющий не указал причину, уточните её в деканате"}
        </InlineReason>
      )}

      <CardBottom>
        {!!achievement.attachment_link && (
          <CardLink href={achievement.attachment_link} target="_blank" rel="noopener noreferrer">
            Подтверждающий документ
          </CardLink>
        )}

        <CardActions>
          <DefaultButton
            variant={ButtonVariant.OUTLINE}
            size={ButtonSize.MEDIUM}
            onClick={() => props.onEdit(achievement.uuid)}
          >
            {editable ? "Изменить" : "Открыть"}
          </DefaultButton>
          <DefaultButton
            variant={ButtonVariant.DANGER}
            size={ButtonSize.MEDIUM}
            onClick={() => props.onDelete(achievement.uuid)}
            disabled={props.deleting}
          >
            Удалить
          </DefaultButton>
        </CardActions>
      </CardBottom>
    </AchievementCardBox>
  );
};

export default AchievementCard;
