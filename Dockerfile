# ---- base: общий слой (фикс glibc для alpine + выключенная телеметрия) ----
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat
ENV NEXT_TELEMETRY_DISABLED=1

# ---- deps: установка зависимостей строго по lock-файлу (кешируемый слой) ----
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# --legacy-peer-deps: mobx-react-lite@4 ещё не объявляет peer react@19
RUN npm ci --legacy-peer-deps

# ---- builder: сборка приложения ----
FROM base AS builder
WORKDIR /app

# Адрес бэкенда для rewrites из next.config (/api/* -> $BACKEND_URL/*).
# ВАЖНО: при output:"standalone" rewrites резолвятся на этапе сборки и
# «запекаются» в образ. Поменять это в рантайме нельзя — только через
#   docker build --build-arg BACKEND_URL=...
ARG BACKEND_URL=http://backend:10000
ENV BACKEND_URL=$BACKEND_URL

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---- runner: минимальный образ для запуска ----
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# непривилегированный пользователь
RUN addgroup -g 1001 -S nodejs \
 && adduser -u 1001 -S nextjs -G nodejs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/" >/dev/null 2>&1 || exit 1

CMD ["node", "server.js"]
