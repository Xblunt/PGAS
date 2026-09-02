import { makeAutoObservable } from "mobx";
import { AppNotification } from "@/models/Notification";

/**
 * Лента уведомлений. Данные подтягиваются при загрузке страницы (pull-модель,
 * сокетов нет), поэтому счётчик непрочитанных хранится отдельно от списка:
 * колокольчик в шапке обновляется дешёвым запросом, а сам список — только
 * когда его открыли.
 */
class NotificationStore {
  private _isLoading: boolean = false;
  private _notifications: AppNotification[] = [];
  private _unreadCount: number = 0;
  private _loaded: boolean = false;

  constructor() {
    makeAutoObservable(this);
  }

  get isLoading() {
    return this._isLoading;
  }

  get notifications() {
    return this._notifications;
  }

  get unreadCount() {
    return this._unreadCount;
  }

  /** Список хоть раз загружался — чтобы отличать «пусто» от «ещё не спрашивали». */
  get loaded() {
    return this._loaded;
  }

  setLoading = (loading: boolean) => {
    this._isLoading = loading;
  };

  setNotifications = (notifications: AppNotification[]) => {
    this._notifications = notifications;
    this._unreadCount = notifications.filter((n) => !n.read).length;
    this._loaded = true;
  };

  setUnreadCount = (count: number) => {
    this._unreadCount = count;
  };

  markRead = (uuid: string) => {
    let changed = false;
    this._notifications = this._notifications.map((n) => {
      if (n.uuid !== uuid || n.read) return n;
      changed = true;
      return { ...n, read: true, read_at: new Date().toISOString() };
    });
    if (changed) {
      this._unreadCount = Math.max(0, this._unreadCount - 1);
    }
  };

  markAllRead = () => {
    const now = new Date().toISOString();
    this._notifications = this._notifications.map((n) =>
      n.read ? n : { ...n, read: true, read_at: now }
    );
    this._unreadCount = 0;
  };

  clearStore() {
    this._isLoading = false;
    this._notifications = [];
    this._unreadCount = 0;
    this._loaded = false;
  }
}

export default NotificationStore;
