import { makeAutoObservable } from "mobx";
import { RatingSnapshot, RatingSnapshotDetail } from "@/models/RatingSnapshot";
import { ApiResponse } from "@/models/Api";

/**
 * История отборов (вкладка «Рейтинг» → «История»). Список снимков и деталь
 * одного из них хранятся раздельно — открыть снимок не должно перезатирать
 * уже загрученный список за спиной.
 */
class RatingSnapshotStore {
  private _isLoading: boolean = false;
  private _snapshots: ApiResponse<RatingSnapshot[]> | null = null;

  private _isDetailLoading: boolean = false;
  private _detail: RatingSnapshotDetail | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  get isLoading() {
    return this._isLoading;
  }

  get snapshots() {
    return this._snapshots;
  }

  /** Список хоть раз загружался — отличить «ничего не нашли» от «ещё не грузили». */
  get loaded() {
    return this._snapshots !== null;
  }

  get isDetailLoading() {
    return this._isDetailLoading;
  }

  get detail() {
    return this._detail;
  }

  setLoading = (loading: boolean) => {
    this._isLoading = loading;
  };

  setSnapshots = (snapshots: ApiResponse<RatingSnapshot[]>) => {
    this._snapshots = snapshots;
  };

  setDetailLoading = (loading: boolean) => {
    this._isDetailLoading = loading;
  };

  setDetail = (detail: RatingSnapshotDetail | null) => {
    this._detail = detail;
  };

  clearStore() {
    this._isLoading = false;
    this._snapshots = null;
    this._isDetailLoading = false;
    this._detail = null;
  }
}

export default RatingSnapshotStore;
