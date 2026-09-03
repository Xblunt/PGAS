"use client";

import React, { useCallback, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import Toolbar from "@/components/toolbar/Toolbar";
import Filters from "@/components/filters";
import Pagination from "@/components/pagination";
import EmptyState from "@/components/emptyState";
import { BlockLoader } from "@/components/loader";
import { FadeSwitch } from "@/components/transition";
import { DefaultBlock } from "@/components/blocks";
import { DropdownInput } from "@/components/inputs";
import { ButtonAction, ButtonVariant } from "@/models/types";
import { AchievementStatus, AchievementStatusFilter, AdminAchievement } from "@/models/Achievement";
import { AchievementAdminService, AchievementService } from "@/services";
import { useStores } from "@/hooks/useStores";
import { useToast } from "@/app/ToastProvider";
import { ViewAchievementForm } from "@/app/admin/rating/components";
import { ListArea, StatusFilterWrap } from "./page.styles";

const STATUS_OPTIONS = [
  { value: AchievementStatusFilter.ALL, label: "Все статусы" },
  { value: AchievementStatusFilter.UNAPPROVED, label: "На проверке" },
  { value: AchievementStatusFilter.APPROVED, label: "Подтверждённые" },
  { value: AchievementStatusFilter.DECLINED, label: "Отклонённые" },
  { value: AchievementStatusFilter.USED, label: "Использованные" },
  { value: AchievementStatusFilter.REMOVED, label: "Удалённые" },
];

const fmt = (value: number) => {
  const rounded = Math.round((value || 0) * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
};

/**
 * Вкладка «На рассмотрении»: очередь ВСЕХ поданных достижений по ВСЕМ
 * пользователям (GET /achievement/admin_list), а не по одному студенту, как
 * на экране рейтинга (ViewUserModal). Черновики сюда не попадают вовсе —
 * их исключает сам запрос (см. CLAUDE.md бека, "Achievement draft/submission
 * model").
 *
 * Отсортирована беком по дате подачи (старые сверху) — это очередь на разбор,
 * а не рейтинг, поэтому релевантность тут не при чём.
 *
 * Решение проблемы удобства аппрува (изначальный пункт плана): кнопка
 * «Одобрить» прямо в строке списка — для достижения на проверке не нужно
 * открывать карточку, если и так всё понятно по описанию и категории.
 * Отклонение всегда требует причины, поэтому у него отдельной быстрой кнопки
 * нет — только через карточку (ViewAchievementForm), как на экране рейтинга.
 */
const AdminAchievementsPage: React.FC = () => {
  const { achievementAdminStore } = useStores();
  const achievementAdminService = AchievementAdminService.getInstance();
  const achievementService = AchievementService.getInstance();
  const { showToast } = useToast();

  const [searchValue, setSearchValue] = useState<string>("");
  // По умолчанию — только неразобранные: это и есть очередь на рассмотрение,
  // остальные статусы нужны реже, для истории и повторной проверки.
  const [statusFilter, setStatusFilter] = useState<AchievementStatusFilter>(
    AchievementStatusFilter.UNAPPROVED
  );
  const [limit, setLimit] = useState<number>(20);
  const [offset, setOffset] = useState<number>(0);

  const [selected, setSelected] = useState<AdminAchievement | null>(null);
  const [approvingUuid, setApprovingUuid] = useState<string | null>(null);

  const loadQueue = useCallback(() => {
    achievementAdminService
      .getQueue({ search: searchValue, status: statusFilter, limit, offset })
      .catch(() => {});
  }, [searchValue, statusFilter, limit, offset]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    setOffset(0);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value as AchievementStatusFilter);
    setOffset(0);
  };

  const handleLimitChange = (value: number) => {
    setLimit(value);
    setOffset(0);
  };

  const handleQuickApprove = async (achievement: AdminAchievement) => {
    setApprovingUuid(achievement.uuid);
    try {
      await achievementService.approveAchievement(achievement.uuid);
      showToast(`${achievement.user_full_name} — достижение подтверждено`, "success");
      loadQueue();
    } catch {
      // ошибка показана тостом в интерцепторе
    } finally {
      setApprovingUuid(null);
    }
  };

  const closeDetails = () => {
    setSelected(null);
    loadQueue();
  };

  const items = achievementAdminStore.achievements?.data || [];
  const pagination = achievementAdminStore.achievements?.pagination;
  const isLoading = achievementAdminStore.isLoading;
  const loaded = achievementAdminStore.loaded;

  const hasActiveFilters =
    searchValue.trim() !== "" || statusFilter !== AchievementStatusFilter.UNAPPROVED;
  const isEmpty = items.length === 0;
  const showEmpty = loaded && !isLoading && isEmpty;
  const trulyEmpty = showEmpty && !hasActiveFilters;
  // В отличие от вкладок «Пользователи»/«Рейтинг» дефолтный фильтр здесь —
  // не «без фильтра», а status=unapproved, поэтому trulyEmpty вовсе не значит
  // «в системе нет ни одного достижения» — есть смысл прятать фильтры только
  // до первой загрузки, иначе пустая очередь на проверке стала бы тупиком:
  // без видимого дропдауна статуса админ не смог бы переключиться и увидеть
  // остальные достижения.
  const showFilters = loaded || hasActiveFilters;

  const rowActions = (achievement: AdminAchievement): ButtonAction[] =>
    achievement.status === AchievementStatus.UNAPPROVED
      ? [
          {
            text: "Одобрить",
            variant: ButtonVariant.PRIMARY,
            onClick: () => handleQuickApprove(achievement),
            disabled: approvingUuid === achievement.uuid,
          },
        ]
      : [];

  return (
    <div className="page">
      <Toolbar title="Достижения на рассмотрении" />

      {showFilters && (
        <Filters
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          searchPlaceholder="ФИО, зачётка, описание..."
        >
          <StatusFilterWrap>
            <DropdownInput
              value={statusFilter}
              options={STATUS_OPTIONS}
              onChange={(value) => handleStatusChange(String(value))}
              fullWidth
            />
          </StatusFilterWrap>
        </Filters>
      )}

      <FadeSwitch
        exitMs={460}
        id={isLoading ? "loading" : trulyEmpty ? "empty" : showEmpty ? "notfound" : "list"}
      >
        {isLoading ? (
          <BlockLoader />
        ) : trulyEmpty ? (
          <EmptyState
            title="Очередь пуста"
            text="Здесь появятся достижения, которые студенты подали на рассмотрение."
          />
        ) : showEmpty ? (
          <EmptyState title="Ничего не найдено" text="Попробуйте изменить запрос или снять фильтр." />
        ) : (
          <>
            <ListArea>
              {items.map((achievement, index) => (
                <DefaultBlock
                  key={achievement.uuid}
                  number={(pagination?.offset || 0) + index + 1}
                  primaryText={achievement.comment || achievement.category_name}
                  secondaryText={`${achievement.user_full_name} · Зачётка: ${achievement.gradebook_number}`}
                  actions={rowActions(achievement)}
                  onClick={() => setSelected(achievement)}
                  tags={[
                    achievement.status,
                    achievement.category_name,
                    `${fmt(achievement.point_amount)} б.`,
                  ]}
                />
              ))}
            </ListArea>

            <Pagination
              totalItems={pagination?.total_records || 0}
              limit={pagination?.limit || limit}
              offset={pagination?.offset || 0}
              onChange={setOffset}
              onLimitChange={handleLimitChange}
              visiblePages={5}
              showInfo
            />
          </>
        )}
      </FadeSwitch>

      {selected && (
        <ViewAchievementForm
          achievementUuid={selected.uuid}
          userUuid={selected.user_uuid}
          onClose={closeDetails}
        />
      )}
    </div>
  );
};

export default observer(AdminAchievementsPage);
