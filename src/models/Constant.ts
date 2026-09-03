/**
 * Затухание баллов за давность достижения (ручка `GET/PUT /constant/achievement_points_decay`).
 *  - period      — длина периода в днях; 0 -> затухание выключено;
 *  - coefficient — процент (0..100), на который уменьшаются баллы за каждый
 *                  полностью истёкший период. Первый период баллы не трогаются.
 * Итоговый множитель = clamp[0..1]( 1 - floor(d / period) * coefficient / 100 ).
 */
export interface AchievementDecayConfig {
  period: number;
  coefficient: number;
}

/**
 * Штраф за уже использованное достижение
 * (ручка `GET/PUT /constant/achievement_used_points`).
 *
 * coefficient — процент (0..100), на который дешевеет достижение после того,
 * как оно было учтено в завершённом отборе (статус «Использован»).
 * Применяется однократно и перемножается с затуханием по времени:
 *   итог = база × (1 − затухание) × (1 − coefficient / 100).
 */
export interface AchievementUsedConfig {
  coefficient: number;
}

/** Итог завершения отбора (`POST /rating/finish_selection`). */
export interface FinishSelectionResult {
  winners_count: number;
  users_affected: number;
  achievements_marked: number;
  // Пусто, если сам отбор состоялся, но сохранить снимок в историю не
  // получилось (см. CLAUDE.md бэка) — баллы уже пересчитаны в любом случае.
  snapshot_uuid?: string;
}
