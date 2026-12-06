# Plan Maestro IMA — Ciclo 4, parte activa 077
**Tarea matriz:** C4-002 / TASK-153 · **Criterios:** 2, 3 y 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Aislar por institución las tablas de gamificación y sus lectores/escritores.

## Investigación comparativa
- Kahoot! vincula reportes y precisión por pregunta al anfitrión y participantes de una sesión: https://support.kahoot.com/hc/en-us/articles/115016109728-How-to-find-endgame-reports-in-the-mobile-app
- Wayground calcula precisión de clase a partir de intentos de esa clase y permite filtrar por escuela/clase: https://help.wayground.com/support/solutions/articles/158000404051-understand-how-accuracy-is-measured-on-wayground

## Implementación
- Se agregó `InstitutionID` a `Logros`, `LearningProfile` y `GameLeaderboards`, preservando columnas anteriores.
- Los helpers tenant-scoped migran headers legacy bajo lock y fallan cerrados ante esquemas inesperados.
- `saveGameResult`, `updateLearningProfile` y `updateLeaderboard` escriben el tenant; `getGameStats`, `getGlobalTop` y `getLearningProfile` filtran por institución.
- Se revalidan sesión/permiso bajo lock; el scope de Administrador se completa con actor e institución configurada para los lectores de directorio.

## Verificación y límites
- PASS estático: columnas y filtros tenant revisados.
- BLOCKED: beta manual multi-tenant y migración de hojas legacy.
- NOT RUN: suites generales Node.js/CLI/GitHub Actions conforme a NDASC 1.12 §2.3.
- TASK-153 permanece EN EJECUCIÓN.
