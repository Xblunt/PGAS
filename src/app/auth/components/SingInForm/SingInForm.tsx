"use client";

import React, { useEffect, useState } from "react";
import { SignIn } from "@/models/Auth";
import { DefaultInput } from "@/components/inputs";
import { Form, SubmitButton, SwitchFormText, SwitchLink, ForgotPasswordRow } from "../../page.styles";
import { ButtonVariant } from "@/models/types";
import { FormLoader } from "@/components/loader/FormLoader";

interface LoginFormProps {
    data: SignIn;
    loading?: boolean;
    onChange: (field: keyof SignIn, value: string, isValid?: boolean) => void;
    onSubmit: () => void;
    onSwitchToSignUp: () => void;
    onForgotPassword: () => void;
}

const SingInForm: React.FC<LoginFormProps> = (props) => {
    const [isFormValid, setIsFormValid] = useState<boolean>(false);
    const [emailValid, setEmailValid] = useState<boolean>(true);
    const [passwordValid, setPasswordValid] = useState<boolean>(true);

    useEffect(() => {
        const isValid = Boolean(
            props.data.email?.trim() && 
            props.data.password?.trim() &&
            emailValid && 
            passwordValid
        );
        setIsFormValid(isValid);
    }, [props.data, emailValid, passwordValid]);

    const handleEmailChange = (value: string, isValid?: boolean) => {
        props.onChange("email", value);
        if (isValid !== undefined) {
            setEmailValid(isValid);
        }
    };

    const handlePasswordChange = (value: string, isValid?: boolean) => {
        props.onChange("password", value);
         if (isValid !== undefined) {
            setPasswordValid(isValid);
        }
    };

    return (
        <Form onSubmit={(e: any) => e.preventDefault()}>
            {props.loading ? (
                <FormLoader />
            ) : (
                <>
                    <DefaultInput
                        label="Email"
                        type="email"
                        value={props.data.email}
                        validateEmail={true}
                        required={true}
                        onChange={handleEmailChange}
                        placeholder="student@gmail.com"
                        fullWidth
                    />

                    <DefaultInput
                        label="Пароль"
                        type="password"
                        required={true}
                        value={props.data.password}
                        onChange={handlePasswordChange}
                        placeholder="Введите пароль"
                        fullWidth
                        validatePassword
                        hideChangePassword
                        isPassword
                    />

                    <ForgotPasswordRow>
                        <SwitchLink onClick={props.onForgotPassword}>Забыли пароль?</SwitchLink>
                    </ForgotPasswordRow>

                    <SubmitButton
                        variant={ButtonVariant.PRIMARY} 
                        onClick={props.onSubmit} 
                        fullWidth 
                        disabled={!isFormValid}
                    >
                        Войти
                    </SubmitButton>

                    <SwitchFormText>
                        Нет аккаунта?{" "}
                        <SwitchLink onClick={props.onSwitchToSignUp}>Зарегистрироваться</SwitchLink>
                    </SwitchFormText>
                </>
            )}
        </Form>
    );
};

export default SingInForm;