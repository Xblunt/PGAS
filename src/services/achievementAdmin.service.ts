import { HttpClient } from "./axios/HttpClient";
import Injector from "@/utils/injector";
import { ACHIEVEMENT_ADMIN_STORE } from "@/stores/identifiers";
import { AchievementAdminStore } from "@/stores";
import { AdminAchievement, AchievementStatusFilter } from "@/models/Achievement";
import { ApiResponse } from "@/models/Api";

export interface AdminAchievementQuery {
  search?: string;
  status?: AchievementStatusFilter | string;
  limit?: number;
  offset?: number;
}

/**
 * Очередь администратора по достижениям (вкладка «На рассмотрении»,
 * GET /achievement/admin_list). Отдельный сервис от achievement.service.ts:
 * тот работает с ОДНИМ достижением (просмотр, одобрение, отклонение) и
 * пригоден что для этой очереди, что для экрана рейтинга — здесь же только
 * сам постраничный список.
 */
class AchievementAdminService extends HttpClient {
  private static instance: AchievementAdminService;
  private _achievementAdminStore: AchievementAdminStore;

  constructor() {
    super();
    this._achievementAdminStore = Injector.get<AchievementAdminStore>(ACHIEVEMENT_ADMIN_STORE);
  }

  static getInstance(): AchievementAdminService {
    if (!AchievementAdminService.instance) {
      AchievementAdminService.instance = new AchievementAdminService();
    }
    return AchievementAdminService.instance;
  }

  async getQueue(query: AdminAchievementQuery = {}): Promise<ApiResponse<AdminAchievement[]>> {
    this._achievementAdminStore.setLoading(true);

    const params: Record<string, string> = {};
    if (query.search) params.search = query.search;
    if (query.status) params.status = String(query.status);
    // limit передаём всегда: без него бек отдаёт ответ без блока pagination
    // (см. UserAdminService.getUsers — тот же приём и по той же причине).
    params.limit = String(query.limit ?? 20);
    params.offset = String(query.offset ?? 0);

    const search = new URLSearchParams(params).toString();

    return this.get<ApiResponse<AdminAchievement[]>>(`/achievement/admin_list?${search}`)
      .then((response) => {
        this._achievementAdminStore.setAchievements(response);
        return response;
      })
      .catch((error: Error) => {
        console.error("Error fetching admin achievement queue:", error);
        throw error;
      })
      .finally(() => this._achievementAdminStore.setLoading(false));
  }

  /**
   * Только количество достижений с заданным статусом — для сводки сбоку от
   * рейтинга (StatsSidebar). Не трогает achievementAdminStore и не включает
   * isLoading — та же причина, что у UserAdminService.getUserCount: сводка
   * не должна затирать состояние вкладки «На рассмотрении».
   */
  async getQueueCount(status: AchievementStatusFilter | string = AchievementStatusFilter.ALL): Promise<number> {
    const params: Record<string, string> = { limit: "1", offset: "0" };
    if (status) params.status = String(status);
    const search = new URLSearchParams(params).toString();

    return this.get<ApiResponse<AdminAchievement[]>>(`/achievement/admin_list?${search}`)
      .then((response) => response.pagination?.total_records ?? 0)
      .catch((error: Error) => {
        console.error("Error fetching admin achievement queue count:", error);
        throw error;
      });
  }
}

export default AchievementAdminService;
