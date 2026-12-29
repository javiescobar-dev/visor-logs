# Visor de Logs GM (TrinityCore)

Visor web **local-first** para auditar logs de Game Masters de un servidor privado de WoW (formato TrinityCore). Todo se procesa en el navegador: **ningún dato sale del equipo del usuario**.

- **Fase 1 (actual):** visor 100% frontend. Arrastrar `.log`, verlos limpios, filtrar, clasificar por perfiles.
- **Fase 2 (TFM):** módulo dentro de un portal interno de gestión de staff. Por eso la lógica de negocio debe poder reutilizarse sin React ni navegador.

## Reglas de mentoría (OBLIGATORIAS)

El desarrollador viene de C++, lógica de videojuegos y desarrollo móvil. Está aprendiendo TypeScript, Clean Architecture, TDD y POM, pero no tiene experiencia real en desarrollo web.

1. **Iteraciones pequeñas.** Nunca generar el proyecto entero ni bloques gigantes de código. Un paso cada vez.
2. **Explicar el "por qué".** Cada decisión de arquitectura, de React o del ecosistema web se justifica. Cuando ayude, usar analogías con C++ / motores de juego.
3. **Proponer → esperar → revisar.** Proponer el siguiente paso, esperar confirmación o el código del desarrollador, y revisarlo juntos antes de avanzar.
4. **TDD real** en dominio y aplicación: primero el test en rojo, luego el mínimo código en verde, luego refactor.
5. Preferir que el desarrollador escriba el código; Claude guía, revisa y corrige. Solo escribir código directamente cuando se pida o sea boilerplate de configuración.

## Stack

- **Core:** Vite + React + TypeScript (`strict: true`).
- **Estilos:** Tailwind CSS. Tema oscuro descansado (Slate/Zinc/Catppuccin). **Prohibido el negro puro `#000000`.** Etiquetas en colores pastel suaves.
- **Testing:** Vitest (TDD en `domain` y `application`).
- **Rendimiento:** `@tanstack/react-virtual` para listas de decenas de miles de líneas.
- **Persistencia Fase 1:** solo el tema elegido, en `localStorage` y detrás de una interfaz (`ThemeStore`). Los logs y los perfiles no se guardan.

## Arquitectura (Clean Architecture)

```
src/
├── domain/          # Entidades, Value Objects, interfaces de repositorios
├── application/     # Casos de uso puros (TDD)
├── infrastructure/  # Implementaciones concretas (localStorage, lectura de ficheros)
└── ui/              # React: componentes, hooks, vistas
```

### Regla de dependencia (estricta)

Las dependencias solo apuntan **hacia dentro**:

```
ui ──► application ──► domain
infrastructure ──► application / domain
```

- `domain/` **no importa nada** de las otras capas. Cero React, cero DOM, cero `window`, cero `localStorage`, cero `File`.
- `application/` solo importa de `domain/`. Recibe dependencias (repositorios) por **inyección** a través de interfaces definidas en `domain/` o en la propia `application/`.
- `infrastructure/` implementa las interfaces de `domain/` o `application/` (p. ej. `LocalStorageThemeStore implements ThemeStore`).
- `ui/` consume casos de uso y pinta datos. **Nada de lógica de negocio en componentes** (ni parseo, ni clasificación, ni agrupación).
- El "cableado" (qué implementación concreta se inyecta) se hace en un único punto de composición en `ui/` (composition root).

### Piezas previstas

- **Dominio:** `LogEntry`, `GmProfile`, `AuditSummary`, Value Objects asociados, `KNOWN_COMMANDS` (lista de comandos de TrinityCore 3.3.5).
- **Aplicación:**
  - `ParseLogFileUseCase`: texto plano → `LogEntry[]`.
  - `ApplyProfileRulesUseCase`: clasifica cada entrada como `noise | normal | highlight | alert` según el perfil activo.
  - `GroupLogEntriesUseCase` (Fase 1.5): fusiona `ticket response append <id>` consecutivos y agrupa ráfagas repetitivas (`morph`, `aura`/`unaura`...).
