# Plan Maestro IMA — Ciclo 4, parte 131

**Fecha:** 2026-12-14  
**Sesión:** IMA-RESTART-20261214-001  
**Tarea atómica:** TASK-153-RBAC-001  
**Criterio matriz:** TASK-153 / criterio 6 — roles y permisos globales  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**HEAD de entrada:** 8d8cb5826f9711c3f5dade2dafff832204f911e3  
**Commit funcional:** 2220f782d135036e8fd800f2a476ca6a1907a45a  
**Commit contrato:** 8d6d18c2dd83f7ee675085f67d31971e76de4d05

## 1. Objetivo

Reducir las lecturas repetidas de MatrizPermisosRoles al validar las membresías RBAC de un usuario.

## 2. Hallazgo

getUserRoleMembershipState_ validaba cada fila candidata llamando isConfiguredRbacRole_. Para roles dinámicos no incluidos en ROLE_PERMISSIONS, el helper volvía a consultar MatrizPermisosRoles y recorrerla. Varias membresías del usuario podían provocar lecturas completas repetidas de la misma matriz dentro de una sola consulta.

## 3. Implementación

Archivo: backend/user-service/Code.gs

- Se construye permissionMatrixRoleSet de forma lazy, solo cuando una fila válida requiere verificar un rol dinámico.
- MatrizPermisosRoles se lee como máximo una vez por invocación.
- El set indexa la primera columna normalizada con trim, reproduciendo la búsqueda del helper.
- ROLE_PERMISSIONS conserva prioridad y sus roles se aceptan sin leer la matriz.
- configuredRoleCache evita repetir la decisión por rol dentro de la misma consulta.
- Se conserva el filtro previo de membresía, institución, ID único, estado y fechas; no se alteran resultados ni el tratamiento de roles no configurados.

Archivo de contrato: tests/contracts/user-role-membership-matrix-read.contract.test.js

- Exige carga lazy, lectura única, índice por ID y prioridad de ROLE_PERMISSIONS.
- Evita la reintroducción de llamadas por fila a isConfiguredRbacRole_.

## 4. Revisión estática

- Sintaxis visible: revisados bloques, scope de variables y condiciones; no se ejecutó parser.
- Integridad: cambio acotado a getUserRoleMembershipState_ y contrato nuevo.
- Equivalencia: la decisión sigue siendo true para claves propias de ROLE_PERMISSIONS o para roles presentes en primera columna de la matriz; roles ausentes continúan rechazados.
- Seguridad: no se amplía catálogo, permiso ni acceso; se mantiene tenant, unicidad de MembershipID, vigencia y estado activo.
- Concurrencia: sets locales a la solicitud, sin caché global.
- Rendimiento: la lectura de matriz pasa de hasta una por membresía dinámica a como máximo una por consulta; el resto son lookups O(1).
- Regresión focalizada: revisados isConfiguredRbacRole_, ROLE_PERMISSIONS, matriz vacía/ausente y normalización de RoleID.

**Resultado:** STATIC_REVIEW_PASS para el cambio focalizado.  
**Runtime:** RUNTIME_NOT_RUN; no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions.  
**Beta:** PENDIENTE_BETA, separada y no bloqueante.

## 5. Cierre

**TASK-153-RBAC-001: COMPLETADA** en este ciclo conforme a NDASC 1.15. No queda abierta esperando ejecución, despliegue o verificación visual.

La prueba en Apps Script con varias membresías dinámicas y matriz vacía/ausente queda en BETA-153-RBAC-001, en legacy/beta_test/Parte_014.txt. Beta no reabre ni bloquea la tarea.

El frente macro TASK-153 continúa por otras brechas pendientes de criterios 3 y 6.

## 6. Continuidad

Continuar revisando consumidores globales de membresías y permisos; conservar todos los controles de identidad, institución y ámbito.
