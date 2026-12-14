# Plan Maestro IMA — Ciclo 4, parte 128

**Fecha:** 2026-12-14  
**Sesión:** IMA-RESTART-20261214-001  
**Tarea atómica:** TASK-153-GTOP-001  
**Criterio matriz:** TASK-153 / criterio 3 — búsquedas y listados globales  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**HEAD de entrada:** 3fe106aa9ed601c6abd827313d8a0d463f91a24c  
**Commit funcional:** 3906a2afd7aa9582936cd0ca8a9d54eed4d92c9a  
**Commit contrato:** c9786d2b403cca27bed3ce7b1092ac43e26b2970

## 1. Objetivo

Eliminar el recorrido completo repetido de Logros al calcular el XP individual de cada estudiante en getGlobalTop, conservando el resultado y el aislamiento de datos.

## 2. Hallazgo

Después de limitar Logros a estudiantes activos autorizados y a la institución correspondiente, el ranking calculaba el XP de cada usuario con logRows.filter(...).reduce(...). Para U usuarios y L registros, el cálculo podía repetir el recorrido hasta O(U × L).

## 3. Implementación

Archivo: backend/user-service/Code.gs

- Se crea userXPById como mapa local sin prototipo.
- Durante la única pasada existente de logRows, y después del filtro targetGame, se suma row[8] por UserID.
- El constructor del ranking consulta userXPById[userId] en tiempo constante.
- Se mantiene parseFloat(row[8]) || 0, el filtro normalizado del juego, el conjunto logRows previamente limitado por estudiantes activos e InstitutionID, y el comportamiento para usuarios sin XP (0).
- No se añaden lecturas de hojas, llamadas de servidor, permisos, scope ni estado compartido.

Archivo de contrato: tests/contracts/user-global-leaderboard-scope.contract.test.js

- Se incorpora cobertura fuente para XP de dos usuarios.
- Se exige acumulación userXPById durante el recorrido y lookup directo.
- Se impide reintroducir logRows.filter dentro del cálculo del ranking.

## 4. Revisión estática

- Sintaxis visible: revisados los bloques y expresiones modificados; no se ejecutó parser.
- Integridad: cambios limitados a acumulación de XP y contrato correspondiente.
- Equivalencia: la acumulación usa exactamente las filas ya filtradas por institución/estudiante activo y el mismo targetGame; mantiene la conversión numérica y suma de valores.
- Scope/seguridad: no se altera autorización, resolución departamental, identidad, institución, lista de estudiantes ni columnas de datos.
- Concurrencia: mapa local por invocación, sin caché ni estado mutable compartido.
- Rendimiento: se elimina un recorrido de logRows por usuario; el agregado pasa a O(L + U), sin lecturas adicionales.
- Regresión focalizada: se revisaron ranking departamental/institucional, filtros de juego, XP, promedios y contrato estático.

**Resultado:** STATIC_REVIEW_PASS para el cambio focalizado.  
**Runtime:** RUNTIME_NOT_RUN; no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions.  
**Beta:** PENDIENTE_BETA, separada y no bloqueante.

## 5. Cierre

**TASK-153-GTOP-001: COMPLETADA** en este ciclo conforme a NDASC 1.15. No queda abierta esperando ejecución, despliegue o verificación visual.

La medición con dataset desplegado y comparación de resultados queda en BETA-153-GTOP-001, en legacy/beta_test/Parte_011.txt. La beta no reabre ni bloquea la tarea de código.

El frente macro TASK-153 continúa en curso por las demás brechas pendientes de criterios 3 y 6.

## 6. Continuidad

Continuar con la siguiente brecha demostrable de listados/roles globales. No alterar gates de autorización ni alcance institucional sin prueba de equivalencia.
