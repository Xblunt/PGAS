"use client";

import React, { useState } from "react";
import {
  AuthContainer,
  AuthCard,
  IconContainer,
  AuthIcon,
  SystemTitle,
  SystemSubtitle,
  FormSwap,
} from "./page.styles";
import { User } from "@/models/User";
import { SignIn } from "@/models/Auth";
import { SingInForm, SingUpForm, ForgotPasswordForm } from "./components";
import { useRouter } from "next/navigation";
import { useStores } from "@/hooks/useStores";
import { AuthService } from "@/services";
import { observer } from "mobx-react-lite";

const AuthPage: React.FC = () => {
  const router = useRouter();
  const { authStore } = useStores();
  const _authService = AuthService.getInstance();

  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState<boolean>(false);

  const [signInData, setSignInData] = useState<SignIn>({
    email: "",
    password: "",
  });

  const [signUpData, setSignUpData] = useState<User>({
    name: "",
    second_name: "",
    patronymic: "",
    gradebook_number: "",
    birth_date: "",
    email: "",
    phone_number: "",
    password: "",
  });

  const routeAfterAuth = (_access: string) => {
    router.replace(authStore.isAdmin ? "/admin/rating" : "/user");
  };

  const handleSignInChange = (field: keyof SignIn, value: string) => {
    setSignInData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSignUpChange = (field: keyof User, value: string) => {
    setSignUpData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSignInSubmit = async () => {
    try {
      const tokens = await _authService.signIn(signInData);
      routeAfterAuth(tokens.accessToken);
    } catch {
      // ошибка показана тостом в интерцепторе
    }
  };

  const handleSignUpSubmit = async () => {
    try {
      const tokens = await _authService.signUp(signUpData);
      routeAfterAuth(tokens.accessToken);
    } catch {
      // ошибка показана тостом в интерцепторе
    }
  };

  return (
      <>
        <AuthContainer $isSignUp={isSignUp}>
          <AuthCard>
            <IconContainer>
              <AuthIcon src="/vstu-logo.svg" alt="Логотип" />
            </IconContainer>

            <SystemTitle>{isSignUp ? "Регистрация" : "Вход в систему"}</SystemTitle>
            <SystemSubtitle>Система подсчёта рейтинга ПГАС</SystemSubtitle>

            <FormSwap key={isSignUp ? "signup" : "signin"}>
              {!isSignUp ? (
                <SingInForm
                    data={signInData}
                    loading={authStore.isLoading}
                    onChange={handleSignInChange}
                    onSubmit={handleSignInSubmit}
                    onSwitchToSignUp={() => setIsSignUp(true)}
                    onForgotPassword={() => setForgotPasswordOpen(true)}
                />
              ) : (
                <SingUpForm
                    data={signUpData}
                    loading={authStore.isLoading}
                    onChange={handleSignUpChange}
                    onSubmit={handleSignUpSubmit}
                    onSwitchToLogin={() => setIsSignUp(false)}
                />
              )}
            </FormSwap>
          </AuthCard>
        </AuthContainer>

        {forgotPasswordOpen && <ForgotPasswordForm onClose={() => setForgotPasswordOpen(false)} />}
      </>
  );
};

export default observer(AuthPage);
