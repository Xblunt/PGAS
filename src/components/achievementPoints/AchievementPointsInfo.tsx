"use client";

import React from "react";
import {
  DecayCard,
  DecayTitle,
  DecayRule,
  DecayRow,
  DecayBadge,
  DecayTotalRow,
} from "./AchievementPointsInfo.styles";

export interface AchievementPointsInfoProps {
  /** Баллы до всех понижений (base_point_amount с бека). */
  basePointAmount?: number;
  /** Итоговые баллы (point_amount с бека). */
  pointAmount?: number;
  /** Процент уменьшения за период давности (decay_coefficient с бека). */
  decayCoefficient?: number;
  /** Длина периода в днях (decay_period с бека). */
  decayPeriod?: number;
  /** Достижение уже учтено в завершённом отборе (is_used с бека). */
  isUsed?: boolean;
  /** Процент штрафа за использование (used_coefficient с бека). */
  usedCoefficient?: number;
}

const fmt = (value: number): string => {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
};

const daysLabel = (days: number): string => {
  const abs = Math.abs(days) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return "дней";
  if (last > 1 && last < 5) return "дня";
  if (last === 1) return "день";
  return "дней";
};

/**
 * Блок «почему баллов меньше, чем в категории».
 *
 * Показывает два независимых понижения — за давность достижения и за то, что
 * достижение уже было учтено в завершённом отборе. Они перемножаются, поэтому
 * старое И использованное достижение теряет баллы дважды.
 *
 * Если ни одно понижение не действует (период затухания 0 и достижение не
 * использовано либо штраф равен нулю) — компонент ничего не рендерит: строка
 * «снижений нет» ничего не добавляет к уже показанной сумме баллов.
 */
const AchievementPointsInfo: React.FC<AchievementPointsInfoProps> = (props) => {
  const period = Math.max(0, Math.floor(Number(props.decayPeriod) || 0));
  const decayCoefficient = Math.max(0, Number(props.decayCoefficient) || 0);
  const usedCoefficient = Math.max(0, Number(props.usedCoefficient) || 0);

  const decayApplies = period > 0 && decayCoefficient > 0;
  const usedApplies = !!props.isUsed && usedCoefficient > 0;

  if (!decayApplies && !usedApplies) return null;

  const base = Number(props.basePointAmount);
  const current = Number(props.pointAmount);
  const hasBase = Number.isFinite(base) && base > 0;
  const hasCurrent = Number.isFinite(current);

  // Общее снижение считаем по факту (база -> итог), а не складывая проценты:
  // множители перемножаются, и сумма процентов дала бы неверное число.
  const reductionPct =
    hasBase && hasCurrent
      ? Math.max(0, Math.min(100, Math.round((1 - current / base) * 100)))
      : 0;

  return (
    <DecayCard>
      <DecayTitle>Как посчитаны баллы</DecayTitle>

      {decayApplies && (
        <DecayRule>
          За давность: баллы уменьшаются на {fmt(decayCoefficient)}% за каждые полные {period}{" "}
          {daysLabel(period)} с даты достижения. Первый период баллы не изменяются.
        </DecayRule>
      )}

      {usedApplies && (
        <DecayRule>
          За использование: достижение уже было учтено в завершённом отборе, поэтому стоит
          на {fmt(usedCoefficient)}% дешевле. Штраф начисляется один раз.
        </DecayRule>
      )}

      {hasBase && (
        <DecayRow>
          <span>Баллы без понижений</span>
          <span>{fmt(base)}</span>
        </DecayRow>
      )}

      <DecayRow>
        <span>Общее снижение</span>
        <DecayBadge $muted={reductionPct === 0}>
          {reductionPct === 0 ? "нет" : `−${reductionPct}%`}
        </DecayBadge>
      </DecayRow>

      {hasCurrent && (
        <DecayTotalRow>
          <span>Засчитывается сейчас</span>
          <span>{fmt(current)}</span>
        </DecayTotalRow>
      )}
    </DecayCard>
  );
};

export default AchievementPointsInfo;
