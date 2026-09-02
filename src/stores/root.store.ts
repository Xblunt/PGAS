import {
  AchievementStore,
  AuthStore,
  CategoryStore,
  ConstantStore,
  NotificationStore,
  PermissionStore,
  ProfileStore,
  RaitingStore,
  UserAdminStore,
  UserStore,
} from "@/stores";

class RootStore {
  userStore: UserStore;
  authStore: AuthStore;
  profileStore: ProfileStore;
  categoryStore: CategoryStore;
  raitingStore: RaitingStore;
  achievementStore: AchievementStore;
  constantStore: ConstantStore;
  notificationStore: NotificationStore;
  permissionStore: PermissionStore;
  userAdminStore: UserAdminStore;

  constructor() {
    this.userStore = new UserStore();
    this.authStore = new AuthStore(this);
    this.profileStore = new ProfileStore();
    this.categoryStore = new CategoryStore();
    this.raitingStore = new RaitingStore();
    this.achievementStore = new AchievementStore();
    this.constantStore = new ConstantStore();
    this.notificationStore = new NotificationStore();
    this.permissionStore = new PermissionStore();
    this.userAdminStore = new UserAdminStore();
  }
}

export default RootStore;
