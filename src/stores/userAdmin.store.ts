import { makeAutoObservable } from "mobx";
import { AdminUser } from "@/models/User";
import { ApiResponse } from "@/models/Api";

/**
 * Админский список пользователей (вкладка «Пользователи»).
 * Хранит ответ целиком вместе с блоком pagination — постраничная навигация
 * берёт total_records оттуда, а не считает сама.
 */
class UserAdminStore {
  private _isLoading: boolean = false;
  private _users: ApiResponse<AdminUser[]> | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  get isLoading() {
    return this._isLoading;
  }

  get users() {
    return this._users;
  }

  /** Список хоть раз загружался — чтобы отличать «никого не нашли» от «ещё не грузили». */
  get loaded() {
    return this._users !== null;
  }

  setLoading = (loading: boolean) => {
    this._isLoading = loading;
  };

  setUsers = (users: ApiResponse<AdminUser[]>) => {
    this._users = users;
  };

  clearStore() {
    this._isLoading = false;
    this._users = null;
  }
}

export default UserAdminStore;
