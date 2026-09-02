import { HttpClient } from "./axios/HttpClient";
import Injector from "@/utils/injector";
import { PERMISSION_STORE } from "@/stores/identifiers";
import { PermissionStore } from "@/stores";
import { Group, Resource, Role, SimpleGroup, SimpleRole } from "@/models/Permission";
import { Api } from "@/models/types";

/**
 * Управление правами доступа: роли (`/permission/role`), группы
 * (`/permission/group`) и справочник прав (`/resource`).
 *
 * Списки запрашиваются без пагинации: ролей и групп в системе единицы, а
 * редактору роли нужен полный список прав сразу.
 */
class PermissionService extends HttpClient {
  private static instance: PermissionService;
  private _permissionStore: PermissionStore;

  constructor() {
    super();
    this._permissionStore = Injector.get<PermissionStore>(PERMISSION_STORE);
  }

  static getInstance(): PermissionService {
    if (!PermissionService.instance) {
      PermissionService.instance = new PermissionService();
    }
    return PermissionService.instance;
  }

  // --- справочник прав ---

  async getResources(): Promise<Resource[]> {
    return this.get<Api<Resource[]>>("/resource")
      .then((response) => {
        const resources = response.data || [];
        this._permissionStore.setResources(resources);
        return resources;
      })
      .catch((error: Error) => {
        console.error("Error fetching resources:", error);
        throw error;
      });
  }

  // --- роли ---

  async getRoles(): Promise<SimpleRole[]> {
    this._permissionStore.setLoading(true);

    return this.get<Api<SimpleRole[]>>("/permission/role")
      .then((response) => {
        const roles = response.data || [];
        this._permissionStore.setRoles(roles);
        return roles;
      })
      .catch((error: Error) => {
        console.error("Error fetching roles:", error);
        throw error;
      })
      .finally(() => this._permissionStore.setLoading(false));
  }

  async getRole(uuid: string): Promise<Role> {
    return this.get<Api<Role>>(`/permission/role/${uuid}`)
      .then((response) => response.data)
      .catch((error: Error) => {
        console.error(`Error fetching role ${uuid}:`, error);
        throw error;
      });
  }

  async createRole(role: Omit<Role, "uuid">): Promise<string> {
    // Ручки создания отдают uuid строкой прямо в data: {"data": "<uuid>"},
    // а не объектом — см. createResponse(uuid) в controllers/permission.go.
    return this.post<Api<string>>("/permission/role", { ...role })
      .then((response) => response.data || "")
      .catch((error: Error) => {
        console.error("Error creating role:", error);
        throw error;
      });
  }

  async saveRole(role: Role): Promise<void> {
    return this.put(`/permission/role/${role.uuid}`, { ...role })
      .then(() => undefined)
      .catch((error: Error) => {
        console.error(`Error updating role ${role.uuid}:`, error);
        throw error;
      });
  }

  async deleteRole(uuid: string): Promise<void> {
    return this.delete(`/permission/role/${uuid}`)
      .then(() => undefined)
      .catch((error: Error) => {
        console.error(`Error deleting role ${uuid}:`, error);
        throw error;
      });
  }

  // --- группы ---

  async getGroups(): Promise<SimpleGroup[]> {
    return this.get<Api<SimpleGroup[]>>("/permission/group")
      .then((response) => {
        const groups = response.data || [];
        this._permissionStore.setGroups(groups);
        return groups;
      })
      .catch((error: Error) => {
        console.error("Error fetching groups:", error);
        throw error;
      });
  }

  async getGroup(uuid: string): Promise<Group> {
    return this.get<Api<Group>>(`/permission/group/${uuid}`)
      .then((response) => response.data)
      .catch((error: Error) => {
        console.error(`Error fetching group ${uuid}:`, error);
        throw error;
      });
  }

  async createGroup(group: Omit<Group, "uuid">): Promise<string> {
    return this.post<Api<string>>("/permission/group", { ...group })
      .then((response) => response.data || "")
      .catch((error: Error) => {
        console.error("Error creating group:", error);
        throw error;
      });
  }

  async saveGroup(group: Group): Promise<void> {
    return this.put(`/permission/group/${group.uuid}`, { ...group })
      .then(() => undefined)
      .catch((error: Error) => {
        console.error(`Error updating group ${group.uuid}:`, error);
        throw error;
      });
  }

  async deleteGroup(uuid: string): Promise<void> {
    return this.delete(`/permission/group/${uuid}`)
      .then(() => undefined)
      .catch((error: Error) => {
        console.error(`Error deleting group ${uuid}:`, error);
        throw error;
      });
  }
}

export default PermissionService;
