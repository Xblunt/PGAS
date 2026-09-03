import { HttpClient } from "./axios/HttpClient";
import AuthStore from "@/stores/auth.store";
import Injector from "@/utils/injector";
import { AUTH_STORE } from "@/stores/identifiers";
import { extractTokens } from "@/utils/jwt";
import { toRFC3339BirthDate } from "@/utils/date";
import { SignIn, Tokens } from "@/models/Auth";
import { User } from "@/models/User";
import { Api } from "@/models/types";

class AuthService extends HttpClient {
  private static instance: AuthService;
  private _authStore: AuthStore;

  constructor() {
    super();
    this._authStore = Injector.get<AuthStore>(AUTH_STORE);
  }

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  signIn(creds: SignIn): Promise<Tokens> {
    this._authStore.setLoading(true);
    
    return this.post<Api<Tokens>>("/auth/signin", { ...creds })
      .then(payload => {
        const tokens = extractTokens(payload.data);
        this._authStore.setTokens(tokens.accessToken, tokens.refreshToken);
        return tokens;
      })
      .catch(error => {
        console.error("Error during sign in:", error);
        throw error;
      })
      .finally(() => {
        this._authStore.setLoading(false);
      });
  }

  signUp(data: User): Promise<Tokens> {
    this._authStore.setLoading(true);
    
    const payloadToSend = {
      ...data,
      birth_date: toRFC3339BirthDate(data?.birth_date),
    };

    return this.post<Api<Tokens>>("/auth/signup", payloadToSend)
      .then(payload => {
        const tokens = extractTokens(payload.data);
        this._authStore.setTokens(tokens.accessToken, tokens.refreshToken);
        return tokens;
      })
      .catch(error => {
        console.error("Error during sign up:", error);
        throw error;
      })
      .finally(() => {
        this._authStore.setLoading(false);
      });
  }

  refreshTokens(): Promise<Tokens> {
    const refreshToken = this._authStore.refreshToken;

    if (!refreshToken) {
      return Promise.reject(new Error("Refresh token не найден"));
    }

    return this.post<any>(
      "/auth/refresh-token",
      null,
      {
        headers: { Authorization: `Bearer ${refreshToken}` },
        // не даём request-интерцептору перезатереть заголовок access-токеном
        _isRefresh: true,
      } as any
    )
      .then(payload => {
        const tokens = extractTokens(payload.data);
        this._authStore.setTokens(tokens.accessToken, tokens.refreshToken);
        return tokens;
      })
      .catch(error => {
        console.error("Error refreshing tokens:", error);
        throw error;
      });
  }

  changePassword(password: string): Promise<void> {
    this._authStore.setLoading(true);

    return this.post<any>("/auth/change-password", { password })
      .then((response) => {
         return response?.data ?? response;
      })
      .catch(error => {
        console.error("Error changing password:", error);
        throw error;
      })
      .finally(() => {
        this._authStore.setLoading(false);
      });
  }

  /** Код подтверждения почты для последующей регистрации (передаётся как
   * User.code в signUp). На бэке это требование мягкое: если там не настроен
   * SMTP, вызов молча ничего не отправляет, и signUp просто не спросит код. */
  requestSignUpCode(email: string): Promise<void> {
    return this.post<any>("/auth/signup/email-code", { email })
      .then(() => undefined)
      .catch((error: Error) => {
        console.error("Error requesting sign-up code:", error);
        throw error;
      });
  }

  /** Запрос кода для сброса пароля. Ответ бэка одинаковый независимо от того,
   * зарегистрирован ли email — это намеренно (см. AuthService.
   * RequestPasswordReset на бэке), фронт просто показывает его как есть. */
  requestPasswordReset(email: string): Promise<void> {
    return this.post<any>("/auth/password-reset/request", { email })
      .then(() => undefined)
      .catch((error: Error) => {
        console.error("Error requesting password reset:", error);
        throw error;
      });
  }

  /** Подтверждение кода сброса и установка нового пароля. Успех отзывает все
   * текущие сессии на бэке — сюда это не долетает напрямую (пользователь тут
   * ещё не залогинен), поэтому просто ведём на форму входа после успеха. */
  confirmPasswordReset(email: string, code: string, password: string): Promise<void> {
    return this.post<any>("/auth/password-reset/confirm", { email, code, password })
      .then(() => undefined)
      .catch((error: Error) => {
        console.error("Error confirming password reset:", error);
        throw error;
      });
  }

  logout(): void {
    this._authStore.logout();
  }

  /**
   * "Выйти со всех устройств": отзывает refresh-токены на бэке
   * (POST /auth/logout-all), затем локально разлогинивает и текущую сессию —
   * тот же принцип, что у обычного logout(). Бэк не инвалидирует уже выданный
   * access-токен текущей вкладки (см. CLAUDE.md бэка), поэтому если не выйти
   * локально сразу, эта же вкладка молча продолжит работать ещё какое-то
   * время, будто кнопка ничего не сделала.
   */
  logoutAllDevices(): Promise<void> {
    return this.post<any>("/auth/logout-all")
      .then(() => undefined)
      .catch((error: Error) => {
        console.error("Error logging out of all devices:", error);
        throw error;
      })
      .finally(() => {
        this._authStore.logout();
      });
  }
}

export default AuthService;