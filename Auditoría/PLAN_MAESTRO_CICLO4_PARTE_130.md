# Plan Maestro IMA — Ciclo 4, parte 130

**Fecha:** 2026-12-14  
**Sesión:** IMA-RESTART-20261214-001  
**Tarea atómica:** TASK-153-ROLE-002  
**Criterio matriz:** TASK-153 / criterio 6 — roles y ámbitos globales  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**HEAD de entrada:** ec1a35421d00ac20046b98c1aae648c89bd5ba0f  
**Commit funcional:** 0603a867e0f0888df20455f9b8bb03697a6cec86  
**Commit contrato:** 2185d3db47e326e17ddfb031c7fee17dae2defaf

## 1. Objetivo

Evitar volver a leer y resolver el catálogo de responsabilidades internas para cada asignación del mismo rol durante una consulta.

## 2. Hallazgo

_getInternalRoleAssignmentsData_ llamaba resolveActiveInternalResponsibility_ por cada asignación del esquema actual. Ese helper vuelve a leer CatalogoRolesInternos y resuelve el mismo ID aunque varias asignaciones correspondan a la misma responsabilidad. Para A asignaciones y R responsabilidades distintas, se repetían lecturas completas de catálogo hasta A veces.

## 3. Implementación

Archivo: backend/user-service/Code.gs

- Se agrega responsibilityCache local por invocación.
- La clave incluye ResponsibilityID y modo ACTIVE/HISTORY para no mezclar las reglas de inclusión de inactivos.
- Se usa hasOwnProperty para distinguir una resolución cacheada null de una clave no calculada.
- resolveActiveInternalResponsibility_ se ejecuta una sola vez por combinación de ID/modo durante la consulta.
- No se comparte caché entre requests ni se modifica el helper común, sus reglas de esquema, unicidad, estado o responsabilidad institucional.
- No se altera el filtrado departamental/académico ni la representación del resultado.

Archivo de contrato: tests/contracts/user-internal-role-assignments-legacy-read.contract.test.js

- Se exige caché local, clave compuesta, detección de propiedad y lookup cacheado.
- Se mantiene la cobertura estática de lectura única del directorio legacy.

## 4. Revisión estática

- Sintaxis visible: revisados delimitadores, claves y acceso a caché; no se ejecutó parser.
- Integridad: cambio limitado al consumidor de asignaciones y contrato focalizado.
- Equivalencia: cada combinación de ID y modo invoca el mismo helper con los mismos argumentos; null también queda cacheado y sigue excluyendo asignaciones vigentes sin responsabilidad activa.
- Seguridad: no se cambia tenant, autorización, identidad, membresía, scope, ni validación de responsabilidad.
- Concurrencia: caché local a la solicitud; sin estado global ni persistencia.
- Rendimiento: llamadas a resolveActiveInternalResponsibility_ pasan de hasta A a R combinaciones únicas de responsabilidad/modo; reduce lecturas repetidas de catálogo.
- Regresión focalizada: revisados schema current/legacy, includeInactive, IDs únicos, responsabilidades inactivas y filtros de departamento/área.

**Resultado:** STATIC_REVIEW_PASS para el cambio focalizado.  
**Runtime:** RUNTIME_NOT_RUN; no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions.  
**Beta:** PENDIENTE_BETA, separada y no bloqueante.

## 5. Cierre

**TASK-153-ROLE-002: COMPLETADA** en este ciclo conforme a NDASC 1.15. No queda abierta esperando ejecución, despliegue o verificación visual.

La comprobación de equivalencia y conteo de lecturas de CatalogoRolesInternos queda en BETA-153-ROLE-002, en legacy/beta_test/Parte_013.txt. Beta no reabre ni bloquea la tarea.

El frente macro TASK-153 continúa por las demás brechas pendientes de criterios 3 y 6.

## 6. Continuidad

Continuar con la siguiente brecha verificable de roles/permisos globales, sin reducir comprobaciones de identidad, institución o ámbito.
