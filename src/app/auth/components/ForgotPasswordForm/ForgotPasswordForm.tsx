"use client";

import React, { useState } from "react";
import Modal from "@/components/modal";
import { DefaultInput } from "@/components/inputs";
import { ButtonVariant } from "@/models/types";
import { AuthService } from "@/services";
import { useToast } from "@/app/ToastProvider";
import { FormFields, HintText } from "./ForgotPasswordForm.styles";

export type Props = {
    onClose: () => void;
};

type Step = "request" | "confirm";

/**
 * Восстановление пароля в два шага: сперва почта (получаем код), затем код +
 * новый пароль. Один модальный компонент, а не переход между страницами —
 * тот же приём, что и у ChangePasswordForm, только с промежуточным шагом.
 *
 * Ответ на запрос кода одинаковый независимо от того, зарегистрирован ли
 * email (см. AuthService.RequestPasswordReset на бэке) — форма всегда
 * переходит ко второму шагу и просто показывает общий текст тоста.
 */
const ForgotPasswordForm: React.FC<Props> = (props) => {
    const authService = AuthService.getInstance();
    const { showToast } = useToast();

    const [step, setStep] = useState<Step>("request");
    const [requesting, setRequesting] = useState<boolean>(false);
    const [confirming, setConfirming] = useState<boolean>(false);

    const [email, setEmail] = useState<string>("");
    const [emailValid, setEmailValid] = useState<boolean>(true);
    const [code, setCode] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [passwordValid, setPasswordValid] = useState<boolean>(true);
    const [confirmPassword, setConfirmPassword] = useState<string>("");

    const passwordsMismatch = Boolean(password && confirmPassword && password !== confirmPassword);

    const handleEmailChange = (value: string, isValid?: boolean) => {
        setEmail(value);
        if (isValid !== undefined) setEmailValid(isValid);
    };

    const handlePasswordChange = (value: string, isValid?: boolean) => {
        setPassword(value);
        if (isValid !== undefined) setPasswordValid(isValid);
    };

    const handleRequestCode = async () => {
        setRequesting(true);
        try {
            await authService.requestPasswordReset(email.trim());
            showToast("Если такой email зарегистрирован, на него отправлен код для сброса пароля", "success");
            setStep("confirm");
        } catch {
            // ошибка показана тостом в интерцепторе
        } finally {
            setRequesting(false);
        }
    };

    const handleConfirm = async () => {
        if (passwordsMismatch) return;
        setConfirming(true);
        try {
            await authService.confirmPasswordReset(email.trim(), code.trim(), password);
            showToast("Пароль успешно изменён — войдите с новым паролем", "success");
            props.onClose();
        } catch {
            // ошибка показана тостом в интерцепторе
        } finally {
            setConfirming(false);
        }
    };

    const requestDisabled = !email.trim() || !emailValid || requesting;
    const confirmDisabled =
        !code.trim() ||
        !password.trim() ||
        !confirmPassword.trim() ||
        !passwordValid ||
        passwordsMismatch ||
        confirming;

    const buttons =
        step === "request"
            ? [
                  { text: "Отмена", variant: ButtonVariant.OUTLINE, onClick: props.onClose },
                  { text: "Отправить код", variant: ButtonVariant.PRIMARY, onClick: handleRequestCode, disabled: requestDisabled },
              ]
            : [
                  { text: "Назад", variant: ButtonVariant.OUTLINE, onClick: () => setStep("request") },
                  { text: "Сбросить пароль", variant: ButtonVariant.PRIMARY, onClick: handleConfirm, disabled: confirmDisabled },
              ];

    return (
        <Modal
            title="Восстановление пароля"
            fullWidth
            maxWidth={440}
            loading={requesting || confirming}
            onClose={props.onClose}
            buttons={buttons}
        >
            {step === "request" ? (
                <FormFields>
                    <HintText>
                        Введите почту, указанную при регистрации — если она зарегистрирована, на неё
                        придёт код для сброса пароля.
                    </HintText>
                    <DefaultInput
                        label="Email"
                        type="email"
                        value={email}
                        validateEmail
                        required
                        onChange={handleEmailChange}
                        placeholder="student@gmail.com"
                        fullWidth
                    />
                </FormFields>
            ) : (
                <FormFields>
                    <HintText>Код отправлен на {email || "указанную почту"}. Введите его и новый пароль.</HintText>
                    <DefaultInput
                        label="Код из письма"
                        value={code}
                        onChange={setCode}
                        placeholder="000000"
                        maxLength={6}
                        fullWidth
                        required
                    />
                    <DefaultInput
                        label="Новый пароль"
                        type="password"
                        required
                        value={password}
                        onChange={handlePasswordChange}
                        placeholder="Введите новый пароль"
                        fullWidth
                        validatePassword
                        hideChangePassword
                        isPassword
                    />
                    <DefaultInput
                        label="Повторите пароль"
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={setConfirmPassword}
                        placeholder="Повторите новый пароль"
                        fullWidth
                        hideChangePassword
                        isPassword
                        error={passwordsMismatch ? "Пароли не совпадают" : undefined}
                    />
                </FormFields>
            )}
        </Modal>
    );
};

export default ForgotPasswordForm;
