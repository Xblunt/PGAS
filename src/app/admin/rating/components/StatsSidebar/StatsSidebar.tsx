"use client";

import React, { useEffect, useState } from "react";
import { UserAdminService, AchievementAdminService } from "@/services";
import { UserStatusFilter } from "@/models/User";
import { AchievementStatusFilter } from "@/models/Achievement";
import { SidebarCard, StatRow, StatLabel, StatValue, StatSuffix } from "./StatsSidebar.styles";

export interface StatsSidebarProps {
  /**
   * Меняется при действиях, способных повлиять на счётчики (верификация,
   * снятие с рейтинга, завершение отбора) — пересчитывает сводку. Строгое
   * равенство ключа в deps достаточно: значение всегда просто инкрементируется.
   */
  refreshKey?: number;
}

interface Counts {
  total: number;
  verified: number;
  unverified: number;
  declined: number;
  pendingAchievements: number;
}

/**
 * Сводка сбоку от списка рейтинга: сколько всего пользователей участвует,
 * сколько из них верифицировано/ожидает/отклонено, и сколько достижений
 * ждёт рассмотрения — раньше это приходилось прикидывать по самому списку
 * или заглядывать во вкладку «На рассмотрении».
 *
 * Один квадрат с рядами-показателями, а не пять отдельных карточек: та же
 * сводка, но без пяти рамок/теней, занимающих непропорционально много места.
 *
 * Отдельного бек-эндпоинта не потребовалось: у GET /user/list и
 * GET /achievement/admin_list и так есть count(*) over() в pagination —
 * достаточно запросить limit=1 и прочитать total_records, сами записи не
 * нужны. Каждый статус — отдельный запрос: единого «посчитай мне группировкой
 * по статусу» эндпоинта нет, а пять лёгких запросов (limit=1) дешевле нового
 * бек-эндпоинта ради одной боковой панели.
 */
const StatsSidebar: React.FC<StatsSidebarProps> = ({ refreshKey }) => {
  const userAdminService = UserAdminService.getInstance();
  const achievementAdminService = AchievementAdminService.getInstance();

  const [counts, setCounts] = useState<Counts | null>(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      userAdminService.getUserCount(),
      userAdminService.getUserCount(UserStatusFilter.APPROVED),
      userAdminService.getUserCount(UserStatusFilter.UNAPPROVED),
      userAdminService.getUserCount(UserStatusFilter.DECLINED),
      achievementAdminService.getQueueCount(AchievementStatusFilter.UNAPPROVED),
    ])
      .then(([total, verified, unverified, declined, pendingAchievements]) => {
        if (cancelled) return;
        setCounts({ total, verified, unverified, declined, pendingAchievements });
      })
      .catch(() => {
        // ошибка уже показана тостом в интерцепторе — сводка просто останется
        // на месте загрузки ("…"), это не критичный для работы виджет
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  return (
    <SidebarCard>
      <StatRow>
        <StatLabel>Участников в рейтинге</StatLabel>
        <StatValue>{counts ? counts.total : "…"}</StatValue>
      </StatRow>

      <StatRow>
        <StatLabel>Верифицировано</StatLabel>
        <StatValue>
          {counts ? counts.verified : "…"}
          {counts && <StatSuffix>из {counts.total}</StatSuffix>}
        </StatValue>
      </StatRow>

      <StatRow>
        <StatLabel>Ожидают верификации</StatLabel>
        <StatValue>{counts ? counts.unverified : "…"}</StatValue>
      </StatRow>

      <StatRow>
        <StatLabel>Отклонённых заявок</StatLabel>
        <StatValue>{counts ? counts.declined : "…"}</StatValue>
      </StatRow>

      <StatRow>
        <StatLabel>На рассмотрении</StatLabel>
        <StatValue>{counts ? counts.pendingAchievements : "…"}</StatValue>
      </StatRow>
    </SidebarCard>
  );
};

export default StatsSidebar;
