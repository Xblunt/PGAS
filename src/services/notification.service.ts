import { HttpClient } from "./axios/HttpClient";
import Injector from "@/utils/injector";
import { NOTIFICATION_STORE } from "@/stores/identifiers";
import { NotificationStore } from "@/stores";
import { AppNotification } from "@/models/Notification";
import { Api } from "@/models/types";

/**
 * Лента уведомлений (`/notification/*`).
 *
 * Доставка pull-моделью: список запрашивается при загрузке страницы, сокетов
 * нет. Поэтому все методы тихо гасят ошибки — уведомления не должны ронять
 * экран, на котором они всего лишь колокольчик в шапке.
 */
class NotificationService extends HttpClient {
  private static instance: NotificationService;
  private _notificationStore: NotificationStore;

  constructor() {
    super();
    this._notificationStore = Injector.get<NotificationStore>(NOTIFICATION_STORE);
  }

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async getNotifications(): Promise<AppNotification[]> {
    this._notificationStore.setLoading(true);

    return this.get<Api<AppNotification[]>>("/notification")
      .then((response) => {
        const notifications = response.data || [];
        this._notificationStore.setNotifications(notifications);
        return notifications;
      })
      .catch((error: Error) => {
        console.error("Error fetching notifications:", error);
        throw error;
      })
      .finally(() => this._notificationStore.setLoading(false));
  }

  async getUnreadCount(): Promise<number> {
    return this.get<Api<{ unread: number }>>("/notification/unread_count")
      .then((response) => {
        const unread = Math.max(0, Number(response.data?.unread) || 0);
        this._notificationStore.setUnreadCount(unread);
        return unread;
      })
      .catch((error: Error) => {
        console.error("Error fetching unread notifications count:", error);
        throw error;
      });
  }

  async markRead(uuid: string): Promise<void> {
    // Оптимистично: клик по уведомлению должен гасить точку мгновенно, а
    // ручка идемпотентна — повторное «прочитать» ничего не ломает.
    this._notificationStore.markRead(uuid);

    return this.put(`/notification/read/${uuid}`)
      .then(() => undefined)
      .catch((error: Error) => {
        console.error(`Error marking notification ${uuid} as read:`, error);
        throw error;
      });
  }

  async markAllRead(): Promise<void> {
    this._notificationStore.markAllRead();

    return this.put("/notification/read_all")
      .then(() => undefined)
      .catch((error: Error) => {
        console.error("Error marking all notifications as read:", error);
        throw error;
      });
  }
}

export default NotificationService;
