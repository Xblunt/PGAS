"use client";

import React, { useMemo, useState } from "react";
import Modal from "@/components/modal";
import { DefaultInput } from "@/components/inputs";
import { ButtonVariant } from "@/models/types";
import { AdminUser } from "@/models/User";
import { UserAdminService } from "@/services";
import { isValidCalendarDate, toDottedDate } from "@/utils/date";
import { useToast } from "@/app/ToastProvider";
import { EditGrid, WarningNote } from "../../page.styles";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isPhoneValid = (phone: string) =>
  phone.length === 18 || phone.replace(/\D/g, "").length === 11;

export interface EditUserFormProps {
  /** null -> создание нового пользователя. */
  user: AdminUser | null;
  onClose: () => void;
  /** Сохранение прошло успешно — родителю нужно перезагрузить список. */
  onSaved: () => void;
  /** Пользователь нажал «Задать пароль»: родитель закроет эту форму и откроет форму пароля. */
  onRequestPassword?: (user: AdminUser) => void;
}

const emptyUser: AdminUser = {
  uuid: "",
  name: "",
  second_name: "",
  patronymic: "",
  gradebook_number: "",
  birth_date: "",
  email: "",
  phone_number: "",
  status: "",
  valid: false,
};

/**
 * Создание и редактирование пользователя администратором.
 *
 * Пароль здесь не задаётся даже при создании: бек требует его в POST /user,
 * поэтому поле пароля показывается только в режиме создания — менять пароль
 * существующему пользователю нужно отдельной формой, чтобы случайное
 * сохранение профиля не сбрасывало вход.
 */
const EditUserForm: React.FC<EditUserFormProps> = (props) => {
  const userAdminService = UserAdminService.getInstance();
  const { showToast } = useToast();

  const isCreating = !props.user;
  const [loading, setLoading] = useState<boolean>(false);

  const [data, setData] = useState<AdminUser>(() => {
    if (!props.user) return { ...emptyUser };
    return {
      ...props.user,
      // бек отдаёт RFC3339, поля ввода работают с dd.mm.yyyy
      birth_date: toDottedDate(props.user.birth_date),
      patronymic: props.user.patronymic || "",
      email: props.user.email || "",
      phone_number: props.user.phone_number || "",
    };
  });
  const [password, setPassword] = useState<string>("");

  const [validFields, setValidFields] = useState({
    email: EMAIL_RE.test(props.user?.email || ""),
    phone: isPhoneValid(props.user?.phone_number || ""),
    date: isValidCalendarDate(toDottedDate(props.user?.birth_date || ""), { disallowFuture: true }),
    password: false,
  });

  const initialGradebook = props.user?.gradebook_number || "";
  const gradebookChanged = !isCreating && data.gradebook_number.trim() !== initialGradebook;

  const handleChange = (field: keyof AdminUser, value: string, isValid?: boolean) => {
    setData((prev) => ({ ...prev, [field]: value }));

    if (isValid === undefined) return;
    if (field === "email") setValidFields((p) => ({ ...p, email: isValid }));
    if (field === "phone_number") setValidFields((p) => ({ ...p, phone: isValid }));
    if (field === "birth_date") setValidFields((p) => ({ ...p, date: isValid }));
  };

  const canSave = useMemo(() => {
    const filled = Boolean(
      data.name.trim() &&
        data.second_name.trim() &&
        data.gradebook_number.trim() &&
        data.email.trim() &&
        data.phone_number.trim() &&
        data.birth_date.trim()
    );
    const contactsValid = validFields.email && validFields.phone && validFields.date;
    if (!isCreating) return filled && contactsValid;
    return filled && contactsValid && password.trim().length > 0 && validFields.password;
  }, [data, validFields, isCreating, password]);

  const handleSave = async () => {
    if (!canSave) return;

    setLoading(true);
    try {
      if (isCreating) {
        await userAdminService.createUser({ ...data, password });
        showToast("Пользователь создан", "success");
      } else {
        await userAdminService.saveUser(data);
        showToast("Данные пользователя сохранены", "success");
      }
      props.onSaved();
      props.onClose();
    } catch {
      // ошибка показана тостом в интерцепторе
    } finally {
      setLoading(false);
    }
  };

  const buttons = [
    { text: "Отмена", variant: ButtonVariant.OUTLINE, onClick: props.onClose },
    ...(isCreating || !props.onRequestPassword
      ? []
      : [
          {
            text: "Задать пароль",
            variant: ButtonVariant.GHOST,
            onClick: () => props.onRequestPassword?.(props.user as AdminUser),
            disabled: loading,
          },
        ]),
    {
      text: isCreating ? "Создать" : "Сохранить",
      variant: ButtonVariant.PRIMARY,
      onClick: handleSave,
      disabled: !canSave || loading,
    },
  ];

  return (
    <Modal
      title={isCreating ? "Новый пользователь" : "Редактирование пользователя"}
      fullWidth
      maxWidth={680}
      loading={loading}
      onClose={props.onClose}
      buttons={buttons}
    >
      <EditGrid>
        <DefaultInput
          label="Фамилия"
          value={data.second_name}
          onChange={(v) => handleChange("second_name", v)}
          placeholder="Введите фамилию"
          fullWidth
          required
        />
        <DefaultInput
          label="Имя"
          value={data.name}
          onChange={(v) => handleChange("name", v)}
          placeholder="Введите имя"
          fullWidth
          required
        />
        <DefaultInput
          label="Отчество"
          value={data.patronymic}
          onChange={(v) => handleChange("patronymic", v)}
          placeholder="Введите отчество"
          fullWidth
        />
        <DefaultInput
          label="Дата рождения"
          value={data.birth_date}
          onChange={(v, isValid) => handleChange("birth_date", v, isValid)}
          placeholder="dd.mm.yyyy"
          fullWidth
          mask="date"
          disallowFuture
          required
        />
        <DefaultInput
          label="Номер зачётной книжки"
          value={data.gradebook_number}
          onChange={(v) => handleChange("gradebook_number", v)}
          placeholder="Введите номер"
          fullWidth
          required
        />
        <DefaultInput
          label="Email"
          type="email"
          value={data.email}
          validateEmail
          onChange={(v, isValid) => handleChange("email", v, isValid)}
          placeholder="example@email.com"
          fullWidth
          required
        />
        <DefaultInput
          label="Номер телефона"
          value={data.phone_number}
          onChange={(v, isValid) => handleChange("phone_number", v, isValid)}
          placeholder="+7 (___) ___-__-__"
          fullWidth
          mask="phone"
          required
        />

        {isCreating && (
          <DefaultInput
            label="Пароль"
            type="password"
            value={password}
            onChange={(v, isValid) => {
              setPassword(v);
              setValidFields((p) => ({ ...p, password: isValid }));
            }}
            placeholder="Введите пароль"
            fullWidth
            required
            isPassword
            validatePassword
            hideChangePassword
          />
        )}

        {gradebookChanged && (
          <WarningNote>
            Номер зачётной книжки изменён. После сохранения верификация
            пользователя будет сброшена — его придётся верифицировать заново.
          </WarningNote>
        )}
      </EditGrid>
    </Modal>
  );
};

export default EditUserForm;
