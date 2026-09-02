"use client";

import React, { useEffect, useState } from "react";
import Modal from "@/components/modal";
import { DefaultInput } from "@/components/inputs";
import { ButtonVariant } from "@/models/types";
import { AdminUser } from "@/models/User";
import { UserAdminService } from "@/services";
import { useToast } from "@/app/ToastProvider";
import { fullName } from "@/utils/name";
import { PasswordHint } from "../../page.styles";

export interface SetPasswordFormProps {
  user: AdminUser;
  onClose: () => void;
}

/**
 * Установка пароля пользователю администратором — это и есть сброс забытого
 * пароля: отдельного флоу «забыли пароль?» в системе нет, студент обращается
 * к администратору.
 *
 * Требования к паролю те же, что при самостоятельной смене (их проверяет и
 * DefaultInput, и бек): 8–60 символов, минимум одна заглавная буква и цифра.
 */
const SetPasswordForm: React.FC<SetPasswordFormProps> = ({ user, onClose }) => {
  const userAdminService = UserAdminService.getInstance();
  const { showToast } = useToast();

  const [loading, setLoading] = useState<boolean>(false);
  const [password, setPassword] = useState<string>("");
  const [confirmation, setConfirmation] = useState<string>("");
  const [passwordValid, setPasswordValid] = useState<boolean>(false);
  const [mismatchError, setMismatchError] = useState<string>("");

  useEffect(() => {
    if (password && confirmation && password !== confirmation) {
      setMismatchError("Пароли не совпадают");
      return;
    }
    setMismatchError("");
  }, [password, confirmation]);

  const canSave =
    !!password.trim() &&
    !!confirmation.trim() &&
    password === confirmation &&
    passwordValid &&
    !loading;

  const handleSave = async () => {
    if (!canSave) return;

    setLoading(true);
    try {
      await userAdminService.setPassword(user.uuid, password);
      showToast("Пароль пользователя изменён", "success");
      onClose();
    } catch {
      // ошибка показана тостом в интерцепторе
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Установка пароля"
      fullWidth
      maxWidth={480}
      loading={loading}
      onClose={onClose}
      buttons={[
        { text: "Отмена", variant: ButtonVariant.OUTLINE, onClick: onClose },
        {
          text: "Установить",
          variant: ButtonVariant.PRIMARY,
          onClick: handleSave,
          disabled: !canSave,
        },
      ]}
    >
      <div className="form">
        <PasswordHint>
          Новый пароль для пользователя {fullName(user) || user.email}. Сообщите
          его владельцу аккаунта — восстановить пароль самостоятельно он не сможет.
        </PasswordHint>

        <DefaultInput
          label="Новый пароль"
          type="password"
          value={password}
          onChange={(value, isValid) => {
            setPassword(value);
            setPasswordValid(isValid);
          }}
          placeholder="Введите пароль"
          fullWidth
          required
          isPassword
          validatePassword
          hideChangePassword
        />

        <DefaultInput
          label="Повторите пароль"
          type="password"
          value={confirmation}
          onChange={(value) => setConfirmation(value)}
          placeholder="Повторите пароль"
          fullWidth
          required
          isPassword
          hideChangePassword
          error={mismatchError}
        />
      </div>
    </Modal>
  );
};

export default SetPasswordForm;
