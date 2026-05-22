# spring-dashboard — frontend (Vue 3 + Vite + TS)

Frontend del dashboard de trading. Consume la API Spring Boot en `localhost:8091/api` durante desarrollo (vía proxy de Vite) y se sirve desde el mismo `.jar` en producción.

## Stack

- Vue 3 (Composition API + `<script setup>`)
- TypeScript estricto
- Vite 5
- Pinia (stores por dominio)
- Vue Router 4 (history mode)
- TradingView Lightweight Charts (`lightweight-charts`)
- Axios

## Estructura

```
src/
  api/       client axios, types TS de los DTOs, fallback hardcoded
  stores/    Pinia (trades, alerts, wr, equity, config)
  components/  TopBar, Sidebar, TabNav, CandleChart, TradesTable, WrMatrix, EquityCurve, ConfigViewer, SystemHealth
  views/     DashboardView, TradesView, AlertsView, WrView, EquityView, ConfigView, SystemView
  router/    rutas
  style.css  variables The Green Panter + reset
```

## Comandos

```bash
# 1. instalar dependencias
npm install

# 2. desarrollo (Vite + proxy a localhost:8091)
npm run dev
# → http://127.0.0.1:5173

# 3. build de produccion (sale a ../../api/target/classes/static)
npm run build
# Spring Boot empaquetara estos archivos dentro del .jar

# build rapido sin type-check
npm run build:nocheck

# preview del build
npm run preview
```

## Conexion al backend

- **Dev:** todo `/api/*` se redirige a `http://localhost:8091/api/*` via proxy declarado en `vite.config.ts`. Levantar el backend con `mvn spring-boot:run` desde `spring-dashboard/api/` antes de `npm run dev`.
- **Prod:** el `vite build` deposita los assets en `spring-dashboard/api/target/classes/static`, asi que `mvn package` produce un `.jar` autosuficiente que sirve UI y API desde el mismo origen (sin CORS).

## Fallback offline

Si cualquier endpoint falla o no esta listo, cada store cae a datos hardcoded en `src/api/fallback.ts` (balance $98.44, WR ~35 %, 5 pares). El badge "datos de respaldo" aparece en cada tarjeta degradada.

## Endpoints consumidos

| Vista        | Endpoint                                    |
|--------------|---------------------------------------------|
| TopBar       | `GET /api/balance/current`, `GET /api/system/health` |
| Dashboard    | `GET /api/trades`, `GET /api/balance/*`     |
| Trades       | `GET /api/trades?symbol&direction&result&page` |
| Alerts       | `GET /api/alerts?symbol&score&queueStatus`  |
| WR           | `GET /api/wr?groupBy&minN`                  |
| Equity       | `GET /api/balance/history?days`             |
| Config       | `GET /api/config/current`, `GET /api/config/changes` |
| System       | `GET /api/system/health`                    |

## Despliegue

```bash
# desde spring-dashboard/frontend/app
npm run build

# desde spring-dashboard/api
mvn -DskipTests package
java -jar target/dashboard-*.jar
# UI + API en http://localhost:8091
```

En el VPS Cloudflare Tunnel ya enruta `dashboard-v2.thegreenpanter.uk → localhost:8091`, asi que un `mvn package && scp jar && systemctl restart spring-dashboard` basta.
