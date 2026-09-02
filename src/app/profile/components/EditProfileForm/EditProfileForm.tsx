"use client";

import React, { useMemo, useState } from "react";
import Modal from "@/components/modal";
import { DefaultInput } from "@/components/inputs";
import { ButtonVariant } from "@/models/types";
import { User } from "@/models/User";
import { ProfileService } from "@/services";
import { isValidCalendarDate } from "@/utils/date";
import { EditGrid } from "../../page.styles";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isPhoneValid = (phone: string) =>
  phone.length === 18 || phone.replace(/\D/g, "").length === 11;

export interface EditProfileFormProps {
  profile: User;
  onClose: () => void;
}

const EditProfileForm: React.FC<EditProfileFormProps> = ({ profile, onClose }) => {
  const profileService = ProfileService.getInstance();
  const [loading, setLoading] = useState(false);

  const [data, setData] = useState<User>({
    ...profile,
    name: profile.name || "",
    second_name: profile.second_name || "",
    patronymic: profile.patronymic || "",
    gradebook_number: profile.gradebook_number || "",
    birth_date: profile.birth_date || "",
    email: profile.email || "",
    phone_number: profile.phone_number || "",
    password: "",
  });

  const [validFields, setValidFields] = useState({
    email: EMAIL_RE.test(profile.email || ""),
    phone: isPhoneValid(profile.phone_number || ""),
    date: isValidCalendarDate(profile.birth_date || "", { disallowFuture: true }),
  });

  const handleChange = (field: keyof User, value: string, isValid?: boolean) => {
    setData((prev) => ({ ...prev, [field]: value }));

    if (field === "email" && isValid !== undefined)
      setValidFields((p) => ({ ...p, email: isValid }));
    if (field === "phone_number" && isValid !== undefined)
      setValidFields((p) => ({ ...p, phone: isValid }));
    if (field === "birth_date" && isValid !== undefined)
      setValidFields((p) => ({ ...p, date: isValid }));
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
    return filled && validFields.email && validFields.phone && validFields.date;
  }, [data, validFields]);

  const handleSave = async () => {
    setLoading(true);
    try {
      await profileService.updateProfile(data);
      onClose();
    } catch {
      // ошибка показана тостом в интерцепторе
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Редактирование данных"
      fullWidth
      maxWidth={680}
      loading={loading}
      onClose={onClose}
      buttons={[
        { text: "Отмена", variant: ButtonVariant.OUTLINE, onClick: onClose },
        {
          text: "Сохранить",
          variant: ButtonVariant.PRIMARY,
          onClick: handleSave,
          disabled: !canSave || loading,
        },
      ]}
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
      </EditGrid>
    </Modal>
  );
};

export default EditProfileForm;
