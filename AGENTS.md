# AGENTS.md

CLI de clima en Bun + OpenMeteo. Estado actual: funcional, con menú interactivo, ciudades persistidas, ciudad default y unidades °C/°F. `README.md` describe el producto y el diseño del menú.

## Comandos

- `bun install` — dependencias vía `bun.lock` (no usar npm/pnpm ni generar otro lockfile).
- `bun run src/index.ts` (o `bun run start`, `bun run dev` con watch) — ejecutar la CLI.
- `bun run build` — ejecuta `bun test` primero; solo genera `weather.exe` si la suite pasa (Bun agrega `.exe` en Windows).
- `bun run typecheck` — equivale a `bun check`; es la única verificación de tipos configurada.
- `bun test` — suite completa en `test/`, sin red externa ni escritura en la configuración real.
- `bun run test:coverage` — suite con reporte de cobertura.
- Sin linter ni formatter: no agregar configs de herramientas sin pedirlo.
- Release: push de tag `vX.Y.Z` (debe coincidir con `version` de `package.json`) → `.github/workflows/release.yml` construye con `bun run build` en Linux y Windows y adjunta los binarios al release.

## Estructura

- `src/index.ts` — entrypoint; solo arranca `runMenu()`.
- `src/actions/` — acciones del usuario: `getWeather`, `addCity`, `removeCity`, `setDefaultCity`, `listCities`, `toggleUnit`.
- `src/presentation/menu.ts` — opciones del menú, render y loop de selección.
- `src/presentation/output.ts` — mensajes de consola, clima y listado de ciudades.
- `src/presentation/input.ts` — `createPrompt` y validación de índices.
- `src/storage/config.ts` — rutas y lectura/escritura del JSON.
- `src/storage/settingsStorage.ts` — carga/guardado y normalización de la configuración.
- `src/storage/citiesStorage.ts` — búsqueda, alta y baja de ciudades.
- `src/api/client.ts` — `fetchJson` con timeout de 10s.
- `src/api/geocoding.ts` — geocoding de OpenMeteo.
- `src/api/weather.ts` — clima actual de OpenMeteo.
- `src/types/` — `City`, `Settings`, `Weather`, `MenuOption`.
- `src/utils/format.ts` — formateo de ciudad y temperatura.
- `src/utils/constants.ts` — URLs, timeout, medidas del menú y rutas de config.
- `src/utils/colors.ts` — códigos ANSI y detección de soporte (TTY, `NO_COLOR`, `FORCE_COLOR`).
- `test/` — espeja `src/`; usa `bun:test`, helpers en `test/helpers/` y mocks de `fetch`/stdout/config temporal.

## Testing

- `bun test` descubre `test/**/*.test.ts`; no hay runner adicional ni dependencias nuevas.
- La red se mockea con `globalThis.fetch`; nunca se llama a OpenMeteo.
- La persistencia usa un directorio temporal vía `APPDATA`/`XDG_CONFIG_HOME` y se limpia tras cada test.
- `test/presentation/menu.test.ts` levanta la CLI real con `Bun.spawn` y stdin por pipe.
- Los tests de `colors` corren en subprocesos porque el módulo calcula el soporte al importarse.

## Convenciones

- Entrypoint: `package.json` → `module: src/index.ts`.
- `tsconfig.json`: `noEmit`, `verbatimModuleSyntax` (usar `import type`), `noUncheckedIndexedAccess`, `allowImportingTsExtensions` (imports con `.ts` permitidos), `strict`.
- TypeScript es `peerDependencies ^7`; no cambiar a tooling de TS 5.
- Código en inglés; textos de UI, menú, README y comentarios en español.
- Sin dependencias nuevas: entrada con `node:readline` y persistencia con `node:fs/promises`.
- Colores ANSI propios en `src/colors.ts`, sin dependencias. Se desactivan sin TTY o con `NO_COLOR`; `FORCE_COLOR=1` los fuerza.
- No usar `readline/promises`: se cuelga con stdin redirigido. Usar `createPrompt()` de `src/prompt.ts`.

## Persistencia

JSON en `%APPDATA%\weather-cli\config.json` (Windows) o `$XDG_CONFIG_HOME`/`~/.config/weather-cli/config.json` (resto).

```json
{
  "unit": "celsius",
  "defaultCity": "Ottawa",
  "cities": [{ "name": "Ottawa", "country": "Canadá", "latitude": 45.41, "longitude": -75.7 }]
}
```

- `defaultCity` es el nombre de una ciudad de `cities`; si se elimina esa ciudad, vuelve a `null`.
- Si el archivo falta o es inválido, se usan valores por defecto sin romper la ejecución.
- Se guarda completo tras cada cambio. No cambiar formato ni ubicación sin consultar.

## API OpenMeteo (sin API key)

Flujo de dos pasos, en este orden:

1. Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=<ciudad>&count=1&language=es&format=json` → lat/lon
2. Forecast: `https://api.open-meteo.com/v1/forecast?latitude=<lat>&longitude=<lon>&current=temperature_2m&temperature_unit=<celsius|fahrenheit>`

Requiere red en runtime. No hay variables de entorno ni secretos que configurar.

## Pendiente

Nada bloqueante: el binario se genera con `bun run build` solo si pasan los tests y se publica al empujar un tag `vX.Y.Z`.
