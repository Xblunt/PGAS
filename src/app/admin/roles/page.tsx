"use client";

import React, { useCallback, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import Toolbar from "@/components/toolbar/Toolbar";
import EmptyState from "@/components/emptyState";
import { BlockLoader } from "@/components/loader";
import { DefaultBlock } from "@/components/blocks";
import { ConfirmModal } from "@/components/confirm";
import { ButtonAction, ButtonVariant } from "@/models/types";
import { SimpleGroup, SimpleRole } from "@/models/Permission";
import { PermissionService } from "@/services";
import { useStores } from "@/hooks/useStores";
import { useToast } from "@/app/ToastProvider";
import { GroupForm, RoleForm } from "./components";
import {
  AdminNote,
  ListArea,
  SectionHint,
  SectionSpace,
  SectionTitle,
} from "./page.styles";

type PendingDeletion =
  | { kind: "role"; uuid: string; name: string }
  | { kind: "group"; uuid: string; name: string };

/**
 * Вкладка «Роли»: управление RBAC-моделью пользователь → группа → роль → право.
 *
 * Группа — набор пользователей, роль — набор групп и выданных им прав.
 * Обе сущности живут на одном экране: по отдельности они бесполезны, а
 * настраивают их всегда вместе.
 */
const AdminRolesPage: React.FC = () => {
  const { permissionStore } = useStores();
  const permissionService = PermissionService.getInstance();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [roleFormOpen, setRoleFormOpen] = useState<boolean>(false);
  const [editingRoleUuid, setEditingRoleUuid] = useState<string | null>(null);

  const [groupFormOpen, setGroupFormOpen] = useState<boolean>(false);
  const [editingGroupUuid, setEditingGroupUuid] = useState<string | null>(null);

  const [pendingDeletion, setPendingDeletion] = useState<PendingDeletion | null>(null);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      await Promise.all([permissionService.getRoles(), permissionService.getGroups()]);
    } catch {
      // ошибка показана тостом в интерцепторе
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleDelete = async () => {
    if (!pendingDeletion) return;

    try {
      if (pendingDeletion.kind === "role") {
        await permissionService.deleteRole(pendingDeletion.uuid);
        showToast("Роль удалена", "success");
      } else {
        await permissionService.deleteGroup(pendingDeletion.uuid);
        showToast("Группа удалена", "success");
      }
      loadAll();
    } catch {
      // ошибка показана тостом в интерцепторе
    } finally {
      setPendingDeletion(null);
    }
  };

  const roles = permissionStore.roles;
  const groups = permissionStore.groups;

  const toolbarButtons: ButtonAction[] = [
    {
      text: "Создать группу",
      variant: ButtonVariant.OUTLINE,
      onClick: () => {
        setEditingGroupUuid(null);
        setGroupFormOpen(true);
      },
    },
    {
      text: "Создать роль",
      variant: ButtonVariant.PRIMARY,
      onClick: () => {
        setEditingRoleUuid(null);
        setRoleFormOpen(true);
      },
    },
  ];

  const roleActions = (role: SimpleRole): ButtonAction[] => [
    {
      text: "Изменить",
      variant: ButtonVariant.OUTLINE,
      onClick: () => {
        setEditingRoleUuid(role.uuid);
        setRoleFormOpen(true);
      },
    },
    {
      text: "Удалить",
      variant: ButtonVariant.DANGER,
      onClick: () => setPendingDeletion({ kind: "role", uuid: role.uuid, name: role.name }),
    },
  ];

  const groupActions = (group: SimpleGroup): ButtonAction[] => [
    {
      text: "Изменить",
      variant: ButtonVariant.OUTLINE,
      onClick: () => {
        setEditingGroupUuid(group.uuid);
        setGroupFormOpen(true);
      },
    },
    {
      text: "Удалить",
      variant: ButtonVariant.DANGER,
      onClick: () => setPendingDeletion({ kind: "group", uuid: group.uuid, name: group.name }),
    },
  ];

  if (isLoading) {
    return (
      <div className="page">
        <BlockLoader minHeight={120} />
        <BlockLoader minHeight={220} />
      </div>
    );
  }

  return (
    <div className="page">
      <Toolbar title="Роли и группы" buttons={toolbarButtons} />

      <AdminNote>
        Роль администратора задаётся переменной окружения при запуске сервера.
        Её обладатель обходит проверку прав целиком, поэтому набор прав у неё
        ни на что не влияет — ограничивать доступ имеет смысл только обычными
        ролями.
      </AdminNote>

      <SectionTitle>Роли</SectionTitle>
      <SectionHint>
        Роль — это набор прав и список групп, которым эти права выданы.
      </SectionHint>

      {roles.length === 0 ? (
        <EmptyState
          title="Ролей пока нет"
          text="Создайте роль, чтобы выдать части сотрудников доступ к отдельным разделам системы."
        />
      ) : (
        <ListArea>
          {roles.map((role, index) => (
            <DefaultBlock
              key={role.uuid}
              number={index + 1}
              primaryText={role.name}
              actions={roleActions(role)}
              onClick={() => {
                setEditingRoleUuid(role.uuid);
                setRoleFormOpen(true);
              }}
            />
          ))}
        </ListArea>
      )}

      <SectionSpace />

      <SectionTitle>Группы</SectionTitle>
      <SectionHint>
        Группа — это набор пользователей. Права ей выдаются только через роли.
      </SectionHint>

      {groups.length === 0 ? (
        <EmptyState
          title="Групп пока нет"
          text="Соберите пользователей в группу, чтобы выдать им роль одним действием."
        />
      ) : (
        <ListArea>
          {groups.map((group, index) => (
            <DefaultBlock
              key={group.uuid}
              number={index + 1}
              primaryText={group.name}
              actions={groupActions(group)}
              onClick={() => {
                setEditingGroupUuid(group.uuid);
                setGroupFormOpen(true);
              }}
            />
          ))}
        </ListArea>
      )}

      {roleFormOpen && (
        <RoleForm
          roleUuid={editingRoleUuid}
          onClose={() => setRoleFormOpen(false)}
          onSaved={loadAll}
        />
      )}

      {groupFormOpen && (
        <GroupForm
          groupUuid={editingGroupUuid}
          onClose={() => setGroupFormOpen(false)}
          onSaved={loadAll}
        />
      )}

      {pendingDeletion && (
        <ConfirmModal
          title={pendingDeletion.kind === "role" ? "Удаление роли" : "Удаление группы"}
          message={`Удалить «${pendingDeletion.name}»?`}
          warning={
            pendingDeletion.kind === "role"
              ? "Пользователи входящих групп сразу потеряют выданные этой ролью права."
              : "Группа будет исключена из всех ролей, а её участники потеряют полученные через неё права."
          }
          confirmText="Удалить"
          confirmVariant={ButtonVariant.DANGER}
          onConfirm={handleDelete}
          onClose={() => setPendingDeletion(null)}
        />
      )}
    </div>
  );
};

export default observer(AdminRolesPage);
