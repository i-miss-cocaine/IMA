# Plan Maestro IMA — Ciclo 4, parte activa 039
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación de justificaciones y asistencia
**Clasificación:** solapamiento parcial; no alias total.
- **F34-TASK01** es canónico para unificar la presentación/revisión de justificaciones entre USER y ACADEMIC y sincronizar idempotentemente el registro oficial de asistencia.
- **F10-TASK05** conserva requisitos adicionales de ciclo de vida de solicitudes, vinculación a sesiones, permisos y salidas anticipadas, incluida la retirada por adultos autorizados.
- La parte de justificación/sincronización se implementa una sola vez bajo F34-TASK01; los requisitos de salida anticipada y autorización de retiro permanecen como extensión F10-TASK05.
- **Prioridad en conflicto:** F34-TASK01 P0; F10-TASK05 P1. No homogeneizar sin decisión de priorización.
- **Estado:** F34-TASK01 completada en código/CI según evidencia histórica, pero BETA-FUNC-100 pendiente; F10-TASK05 Pendiente. No heredar el cierre a la extensión.

**Fuentes:** F34-TASK01 `Secretaria/Pendientes_legacy/Parte_002.md`, blob `02a0013ff0afa23ab00bdf000e787bd64d8aaf70`; F10-TASK05 `Parte_028.md`, blob `e78c1665426154633275f5c8c724343c39229962`.

---

## F34-TASK01 — Unificar ciclo de vida de justificaciones y sincronización con asistencia
<!-- ID: F34-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md -->
### [x] [F34-TASK01] Unificar ciclo de vida de justificaciones y sincronización con asistencia
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Completada en código/CI; BETA-FUNC-100 pendiente de integración real.
- **Hallazgo de origen:** F34-12, F34-07 y PT-F34-04; dualidad entre user-service y academic-service.
- **Severidad:** Crítica / P0. **Objetivo:** garantizar que toda justificación aprobada actualice el registro oficial de asistencia sin importar el canal de presentación.
- **Acción ejecutable:** unificar el flujo de presentación/revisión o crear una operación interservicio canónica; al aprobar, actualizar `RegistrosAsistencia` con `Justificada=true`, conservar la justificación y el evento de decisión; hacer la operación idempotente y reconciliable.
- **Archivos/módulos:** `backend/user-service/Code.gs` (`submitStudentAbsenceJustification`, `reviewAbsenceJustification`); `backend/academic-service/Code.gs` (`submitAttendanceJustification`, `reviewAttendanceJustification`); `SolicitudesTramites`, `JustificacionesAsistencia`, `RegistrosAsistencia`.
- **Dependencias/riesgos:** F33-Task01/03, AUD-NG-006 (idempotencia), AUD-NG-158 (contexto/ámbito); riesgo de doble aprobación, actualización parcial o marcar justificada una sesión incorrecta.
- **Alcance:** una fuente de verdad y sincronización de estado; no mantener dos flujos que puedan divergir ni sobrescribir correcciones históricas.
- **Criterios de aceptación:** una justificación tiene ID estable y vínculo a alumno/sesión/periodo; aprobación en cualquier interfaz actualiza asistencia; operación idempotente; rechazo/revocación conserva historial; errores generan estado reconciliable; pruebas de ambos canales, duplicados, periodos y concurrencia.
- **Prioridad:** P0. **Estado:** [x] Completada en código/CI; aceptación beta pendiente.
- **Evidencia de cierre:** commits c8fb91e, d47b8e3, a2d59ba, 3e691fd, 7ea4e30, f10213b y 0910e6f. Contrato Node de ambos canales y sintaxis Apps Script/JS PASS en Department Scope run 43727954380; Identity Mapping, Task-Service Security y Department Reference Consumers PASS en runs 43727738102, 43727778249 y 43727778243. BETA-FUNC-100 pendiente: requiere ACADEMIC_SERVICE_URL y el mismo IMA_MIGRATION_HMAC_SECRET en ambos proyectos Apps Script, UrlFetch autorizado y prueba real.
- **Cierre técnico:** ACADEMIC mantiene JustificacionesAsistencia como registro canónico; USER delega alta/revisión mediante sobre HMAC. Se enlazan alumno, fecha, período y sesiones exactas; las decisiones se serializan, registran en historial y se pueden reconciliar. updateRequestStatus y processWorkflowDecision genéricos bloquean este tipo de trámite.

---



---

## F10-TASK05 — Ampliar gestión de justificaciones, permisos y salidas anticipadas
<!-- ID: F10-TASK05 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F10-TASK05] Ampliar la gestión de justificaciones, permisos y salidas anticipadas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.3 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Justificaciones y salidas)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `js/secretary.js` / `js/teacher.js`
- **Dependencias Expuestas:** JustificacionesAsistencia, SalidasAnticipadas
- **Descripción del Alcance:**
  Establecer el ciclo de vida completo de solicitudes (Borrador, Presentada, Pendiente, Requiere información, Aprobada, Rechazada, Cancelada), vincular solicitudes con sesiones afectadas y registrar retiradas de alumnos por adultos autorizados.
- **Criterios de Aceptación:**
  - Las justificaciones y salidas aplican transiciones de estado estrictas y actualizan dinámicamente la asistencia.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 364-378; clave F10-Task07; asignación única: Secretaria -->

---



## Criterios que no deben perderse
- Una justificación tiene ID estable y vínculo a alumno/sesión/período; aprobación actualiza asistencia idempotentemente.
- Rechazo/revocación conserva historial y errores quedan reconciliables.
- Las salidas anticipadas se autorizan por adulto vinculado, con fecha/hora, responsable de retiro y estado; no se confunden con una justificación de ausencia.
- Las sesiones afectadas se vinculan explícitamente; no marcar como justificada una sesión incorrecta.
- Pruebas de ambos canales, duplicados, períodos, concurrencia, retiro por adulto y autorización familiar.
