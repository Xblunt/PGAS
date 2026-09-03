import { Category } from "./Category";

export type SimpleAchievement = {
    uuid: string;
    attachment_link: string;
    category_uuid: string;
    status: string;
    category_name: string;
    point_amount: number;
    comment: string;

    // Причина отклонения от проверяющего. Заполнена только у отклонённых
    // достижений: подтверждение и повторная подача её очищают.
    review_comment?: string;

    // Понижения баллов (см. модель Constant). base_point_amount — до всех
    // понижений, point_amount — после.
    //   decay_* — затухание за давность (decay_period == 0 -> не действует);
    //   is_used / used_coefficient — штраф за то, что достижение уже учтено
    //   в завершённом отборе (used_coefficient == 0 -> не действует).
    base_point_amount?: number;
    decay_coefficient?: number;
    decay_period?: number;
    is_used?: boolean;
    used_coefficient?: number;

    // submitted_at пусто -> достижение ещё черновик: видно только владельцу,
    // не участвует в рейтинге и не попадает в очередь администратора, пока он
    // явно не подаст его (PUT /achievement/submit/:uuid). is_draft — тот же
    // факт булевым флагом, чтобы не парсить пустую строку на фронте.
    submitted_at?: string;
    is_draft: boolean;
};

export interface AchievementSubCategoriesValue {
    uuid: string;
    selected_value: string;
}

export interface CreateAchievement {
    uuid?: string;
    name: string;
    comment?: string;
    attachment_link: string;
    category_uuid: string;
    category_name: string;
    achievement_date: string;
    subcategories: AchievementSubCategoriesValue[];
};


export interface AchievementSubCategoriesViewValue {
    uuid: string;
    name: string;
    selected_value: string;
    available_values: string[];
    points: number;
}

export interface UpdateAndViewAchievement {
    uuid: string;
    comment?: string;
    attachment_link: string;
    category: Category;
    status?: string;
    achievement_date: string;
    subcategories: AchievementSubCategoriesViewValue[];

    // Причина отклонения от проверяющего (пусто, если отказа не было).
    review_comment?: string;

    // Понижения баллов (см. модель Constant): point_amount — итог,
    // base_point_amount — до понижений. decay_period == 0 / used_coefficient == 0
    // означают, что соответствующее понижение не действует и показывать его не нужно.
    point_amount?: number;
    base_point_amount?: number;
    decay_coefficient?: number;
    decay_period?: number;
    is_used?: boolean;
    used_coefficient?: number;

    // См. SimpleAchievement.submitted_at/is_draft — то же самое, здесь для
    // формы просмотра/редактирования одного достижения.
    submitted_at?: string;
    is_draft?: boolean;
};

export interface UserAchievement {
    category_name: string;
    category_uuid: string;
    achievementQuantity: number;
    achievements: SimpleAchievement[];
}

/**
 * Отображаемые значения status.display_value для достижений
 * (бек отдаёт именно их, а не internal_value).
 */
export enum AchievementStatus {
  UNAPPROVED = "Неподтвержденный",
  APPROVED = "Подтвержденный",
  DECLINED = "Отклонен",
  USED = "Использован",
}

/**
 * Строка очереди администратора (`GET /achievement/admin_list`). Черновиков
 * тут не бывает — запрос их и так не возвращает (see CLAUDE.md backend,
 * "Achievement draft/submission model").
 */
export interface AdminAchievement {
  uuid: string;
  comment: string;
  attachment_link: string;
  achievement_date: string;
  created_at: string;
  submitted_at: string;
  user_uuid: string;
  user_full_name: string;
  gradebook_number: string;
  status: string;
  category_name: string;
  point_amount: number;
}

/**
 * Значения фильтра `?status=` очереди администратора — internal_value статуса
 * достижения, не отображаемая строка (см. AchievementStatus выше).
 */
export enum AchievementStatusFilter {
  ALL = "",
  UNAPPROVED = "unapproved",
  APPROVED = "approved",
  DECLINED = "declined",
  USED = "used",
  REMOVED = "removed",
}
