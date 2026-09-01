const base64UrlToString = (base64Url: string): string => {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "===".slice((base64.length + 3) % 4);
  const binary = atob(padded);

  // atob возвращает "бинарную" строку (по одному байту на символ).
  // Разбираем её как UTF-8, иначе кириллица превращается в мохито.
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder("utf-8").decode(bytes);
  }

  // Фолбэк без TextDecoder
  return decodeURIComponent(
    Array.from(bytes)
      .map((b) => "%" + b.toString(16).padStart(2, "0"))
      .join("")
  );
};

export function decodeJwtPayload(token: string): any | null {
  try {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const json = base64UrlToString(parts[1]);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/**
 * Возвращает время истечения токена (claim `exp`) в миллисекундах,
 * либо null, если токен не парсится или не содержит `exp`.
 */
export function getTokenExpiryMs(token: string): number | null {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") return null;
  return payload.exp * 1000;
}

/**
 * true, если токен отсутствует, не парсится или уже истёк
 * (с запасом `skewSeconds`, чтобы не отправлять заведомо мёртвый токен).
 */
export function isTokenExpired(token: string, skewSeconds = 30): boolean {
  const expiryMs = getTokenExpiryMs(token);
  if (expiryMs === null) return false; // нет `exp` — не можем судить, считаем валидным
  return Date.now() >= expiryMs - skewSeconds * 1000;
}

export const extractTokens = (payload: any) => {
  const root = payload?.data ?? payload?.result ?? payload;

  const accessToken =
    root?.access_token ??
    root?.accessToken ??
    root?.AccessToken ??
    payload?.access_token ??
    payload?.accessToken ??
    payload?.AccessToken;

  const refreshToken =
    root?.refresh_token ??
    root?.refreshToken ??
    root?.RefreshToken ??
    payload?.refresh_token ??
    payload?.refreshToken ??
    payload?.RefreshToken;

  if (!accessToken || !refreshToken) {
    throw new Error("Не удалось получить токены из ответа сервера");
  }

  return { accessToken, refreshToken };
};

/**
 * Достаёт отображаемое имя пользователя из payload access-токена.
 * Возвращает "" если данных нет.
 */
export const getUserNameFromToken = (token: string): string => {
  const payload = decodeJwtPayload(token);
  const raw = payload?.user?.name ?? payload?.name ?? "";
  return decodeUserName(raw);
};

/**
 * Достаёт признак администратора из payload access-токена.
 */
export const getIsAdminFromToken = (token: string): boolean => {
  const payload = decodeJwtPayload(token);
  return Boolean(payload?.is_admin);
};

export const decodeUserName = (userName: unknown): string => {
  if (!userName || typeof userName !== "string") {
    return "";
  }
  return userName;
};
