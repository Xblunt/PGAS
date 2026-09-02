/**
 * Уведомление пользователя (`GET /notification`).
 *
 * Текст приходит с бека готовым (title + body) — фронт ничего не склеивает.
 * `type` нужен только чтобы выбрать иконку и понять, куда вести по клику;
 * незнакомый тип отрисовывается как обычное уведомление.
 */
export interface AppNotification {
  uuid: string;
  type: NotificationType | string;
  title: string;
  body: string;
  achievement_uuid?: string;
  created_at: string;
  read_at?: string;
  read: boolean;
}

export enum NotificationType {
  ACHIEVEMENT_APPROVED = "achievement_approved",
  ACHIEVEMENT_DECLINED = "achievement_declined",
  ACHIEVEMENT_USED = "achievement_used",
  USER_APPROVED = "user_approved",
  USER_DECLINED = "user_declined",
}
