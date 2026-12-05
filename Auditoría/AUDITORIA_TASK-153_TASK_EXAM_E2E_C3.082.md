# Auditoría — TASK-153 — Aislamiento E2E TASK/EXAM C3.082

**Sesión:** IMA-ITER-20261205-002  
**Fecha:** 2026-12-05  
**Rama:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada:** `cb9a2c8e81574de8b0b0a1e1a83de4bdebdb0fac`  
**Checkpoint previo:** C3.081 — ciclo E2E de referencias ACADEMIC/ACCOUNTING.

## Requisito original y alcance

TASK-153 P0 exige aislamiento departamental estricto: no confiar en identificadores/departamento del cliente; derivar identidad y ámbitos desde sesión verificada; resolver ownership único dentro de la institución; comprobarlo en consultas y mutaciones; y denegar sin filtrar información recursos de otros departamentos. La matriz `Auditoría/MATRIZ_ACEPTACION_TASK-153_C3.080.md` identifica como siguiente brecha E2E la manipulación de IDs cruzados en TASK/EXAM.

C3.082 cubre el criterio 1 en TASK y EXAM, comenzando por lectura de tareas/exámenes y operaciones mutantes relevantes, con datos aislados de dos departamentos y dos instituciones.

## Evidencia inspeccionada

- `tests/contracts/task-service-delegated-student-scope.contract.test.js` prueba directamente derivación del ámbito estudiantil, ownership y rechazo de identificadores ambiguos, pero no atraviesa el `doPost` real.
- `tests/contracts/exam-resource-ownership-scope.contract.test.js` prueba ownership, estudiantes, tutores, roster y ámbitos de EXAM en funciones aisladas, pero no recorre el endpoint público completo.
- `tests/e2e/departmental-isolation-dispatch.e2e.test.js` ejecuta `doPost`, pero para TASK/EXAM solo simula la denegación del gate; no invoca sus handlers de dominio.
- TASK `getStudentTasks` deriva el target desde el actor autenticado para rol estudiante y usa `getTaskServiceStudentDepartmentScope_` más ownership de tarea. `updateTask`/`deleteTask` llaman a `assertTaskServiceTeacherCanManageTask`, que verifica ownership y asignación docente.
- EXAM `getStudentExams` atraviesa `withAuthorizedExamRead_`, `getAuthorizedExamReadContext_`, `getExamReadContext_`, derivación de scope del estudiante y `assertExamResourceOwnershipForScope_`. El roster de calificaciones filtra estudiantes por ownership institucional/departamental.
- El gate de autenticación es una frontera de confianza; las pruebas pueden fijar identidad autenticada y permiso de endpoint, pero no sustituir las funciones productivas de derivación de scope, ownership, resolución de recurso o decisión de acceso.

## Hallazgos accionables

1. Falta evidencia E2E de dominio a través de los routers reales para TASK y EXAM.
2. Debe comprobarse que un estudiante no puede cambiar `studentId`/`userId` para obtener tareas o exámenes de otro estudiante.
3. Debe comprobarse que personal de DEP-A no puede consultar o mutar recursos propiedad de DEP-B, aunque envíe IDs y departamentos de cliente manipulados.
4. Deben cubrirse ownership ausente, duplicado, inactivo y de otra institución, además de respuestas sin datos del recurso.
5. Las pruebas actuales no bastan para concluir que el aislamiento está completo; si el E2E revela una falla productiva, corregirla en el helper/handler exacto y añadir regresión focalizada.
6. No se identificó razón para cambiar esquemas, permisos o roles; no deben relajarse guards ni agregar autorización interservicio.

## Decisión

Implementar suite E2E TASK/EXAM que componga los `doPost` reales con handlers y helpers productivos de lectura/mutación, usando fixtures de Spreadsheet aislados. Probar actores estudiante y docente/administrativo, dos departamentos y tenants, IDs falsificados, ownership ambiguo/no activo y no filtración. Solo modificar producción si la prueba demuestra una brecha reproducible.

## Límites

La autenticación criptográfica/token real y Apps Script desplegado no se simulan como aceptación beta. Se fija el actor ya autenticado en la frontera de test; la autorización contextual de dominio, scope y ownership debe ejecutarse con funciones reales. No se harán llamadas a datos productivos, USER ni servicios externos.
