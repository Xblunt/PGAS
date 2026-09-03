import { AuthStore, UserStore } from "@/stores";
import { AUTH_STORE, USER_STORE } from "@/stores/identifiers";
import Injector from "@/utils/injector";
import { HttpClient } from "./axios/HttpClient";
import { CreateAchievement, SimpleAchievement } from "@/models/Achievement";
import { SubCategory } from "@/models/Category";
import { Position } from "@/models/User";
import { Api } from "@/models/types";
import { toRFC3339BirthDate } from "@/utils/date";
import CategoryService from "./category.service";

class UserService extends HttpClient {
  private static instance: UserService;
  private _userStore: UserStore;
  private _categoryService: CategoryService;

  constructor() {
    super();
    this._userStore = Injector.get<UserStore>(USER_STORE);
    this._categoryService = CategoryService.getInstance();
  }

  static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  /**
   * Достижения текущего пользователя — плоским списком, как их отдаёт бек.
   *
   * Раньше здесь список дополнялся пустыми категориями (экран показывал все
   * разделы, даже без достижений). Теперь категории нужны только форме подачи,
   * и она запрашивает их сама, поэтому лишнего запроса за категориями тут нет.
   */
  async getAchievements(): Promise<SimpleAchievement[]> {
      this._userStore.setLoading(true);

      try {
          const achievementsResponse = await this.get<any>('/achievement/by_token');
          const achievements: SimpleAchievement[] =
              achievementsResponse.data?.data || achievementsResponse.data || [];

          this._userStore.setAchievements(achievements);
          return achievements;
      } catch (error: any) {
          console.error('Error fetching achievements:', error);
          throw error;
      } finally {
          this._userStore.setLoading(false);
      }
  }


  async getUserPosition(): Promise<Position> {
    this._userStore.setLoading(true);
    return this.get<any>('/rating/short_info')
      .then((position: any) => {
        this._userStore.setPosition(position.data);
        return position.data;
      })
      .catch((error: Error) => {
        console.error('Error fetching achievements:', error);
        throw error;
      })
      .finally(() => this._userStore.setLoading(false));
  }

  async getSubcategoriesByParent(parentCategoryUuid: string): Promise<SubCategory[]> {
    return this.get<any>(`/category/children/${parentCategoryUuid}`)
      .then((subcategories: any) => {
        return subcategories.data;
      })
      .catch((error: Error) => {
        console.error(`Error fetching subcategories for category ${parentCategoryUuid}:`, error);
        throw error;
      });
  }

  /** Возвращает uuid созданного достижения (POST /achievement отдаёт его строкой в data). */
  async createAchievement(achievementData: CreateAchievement): Promise<string> {
     const params = {
        ...achievementData,
        achievement_date: toRFC3339BirthDate(achievementData.achievement_date)
      }
    return this.post<Api<string>>('/achievement', params)
      .then((response) => {
        this.getAchievements();
        return response.data || "";
      })
      .catch((error: Error) => {
        console.error('Error creating achievement:', error);
        throw error;
      });
  }

  async updateAchievement(achievementUuid: string, achievementData: CreateAchievement): Promise<any> {
      const params = {
        ...achievementData,
        achievement_date: toRFC3339BirthDate(achievementData.achievement_date)
      }
    return this.put(`/achievement`, params)
      .then((response) => {
        this.getAchievements();
        return response;
      })
      .catch((error: Error) => {
        console.error(`Error updating achievement ${achievementUuid}:`, error);
        throw error;
      });
  }

  async saveAchievement(achievementData: CreateAchievement): Promise<any> {
    if (achievementData.uuid) {
       const { uuid, ...dataWithoutUuid } = achievementData;
        const params = {
        ...achievementData,
        achievement_date: toRFC3339BirthDate(achievementData.achievement_date)
      }
   
      return this.updateAchievement(uuid, params);
    } else {
         const { uuid, ...dataWithoutUuid } = achievementData;
         const params = {
        ...dataWithoutUuid,
        achievement_date: toRFC3339BirthDate(achievementData.achievement_date)
      }
      return this.createAchievement(params);
    }
  }

  async deleteAchievement(achievementUuid: string): Promise<any> {
    return this.delete(`/achievement/${achievementUuid}`)
      .then((response) => {
        this.getAchievements();
        return response;
      })
      .catch((error: Error) => {
        console.error(`Error deleting achievement ${achievementUuid}:`, error);
        throw error;
      });
  }

  /**
   * Подать черновик на рассмотрение — до этого достижение видно только
   * владельцу, не участвует в рейтинге и не попадает в очередь администратора.
   */
  async submitAchievement(achievementUuid: string): Promise<any> {
    return this.put(`/achievement/submit/${achievementUuid}`)
      .then((response) => {
        this.getAchievements();
        return response;
      })
      .catch((error: Error) => {
        console.error(`Error submitting achievement ${achievementUuid}:`, error);
        throw error;
      });
  }

  /**
   * Вернуть поданное достижение обратно в черновики — доступно, только пока
   * его не рассмотрели (бек отклонит попытку иначе конфликтом).
   */
  async withdrawAchievement(achievementUuid: string): Promise<any> {
    return this.put(`/achievement/withdraw/${achievementUuid}`)
      .then((response) => {
        this.getAchievements();
        return response;
      })
      .catch((error: Error) => {
        console.error(`Error withdrawing achievement ${achievementUuid}:`, error);
        throw error;
      });
  }
}

export default UserService;