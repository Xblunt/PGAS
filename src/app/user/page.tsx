"use client";

import React, { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useStores } from "@/hooks/useStores";
import Toolbar from "@/components/toolbar";
import DefaultBlock from "@/components/blocks/DefaultBlock/DefaultBlock";
import { DefaultInput, DropdownInput } from "@/components/inputs";
import { BlockLoader } from "@/components/loader";
import EmptyState from "@/components/emptyState";
import { FadeSwitch } from "@/components/transition";
import { ConfirmModal } from "@/components/confirm";
import { ButtonAction, ButtonVariant } from "@/models/types";
import { AchievementStatus } from "@/models/Achievement";
import { UserService } from "@/services";
import { AchievementCard, CreateAchievementForm, PassingProgress } from "./components";
import { StatsGrid, AchievementList, FiltersRow } from "./page.styles";

/** Значение фильтра «все статусы» — пустая строка, чтобы не заводить лишний тип. */
const ANY = "";

const STATUS_OPTIONS = [
  { value: ANY, label: "Все статусы" },
  { value: AchievementStatus.UNAPPROVED, label: "На проверке" },
  { value: AchievementStatus.APPROVED, label: "Подтверждённые" },
  { value: AchievementStatus.DECLINED, label: "Отклонённые" },
  { value: AchievementStatus.USED, label: "Использованные" },
];

/**
 * Личный кабинет студента.
 *
 * Один плоский список всех достижений с поиском и фильтрами вместо прежнего
 * разбиения по категориям: разделов больше десятка, и в большинстве из них у
 * конкретного студента ничего нет — раскрывать их по одному, чтобы найти свою
 * запись, было неудобно. Категория теперь выбирается внутри формы подачи.
 */
