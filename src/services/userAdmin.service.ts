import { HttpClient } from "./axios/HttpClient";
import Injector from "@/utils/injector";
import { USER_ADMIN_STORE } from "@/stores/identifiers";
import { UserAdminStore } from "@/stores";
import { AdminUser, User, UserStatusFilter } from "@/models/User";
import { ApiResponse } from "@/models/Api";
import { Api } from "@/models/types";
import { toRFC3339BirthDate } from "@/utils/date";

export interface AdminUserQuery {
  search?: string;
  status?: UserStatusFilter | string;
  limit?: number;
  offset?: number;
}

/**
 * Управление пользователями для администратора (вкладка «Пользователи»).
 *
 * Отдельный сервис от user.service.ts: тот обслуживает личный кабинет студента
 * (свои достижения и место в рейтинге), а здесь — чужие профили, верификация
 * и сброс пароля.
 */
class UserAdminService extends HttpClient {
  private static instance: UserAdminService;
  private _userAdminStore: UserAdminStore;

  constructor() {
    super();
    this._userAdminStore = Injector.get<UserAdminStore>(USER_ADMIN_STORE);
  }

  static getInstance(): UserAdminService {
    if (!UserAdminService.instance) {
      UserAdminService.instance = new UserAdminService();
    }
    return UserAdminService.instance;
  }

  async getUsers(query: AdminUserQuery = {}): Promise<ApiResponse<AdminUser[]>> {
    this._userAdminStore.setLoading(true);

    const params: Record<string, string> = {};
    if (query.search) params.search = query.search;
    if (query.status) params.status = String(query.status);
    // limit передаём всегда: без него бек отдаёт ответ без блока pagination,
    // и постраничная навигация остаётся без total_records.
    params.limit = String(query.limit ?? 20);
    params.offset = String(query.offset ?? 0);

    const search = new URLSearchParams(params).toString();

    return this.get<ApiResponse<AdminUser[]>>(`/user/list?${search}`)
      .then((response) => {
        this._userAdminStore.setUsers(response);
        return response;
      })
      .catch((error: Error) => {
        console.error("Error fetching users:", error);
        throw error;
      })
      .finally(() => this._userAdminStore.setLoading(false));
  }

  /**
   * Только количество пользователей с заданным статусом (или всех, если
   * статус не передан) — для сводки сбоку от рейтинга (StatsSidebar).
   *
   * Не пишет в userAdminStore: тот принадлежит вкладке «Пользователи» и её
   * постраничному списку, а сводка дёргается с других страниц — запись сюда
   * затёрла бы список у той вкладки при следующем открытии. limit=1 — сами
   * записи не нужны, только pagination.total_records.
   */
  async getUserCount(status: UserStatusFilter | string = UserStatusFilter.ALL): Promise<number> {
    const params: Record<string, string> = { limit: "1", offset: "0" };
    if (status) params.status = String(status);
    const search = new URLSearchParams(params).toString();

    return this.get<ApiResponse<AdminUser[]>>(`/user/list?${search}`)
      .then((response) => response.pagination?.total_records ?? 0)
      .catch((error: Error) => {
        console.error("Error fetching user count:", error);
        throw error;
      });
  }

  async createUser(user: User): Promise<string> {
    const payload = {
      ...user,
      birth_date: toRFC3339BirthDate(user.birth_date),
    };

    // POST /user отдаёт uuid строкой прямо в data (createResponse(uuid)).
    return this.post<Api<string>>("/user", payload)
      .then((response) => response.data || "")
      .catch((error: Error) => {
        console.error("Error creating user:", error);
        throw error;
      });
  }

  /**
   * Обновление профиля пользователя.
   *
   * Смена номера зачётки на беке сбрасывает верификацию — это ожидаемое
   * поведение, о котором форма предупреждает отдельно.
   */
  async saveUser(user: AdminUser): Promise<void> {
    const payload = {
      ...user,
      birth_date: toRFC3339BirthDate(user.birth_date),
    };

    return this.put(`/user/${user.uuid}`, payload)
      .then(() => undefined)
      .catch((error: Error) => {
        console.error(`Error updating user ${user.uuid}:`, error);
        throw error;
      });
  }

  /** Установка пароля пользователю администратором (сброс забытого). */
  async setPassword(uuid: string, password: string): Promise<void> {
    return this.put(`/auth/set-password/${uuid}`, { password })
      .then(() => undefined)
      .catch((error: Error) => {
        console.error(`Error setting password for user ${uuid}:`, error);
        throw error;
      });
  }

  async verifyUser(uuid: string): Promise<void> {
    return this.put(`/user/approve/${uuid}`)
      .then(() => undefined)
      .catch((error: Error) => {
        console.error(`Error approving user ${uuid}:`, error);
        throw error;
      });
  }

  async unverifyUser(uuid: string): Promise<void> {
    return this.put(`/user/decline/${uuid}`)
      .then(() => undefined)
      .catch((error: Error) => {
        console.error(`Error declining user ${uuid}:`, error);
        throw error;
      });
  }
}

export default UserAdminService;
