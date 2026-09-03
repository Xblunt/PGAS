export interface User {
  uuid?: string;
  name: string;
  second_name: string;
  patronymic: string;
  gradebook_number: string;
  birth_date: string;
  email: string;
  phone_number: string;
  valid?: boolean;
  password?: string;
  /**
   * Код подтверждения почты из POST /auth/signup/email-code — только для
   * тела запроса на регистрацию. Обязателен на бэке, только если там
   * настроен SMTP; иначе поле просто игнорируется.
   */
  code?: string;
  all_achievement_verified?: boolean;
  points_amount?: number;
  achievement_amount?: number;
}

/**
 * Сводка рейтинга для личного кабинета (`GET /rating/short_info`).
 *
 * current_pos / current_points / leader_points считаются по всем участникам,
 * passing_points / winners_count / is_winner — только по верифицированным:
 * именно среди них определяются победители.
 *
 * points_to_pass — сколько баллов не хватает до проходного. 0 означает «уже
 * проходит» либо «сравнивать не с чем» (мест не задано или верифицированных
 * участников меньше, чем мест).
 */
export interface Position {
  current_pos: number;
  current_points: number;
  leader_points: number;

  passing_points?: number;
  points_to_pass?: number;
  winners_count?: number;
  valid_participants?: number;
  is_winner?: boolean;
}

/**
 * Строка админского списка пользователей (`GET /user/list`).
 * В отличие от рейтинга здесь нет баллов, зато есть контакты и статус
 * верификации в читаемом виде.
 */
export interface AdminUser {
  uuid: string;
  name: string;
  second_name: string;
  patronymic: string;
  gradebook_number: string;
  birth_date: string;
  email: string;
  phone_number: string;
  status: string;
  valid: boolean;
}

/** Значения фильтра по статусу верификации в админском списке. */
export enum UserStatusFilter {
  ALL = "",
  APPROVED = "approved",
  UNAPPROVED = "unapproved",
  DECLINED = "declined",
}