const UserPage: React.FC = () => {
  const { userStore } = useStores();
  const userService = UserService.getInstance();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingUuid, setEditingUuid] = useState<string | undefined>(undefined);
  const [deletingUuid, setDeletingUuid] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [submittingUuid, setSubmittingUuid] = useState<string | null>(null);
  const [withdrawingUuid, setWithdrawingUuid] = useState<string | null>(null);

  const [search, setSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>(ANY);
  const [categoryFilter, setCategoryFilter] = useState<string>(ANY);

  useEffect(() => {
    userService.getUserPosition().catch(() => {});
    userService.getAchievements().catch(() => {});
  }, []);

  const achievements = userStore.achievements;

  /**
   * Фильтрация на клиенте: достижений у одного студента единицы-десятки, они
   * уже загружены целиком, и лишний запрос на каждое нажатие клавиши здесь
   * ничего не даёт.
   */
  const visibleAchievements = useMemo(() => {
    const query = search.trim().toLowerCase();

    return achievements.filter((achievement) => {
      if (statusFilter && achievement.status !== statusFilter) return false;
      if (categoryFilter && achievement.category_uuid !== categoryFilter) return false;
      if (!query) return true;

      return (
        (achievement.comment || "").toLowerCase().includes(query) ||
        (achievement.category_name || "").toLowerCase().includes(query)
      );
    });
  }, [achievements, search, statusFilter, categoryFilter]);

  const handleDelete = async () => {
    if (!pendingDelete) return;

    setDeletingUuid(pendingDelete);
    try {
      await userService.deleteAchievement(pendingDelete);
      // Снятие достижения с учёта меняет баллы, а значит и место в рейтинге.
      userService.getUserPosition().catch(() => {});
    } catch {
      // ошибка показана тостом в интерцепторе
    } finally {
      setDeletingUuid(null);
      setPendingDelete(null);
    }
  };

  const handleSubmit = async (uuid: string) => {
    setSubmittingUuid(uuid);
    try {
      await userService.submitAchievement(uuid);
      // Поданное достижение сразу входит в рейтинг — обновляем и место.
      userService.getUserPosition().catch(() => {});
    } catch {
      // ошибка показана тостом в интерцепторе
    } finally {
      setSubmittingUuid(null);
    }
  };

  const handleWithdraw = async (uuid: string) => {
    setWithdrawingUuid(uuid);
    try {
      await userService.withdrawAchievement(uuid);
      userService.getUserPosition().catch(() => {});
    } catch {
      // ошибка показана тостом в интерцепторе
    } finally {
      setWithdrawingUuid(null);
    }
  };

  const openCreate = () => {
    setEditingUuid(undefined);
    setIsModalOpen(true);
  };

  const openAchievement = (uuid: string) => {
    setEditingUuid(uuid);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingUuid(undefined);
    // Форма могла изменить баллы: перечитываем и список, и место в рейтинге.
    userService.getAchievements().catch(() => {});
    userService.getUserPosition().catch(() => {});
  };

  const toolbarButtons: ButtonAction[] = [
    {
      text: "Добавить достижение",
      variant: ButtonVariant.PRIMARY,
      onClick: openCreate,
    },
  ];

  const hasAny = achievements.length > 0;
  const nothingFound = hasAny && visibleAchievements.length === 0;

  if (userStore.isLoading && !userStore.loaded) {
    return (
      <div className="page">
        <BlockLoader minHeight={110} />
        <BlockLoader minHeight={260} />
      </div>
    );
  }

  return (
    <div className="page">
      <StatsGrid>
        <DefaultBlock
          title="Лидер рейтинга"
          number={1}
          primaryText={String(userStore.position?.leader_points ?? 0)}
          secondaryText="баллов"
        />
        <DefaultBlock
          title="Ваше место в рейтинге"
          number={userStore.position?.current_pos || 0}
          primaryText={String(userStore.position?.current_points ?? 0)}
          secondaryText="баллов"
        />
      </StatsGrid>

      <PassingProgress position={userStore.position} />

      <Toolbar title="Ваши достижения" buttons={toolbarButtons} />

      {hasAny && (
        <FiltersRow>
          <DefaultInput
            value={search}
            onChange={(value) => setSearch(value)}
            placeholder="Поиск по описанию или категории..."
            fullWidth
          />
          <DropdownInput
            value={statusFilter}
            options={STATUS_OPTIONS}
            onChange={(value) => setStatusFilter(String(value))}
            fullWidth
          />
          <DropdownInput
            value={categoryFilter}
            options={[
              { value: ANY, label: "Все категории" },
              ...userStore.usedCategories.map((category) => ({
                value: category.uuid,
                label: category.name,
              })),
            ]}
            onChange={(value) => setCategoryFilter(String(value))}
            fullWidth
          />
        </FiltersRow>
      )}

      <FadeSwitch exitMs={380} id={!hasAny ? "empty" : nothingFound ? "notfound" : "list"}>
        {!hasAny ? (
          <EmptyState
            title="Пока достижений нет"
            text="Нажмите «Добавить достижение», выберите категорию и приложите подтверждающий документ."
          />
        ) : nothingFound ? (
          <EmptyState
            title="Ничего не найдено"
            text="Попробуйте изменить запрос или снять фильтры."
          />
        ) : (
          <AchievementList>
            {visibleAchievements.map((achievement, index) => (
              <AchievementCard
                key={achievement.uuid}
                index={index + 1}
                achievement={achievement}
                onEdit={openAchievement}
                onDelete={setPendingDelete}
                deleting={deletingUuid === achievement.uuid}
                onSubmit={handleSubmit}
                submitting={submittingUuid === achievement.uuid}
                onWithdraw={handleWithdraw}
                withdrawing={withdrawingUuid === achievement.uuid}
              />
            ))}
          </AchievementList>
        )}
      </FadeSwitch>

      {isModalOpen && (
        <CreateAchievementForm onClose={closeModal} achievementUuid={editingUuid} />
      )}

      {pendingDelete && (
        <ConfirmModal
          title="Удаление достижения"
          message="Удалить это достижение?"
          warning="Достижение перестанет учитываться в рейтинге, а его баллы вычтутся из вашей суммы. Восстановить запись нельзя — достижение придётся подать заново."
          confirmText="Удалить"
          confirmVariant={ButtonVariant.DANGER}
          loading={deletingUuid === pendingDelete}
          disabled={deletingUuid === pendingDelete}
          onConfirm={handleDelete}
          onClose={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
};

export default observer(UserPage);
