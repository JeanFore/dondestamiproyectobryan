# IBKR Quant Dashboard — **Frontend React**

Frontend web para visualizar y operar el stack cuantitativo construido sobre Interactive Brokers. Se basa en **React + Vite + TypeScript + Tailwind + shadcn/ui + Zustand + Recharts** y consume APIs/WS provistas por el backend Python. El objetivo es ofrecer un panel que pueda alternar entre **paper trading** y **live trading** sin cambiar el código, solo la configuración.

---

## 1. Arquitectura del frontend

```
┌───────────────────────────────────────────────────┐
│ Layout & Routing (src/app)                        │
├─────────────────────────────┬─────────────────────┤
│ Estado global (Zustand)     │ Data layer          │
│ - ui.slice.ts               │ - core/api/client   │
│ - session.slice.ts          │ - core/ws/*         │
├─────────────────────────────┴─────────────────────┤
│ Vertical Features (src/features)                  │
│ - market  - orders  - positions  - strategies     │
│ - risk    - settings (paper/live switch)          │
├───────────────────────────────────────────────────┤
│ Shared components (charts, tables, ui)            │
└───────────────────────────────────────────────────┘
```

### Integración con el backend

- **REST (HTTP)** para snapshots (balances, posiciones, historial).
- **WebSocket** para market data y eventos de órdenes.
- **Switch de cuenta**: el store `session.slice.ts` controla el modo `paper`/`live`, actualiza headers y endpoints (`VITE_API_URL`, `VITE_WS_URL`) y sincroniza la UI (tags, badges, colores).

---

## 2. Estructura de carpetas

```
apps/web/
├─ index.html
├─ package.json
├─ tsconfig.json
├─ tsconfig.app.json
├─ tsconfig.node.json
├─ vite.config.ts
├─ postcss.config.js
├─ tailwind.config.js
└─ src/
   ├─ app/
   │  ├─ App.tsx
   │  ├─ main.tsx
   │  ├─ routes.tsx
   │  └─ layout/
   │     ├─ MainLayout.tsx
   │     └─ sections/{Sidebar,Topbar}.tsx
   ├─ core/
   │  ├─ api/{client.ts, endpoints.ts}
    │  ├─ ws/{ws.ts, topicBus.ts}
   │  ├─ store/{ui.slice.ts, session.slice.ts, account.slice.ts}
   │  ├─ types/{account.ts, market.ts, orders.ts}
   │  └─ utils/{formatters.ts, guards.ts}
   ├─ features/
   │  ├─ market/
   │  │  ├─ pages/MarketPage.tsx
   │  │  ├─ components/{QuoteTile.tsx, DepthTable.tsx}
   │  │  └─ hooks/{useQuotes.ts}
   │  ├─ orders/
   │  ├─ positions/
   │  ├─ strategies/
   │  ├─ risk/
   │  └─ settings/
   │     └─ components/AccountModeToggle.tsx
   ├─ components/{charts, ui, tables}
   ├─ pages/{DashboardPage.tsx, NotFound.tsx}
   ├─ styles/index.css
   └─ env.d.ts
```

> Cada feature encapsula `pages/`, `components/`, `hooks/` y `services/` para mantener cohesión vertical.

---

## 3. Requisitos previos

- Node.js **v20+**
- npm **v10+** (o pnpm/yarn)
- Backend disponible en `http://localhost:8000` (FastAPI/Streamlit con WebSocket). Si no está corriendo, el dev server seguirá funcionando en modo mock.

---

## 4. Instalación y comandos básicos

```bash
# Instalar dependencias
npm install

# Desarrollo
npm run dev

# Construir para producción
npm run build

# Previsualizar build
npm run preview
```

---

## 5. Variables de entorno y switch Paper/Live

Crear `apps/web/.env` (o `.env.local`):

```env
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000/ws
VITE_DEFAULT_ACCOUNT_MODE=paper   # valores: paper | live
```

La UI expone un componente `AccountModeToggle` (en `features/settings`) que permite alternar entre paper/live. El toggle envía el modo seleccionado al backend (si existe endpoint) y reconfigura los clientes REST/WS desde `core/store/session.slice.ts`. Utiliza colores diferenciados (verde=paper, rojo=live) y solicita confirmación extra al pasar a live.

---

## 6. Configuración de alias y tooling

**tsconfig.app.json**

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] },
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "types": ["vite/client"],
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "noEmit": true
  },
  "include": ["src"]
}
```

**vite.config.ts**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
})
```

---

## 7. Estilos (Tailwind + PostCSS)

**postcss.config.js**

```js
export default { plugins: { tailwindcss: {}, autoprefixer: {} } }
```

**tailwind.config.js**

```js
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [],
}
```

