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
import { ButtonAction, ButtonVariant } from "@/models/types";
import { AdminUser, UserStatusFilter } from "@/models/User";
import { UserAdminService } from "@/services";
import { useStores } from "@/hooks/useStores";
import { useToast } from "@/app/ToastProvider";
import { fullName as toFullName } from "@/utils/name";
import { EditUserForm, SetPasswordForm } from "./components";
import { ListArea } from "./page.styles";

const displayName = (user: AdminUser) => toFullName(user) || user.email || user.gradebook_number;

/**
 * Вкладка «Пользователи»: список всех аккаунтов с поиском, редактированием
 * данных, установкой пароля и верификацией.
 *
 * Верификация здесь та же, что на экране рейтинга (`PUT /user/approve|decline`),
 * просто добраться до неверифицированного студента отсюда проще: рейтинг
 * отсортирован по баллам, а этот список — по фамилии и умеет фильтровать по
 * статусу.
 */
const AdminUsersPage: React.FC = () => {
  const { userAdminStore } = useStores();
  const userAdminService = UserAdminService.getInstance();
  const { showToast } = useToast();

  const [searchValue, setSearchValue] = useState<string>("");
  const [onlyUnverified, setOnlyUnverified] = useState<boolean>(false);
  const [limit, setLimit] = useState<number>(20);
  const [offset, setOffset] = useState<number>(0);

  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [isEditOpen, setIsEditOpen] = useState<boolean>(false);
  const [passwordUser, setPasswordUser] = useState<AdminUser | null>(null);

  const loadUsers = useCallback(() => {
    userAdminService
      .getUsers({
        search: searchValue,
        // «Не верифицированы» — это и «на проверке», и «отклонённые»; бек
        // фильтрует по одному значению статуса, поэтому берём unapproved:
        // именно эти записи ждут решения администратора.
        status: onlyUnverified ? UserStatusFilter.UNAPPROVED : UserStatusFilter.ALL,
        limit,
        offset,
      })
      .catch(() => {});
  }, [searchValue, onlyUnverified, limit, offset]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Сброс на первую страницу делаем в обработчиках, а не эффектом на изменение
  // фильтров: эффект вызывал бы лишний рендер и лишний запрос со старым offset.
  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    setOffset(0);
  };

  const handleUnverifiedFilterChange = (checked: boolean) => {
    setOnlyUnverified(checked);
    setOffset(0);
  };

  const handleLimitChange = (value: number) => {
    setLimit(value);
    setOffset(0);
  };

  const handleVerification = async (user: AdminUser, verify: boolean) => {
    try {
      if (verify) {
        await userAdminService.verifyUser(user.uuid);
        showToast(`${displayName(user)} — верификация подтверждена`, "success");
      } else {
        await userAdminService.unverifyUser(user.uuid);
        showToast(`${displayName(user)} — верификация снята`, "success");
      }
      loadUsers();
    } catch {
      // ошибка показана тостом в интерцепторе
    }
  };

  const openCreate = () => {
    setEditingUser(null);
    setIsEditOpen(true);
  };

  const openEdit = (user: AdminUser) => {
    setEditingUser(user);
    setIsEditOpen(true);
  };

  const closeEdit = () => {
    setIsEditOpen(false);
    setEditingUser(null);
  };

  // Форма пароля открывается вместо формы редактирования, а не поверх неё:
  // две модалки одновременно перетирали бы друг другу блокировку прокрутки body.
  const openPassword = (user: AdminUser) => {
    setIsEditOpen(false);
    setEditingUser(null);
    setPasswordUser(user);
  };

  const users = userAdminStore.users?.data || [];
  const pagination = userAdminStore.users?.pagination;
  const isLoading = userAdminStore.isLoading;
  const loaded = userAdminStore.loaded;

  const hasActiveFilters = searchValue.trim() !== "" || onlyUnverified;
  const isEmpty = users.length === 0;
  const showEmpty = loaded && !isLoading && isEmpty;
  const trulyEmpty = showEmpty && !hasActiveFilters;
  const showFilters = !trulyEmpty && (loaded || hasActiveFilters);

  const toolbarButtons: ButtonAction[] = [
    {
      text: "Добавить пользователя",
      variant: ButtonVariant.PRIMARY,
      onClick: openCreate,
    },
  ];

  const rowActions = (user: AdminUser): ButtonAction[] => [
    {
      text: "Изменить",
      variant: ButtonVariant.OUTLINE,
      onClick: () => openEdit(user),
    },
    user.valid
      ? {
          text: "Убрать из рейтинга",
          variant: ButtonVariant.DANGER,
          onClick: () => handleVerification(user, false),
        }
      : {
          text: "Верифицировать",
          variant: ButtonVariant.GHOST,
          onClick: () => handleVerification(user, true),
        },
  ];

  return (
    <div className="page">
      <Toolbar title="Пользователи" buttons={toolbarButtons} />

      {showFilters && (
        <Filters
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          searchPlaceholder="ФИО, зачётка, почта, телефон..."
          checkboxes={[
            {
              label: "Только ожидающие верификации",
              checked: onlyUnverified,
              onChange: handleUnverifiedFilterChange,
            },
          ]}
        />
      )}

      <FadeSwitch
        exitMs={460}
        id={isLoading ? "loading" : trulyEmpty ? "empty" : showEmpty ? "notfound" : "list"}
      >
        {isLoading ? (
          <BlockLoader />
        ) : trulyEmpty ? (
          <EmptyState
            title="Пользователей пока нет"
            text="Здесь появятся все аккаунты системы — и зарегистрировавшиеся сами, и заведённые вручную."
          />
        ) : showEmpty ? (
          <EmptyState title="Ничего не найдено" text="Попробуйте изменить запрос или снять фильтр." />
        ) : (
          <>
            <ListArea>
              {users.map((user, index) => (
                <DefaultBlock
                  key={user.uuid}
                  number={(pagination?.offset || 0) + index + 1}
                  primaryText={displayName(user)}
                  secondaryText={user.email}
                  actions={rowActions(user)}
                  onClick={() => openEdit(user)}
                  tags={[user.status, `Зачётка: ${user.gradebook_number}`]}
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

      {isEditOpen && (
        <EditUserForm
          user={editingUser}
          onClose={closeEdit}
          onSaved={loadUsers}
          onRequestPassword={openPassword}
        />
      )}

      {passwordUser && (
        <SetPasswordForm user={passwordUser} onClose={() => setPasswordUser(null)} />
      )}
    </div>
  );
};

export default observer(AdminUsersPage);
