# AGENTS.md

CLI de clima en Bun + OpenMeteo. Estado actual: esqueleto de `bun init` (`index.ts` solo imprime un saludo); `README.md` define el producto objetivo y el menú.

## Comandos

- `bun install` — dependencias vía `bun.lock` (no usar npm/pnpm ni generar otro lockfile).
- `bun run index.ts` — ejecutar la CLI.
- `bun run typecheck` — equivale a `bun check`; es la única verificación configurada.
- `bun test` — falla hoy con `0 test files matching ...`. No hay tests ni runner configurado.
- Sin linter, formatter ni CI: no agregar configs de herramientas sin pedirlo.

## Convenciones

- Entrypoint: `package.json` → `module: index.ts`.
- `tsconfig.json`: `noEmit`, `verbatimModuleSyntax` (usar `import type`), `noUncheckedIndexedAccess`, `allowImportingTsExtensions` (imports con `.ts` permitidos), `strict`.
- TypeScript es `peerDependencies ^7`; no cambiar a tooling de TS 5.
- Código en inglés; textos de UI, menú, README y comentarios en español.

## API OpenMeteo (sin API key)

Flujo de dos pasos, en este orden:

1. Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=<ciudad>&count=1&language=es&format=json` → lat/lon
2. Forecast: `https://api.open-meteo.com/v1/forecast?latitude=<lat>&longitude=<lon>&current=temperature_2m`

Requiere red en runtime. No hay variables de entorno ni secretos que configurar.

## Pendiente en README

Ciudad default persistida, lista de ciudades, ajustes de unidad (°C) y empaquetado final como binario ejecutable (`bun build --compile`). La persistencia aún no está decidida: no inventar formato/ubicación sin consultar.
