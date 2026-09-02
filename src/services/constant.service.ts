import { HttpClient } from "./axios/HttpClient";
import Injector from "@/utils/injector";
import { CONSTANT_STORE } from "@/stores/identifiers";
import { ConstantStore } from "@/stores";
import { AchievementDecayConfig, AchievementUsedConfig } from "@/models/Constant";
import { Api } from "@/models/types";

/**
 * Работа с ручками управления константами системы (`/constant/*`).
 * Доступно только администратору (бек: не-админам ручка не выдаётся в ACL).
 */
class ConstantService extends HttpClient {
  private static instance: ConstantService;
  private _constantStore: ConstantStore;

  constructor() {
    super();
    this._constantStore = Injector.get<ConstantStore>(CONSTANT_STORE);
  }

  static getInstance(): ConstantService {
    if (!ConstantService.instance) {
      ConstantService.instance = new ConstantService();
    }
    return ConstantService.instance;
  }

  async getAchievementDecay(): Promise<AchievementDecayConfig> {
    return this.get<Api<AchievementDecayConfig>>(`/constant/achievement_points_decay`)
      .then((response) => {
        const config: AchievementDecayConfig = {
          period: Number(response.data?.period) || 0,
          coefficient: Number(response.data?.coefficient) || 0,
        };
        this._constantStore.setDecayConfig(config);
        return config;
      })
      .catch((error: Error) => {
        console.error(`Error get achievement points decay config`, error);
        throw error;
      });
  }

  async updateAchievementDecay(config: AchievementDecayConfig): Promise<AchievementDecayConfig> {
    const payload: AchievementDecayConfig = {
      period: Math.max(0, Math.floor(Number(config.period) || 0)),
      coefficient: Math.min(100, Math.max(0, Number(config.coefficient) || 0)),
    };
    return this.put<unknown>(`/constant/achievement_points_decay`, payload)
      .then(() => {
        this._constantStore.setDecayConfig(payload);
        return payload;
      })
      .catch((error: Error) => {
        console.error(`Error update achievement points decay config`, error);
        throw error;
      });
  }

  async getUsedCoefficient(): Promise<number> {
    return this.get<Api<AchievementUsedConfig>>(`/constant/achievement_used_points`)
      .then((response) => {
        const value = Math.min(100, Math.max(0, Number(response.data?.coefficient) || 0));
        this._constantStore.setUsedCoefficient(value);
        return value;
      })
      .catch((error: Error) => {
        console.error(`Error get achievement used points coefficient`, error);
        throw error;
      });
  }

  async updateUsedCoefficient(coefficient: number): Promise<number> {
    const normalized = Math.min(100, Math.max(0, Number(coefficient) || 0));
    return this.put<unknown>(`/constant/achievement_used_points`, { coefficient: normalized })
      .then(() => {
        this._constantStore.setUsedCoefficient(normalized);
        return normalized;
      })
      .catch((error: Error) => {
        console.error(`Error update achievement used points coefficient`, error);
        throw error;
      });
  }

  async getWinnerQuantity(): Promise<number> {
    return this.get<Api<{ constant: string }>>(`/constant/grades_amount`)
      .then((response) => {
        const value = Math.max(0, Math.floor(Number(response.data?.constant) || 0));
        this._constantStore.setWinnerQuantity(value);
        return value;
      })
      .catch((error: Error) => {
        console.error(`Error get winner quantity`, error);
        throw error;
      });
  }

  async updateWinnerQuantity(value: number): Promise<number> {
    const normalized = Math.max(0, Math.floor(Number(value) || 0));
    return this.put<unknown>(`/constant/grades_amount`, { constant: String(normalized) })
      .then(() => {
        this._constantStore.setWinnerQuantity(normalized);
        return normalized;
      })
      .catch((error: Error) => {
        console.error(`Error update winner quantity`, error);
        throw error;
      });
  }
}

export default ConstantService;
