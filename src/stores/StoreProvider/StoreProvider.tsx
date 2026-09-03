"use client";

import { createContext, ReactNode, FC, useEffect, useState } from "react";
import {
  AuthStore,
  UserStore,
  RootStore,
  CategoryStore,
  ProfileStore,
  RaitingStore,
  AchievementStore,
  ConstantStore,
  NotificationStore,
  PermissionStore,
  UserAdminStore,
  AchievementAdminStore,
  RatingSnapshotStore,
} from "@/stores";
import {
  AUTH_STORE,
  CATEGORY_STORE,
  PROFILE_STORE,
  RAITING_STORE,
  USER_STORE,
  ACHIEVEMENT_STORE,
  CONSTANT_STORE,
  NOTIFICATION_STORE,
  PERMISSION_STORE,
  USER_ADMIN_STORE,
  ACHIEVEMENT_ADMIN_STORE,
  RATING_SNAPSHOT_STORE,
} from "@/stores/identifiers";
import Injector from "@/utils/injector";
import AppBoot from "@/components/appBoot";

interface StoreContextValue {
  rootStore: RootStore;
  authStore: AuthStore;
  userStore: UserStore;
  profileStore: ProfileStore;
  categoryStore: CategoryStore;
  raitingStore: RaitingStore;
  achievementStore: AchievementStore;
  constantStore: ConstantStore;
  notificationStore: NotificationStore;
  permissionStore: PermissionStore;
  userAdminStore: UserAdminStore;
  achievementAdminStore: AchievementAdminStore;
  ratingSnapshotStore: RatingSnapshotStore;
}

export const StoreContext = createContext<StoreContextValue | undefined>(undefined);

interface StoreProviderProps {
  children: ReactNode;
}

const StoreProvider: FC<StoreProviderProps> = ({ children }) => {
  const [rootStore, setRootStore] = useState<StoreContextValue | undefined>();


  useEffect(() => {
    if (typeof window === "undefined") return;

    const rootStr = new RootStore();

    // регистрируем зависимости до того, как отдадим стор в контекст,
    // чтобы сервисы (AuthService и т.п.) гарантированно их нашли
    Injector.register(AUTH_STORE, rootStr.authStore);
    Injector.register(USER_STORE, rootStr.userStore);
    Injector.register(PROFILE_STORE, rootStr.profileStore);
    Injector.register(CATEGORY_STORE, rootStr.categoryStore);
    Injector.register(RAITING_STORE, rootStr.raitingStore);
    Injector.register(ACHIEVEMENT_STORE, rootStr.achievementStore);
    Injector.register(CONSTANT_STORE, rootStr.constantStore);
    Injector.register(NOTIFICATION_STORE, rootStr.notificationStore);
    Injector.register(PERMISSION_STORE, rootStr.permissionStore);
    Injector.register(USER_ADMIN_STORE, rootStr.userAdminStore);
    Injector.register(ACHIEVEMENT_ADMIN_STORE, rootStr.achievementAdminStore);
    Injector.register(RATING_SNAPSHOT_STORE, rootStr.ratingSnapshotStore);

    setRootStore({
      rootStore: rootStr,
      authStore: rootStr.authStore,
      userStore: rootStr.userStore,
      profileStore: rootStr.profileStore,
      categoryStore: rootStr.categoryStore,
      raitingStore: rootStr.raitingStore,
      achievementStore: rootStr.achievementStore,
      constantStore: rootStr.constantStore,
      notificationStore: rootStr.notificationStore,
      permissionStore: rootStr.permissionStore,
      userAdminStore: rootStr.userAdminStore,
      achievementAdminStore: rootStr.achievementAdminStore,
      ratingSnapshotStore: rootStr.ratingSnapshotStore,
    });
  }, []);

  return (
    <>
      <AppBoot ready={!!rootStore} />
      {rootStore && (
        <StoreContext.Provider value={{ ...rootStore }}>
          {children}
        </StoreContext.Provider>
      )}
    </>
  );
};

export default StoreProvider;
