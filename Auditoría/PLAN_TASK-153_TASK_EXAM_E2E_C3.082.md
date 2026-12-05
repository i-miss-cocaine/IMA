# Plan de implementación — TASK-153 — Aislamiento E2E TASK/EXAM C3.082

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_TASK_EXAM_E2E_C3.082.md`  
**Rama exclusiva:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada:** `cb9a2c8e81574de8b0b0a1e1a83de4bdebdb0fac`

## Objetivo

Cerrar la brecha de evidencia E2E para el criterio original de TASK-153 sobre manipulación de IDs y aislamiento departamental en TASK y EXAM, manteniendo la lógica productiva y los requisitos originales.

## Implementación

1. Añadir `tests/e2e/task-exam-departmental-isolation.e2e.test.js`.
2. Cargar el `doPost` real y handlers reales de lectura de TASK y EXAM; usar funciones reales de derivación de identidad de dominio, scope del estudiante, ownership y filtros de resultados.
3. Probar estudiante autenticado con `studentId`/`userId` de otra persona: la respuesta debe corresponder solo al actor o denegar, nunca revelar recursos ajenos.
4. Probar docente de DEP-A que solicita estudiante/recurso de DEP-B y falsifica `departmentId`: denegar sin devolver títulos, IDs de entrega, notas ni otros datos del recurso.
5. Probar ownership válido en mismo departamento, otro departamento, otro tenant, ausente, duplicado e inactivo.
6. Para TASK, cubrir mutaciones de tarea con ID ajeno mediante `updateTask`/`deleteTask`; comprobar que no se modifica ni elimina la fila.
7. Para EXAM, cubrir lectura y roster de gradebook; si la mutación de calificaciones se puede componer con el handler productivo sin stubs de autorización/ownership, incluir prueba de no escritura fuera del roster.
8. Fijar únicamente fronteras de autenticación e infraestructura; no stubear ownership, derivación de departamento ni decisión de acceso.
9. Si aparece una brecha productiva, modificar únicamente la ruta afectada y añadir pruebas negativas/positivas de regresión.
10. Integrar en `tests/e2e/*.test.js` ya cubierto por Developer Service Registry; revisar diff y ejecutar Actions.

## Aceptación

- Los endpoints públicos enrutan a handlers reales.
- Manipular IDs/departamento del cliente no amplía el ámbito del actor.
- Recursos de otro departamento/tenant, ownership ambiguo, ausente o inactivo se deniegan.
- Las mutaciones denegadas no alteran filas ni crean efectos laterales.
- Las respuestas denegadas no incluyen datos del recurso ajeno.
- Las pruebas positivas conservan acceso legítimo dentro del ámbito.
- Node contracts/E2E, sintaxis Node y diff-check pasan en GitHub Actions.
- Beta real Apps Script/Sheets/Drive se registra por separado como NOT RUN si no se ejecuta.

## Restricciones

No cambiar esquemas, roles, ownership ni permisos para facilitar tests. No usar mocks para reemplazar funciones productivas de scope/ownership. No introducir llamadas interservicio. Mantener el cambio limitado a TASK/EXAM y sus pruebas requeridas.
