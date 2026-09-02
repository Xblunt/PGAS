"use client";

import React from "react";
import { Position } from "@/models/User";
import {
  ProgressCard,
  ProgressTitle,
  ProgressText,
  ProgressBarTrack,
  ProgressBarFill,
} from "../../page.styles";

export interface PassingProgressProps {
  position: Position | null;
}

const fmt = (value: number) => {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
};

/**
 * «Сколько не хватает до прохождения».
 *
 * Проходной балл — баллы последнего проходящего участника среди
 * верифицированных (бек считает их в /rating/short_info). Показываем блок
 * только когда есть с чем сравнивать: если стипендиальных мест не задано,
 * сравнивать не с чем и врать про «вы проходите» нельзя.
 */
const PassingProgress: React.FC<PassingProgressProps> = ({ position }) => {
  if (!position) return null;

  const winnersCount = Number(position.winners_count) || 0;
  if (winnersCount <= 0) return null;

  const current = Number(position.current_points) || 0;
  const passing = Number(position.passing_points) || 0;
  const toPass = Number(position.points_to_pass) || 0;
  const isWinner = !!position.is_winner;

  // Мест больше, чем верифицированных участников: проходят все, шкала бессмысленна.
  const everyoneQualifies = (Number(position.valid_participants) || 0) < winnersCount;

  const percent = passing > 0 ? (current / passing) * 100 : 100;

  return (
    <ProgressCard $passing={isWinner || everyoneQualifies}>
      <ProgressTitle>
        {isWinner
          ? "Вы проходите отбор"
          : everyoneQualifies
            ? "Мест больше, чем участников"
            : "До прохождения отбора"}
      </ProgressTitle>

      <ProgressText>
        {isWinner ? (
          <>
            Сейчас вы входите в число проходящих: <b>{winnersCount}</b> мест,
            проходной балл — <b>{fmt(passing)}</b>, у вас <b>{fmt(current)}</b>.
            Место может измениться, пока идёт приём достижений.
          </>
        ) : everyoneQualifies ? (
          <>
            Стипендиальных мест <b>{winnersCount}</b>, а верифицированных
            участников меньше — на данный момент проходят все. Вам нужно быть
            верифицированным, чтобы попасть в их число.
          </>
        ) : (
          <>
            Не хватает <b>{fmt(toPass)}</b> баллов: проходной балл сейчас{" "}
            <b>{fmt(passing)}</b> при <b>{winnersCount}</b> местах, у вас{" "}
            <b>{fmt(current)}</b>.
          </>
        )}
      </ProgressText>

      {!everyoneQualifies && (
        <ProgressBarTrack>
          <ProgressBarFill $percent={percent} $passing={isWinner} />
        </ProgressBarTrack>
      )}
    </ProgressCard>
  );
};

export default PassingProgress;
