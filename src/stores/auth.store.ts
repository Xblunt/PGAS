import { makeAutoObservable } from "mobx";
import type RootStore from "./root.store";
import { ROOT, ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, USER_DATA } from "@/services/axios/ApiClient";
import { getIsAdminFromToken, getUserNameFromToken, isTokenExpired } from "@/utils/jwt";

class AuthStore {
  private _rootStore: RootStore;

  private _token: string = "";
  private _refreshToken: string = "";
  private _isLoading: boolean = false;
  private _isAdmin: boolean = false;
  private _userName: string = "";

  constructor(rootStore: RootStore) {
    this._rootStore = rootStore;
    makeAutoObservable(this);
    this.hydrateFromStorage();
  }

  get token() {
    return this._token;
  }

  get refreshToken() {
    return this._refreshToken;
  }

  get isLoading() {
    return this._isLoading;
  }

  get isAdmin() {
    return this._isAdmin;
  }

  get userName() {
    return this._userName;
  }

  get isAuthenticated() {
    return Boolean(this._token) && !isTokenExpired(this._token);
  }

  /** access-токен есть, но уже истёк — нужно обновлять через refresh */
  get isAccessExpired() {
    return Boolean(this._token) && isTokenExpired(this._token);
  }

  hydrateFromStorage = () => {
    if (typeof window === "undefined") return;
    this._token = localStorage.getItem(ACCESS_TOKEN_KEY) || "";
    this._refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY) || "";
    this._isAdmin = localStorage.getItem(ROOT) === "true";
    this._userName = localStorage.getItem(USER_DATA) || "";
  };

  setLoading = (loading: boolean) => {
    this._isLoading = loading;
  };

  setToken = (token?: string) => {
    this._token = token || "";
    if (typeof window !== "undefined") {
      if (token) localStorage.setItem(ACCESS_TOKEN_KEY, token);
      else {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(ROOT);
        localStorage.removeItem(USER_DATA);
      }
    }
  };

  setRefreshToken = (token?: string) => {
    this._refreshToken = token || "";
    if (typeof window !== "undefined") {
      if (token) localStorage.setItem(REFRESH_TOKEN_KEY, token);
      else {
        localStorage.removeItem(REFRESH_TOKEN_KEY);
      }
    }
  };

  setUserDataToken = (data?: string) => {
    this._userName = data || "";
    if (typeof window !== "undefined") {
      if (data) localStorage.setItem(USER_DATA, data);
      else localStorage.removeItem(USER_DATA);
    }
  };

  setIsAdmin = (data?: boolean) => {
    this._isAdmin = Boolean(data);
    if (typeof window !== "undefined") {
      if (data !== undefined) {
        localStorage.setItem(ROOT, String(Boolean(data)));
      }
    }
  };

  setTokens = (accessToken: string, refreshToken: string) => {
    this.setToken(accessToken);
    this.setRefreshToken(refreshToken);
    // decodeJwtPayload может вернуть null / токен без claim `user` —
    // не роняем весь флоу логина/refresh из-за этого.
    this.setUserDataToken(getUserNameFromToken(accessToken));
    this.setIsAdmin(getIsAdminFromToken(accessToken));
  };

  clearStore = () => {
    this._token = "";
    this._refreshToken = "";
    this._isLoading = false;
    this._isAdmin = false;
    this._userName = "";

    if (typeof window !== "undefined") {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(ROOT);
      localStorage.removeItem(USER_DATA);
    }
  };

  logout = () => {
    this.clearStore();
    this._rootStore.userStore.clearStore();
    this._rootStore.profileStore.clearStore();
    this._rootStore.categoryStore.clearStore();
    this._rootStore.raitingStore.clearStore();
    this._rootStore.achievementStore.clearStore();
    this._rootStore.constantStore.clearStore();
    this._rootStore.notificationStore.clearStore();
    this._rootStore.permissionStore.clearStore();
    this._rootStore.userAdminStore.clearStore();
  };
}

export default AuthStore;
