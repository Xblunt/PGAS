import { makeAutoObservable } from "mobx";
import { AchievementDecayConfig } from "@/models/Constant";

class ConstantStore {
  private _isLoading: boolean = false;
  private _decayConfig: AchievementDecayConfig | null = null;
  private _winnerQuantity: number | null = null;
  private _usedCoefficient: number | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  get isLoading() {
    return this._isLoading;
  }

  get decayConfig() {
    return this._decayConfig;
  }

  get winnerQuantity() {
    return this._winnerQuantity;
  }

  /** Процент, на который дешевеет уже использованное достижение (0 -> штраф выключен). */
  get usedCoefficient() {
    return this._usedCoefficient;
  }

  setLoading = (loading: boolean) => {
    this._isLoading = loading;
  };

  setDecayConfig = (config: AchievementDecayConfig) => {
    this._decayConfig = config;
  };

  setWinnerQuantity = (value: number) => {
    this._winnerQuantity = value;
  };

  setUsedCoefficient = (value: number) => {
    this._usedCoefficient = value;
  };

  clearStore() {
    this._isLoading = false;
    this._decayConfig = null;
    this._winnerQuantity = null;
    this._usedCoefficient = null;
  }
}

export default ConstantStore;
