"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  HeaderContainer,
  HeaderContent,
  LogoContainer,
  LogoImage,
  LogoText,
  TabsContainer,
  TabsWrapper,
  TabItem,
  TabLabel,
  Spacer,
  ProfileContainer,
  ProfileButton,
  Avatar,
  DropdownMenu,
  DropdownHeader,
  DropdownHeaderAvatar,
  DropdownName,
  DropdownRole,
  MenuList,
  MenuItem,
  MenuIcon,
  MenuDivider,
  MobileMenuButton,
  MobileMenuContainer,
  MobileMenuOverlay,
  MobileMenuContent,
  MobileMenuHeader,
  MobileMenuCloseButton,
  MobileTabsContainer,
  MobileTabItem,
  MobileTabLabel,
  MobileProfileSection,
  MobileProfileInfo,
  MobileProfileName,
  MobileProfileSubtitle,
  MobileAvatar,
  MobileLogoutButton,
  MobileProfileActions,
  NotificationSlot,
} from "./Header.styles";
import { NotificationBell } from "@/components/notifications";
import { observer } from "mobx-react-lite";
import DefaultButton from "../buttons/DefaultButton";
import { usePathname, useRouter } from "next/navigation";
import { ButtonSize, ButtonVariant } from "@/models/types";
import { useStores } from "@/hooks/useStores";
import { ProfileService } from "@/services";
import { initials as toInitials, initialsFromName, fullName, shortName } from "@/utils/name";

const logoutIcon = `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M15 16L20 12L15 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M20 12H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

const accountIcon = `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z" stroke="currentColor" stroke-width="2"/>
  <path d="M20 20C20 16.6863 16.4183 14 12 14C7.58172 14 4 16.6863 4 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>
