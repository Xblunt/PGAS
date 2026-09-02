type NameParts = {
  second_name?: string | null;
  name?: string | null;
  patronymic?: string | null;
};

/** Инициалы из структурированных полей: первая буква фамилии + первая буква имени. */
export const initials = (secondName?: string | null, firstName?: string | null): string => {
  const a = (secondName || "").trim().charAt(0);
  const b = (firstName || "").trim().charAt(0);
  return (a + b || "?").toUpperCase();
};

/** Инициалы из одной строки вида "Фамилия Имя Отчество" (fallback, когда нет структурных полей). */
export const initialsFromName = (value?: string | null): string => {
  if (!value) return "?";
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return (parts[0].slice(0, 2) || "?").toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
};

/** "Фамилия Имя Отчество" без лишних пробелов. */
export const fullName = (u: NameParts): string =>
  [u.second_name, u.name, u.patronymic]
    .filter((p) => p && p.trim())
    .join(" ")
    .trim();

/** "Имя Фамилия" — короткое имя для меню/шапки. */
export const shortName = (u: NameParts): string =>
  [u.name, u.second_name]
    .filter((p) => p && p.trim())
    .join(" ")
    .trim();
