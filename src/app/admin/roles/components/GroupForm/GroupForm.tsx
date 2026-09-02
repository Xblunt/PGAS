"use client";

import React, { useEffect, useMemo, useState } from "react";
import Modal from "@/components/modal";
import { DefaultInput } from "@/components/inputs";
import Checkbox from "@/components/checkbox";
import { ButtonVariant } from "@/models/types";
import { Group, GroupMember } from "@/models/Permission";
import { AdminUser } from "@/models/User";
import { PermissionService, UserAdminService } from "@/services";
import { useToast } from "@/app/ToastProvider";
import { fullName as toFullName } from "@/utils/name";
import {
  SectionTitle,
  SectionHint,
  SelectionList,
  SelectionRow,
  RowText,
  RowTitle,
  RowMeta,
  EmptyRow,
  CounterLine,
} from "../../page.styles";

export interface GroupFormProps {
  /** null -> создание новой группы. */
  groupUuid: string | null;
  onClose: () => void;
  onSaved: () => void;
}

/** Сколько пользователей подгружаем в подборе состава за один запрос. */
const MEMBER_SEARCH_LIMIT = 50;

const toMember = (user: AdminUser): GroupMember => ({
  uuid: user.uuid,
  name: user.name,
  second_name: user.second_name,
  patronymic: user.patronymic,
});

const memberLabel = (member: GroupMember) => toFullName(member) || member.uuid;

/**
 * Редактор группы: имя и состав участников.
 *
 * Состав набирается поиском по всем пользователям — списка на сотни студентов
 * целиком тут не нужно. Уже выбранные участники всегда показаны сверху, даже
 * если не попадают под текущий поисковый запрос: иначе снять галочку с
 * человека, которого не видно, было бы нечем.
 */
const GroupForm: React.FC<GroupFormProps> = (props) => {
  const permissionService = PermissionService.getInstance();
  const userAdminService = UserAdminService.getInstance();
  const { showToast } = useToast();

  const isCreating = !props.groupUuid;

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const [members, setMembers] = useState<Map<string, GroupMember>>(new Map());

  const [search, setSearch] = useState<string>("");
  const [candidates, setCandidates] = useState<AdminUser[]>([]);
  const [searching, setSearching] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        if (props.groupUuid) {
          const group = await permissionService.getGroup(props.groupUuid);
          if (cancelled) return;
          setName(group.name || "");
          setMembers(new Map((group.members || []).map((m) => [m.uuid, m])));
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
  }, [props.groupUuid]);

  // Поиск кандидатов: дебаунс, чтобы не дёргать бек на каждую букву.
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const response = await userAdminService.getUsers({
          search,
          limit: MEMBER_SEARCH_LIMIT,
          offset: 0,
        });
        if (!cancelled) setCandidates(response.data || []);
      } catch {
        if (!cancelled) setCandidates([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  const toggleMember = (member: GroupMember) => {
    setMembers((prev) => {
      const next = new Map(prev);
      if (next.has(member.uuid)) {
        next.delete(member.uuid);
      } else {
        next.set(member.uuid, member);
      }
      return next;
    });
  };

  // Кандидаты минус те, кто уже в составе: выбранные показываются отдельным
  // блоком выше, дублировать их в результатах поиска не нужно.
  const searchResults = useMemo(
    () => candidates.filter((user) => !members.has(user.uuid)),
    [candidates, members]
  );

  const selectedMembers = useMemo(() => Array.from(members.values()), [members]);

  const canSave = name.trim().length > 0 && !saving;

  const handleSave = async () => {
    if (!canSave) return;

    const payload: Group = {
      uuid: props.groupUuid || "",
      name: name.trim(),
      members: selectedMembers,
    };

    setSaving(true);
    try {
      if (isCreating) {
        await permissionService.createGroup(payload);
        showToast("Группа создана", "success");
      } else {
        await permissionService.saveGroup(payload);
        showToast("Группа сохранена", "success");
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
      title={isCreating ? "Новая группа" : "Редактирование группы"}
      fullWidth
      maxWidth={640}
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
          label="Название группы"
          value={name}
          onChange={(value) => setName(value)}
          placeholder="Например, Проверяющие ИТ-факультета"
          fullWidth
          required
        />

        <SectionTitle>Состав</SectionTitle>
        <SectionHint>
          Группа — это набор пользователей. Права ей выдаются не напрямую, а
          через роли: роль указывает, каким группам она принадлежит.
        </SectionHint>

        <CounterLine>
          <span>В группе: {selectedMembers.length}</span>
        </CounterLine>

        {selectedMembers.length > 0 && (
          <SelectionList>
            {selectedMembers.map((member) => (
              <SelectionRow key={member.uuid} $checked>
                <Checkbox checked onChange={() => toggleMember(member)} />
                <RowText>
                  <RowTitle>{memberLabel(member)}</RowTitle>
                </RowText>
              </SelectionRow>
            ))}
          </SelectionList>
        )}

        <DefaultInput
          label="Добавить участников"
          value={search}
          onChange={(value) => setSearch(value)}
          placeholder="ФИО, зачётка, почта..."
          fullWidth
        />

        <SelectionList>
          {searching ? (
            <EmptyRow>Ищем…</EmptyRow>
          ) : searchResults.length === 0 ? (
            <EmptyRow>
              {search.trim() ? "Никого не найдено" : "Все найденные пользователи уже в группе"}
            </EmptyRow>
          ) : (
            searchResults.map((user) => (
              <SelectionRow key={user.uuid}>
                <Checkbox checked={false} onChange={() => toggleMember(toMember(user))} />
                <RowText>
                  <RowTitle>{toFullName(user) || user.email}</RowTitle>
                  <RowMeta>
                    {user.gradebook_number}
                    {user.email ? ` · ${user.email}` : ""}
                  </RowMeta>
                </RowText>
              </SelectionRow>
            ))
          )}
        </SelectionList>
      </div>
    </Modal>
  );
};

export default GroupForm;
