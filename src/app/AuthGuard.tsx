"use client";

import { useEffect, ReactNode, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { observer } from "mobx-react-lite";
import { useStores } from "@/hooks/useStores";
import { AuthService } from "@/services";
import Loader from "@/components/loader";
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, ROOT } from "@/services/axios/ApiClient";
import { isTokenExpired } from "@/utils/jwt";

interface Props {
  children: ReactNode;
}

const AuthGuard: React.FC<Props> = observer(({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { authStore } = useStores();
  const authService = AuthService.getInstance();
  const [isChecking, setIsChecking] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;

    const checkAuth = async () => {
      const rawAccessToken = authStore.token || localStorage.getItem(ACCESS_TOKEN_KEY) || "";
      const refreshToken = authStore.refreshToken || localStorage.getItem(REFRESH_TOKEN_KEY) || "";
      const isRoot = authStore.isAdmin || localStorage.getItem(ROOT) === "true";

      // истёкший access-токен считаем отсутствующим — дальше отработает refresh
      const accessToken = rawAccessToken && !isTokenExpired(rawAccessToken) ? rawAccessToken : "";

      if (pathname === "/auth") {
        if (accessToken) {
          const targetRoute = isRoot ? "/admin/rating" : "/user";
          router.replace(targetRoute);
          return;
        }
        if (!cancelled) setIsChecking(false);
        return;
      }

      if (!accessToken && !refreshToken) {
        authStore.setToken();
        authStore.setRefreshToken();
        router.replace("/auth");
        return;
      }

      if (refreshToken && !accessToken) {
        try {
          await authService.refreshTokens();
          if (!cancelled) setTimeout(() => checkAuth(), 0);
          return;
        } catch (error) {
          authStore.logout();
          router.replace("/auth");
          return;
        }
      }

      if (accessToken) {
        const allowedRootPaths = ["/admin/rating", "/admin/category", "/profile"];
        const allowedUserPaths = ["/user", "/profile"];

        if (isRoot) {
          const isAllowedRootPath = allowedRootPaths.some((path) => pathname.startsWith(path));

          if (!isAllowedRootPath) {
            router.replace("/admin/rating");
            return;
          }
        } else {
          const isAllowedUserPath = allowedUserPaths.some((path) => pathname.startsWith(path));

          if (!isAllowedUserPath) {
            router.replace("/user");
            return;
          }
        }
      }

      if (pathname === "/") {
        const targetRoute = isRoot ? "/admin/rating" : "/user";
        router.replace(targetRoute);
        return;
      }

      if (!cancelled) setIsChecking(false);
    };

    checkAuth();

    // периодическая проверка: истёкший токен без активности пользователя
    // тоже должен приводить к выходу / обновлению
    const interval = setInterval(() => {
      if (!cancelled) checkAuth();
    }, 60_000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [authStore.token, authStore.refreshToken, authStore.isAdmin, router, pathname]);

  if (isChecking) {
    return <Loader />;
  }

  return <>{children}</>;
});

export default AuthGuard;
