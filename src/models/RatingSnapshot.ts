/**
 * История отборов (GET /rating/history[/:uuid]) — снимок списка победителей
 * на момент, когда админ завершил отбор. Достижения хранятся денормализованно
 * (название категории/подкатегории текстом, без ссылок на текущий каталог) —
 * снимок не должен меняться, если категорию потом переименуют или удалят.
 */

/** Значения фильтра/поля semester — совпадают с check-ограничением на бэке. */
export enum Semester {
  SPRING = "spring",
  AUTUMN = "autumn",
  ANNUAL = "annual",
}

export const SEMESTER_LABELS: Record<Semester, string> = {
  [Semester.SPRING]: "Весна",
  [Semester.AUTUMN]: "Осень",
  [Semester.ANNUAL]: "Год",
};

export interface RatingSnapshotAchievement {
  comment: string;
  category_name: string;
  subcategory_names?: string;
  points_amount: number;
}

export interface RatingSnapshotWinner {
  uuid: string;
  user_uuid?: string;
  user_full_name: string;
  gradebook_number: string;
  total_points: number;
  rank: number;
  achievements: RatingSnapshotAchievement[];
}

export interface RatingSnapshot {
  uuid: string;
  semester: Semester;
  academic_year: number;
  winners_count: number;
  finished_at: string;
}

export interface RatingSnapshotDetail extends RatingSnapshot {
  winners: RatingSnapshotWinner[];
}
