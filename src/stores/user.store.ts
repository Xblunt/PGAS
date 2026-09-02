import { SimpleAchievement } from "@/models/Achievement";
import { Position } from "@/models/User";
import { makeAutoObservable } from "mobx";

/**
 * Личный кабинет студента: его достижения и сводка по рейтингу.
 *
 * Достижения хранятся плоским списком в том виде, в каком их отдаёт бек.
 * Раньше здесь лежала группировка по категориям с добавлением пустых
 * категорий-заглушек — она была нужна прежнему экрану, где достижение
 * добавлялось внутри своего раздела. Теперь список один, а категория
 * выбирается в форме подачи, так что группировка не нужна.
 */
class UserStore {
  private _isLoading: boolean = false;
  private _achievements: SimpleAchievement[] = [];
  private _position: Position | null = null;
  private _loaded: boolean = false;

  constructor() {
    makeAutoObservable(this);
  }

  get isLoading() {
    return this._isLoading;
  }

  get position() {
    return this._position;
  }

  get achievements() {
    return this._achievements;
  }

  /** Список хоть раз загружался — чтобы отличать «пусто» от «ещё не грузили». */
  get loaded() {
    return this._loaded;
  }

  /** Категории, встречающиеся в достижениях, — для фильтра по разделу. */
  get usedCategories(): { uuid: string; name: string }[] {
    const byUuid = new Map<string, string>();
    this._achievements.forEach((achievement) => {
      if (achievement.category_uuid) {
        byUuid.set(achievement.category_uuid, achievement.category_name);
      }
    });
    return Array.from(byUuid.entries())
      .map(([uuid, name]) => ({ uuid, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "ru"));
  }

  setLoading = (loading: boolean) => {
    this._isLoading = loading;
  };

  setAchievements = (achievements: SimpleAchievement[]) => {
    this._achievements = achievements;
    this._loaded = true;
  };

  setPosition = (position: Position) => {
    this._position = position;
  };

  clearStore() {
    this._isLoading = false;
    this._achievements = [];
    this._position = null;
    this._loaded = false;
  }
}

export default UserStore;