**src/styles/index.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html, body, #root { height: 100%; }
```

Importar en `main.tsx`:

```ts
import '@/styles/index.css'
```

---

## 8. Buenas prácticas para operar en vivo

- Muestra banners persistentes en modo live (usa `session.slice.ts`).
- Exige confirmaciones dobles en componentes críticos (`OrderTicket`, `StrategyControl`).
- Loguea todo cambio de modo y preferiblemente solicita MFA antes de enviar órdenes reales.
- Sincroniza el modo del frontend con el backend al cargar la app (`GET /settings/account-mode`).

---

## 9. Próximos pasos sugeridos

- Implementar temas oscuros/claro sincronizados con Tailwind.
- Añadir pruebas de componentes con Vitest + Testing Library.
- Integrar paneles avanzados (heatmaps de riesgo, PnL acumulado) reutilizando el mismo store global.
- Automatizar despliegues (Vercel/Netlify) con variables separadas para paper/live.

> Si `npx tailwindcss init -p` falla en Windows, crea estos archivos **a mano** (como arriba).

---

## 10. shadcn/ui

Inicializa una vez:

```bash
npx shadcn@latest init -d
```

Instala componentes base:

```bash
npx shadcn@latest add button card input tabs badge alert dialog toast separator switch label skeleton
```

Los componentes se generan bajo `src/components/ui/*`.

---

## 11. Layout y Sidebar

* Layout principal: `src/app/layout/MainLayout.tsx` usa **CSS Grid**.
* **Sidebar de altura fija (h-screen)** que **no scrollea**.
* **Contenido** (main) es el único que hace `overflow-auto`.
* Colapso/expansión con **Zustand** (`useUI.sidebarCollapsed`) y transición suave.

**Toggle global** desde `Topbar` o el propio `Sidebar`.

---

## 12. API HTTP y WebSocket

**HTTP**: `src/core/api/client.ts`

```ts
import axios from 'axios';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
export const api = axios.create({ baseURL: API_URL, timeout: 20000 });
```

**WebSocket**: `src/core/ws/ws.ts` y `src/core/ws/topicBus.ts` implementan un **cliente WS** y un **bus pub/sub** por tópico. Ejemplo de uso en `features/market`:

```ts
// suscripción a quotes
ws.send({ action: 'subscribe', symbol: 'AAPL' })
// recibir mensajes y emitir en bus: bus.emit(`QUOTE:${symbol}`, payload)
```

---

## 13. Añadir una nueva feature (patrón)

1. Crea la carpeta `src/features/<feature>/` con:

   * `pages/<Feature>Page.tsx`
   * `components/*`
   * `hooks/*`
   * `services/*.api.ts` (HTTP) o `*.gateway.ts` (WS)
2. Agrega la ruta en `src/app/routes.tsx`.
3. Si necesita estado global, crea un slice en `src/core/store/`.

---

## 14. Gráficos

* `src/components/charts/*` contiene wrappers para **Recharts** (Candle/Area/Spark).
* Data esperada: arreglos tipados (`{ time, open, high, low, close, volume }`).
* Puedes reemplazar por **Lightweight-Charts** sin afectar el resto del código (capa de charts está desacoplada).

---

## 15. Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  }
}
```

---

## 16. Troubleshooting rápido

* **Alias `@` no resuelve**: revisa `vite.config.ts` (ESM con `fileURLToPath`) y `tsconfig.app.json` (paths/baseUrl). Reinicia el dev server.
* **`@tailwind` unknown rule** en editor: asegúrate de tener `postcss.config.js` + `tailwind.config.js`, e importar `index.css`. Puede ser sólo warning del editor (instala la extensión *Tailwind CSS IntelliSense*).
* **`npx tailwindcss init` falla en Windows**: crea los archivos manualmente o ejecuta `node node_modules/tailwindcss/lib/cli.js init -p`.
* **Vite “Failed to run dependency scan”**: comprueba rutas reales y alias; borra `.vite` cache: `rm -rf node_modules/.vite` (Windows: eliminar carpeta) y reinicia.

---

## 17. Convenciones

* **Imports absolutos** con `@`.
* Components *puros* y tipados, sin lógica de negocio; usa hooks para efectos.
* Estado global mínimo en **Zustand**; prefiere estado local en features.
* UI consistente con **shadcn/ui**; utilidades de Tailwind para layout/espaciado.
* No mezclar fetch/WS en componentes — usa `core/api` y `core/ws`.

---

## 18. Roadmap inmediato

* Ticket de órdenes (MKT/LMT + **bracket OCO**)
* Tabla de **Posiciones** + PnL
* Suscripción **OHLCV 1m/5m** por WS y velas en Market
* Panel de **Riesgo** (límites, kill-switch)

---

## 19. Créditos

Plantilla y arquitectura preparada para integrarse con **FastAPI + ib_insync** (TWS/IB Gateway). Cualquier duda de wiring con el backend, revisa `API_URL`/`WS_URL` y endpoints disponibles (`/health`, `/accounts`, `/positions`, `/orders`, `/ws/market`).
