# Plan Maestro IMA — Ciclo 4, parte 127

**Fecha:** 2026-12-14  
**Sesión:** IMA-RESTART-20261214-001  
**Tarea atómica:** TASK-153-OMNI-001  
**Criterio matriz:** TASK-153 / criterio 3 — búsquedas y listados  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**HEAD de entrada:** 81b5c144bafe91833a0c949ab4a2f91b04d71731  
**Commit funcional:** 80d2cf2ce8d6f5987f9509e98ddd54565f441a00  
**Commit contrato:** 38f224f084a19a56429a133819956eab58809599

## 1. Objetivo

Reducir el costo de búsqueda de perfiles en searchGlobalOmnibox sin modificar resultados, filtros, permisos ni aislamiento institucional.

## 2. Hallazgo

Dentro del recorrido de expedientes, cada expediente ejecutaba uData.find(...) sobre toda la tabla Usuarios para localizar su perfil. Para E expedientes y U usuarios, esa parte del flujo podía recorrer hasta O(E × U) filas, repitiendo búsquedas sobre los mismos usuarios.

## 3. Implementación

Archivo: backend/user-service/Code.gs

- Después de calcular userIdCounts, se construye uniqueUserById en una sola pasada sobre uData.
- Solo se indexan IDs con exactamente una fila, conservando el requisito de unicidad.
- El recorrido de expedientes obtiene el perfil por acceso directo uniqueUserById[studentUserId].
- Se elimina el uData.find por expediente.
- La complejidad de esa búsqueda pasa de O(E × U) a O(U + E), con memoria O(U).

Archivo de contrato: tests/contracts/user-global-omnibox-search-scope.contract.test.js

- Añadida aserción estática para exigir la construcción del índice de IDs únicos y evitar que se reintroduzca uData.find.

## 4. Revisión estática

- Sintaxis visible: bloques, llaves, paréntesis y expresiones nuevas revisadas; no se ejecutó parser.
- Integridad: cambios limitados al índice local y su lookup; no se eliminó código ajeno.
- Equivalencia: IDs duplicados no se indexan; el flujo ya rechazaba expedientes cuyo UserID no fuera único. IDs ausentes siguen sin producir perfil.
- Permisos/ownership: no se cambian gates, scope, ownership, filtros, enmascaramiento ni orden de resultados.
- Concurrencia: el índice es local e inmutable durante una llamada; no introduce estado compartido ni locks.
- Rendimiento: evita recorridos lineales repetidos por expediente; no añade llamadas al servidor ni lecturas de hojas.
- Regresión focalizada: inspeccionados los bloques de conteo, propiedad de expediente, lookup de usuario y contrato de omnibox.

**Resultado:** STATIC_REVIEW_PASS para TASK-153-OMNI-001.  
**Runtime:** RUNTIME_NOT_RUN; no se ejecutaron Node.js, npm/npx, CLI ni Actions.  
**Beta:** no bloquea el cierre; cualquier medición real con dataset desplegado se registra separadamente.

## 5. Cierre

TASK-153-OMNI-001: COMPLETADA en este ciclo. La tarea no queda abierta esperando ejecución, despliegue o verificación visual.

El frente macro TASK-153 sigue activo por las demás brechas de los criterios 3 y 6.

## 6. Siguiente tarea

Continuar con la siguiente brecha verificable de búsquedas/listados o matriz de roles globales. Priorizar reducción de viajes de red y procesamiento repetido; no esperar beta.
