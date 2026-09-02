"use client";

import React, { useEffect, useState } from "react";
import Toolbar from "@/components/toolbar/Toolbar";
import Loader from "@/components/loader";
import DefaultButton from "@/components/buttons/DefaultButton";
import { ButtonVariant } from "@/models/types";
import { useRouter } from "next/navigation";
import { useStores } from "@/hooks/useStores";
import { observer } from "mobx-react-lite";
import { ProfileService } from "@/services";
import { ChangePasswordForm } from "../auth/components";
import { EditProfileForm } from "./components";
import { initials as toInitials, fullName } from "@/utils/name";
import {
  IdentityCard,
  IdentityAvatar,
  IdentityName,
  IdentityMeta,
  InfoSection,
  SectionHeader,
  InfoGrid,
  InfoField,
  FieldLabel,
  FieldValue,
  SecurityRow,
} from "./page.styles";

const dash = "—";

const Field: React.FC<{ label: string; value?: string }> = ({ label, value }) => {
  const empty = !value || !value.trim();
  return (
    <InfoField>
      <FieldLabel>{label}</FieldLabel>
      <FieldValue data-empty={empty}>{empty ? dash : value}</FieldValue>
    </InfoField>
  );
};

const ProfilePage: React.FC = () => {
  const { profileStore, authStore } = useStores();
  const profileService = ProfileService.getInstance();
  const router = useRouter();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);

  const handleLogout = () => {
    authStore.logout();
    router.replace("/auth");
  };

  useEffect(() => {
    profileService.getProfile();
  }, []);

  const profile = profileStore.profile;

  if (profileStore.isLoading && !profile) return <Loader />;

  const displayName = profile ? fullName(profile) : "";

  return (
    <div className="page">
      <Toolbar
        title="Личный кабинет"
        buttons={[
          {
            text: "Редактировать",
            variant: ButtonVariant.PRIMARY,
            onClick: () => setIsEditOpen(true),
            disabled: !profile,
          },
        ]}
      />

      <IdentityCard>
          <IdentityAvatar>
            {toInitials(profile?.second_name, profile?.name)}
          </IdentityAvatar>
          <div>
            <IdentityName>{displayName || "Профиль"}</IdentityName>
            <IdentityMeta>
              {profile?.gradebook_number
                ? `Зачётная книжка № ${profile.gradebook_number}`
                : "Студент"}
            </IdentityMeta>
          </div>
        </IdentityCard>

        <InfoSection>
          <SectionHeader>Личные данные</SectionHeader>
          <InfoGrid>
            <Field label="Фамилия" value={profile?.second_name} />
            <Field label="Имя" value={profile?.name} />
            <Field label="Отчество" value={profile?.patronymic} />
            <Field label="Дата рождения" value={profile?.birth_date} />
            <Field label="Номер зачётной книжки" value={profile?.gradebook_number} />
          </InfoGrid>
        </InfoSection>

        <InfoSection>
          <SectionHeader>Контактная информация</SectionHeader>
          <InfoGrid>
            <Field label="Email" value={profile?.email} />
            <Field label="Телефон" value={profile?.phone_number} />
          </InfoGrid>
        </InfoSection>

        <InfoSection>
          <SectionHeader>Безопасность</SectionHeader>
          <SecurityRow>
            <div>
              <FieldLabel>Пароль</FieldLabel>
              <FieldValue>••••••••</FieldValue>
            </div>
            <DefaultButton
              variant={ButtonVariant.OUTLINE}
              onClick={() => setIsPasswordOpen(true)}
            >
              Сменить пароль
            </DefaultButton>
          </SecurityRow>
          <SecurityRow>
            <div>
              <FieldLabel>Сеанс</FieldLabel>
              <FieldValue>Завершить работу в системе</FieldValue>
            </div>
            <DefaultButton variant={ButtonVariant.TEXT} onClick={handleLogout}>
              Выйти из аккаунта
            </DefaultButton>
          </SecurityRow>
        </InfoSection>

      {isEditOpen && profile && (
        <EditProfileForm profile={profile} onClose={() => setIsEditOpen(false)} />
      )}

      {isPasswordOpen && (
        <ChangePasswordForm onClose={() => setIsPasswordOpen(false)} />
      )}
    </div>
  );
};

export default observer(ProfilePage);
