"use client";

import React, { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import Modal from "@/components/modal";
import { DefaultInput } from "@/components/inputs";
import Checkbox from "@/components/checkbox";
import { ButtonVariant } from "@/models/types";
import { Resource, Role, SimpleGroup } from "@/models/Permission";
import { PermissionService } from "@/services";
import { useStores } from "@/hooks/useStores";
import { useToast } from "@/app/ToastProvider";
import {
  SectionTitle,
  SectionHint,
  SelectionList,
  SelectionRow,
  RowText,
  RowTitle,
  RowMeta,
  GroupTitle,
  GroupToggle,
  EmptyRow,
  CounterLine,
} from "../../page.styles";

export interface RoleFormProps {
  /** null -> создание новой роли. */
  roleUuid: string | null;
  onClose: () => void;
  onSaved: () => void;
}

/**
 * Редактор роли: имя, группы, которым роль выдана, и набор прав.
 *
 * Права показываются по разделам API с человекочитаемым описанием — плоский
 * список из полусотни строк вида "PUT - /user/approve/:var" читать невозможно.
 * Машинный ключ остаётся под описанием: он нужен, когда надо сверить, какое
 * именно право проверяет middleware.
 */
const RoleForm: React.FC<RoleFormProps> = observer((props) => {
  const { permissionStore } = useStores();
  const permissionService = PermissionService.getInstance();
  const { showToast } = useToast();

  const isCreating = !props.roleUuid;

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const [selectedGroups, setSelectedGroups] = useState<Set<string>>(new Set());
  const [selectedResources, setSelectedResources] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        // Справочники нужны в обоих режимах: и при создании роли надо из чего-то
        // выбирать группы и права.
        await Promise.all([permissionService.getGroups(), permissionService.getResources()]);

        if (props.roleUuid) {
          const role = await permissionService.getRole(props.roleUuid);
          if (cancelled) return;
          setName(role.name || "");
          setSelectedGroups(new Set((role.groups || []).map((g) => g.uuid)));
          setSelectedResources(new Set((role.resources || []).map((r) => r.uuid)));
        }
      } catch {
        // ошибка показана тостом в интерцепторе
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [props.roleUuid]);

  const toggle = (set: Set<string>, uuid: string): Set<string> => {
    const next = new Set(set);
    if (next.has(uuid)) {
      next.delete(uuid);
    } else {
      next.add(uuid);
    }
    return next;
  };

  const toggleSection = (resources: Resource[], select: boolean) => {
    const next = new Set(selectedResources);
    resources.forEach((resource) => {
      if (select) {
        next.add(resource.uuid);
      } else {
        next.delete(resource.uuid);
      }
    });
    setSelectedResources(next);
  };

  const resourceGroups = permissionStore.resourceGroups;
  const groups = permissionStore.groups;

  const canSave = useMemo(() => name.trim().length > 0 && !saving, [name, saving]);

  const handleSave = async () => {
    if (!canSave) return;

    // На беке роль обновляется диффом по uuid, поэтому достаточно отправить
    // выбранные идентификаторы — остальные поля объектов там не читаются.
    const payload = {
      uuid: props.roleUuid || "",
      name: name.trim(),
      groups: groups
        .filter((group) => selectedGroups.has(group.uuid))
        .map((group) => ({ uuid: group.uuid, name: group.name, members: [] })),
      resources: permissionStore.resources.filter((resource) =>
        selectedResources.has(resource.uuid)
      ),
    };

    setSaving(true);
    try {
      if (isCreating) {
        await permissionService.createRole(payload as unknown as Omit<Role, "uuid">);
        showToast("Роль создана", "success");
      } else {
        await permissionService.saveRole(payload as unknown as Role);
        showToast("Роль сохранена", "success");
      }
      props.onSaved();
      props.onClose();
    } catch {
      // ошибка показана тостом в интерцепторе
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={isCreating ? "Новая роль" : "Редактирование роли"}
      fullWidth
      maxWidth={720}
      loading={loading}
      onClose={props.onClose}
      buttons={[
        { text: "Отмена", variant: ButtonVariant.OUTLINE, onClick: props.onClose },
        {
          text: isCreating ? "Создать" : "Сохранить",
          variant: ButtonVariant.PRIMARY,
          onClick: handleSave,
          disabled: !canSave,
        },
      ]}
    >
      <div className="form">
        <DefaultInput
          label="Название роли"
          value={name}
          onChange={(value) => setName(value)}
          placeholder="Например, Стипендиальная комиссия"
          fullWidth
          required
        />

        <SectionTitle>Группы</SectionTitle>
        <SectionHint>
          Роль действует на всех пользователей выбранных групп. Пользователь
          получает объединение прав всех своих ролей.
        </SectionHint>

        <SelectionList>
          {groups.length === 0 ? (
            <EmptyRow>Групп пока нет — сначала создайте группу пользователей</EmptyRow>
          ) : (
            groups.map((group: SimpleGroup) => (
              <SelectionRow key={group.uuid} $checked={selectedGroups.has(group.uuid)}>
                <Checkbox
                  checked={selectedGroups.has(group.uuid)}
                  onChange={() => setSelectedGroups((prev) => toggle(prev, group.uuid))}
                />
                <RowText>
                  <RowTitle>{group.name}</RowTitle>
                </RowText>
              </SelectionRow>
            ))
          )}
        </SelectionList>

        <SectionTitle>Права</SectionTitle>
        <CounterLine>
          <span>Выбрано прав: {selectedResources.size}</span>
          <span>Всего: {permissionStore.resources.length}</span>
        </CounterLine>

        <SelectionList>
          {resourceGroups.length === 0 ? (
            <EmptyRow>Справочник прав пуст</EmptyRow>
          ) : (
            resourceGroups.map((section) => {
              const allSelected = section.resources.every((r) => selectedResources.has(r.uuid));

              return (
                <React.Fragment key={section.key}>
                  <GroupTitle>
                    <span>{section.title}</span>
                    <GroupToggle
                      type="button"
                      onClick={() => toggleSection(section.resources, !allSelected)}
                    >
                      {allSelected ? "снять все" : "выбрать все"}
                    </GroupToggle>
                  </GroupTitle>

                  {section.resources.map((resource) => (
                    <SelectionRow key={resource.uuid} $checked={selectedResources.has(resource.uuid)}>
                      <Checkbox
                        checked={selectedResources.has(resource.uuid)}
                        onChange={() => setSelectedResources((prev) => toggle(prev, resource.uuid))}
                      />
                      <RowText>
                        <RowTitle>{resource.description || resource.value}</RowTitle>
                        {/* описание есть не у всех ручек — тогда ключ уже показан выше */}
                        {!!resource.description && <RowMeta>{resource.value}</RowMeta>}
                      </RowText>
                    </SelectionRow>
                  ))}
                </React.Fragment>
              );
            })
          )}
        </SelectionList>
      </div>
    </Modal>
  );
});

export default RoleForm;
