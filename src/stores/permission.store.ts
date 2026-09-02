import { makeAutoObservable } from "mobx";
import { Resource, ResourceGroup, SimpleGroup, SimpleRole } from "@/models/Permission";

/**
 * Читаемые названия разделов API для группировки прав в редакторе роли.
 * Ключ — первый сегмент пути ресурса ("PUT - /achievement/..." -> "achievement").
 */
const RESOURCE_SECTION_TITLES: Record<string, string> = {
  achievement: "Достижения",
  auth: "Вход и пароли",
  category: "Категории",
  constant: "Константы системы",
  notification: "Уведомления",
  permission: "Права доступа",
  rating: "Рейтинг",
  resource: "Справочник прав",
  user: "Пользователи",
};

/** "PUT - /achievement/approve/:var" -> "achievement" */
const sectionOf = (resourceValue: string): string => {
  const path = resourceValue.split(" - ")[1] || "";
  return path.split("/").filter(Boolean)[0] || "other";
};

class PermissionStore {
  private _isLoading: boolean = false;
  private _roles: SimpleRole[] = [];
  private _groups: SimpleGroup[] = [];
  private _resources: Resource[] = [];

  constructor() {
    makeAutoObservable(this);
  }

  get isLoading() {
    return this._isLoading;
  }

  get roles() {
    return this._roles;
  }

  get groups() {
    return this._groups;
  }

  get resources() {
    return this._resources;
  }

  /**
   * Права, разложенные по разделам API — плоский список из полусотни строк
   * вида "PUT - /user/approve/:var" в редакторе роли нечитаем.
   * Разделы упорядочены по названию; для маршрута, которого нет в
   * RESOURCE_SECTION_TITLES, заголовком служит сам префикс пути.
   */
  get resourceGroups(): ResourceGroup[] {
    const byKey = new Map<string, Resource[]>();

    this._resources.forEach((resource) => {
      const key = sectionOf(resource.value);
      const bucket = byKey.get(key);
      if (bucket) {
        bucket.push(resource);
      } else {
        byKey.set(key, [resource]);
      }
    });

    return Array.from(byKey.entries())
      .map(([key, resources]) => ({
        key,
        title: RESOURCE_SECTION_TITLES[key] || `/${key}`,
        resources,
      }))
      .sort((a, b) => a.title.localeCompare(b.title, "ru"));
  }

  setLoading = (loading: boolean) => {
    this._isLoading = loading;
  };

  setRoles = (roles: SimpleRole[]) => {
    this._roles = roles;
  };

  setGroups = (groups: SimpleGroup[]) => {
    this._groups = groups;
  };

  setResources = (resources: Resource[]) => {
    this._resources = resources;
  };

  clearStore() {
    this._isLoading = false;
    this._roles = [];
    this._groups = [];
    this._resources = [];
  }
}

export default PermissionStore;
