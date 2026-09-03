import { ApiResponse } from '@/models/Api';
import { AuthStore, RaitingStore, RatingSnapshotStore } from "@/stores";
import { AUTH_STORE, RAITING_STORE, RATING_SNAPSHOT_STORE } from "@/stores/identifiers";
import Injector from "@/utils/injector";
import { HttpClient } from "./axios/HttpClient";
import { User } from "@/models/User";
import { FinishSelectionResult } from "@/models/Constant";
import { Api } from "@/models/types";
import { RatingSnapshot, RatingSnapshotDetail, Semester } from "@/models/RatingSnapshot";

export interface RatingSnapshotQuery {
  semester?: Semester | string;
  year?: number;
  limit?: number;
  offset?: number;
}

class RaitingService extends HttpClient {
  private static instance: RaitingService;
  private _raitingStore: RaitingStore;
  private _snapshotStore: RatingSnapshotStore;

  constructor() {
    super();
    this._raitingStore = Injector.get<RaitingStore>(RAITING_STORE);
    this._snapshotStore = Injector.get<RatingSnapshotStore>(RATING_SNAPSHOT_STORE);
  }

  static getInstance(): RaitingService {
    if (!RaitingService.instance) {
      RaitingService.instance = new RaitingService();
    }
    return RaitingService.instance;
  }

 async getAllUsers(search?: string, valid?: boolean, winners?: boolean, limit?: number, offset?: number): Promise<ApiResponse<User[]>> {
    const params = { search, winners, valid, limit, offset }
    this._raitingStore.setLoading(true);
    return this.post<ApiResponse<User[]>>(`/rating`, {...params})
    .then((response) => {
      this._raitingStore.setUsers(response);
      return response;
    })
    .catch((error: Error) => {
        console.error(`Error get all users`, error);
        throw error;
    })
    .finally(() => this._raitingStore.setLoading(false));
  }

  async getWinnerQuantity(): Promise<number> {
    return this.get<any>(`/constant/grades_amount`)
    .then((response) => {
        this._raitingStore.setWinnerQuantity(response.data.constant);
        return response.data.constant;
    })
    .catch((error: Error) => {
        console.error(`Error get winner quantity`, error);
        throw error;
    });
  }

  async updateWinnerQuantity(value: number): Promise<any> {
    return this.put<any>(`constant/grades_amount`, { constant: String(value) })
    .then((response) => {
        return response.data;
    })
    .catch((error: Error) => {
        console.error(`Error update winner quantity`, error);
        throw error;
    });
  }
  
  /**
   * Завершение отбора: подтверждённые достижения победителей переходят в
   * статус «Использован» и дальше стоят дешевле, а список победителей
   * сохраняется в истории (semester/academicYear — за какой период отбор,
   * не дата запуска). Действие необратимое — вызывать только после
   * подтверждения администратором.
   */
  async finishSelection(semester: Semester | string, academicYear: number): Promise<FinishSelectionResult> {
    return this.post<Api<FinishSelectionResult>>(`/rating/finish_selection`, {
      semester,
      academic_year: academicYear,
    })
    .then((response) => response.data)
    .catch((error: Error) => {
        console.error(`Error finishing selection`, error);
        throw error;
    });
  }

  /** Список прошлых отборов, свежие сверху. */
  async getSnapshots(query: RatingSnapshotQuery = {}): Promise<ApiResponse<RatingSnapshot[]>> {
    this._snapshotStore.setLoading(true);

    const params: Record<string, string> = {};
    if (query.semester) params.semester = String(query.semester);
    if (query.year) params.year = String(query.year);
    params.limit = String(query.limit ?? 20);
    params.offset = String(query.offset ?? 0);

    const search = new URLSearchParams(params).toString();

    return this.get<ApiResponse<RatingSnapshot[]>>(`/rating/history?${search}`)
      .then((response) => {
        this._snapshotStore.setSnapshots(response);
        return response;
      })
      .catch((error: Error) => {
        console.error("Error fetching rating snapshots:", error);
        throw error;
      })
      .finally(() => this._snapshotStore.setLoading(false));
  }

  /** Один снимок целиком — список победителей с их достижениями на тот момент. */
  async getSnapshotDetail(uuid: string): Promise<RatingSnapshotDetail> {
    this._snapshotStore.setDetailLoading(true);

    return this.get<Api<RatingSnapshotDetail>>(`/rating/history/${uuid}`)
      .then((response) => {
        this._snapshotStore.setDetail(response.data);
        return response.data;
      })
      .catch((error: Error) => {
        console.error(`Error fetching rating snapshot ${uuid}:`, error);
        throw error;
      })
      .finally(() => this._snapshotStore.setDetailLoading(false));
  }

  async verifyUser(userUuid: string): Promise<any> {
    return this.put(`/user/approve/${userUuid}`)
      .then((response: any) => {
        return response.data;
      })
      .catch((error: Error) => {
        console.error(`Error approve user ${userUuid}:`, error);
        throw error;
      })
  }

  async unverifyUser(userUuid: string): Promise<any> {
    return this.put(`/user/decline/${userUuid}`)
      .then((response: any) => {
        return response.data;
      })
      .catch((error: Error) => {
        console.error(`Error decline user ${userUuid}:`, error);
        throw error;
      });
  }
}

export default RaitingService;