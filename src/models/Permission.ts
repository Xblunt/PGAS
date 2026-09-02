/**
 * Модель прав доступа: пользователь -> группа -> роль -> ресурс.
 *
 *  - Group (группа) — набор пользователей;
 *  - Role  (роль)   — набор групп и выданных им прав (ресурсов).
 *
 * Именование совпадает с бекенднoй RBAC-моделью, а не с историческими именами
 * таблиц: там их когда-то поменяли местами и переименовали обратно.
 */

/**
 * Право доступа к одной ручке API.
 *
 * `value` — машинный ключ вида "PUT - /achievement/approve/:var";
 * `description` — человекочитаемое пояснение с бека (может быть пустым, если
 * для маршрута ещё не завели текст — тогда показываем сам ключ).
 */
export interface Resource {
  uuid: string;
  value: string;
  description: string;
}

export interface SimpleRole {
  uuid: string;
  name: string;
}

export interface SimpleGroup {
  uuid: string;
  name: string;
}

export interface Role extends SimpleRole {
  groups: SimpleGroup[];
  resources: Resource[];
}

export interface GroupMember {
  uuid: string;
  name: string;
  second_name: string;
  patronymic: string;
}

export interface Group extends SimpleGroup {
  members: GroupMember[];
}

/** Группа прав в UI: ресурсы одного раздела API ("/achievement", "/user", ...). */
export interface ResourceGroup {
  /** Префикс пути без ведущего слэша — "achievement", "user", ... */
  key: string;
  /** Человекочитаемое название раздела. */
  title: string;
  resources: Resource[];
}
