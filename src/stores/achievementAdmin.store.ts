import { makeAutoObservable } from "mobx";
import { AdminAchievement } from "@/models/Achievement";
import { ApiResponse } from "@/models/Api";

/**
 * Очередь администратора по достижениям (вкладка «На рассмотрении»).
 * Устроен так же, как UserAdminStore: хранит ответ целиком вместе с блоком
 * pagination, постраничная навигация берёт total_records оттуда.
 *
 * Отдельный стор от AchievementStore: тот хранит достижения ОДНОГО
 * пользователя, сгруппированные по категориям (для ViewUserModal на экране
 * рейтинга), а здесь — плоский постраничный список по ВСЕМ пользователям.
 */
class AchievementAdminStore {
  private _isLoading: boolean = false;
  private _achievements: ApiResponse<AdminAchievement[]> | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  get isLoading() {
    return this._isLoading;
  }

  get achievements() {
    return this._achievements;
  }

  /** Список хоть раз загружался — чтобы отличать «ничего не нашли» от «ещё не грузили». */
  get loaded() {
    return this._achievements !== null;
  }

  setLoading = (loading: boolean) => {
    this._isLoading = loading;
  };

  setAchievements = (achievements: ApiResponse<AdminAchievement[]>) => {
    this._achievements = achievements;
  };

  clearStore() {
    this._isLoading = false;
    this._achievements = null;
  }
}

export default AchievementAdminStore;
