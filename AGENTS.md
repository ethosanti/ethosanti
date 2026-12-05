# AGENTS.md

CLI de clima en Bun + OpenMeteo. Estado actual: funcional, con menú interactivo, ciudades persistidas, ciudad default y unidades °C/°F. `README.md` describe el producto y el diseño del menú.

## Comandos

- `bun install` — dependencias vía `bun.lock` (no usar npm/pnpm ni generar otro lockfile).
- `bun run index.ts` (o `bun run start`, `bun run dev` con watch) — ejecutar la CLI.
- `bun run build` — binario `weather.exe` en la raíz (Bun agrega `.exe` en Windows).
- `bun run typecheck` — equivale a `bun check`; es la única verificación configurada.
- `bun test` — falla hoy con `0 test files matching ...`. No hay tests ni runner configurado.
- Sin linter, formatter ni CI: no agregar configs de herramientas sin pedirlo.

## Estructura

- `index.ts` — entrypoint; solo arranca `runMenu()`.
- `src/menu.ts` — loop del menú y acciones (mostrar, agregar, eliminar, default, unidad).
- `src/weather.ts` — cliente OpenMeteo (`geocode`, `getTemperature`), timeout de 10s.
- `src/storage.ts` — carga/guardado de la configuración y normalización del JSON.
- `src/format.ts` — caja ASCII, menú, listado de ciudades y formateo de temperatura.
- `src/colors.ts` — códigos ANSI y detección de soporte (TTY, `NO_COLOR`, `FORCE_COLOR`).
- `src/prompt.ts` — lectura de líneas sobre el iterador async de `readline`.
- `src/types.ts` — tipos compartidos y formas mínimas de las respuestas de OpenMeteo.

## Convenciones

- Entrypoint: `package.json` → `module: index.ts`.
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

Nada bloqueante: el binario ya se genera con `bun run build`. Sin tests ni CI.