`;

const Header: React.FC = observer(() => {
  const { authStore, profileStore } = useStores();
  const profileService = ProfileService.getInstance();
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [dropdownMounted, setDropdownMounted] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [mobileMenuMounted, setMobileMenuMounted] = useState<boolean>(false);
  const pathname = usePathname();
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const root = authStore.isAdmin;
  const profile = profileStore.profile;

  // отображаемое имя и инициалы: берём из профиля (Фамилия/Имя),
  // пока он не загружен — парсим строку из токена
  const username = profile
    ? fullName(profile) || authStore.userName || null
    : authStore.userName || null;
  // короткое "Имя Фамилия" для меню
  const menuName = profile
    ? shortName(profile) || username
    : username;
  const initials = profile
    ? toInitials(profile.second_name, profile.name)
    : initialsFromName(authStore.userName);
  const roleLabel = root ? "Администратор" : "Пользователь";

  // profileStore.isLoading НЕ входит в зависимости эффекта намеренно: если бы
  // входил, провалившийся запрос (isLoading true -> false в finally) сам менял
  // бы зависимость и перезапускал эффект — условие ниже снова истинно
  // (profile всё ещё null), и getProfile() улетал бы заново без всякого
  // бэкоффа, по кругу, на каждый неудачный ответ бесконечно. profileAttemptRef
  // гарантирует не больше одной попытки за сессию входа; сбрасывается на
  // logout/новый вход, чтобы следующая сессия могла попробовать снова.
  const profileAttemptRef = useRef(false);

  useEffect(() => {
    if (!authStore.isAuthenticated) {
      profileAttemptRef.current = false;
      return;
    }
    if (profileStore.profile || profileAttemptRef.current) return;

    profileAttemptRef.current = true;
    profileService.getProfile().catch(() => {});
  }, [authStore.isAuthenticated, profileStore.profile]);

  useEffect(() => {
    const handleStorageChange = () => authStore.hydrateFromStorage();
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [authStore]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsDropdownOpen(false);
  }, [pathname]);

  // префетч соседних экранов — чтобы переключение вкладок было мгновенным
  // и анимация ухода/входа не упиралась в загрузку маршрута
  useEffect(() => {
    const routes = root
      ? ["/admin/category", "/admin/rating", "/admin/achievements", "/admin/users", "/admin/roles", "/admin/constants", "/profile"]
      : ["/user", "/profile"];
    routes.forEach((r) => router.prefetch(r));
  }, [root, router]);

  // держим меню в DOM на время exit-анимации
  useEffect(() => {
    if (isDropdownOpen) {
      setDropdownMounted(true);
      return;
    }
    const t = setTimeout(() => setDropdownMounted(false), 160);
    return () => clearTimeout(t);
  }, [isDropdownOpen]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      setMobileMenuMounted(true);
      return;
    }
    const t = setTimeout(() => setMobileMenuMounted(false), 240);
    return () => clearTimeout(t);
  }, [isMobileMenuOpen]);

  const handleLogoClick = () => router.push("/");
  const handleTabClick = (url: string) => router.push(url);
  const handleProfileClick = () => setIsDropdownOpen((v) => !v);

  const handleProfile = () => {
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
    router.push("/profile");
  };

  const handleLogout = () => {
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
    authStore.logout();
    router.replace("/auth");
  };

  const handleMobileMenuToggle = () => setIsMobileMenuOpen((v) => !v);

  const tabs = [
    { label: "Категории", url: "/admin/category" },
    { label: "Рейтинг", url: "/admin/rating" },
    { label: "На рассмотрении", url: "/admin/achievements" },
    { label: "Пользователи", url: "/admin/users" },
    { label: "Роли", url: "/admin/roles" },
    { label: "Константы", url: "/admin/constants" },
  ];

  if (pathname === "/auth") return null;

  const avatarNode = initials ? (
    <Avatar>{initials}</Avatar>
  ) : (
    <Avatar aria-hidden>?</Avatar>
  );

  return (
    <>
      <HeaderContainer>
        <HeaderContent>
          <LogoContainer onClick={handleLogoClick}>
            <LogoImage src="/vstu-logo.svg" alt="ВГТУ" />
            <LogoText>ВГТУ</LogoText>
          </LogoContainer>

          {root && (
            <TabsContainer>
              <TabsWrapper>
                {tabs.map((tab) => (
                  <TabItem
                    key={tab.url}
                    $isActive={pathname === tab.url}
                    onClick={() => handleTabClick(tab.url)}
                  >
                    <TabLabel $isActive={pathname === tab.url}>{tab.label}</TabLabel>
                  </TabItem>
                ))}
              </TabsWrapper>
            </TabsContainer>
          )}

          <Spacer />

          <NotificationSlot>
            <NotificationBell />
          </NotificationSlot>

          <ProfileContainer ref={dropdownRef}>
            <ProfileButton onClick={handleProfileClick} $isOpen={isDropdownOpen} aria-label="Профиль">
              {avatarNode}
            </ProfileButton>

            {dropdownMounted && (
              <DropdownMenu $closing={!isDropdownOpen}>
                <DropdownHeader>
                  <DropdownHeaderAvatar>{initials}</DropdownHeaderAvatar>
                  <div>
                    <DropdownName>{menuName || "Аккаунт"}</DropdownName>
                    <DropdownRole>{roleLabel}</DropdownRole>
                  </div>
                </DropdownHeader>

                <MenuList>
                  <MenuItem type="button" onClick={handleProfile}>
                    <MenuIcon dangerouslySetInnerHTML={{ __html: accountIcon }} />
                    Личный кабинет
                  </MenuItem>

                  <MenuDivider />

                  <MenuItem type="button" $danger onClick={handleLogout}>
                    <MenuIcon dangerouslySetInnerHTML={{ __html: logoutIcon }} />
                    Выйти
                  </MenuItem>
                </MenuList>
              </DropdownMenu>
            )}
          </ProfileContainer>

          {!root && (
            <MobileProfileActions>
              <MobileAvatar onClick={handleProfile}>{initials || "?"}</MobileAvatar>
              <MobileLogoutButton
                onClick={handleLogout}
                dangerouslySetInnerHTML={{ __html: logoutIcon }}
              />
            </MobileProfileActions>
          )}

          {root && (
            <MobileMenuButton onClick={handleMobileMenuToggle} $isOpen={isMobileMenuOpen} aria-label="Меню">
              <span />
              <span />
              <span />
            </MobileMenuButton>
          )}
        </HeaderContent>
      </HeaderContainer>

      {root && mobileMenuMounted && (
        <MobileMenuContainer ref={mobileMenuRef} $closing={!isMobileMenuOpen}>
          <MobileMenuOverlay onClick={handleMobileMenuToggle} />
          <MobileMenuContent>
            <MobileMenuHeader>
              <MobileMenuCloseButton onClick={handleMobileMenuToggle} aria-label="Закрыть">
                <span />
                <span />
              </MobileMenuCloseButton>
            </MobileMenuHeader>

            <MobileTabsContainer>
              {tabs.map((tab) => (
                <MobileTabItem
                  key={tab.url}
                  $isActive={pathname === tab.url}
                  onClick={() => handleTabClick(tab.url)}
                >
                  <MobileTabLabel $isActive={pathname === tab.url}>{tab.label}</MobileTabLabel>
                </MobileTabItem>
              ))}
            </MobileTabsContainer>

            <MobileProfileSection>
              <MobileProfileInfo>
                <MobileAvatar>{initials || "?"}</MobileAvatar>
                <div>
                  <MobileProfileName>{menuName || "Аккаунт"}</MobileProfileName>
                  <MobileProfileSubtitle>{roleLabel}</MobileProfileSubtitle>
                </div>
              </MobileProfileInfo>

              <div className="profile-buttons">
                <DefaultButton
                  variant={ButtonVariant.PRIMARY}
                  size={ButtonSize.MEDIUM}
                  onClick={handleProfile}
                  fullWidth
                >
                  Личный кабинет
                </DefaultButton>

                <DefaultButton
                  variant={ButtonVariant.TEXT}
                  size={ButtonSize.MEDIUM}
                  onClick={handleLogout}
                  fullWidth
                >
                  Выйти
                </DefaultButton>
              </div>
            </MobileProfileSection>
          </MobileMenuContent>
        </MobileMenuContainer>
      )}
    </>
  );
});

export default Header;