- **Infraestructura:** `LocalStorageThemeStore`.

### Decisión: perfiles sin editor en la Fase 1

Los perfiles viven en `src/application/defaultProfiles.ts` y van dentro de la web. **No se copian al navegador ni hay editor**: así todos auditan con las mismas reglas y un cambio llega a todos al publicar. En la Fase 2, con servidor, se valorará editarlos desde el portal (el `ProfileRepository` anterior está en el historial de git).

## Formato de log

```
2025-03-03_19:49:26 INFO  [commands.gm] Command: ticket list [Player: Erkling (GUID Full: 0x000000000010856d Type: Player Low: 1082733) (Account: 589456) X: -8955.531250 Y: -201.840179 Z: 79.100029 Map: 0 (Eastern Kingdoms) Area: 9 (Valle de Villanorte) Zone: Bosque de Elwynn Selected:  (GUID Full: 0x0000000000000000 Type: None Low: 0)]
2025-08-06_19:48:20 INFO  [commands.gm] Command: die [Player: Srlau (GUID Full: 0x000000000011a151 Type: Player Low: 1155409) (Account: 600839) X: -4724.000000 Y: -4338.534668 Z: 338.884521 Map: 0 (Eastern Kingdoms) Area: 38 (Loch Modan) Zone: Unknown Selected: Electro-cerdo (GUID Full: 0xf1300186ae04991d Type: Creature Entry: 100014  Low: 301341)]
```

`Selected` puede ser Player, Creature (con `Entry`), Pet, o vacío con `Type: None`. Los nombres de zona/área pueden contener espacios y caracteres no ASCII. El parser debe tolerar líneas malformadas sin romper.

## Requisitos funcionales del MVP

- Drag & Drop de uno o varios `.log` (en memoria, sin subir nada).
- Tabla: Fecha/Hora | GM | Comando (badge) | Argumentos | Objetivo (Selected) | Mapa/Área. GUIDs, Account y X/Y/Z ocultos; visibles al expandir la fila.
- Perfiles predefinidos (Asistencia, Eventos, Tester y Administración): comandos de ruido, comandos comunes, comandos sensibles. Alerta = comando fuera de comunes o marcado como sensible.
- Buscador instantáneo (texto, jugador, comando, rango de fechas) y cabecera con métricas (total líneas, comandos únicos, contador clicable de alertas).
- Los GMs pueden escribir comandos abreviados (`go cre` = `go creature`). El log guarda el texto tal cual; la resolución al comando canónico es responsabilidad separada del parseo.

### Layout de la UI (Dashboard analítico, 3 columnas)

Tema oscuro suave (`bg-slate-950` / `bg-slate-900`).

- **Izquierda:** sidebar colapsable con la navegación (Auditoría), la lista de GMs por cuenta y el selector de tema.
- **Centro:** barra superior con buscador, filtros, selector de perfil y contador de alertas; debajo, tabla virtualizada limpia (Fecha, GM, Acción/Comando, Resultado rápido con badge de color).
- **Derecha:** panel fijo "Detalles del Evento" con la fila seleccionada: GM + Cuenta, Ubicación/Coordenadas, Datos del Objetivo y bloque monospace con la línea de log original + botón de copiar.

## Plan de trabajo (de dentro hacia fuera)

1. Inicialización (Vite + React + TS + Tailwind + Vitest), Git y estructura de carpetas.
2. TDD: `LogEntry` + `ParseLogFileUseCase`.
3. TDD: `GmProfile` + `ApplyProfileRulesUseCase`.
4. Infraestructura: `LocalStorageThemeStore`.
5. UI: Drag & Drop, tabla virtualizada, filtros, temas.

## Convenciones

- Código e identificadores en inglés; comentarios y documentación pueden ir en español.
- Tests junto al código: `Foo.ts` + `Foo.test.ts`.
- Sin `any`. Preferir tipos explícitos en las fronteras entre capas.
- Commits pequeños y descriptivos, uno por paso lógico.
