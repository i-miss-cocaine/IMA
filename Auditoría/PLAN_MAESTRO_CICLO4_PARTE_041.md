# Plan Maestro IMA — Ciclo 4, parte activa 041
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación de identidad, RBAC y ABAC — mapa de tareas canónicas

La revisión de `Otros/Original_legacy/Parte_001.md`–`Parte_030.md` confirma que los hallazgos de seguridad se distribuyen entre tareas existentes del Plan Maestro. No se deben fusionar todas bajo TASK-153: TASK-636, TASK-501, TASK-502 y TASK-496 tienen ámbitos explícitos distintos.

| ID canónico | Hallazgo/ID relacionado | Clasificación y alcance |
|---|---|---|
| TASK-636 | F8-TASK01; TAREA-F4-P0-01 (parcial) | Identidad/propiedad y bypasses de autorización en endpoints/allowlists; la unificación arquitectónica de cinco servicios se distribuye también en TASK-502. |
| TASK-636 | TASK-645 / AUD-NG-289 | Relacionado, no alias: eliminar fallback `payload.authRole` en Developer Service y exigir sesión firmada. |
| TASK-502 | AUD-NG-222 | Mismo entregable ABAC contextual común y fail-closed en cinco servicios; AUD-NG-222 es origen/alias del TASK-502 ya vigente. |
| TASK-502 | F21-TASK02 | Subrequisito de transporte: padres solo ven representados; conductor solo su ruta; GPS no público. |
| TASK-501 | AUD-NG-221 | Matriz dinámica de permisos por rol/servicio/acción/ámbito. |
| TASK-501 | F40-TASK03 | Subrequisito: rol Auditor segregado read-only; sin CRUD, aprobación, configuración ni eliminación. |
| TASK-496 | AUD-NG-217 | Validación contextual y ámbito docente. |
| TASK-153 | AUD-NG-140, AUD-NG-122/123/124/125, TASK-085 | Se mantiene como tarea global distinta para secure streams, documentos y flujos de autoservicio/ownership que ya se mapearon en parte 012. |
| TASK-346 | AUD-NG-230 | Relación por revisión de privilegios obsoletos; cotejar alcance y evidencia antes de implementar ambos en paralelo. |

## Dependencias y límites preservados
- **AUD-NG-005:** revocación inmediata/coherente del estado de cuenta en todos los servicios; dependencia para bloqueo/estado de cuenta, no duplicado de TASK-636/TASK-497.
- **AUD-NG-160:** revalidar rol vigente o invalidar tokens tras cambios de privilegios; la parte histórica 007 informa cierre de código, pero BETA-FUNC-124 sigue pendiente. No reimplementar sin revalidación.
- **AUD-NG-219:** alcance, autoridad y trazabilidad de delegaciones de seguridad; conserva criterio propio.
- **AUD-NG-225:** integridad referencial y vigencia efectiva de responsabilidades; conserva criterio propio.
- **TASK-645:** autenticación Developer y rechazo de `authRole` del cliente; no se considera alias de TASK-636 porque su ámbito de servicio y pruebas son específicos.
- **TAREA-F4-P0-01:** no crear un único servicio de autorización que elimine el ámbito de cada tarea: sus criterios se distribuyen entre TASK-636 (identidad/propiedad/bypasses), TASK-502 (ABAC común) y TASK-501 (matriz de permisos).
- TASK-153 no absorbe TASK-636/501/502/496; sus criterios de documentos/autoservicio siguen separados.

## Fuentes
- TASK-636/TASK-645/F8-TASK01: `Otros/Original_legacy/Parte_021.md`, blob `0782e265ee6c3387fa3f67ac75a05851ebdde708`; F8-TASK01 en Parte_009, blob `a7e7283bde1b4e23b838a808172eca1bde263f77`.
- AUD-NG-222/TASK-502: `Otros/Original_legacy/Parte_025.md`, blob `bff1db385d1510478941e4069e77eeebeabd1951`; Plan Maestro activo partes 004/007/008.
- F21-TASK02: `Otros/Original_legacy/Parte_002.md`, blob `ef61ea91d2f3c8ffd611f4846b460684a2c19695`.
- F40-TASK03: `Otros/Original_legacy/Parte_008.md`, blob `e213a3ee9b7a5651044e6156b233a23a5c2162c8`.
- AUD-NG-005/AUD-NG-160/AUD-NG-219/AUD-NG-225: `Otros/Original_legacy/Parte_022.md`–`Parte_025.md`, inventario C4-003 parte 1.

## Estado
No se declara cierre nuevo. TASK-501 tiene evidencia histórica de código con beta pendiente; TASK-502 continúa en ejecución; TASK-636 continúa en ejecución; TASK-496 conserva su estado previo. Node.js/CLI y Actions no se ejecutaron en esta reconciliación documental.
