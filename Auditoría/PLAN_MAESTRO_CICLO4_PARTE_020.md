# Plan Maestro IMA — Ciclo 4, parte activa 020
**Migración íntegra de planes TASK-153, grupo 3/3.** Estados históricos C3 preservados; requisitos se consolidan en TASK-153 y sus criterios globales.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_REFERENCIAS_E2E_C3.081.md -->

# Plan de implementación — TASK-153 — Ciclo E2E de referencias compartidas

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_REFERENCIAS_E2E_C3.081.md`  
**Rama exclusiva:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada C3.081:** `a8fe449d2e403dad37070713fba83449afd03326`

## Objetivo

Demostrar dentro de ACADEMIC y ACCOUNTING el ciclo grant → lectura de metadata permitida → revocación → lectura posterior denegada, respetando ownership, departamento propietario, departamento destino, allowlists, permisos estándar y auditoría. No usar USER como autoridad interservicio.

## Implementación

1. No reparar ni invocar el endpoint USER heredado de autorización interservicio; documentar su aislamiento conforme a NDASC 1.8 §17.8.
2. Construir fixtures ACADEMIC/ACCOUNTING de dos departamentos y ownership único por institución, sin datos externos ni llamadas de red.
3. Ejecutar setPolicy/createGrant/revokeGrant mediante doPost real en cada servicio.
4. Ejecutar los consumidores reales getStudentDocuments/getEmployeeDocuments y comprobar metadata allowlisted, sin títulos, URLs ni bytes privados.
5. Repetir lectura después de revocar; debe denegar sin revelar existencia ni metadata.
6. Añadir negativos de ID ajeno, documento fuera de allowlist, campo no permitido, grant expirado/revocado y ownership ambiguo donde corresponda.
7. Mantener la suite en el workflow existente `tests/e2e/*.test.js`; no duplicar el smoke de dispatch.
8. Revisar diff, ejecutar Node tests, node --check y git diff --check en GitHub Actions; corregir fallos antes del checkpoint.

## Aceptación

- La secuencia completa se ejecuta en ACADEMIC y ACCOUNTING con lógica productiva.
- Antes de revocar, solo se exponen IDs/documentos/campos autorizados.
- Después de revocar, el mismo acceso deja de autorizarse inmediatamente.
- Los fallos no revelan si existe un recurso ajeno ni devuelven bytes/URLs privados.
- Se comprueba la ausencia de efectos laterales en denegaciones.
- La suite pasa en Node.js y GitHub Actions.
- Se registra evidencia por servicio y se mantiene separada la validación beta real de Apps Script/Sheets/Drive.

## Restricciones de alcance

No cambiar los esquemas de grants, ownership, roles o permisos ni debilitar guards para facilitar los tests. USER no se usa como autoridad interservicio; cualquier retiro del endpoint heredado requiere una tarea separada. No usar stubs para reemplazar la decisión de ownership o autorización que se pretende verificar. Si una parte no puede atravesar un endpoint público por diseño, documentar el límite y ejecutar el consumidor real con el contexto verificado del router.


## Resultado

**CERRADO C3.081.** E2E local terminado para ACADEMIC y ACCOUNTING, incluidos negativos de política estricta, campo/documento fuera de allowlist y revocación. GitHub Actions `47458455608`: 1,446 PASS / 0 FAIL; `node --check` y `git diff --check` PASS. Ejecución local y beta real: NOT RUN. Siguiente tarea elegible: TASK-153 criterio 2, aislamiento de IDs cruzados de estudiante/departamento en TASK y EXAM mediante `doPost` y funciones reales de lectura/mutación.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_TASK_EXAM_E2E_C3.082.md -->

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


## Resultado y evidencia
- Suite ejecutada: `tests/e2e/task-exam-departmental-isolation.e2e.test.js`.
- TASK/EXAM: pruebas públicas `doPost`, handlers reales, IDs manipulados, aislamiento de departamentos/tenant, ownership ausente/duplicado/inactivo, denegación de staff cruzado y no mutación de filas ajenas.
- Actions `47459105136` en SHA `ecf109243fcf5300539d3a5ffae9e3631721e9d1`: SUCCESS; 1,454 PASS / 0 FAIL; sintaxis Node y diff-check PASS.
- No hubo brecha productiva reproducible; backend TASK/EXAM no se modificó. Los fallos previos fueron defectos en las expectativas/fixtures E2E y se corrigieron antes del cierre.
- Node/CLI local y beta real Apps Script/Sheets/Drive: NOT RUN.
- C3.082 CERRADO. Siguiente cobertura elegible: descargas, firmas y exportaciones seguras dentro de USER/ACADEMIC/ACCOUNTING/TASK, seguida de búsquedas/listados y roles globales conforme a la matriz.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_TASK_PREVIEW_PRIVACY_C3.084.md -->

# Plan — TASK-153 — privacidad de preview de entregas TASK C3.084

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_TASK_PREVIEW_PRIVACY_C3.084.md`
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `c1bb369aa41bb8c70abf88ede1896d34baadb175`

## Implementación
1. Verificar actor, entrega única, versión registrada y acceso/ownership antes de abrir Drive.
2. Comprobar que el archivo existe, no esté en papelera y tenga sharing `PRIVATE`.
3. Fallar cerrado cuando Drive no permita verificar privacidad; nunca devolver preview/download URL ni metadata.
4. Sanitizar errores inesperados: detalle solo en Logger, respuesta genérica al cliente.
5. Mantener E2E por doPost real para privado, público, papelera, sharing no verificable, estudiante ajeno, FileID ambiguo y excepción interna.
6. Ejecutar suite Node completa, sintaxis y diff-check en GitHub Actions.

## Aceptación
- Solo un archivo privado y autorizado genera URLs.
- Archivos públicos, en papelera, no verificables, ajenos o ambiguos no generan URLs ni metadata.
- No se consulta Drive para estudiante ajeno o FileID ambiguo.
- Los errores internos no revelan FileID, nombre ni mensaje de Drive.
- No se modifican ACL automáticamente.

## Continuidad
C3.084 cierra únicamente el preview de entregas TASK. C3.085 debe auditar y probar descargas binarias, firmas y exportaciones por servicio propietario; no marcar criterio 5 global como cerrado hasta completar esos flujos.


## Regresión fail-closed
Añadir caso donde `isTrashed()` devuelve `undefined`; solo el booleano `false` permite generar preview/download URLs.


## Resultado y evidencia
- Implementación final: `backend/task-service/Code.gs::getSubmissionDocumentPreviewUrl`.
- Regresiones E2E incluyen estado `isTrashed()` no booleano y excepción interna de Drive sin filtrar detalles.
- Actions `47460014459`: 1,463 PASS / 0 FAIL; sintaxis Node y diff-check PASS.
- C3.084 cerrado solo para preview TASK; descargas binarias, firmas, exportaciones y otros servicios siguen pendientes.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_USER_ATTACHMENTS_SIGNATURE_C3.087.md -->

# Plan de implementación — TASK-153 criterio 5 — USER attachments and signature ownership C3.087

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_USER_ATTACHMENTS_SIGNATURE_C3.087.md`
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `7812f3b22cee629c425df76da72a02cc52c50a0c`

## Objetivo

Completar el recorrido público E2E de adjuntos y firmas USER, y corregir la doble autenticación de los handlers de firma conforme a NDASC §4.

## Implementación

1. Añadir `tests/e2e/user-secure-attachments-signatures.e2e.test.js`.
2. Ejecutar `doPost` real para `getAdministrativeRequestAttachment`, `registerDocumentSignature` y `createAdvancedSignatureRequest`.
3. Usar helpers reales de scope documental, ownership, privacidad Drive, lectura de bytes, integridad, hash, esquema y escritura; fijar identidad criptográfica, provider y servicios externos.
4. Refactorizar `registerDocumentSignature` y `createAdvancedSignatureRequest` para validar identidad/permiso una vez antes del lock y reutilizar el actor; mantener scope/ownership y estado mutable bajo lock.
5. E2E positivo: adjunto del solicitante, firma institucional y solicitud avanzada con documento PDF privado e íntegro.
6. E2E negativo: solicitud ajena, ownership cross-department, documento ambiguo, archivo público, PDF/hash inválido, lock ocupado y permiso denegado; verificar que no se leen bytes ni se escriben firmas/transacciones.
7. Verificar una sola identidad/permiso por solicitud y liberación de lock en éxito/error.
8. Ejecutar Node contracts/E2E, syntax checks, diff-check y revisar el diff. Validar GitHub Actions.

## Aceptación

- Router y handlers reales son ejercitados.
- La descarga solo entrega bytes a actor relacionado y autorizado, desde archivo privado e íntegro.
- La firma solo se registra para documento con expediente y ownership autorizados, PDF privado y hash/version válidos.
- Una identidad y permiso por solicitud; no se elimina ScriptLock ni las verificaciones de scope/ownership/bytes.
- Las denegaciones no filtran bytes ni escriben firma/transacción.
- Contratos, E2E, sintaxis y diff-check PASS.
- No se modifican operaciones de despacho/revocación de entregas departamentales en esta unidad.

## Restricciones

No hacer públicos archivos, no cambiar ACL, no relajar ownership, no eliminar relectura del archivo durante firma, no tocar flujos de notificación/entrega fuera del alcance.


## Resultado y cierre C3.087
- Implementados los tres recorridos USER por doPost real: adjunto administrativo, registro de firma y solicitud de firma avanzada.
- Reutilización de autorización de ruta para adjunto administrativo; llamada directa al handler mantiene fallback de permiso. SolicitudID ambiguo falla cerrado antes de Drive.
- Firma manual y avanzada: una identidad/permiso por solicitud; ScriptLock, ownership/scope, signer scope, hash, versión, archivo privado y relectura de bytes permanecen.
- GitHub Actions Developer Service Registry 47462589326: 1,487 PASS / 0 FAIL; 16 comprobaciones de sintaxis y diff-check PASS.
- IMA Critical Data Operations Contracts 47462589388: FAIL solo en diff-scoped desde C3.020 por whitespace histórico en documentos no modificados; todos sus tests seleccionados, syntax checks y diff-check HEAD^ HEAD PASS.
- CLI local, Apps Script/Drive/Sheets reales y beta: NOT RUN.
- Siguiente tarea elegible C3.088: USER departmental document delivery E2E (registro, outbox, apertura por destinatario, reintento y revocación).


---

<!-- Fuente: Auditoría/PLAN_TASK-153_USER_DOCUMENT_DELIVERY_READ_OPEN_C3.088.md -->

# Plan de implementación — TASK-153 USER departmental document delivery: outbox y apertura C3.088

**Sesión:** IMA-ITER-20261205-008  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 51caad21dc10eba5e1784050811cdca255d0a6a0  
**Auditoría:** Auditoría/AUDITORIA_TASK-153_USER_DOCUMENT_DELIVERY_READ_OPEN_C3.088.md

## Objetivo

Cerrar la brecha E2E de lectura y apertura de entregas documentales USER, corregir el esquema global ausente, evitar RBAC duplicado en el helper y no leer Drive antes de la autorización documental.

## División en partes ejecutables

### Parte A — Esquema y autorización de remitente
1. Declarar DOCUMENT_DELIVERY_HEADERS_ con todos los campos consumidos por registro, outbox, apertura, confirmación, revocación y despacho.
2. En getDocumentDeliverySenderContext_, comparar __imaRouteAuthorizedAction con la acción requerida tras aplicar DOCUMENT_PERMISSION_LEGACY_PERMISSION_ACTION_MAP_. Si coinciden, reutilizar el preflight de doPost; si no hay marcador o no coincide, ejecutar validateRolePermission.
3. Mantener getUserVerifiedRole y getUserContextScope; no confiar en marcadores recibidos del cliente. doPost ya elimina el marcador entrante antes de autorizar.

### Parte B — Orden de autorización en apertura
4. En openDepartmentalDocumentDelivery, después de validar institución, destinatario, estado del enlace, expiración y despacho, evaluar PREVIEW_CONTENT antes de llamar getIssuedDocumentSnapshot_.
5. Mantener ambas comprobaciones y la escritura bajo ScriptLock. No retirar la validación de archivo privado, hash, versión, destinatario, idempotencia ni historial.
6. Denegación documental debe producir RESOURCE_NOT_FOUND sin lectura de Drive ni escritura de apertura.

### Parte C — E2E por doPost
7. Crear tests/e2e/user-document-delivery-read-open.e2e.test.js con doPost y funciones productivas de outbox/apertura.
8. Outbox: institución y departamento correctos, departamento ajeno, remitente forzado en my-outbox, acción canónica, paginación, permisos por fila y ausencia de URLs/Drive IDs/fileData.
9. Apertura: destinatario correcto, remitente/tercero incorrecto, enlace activo, expirado y revocado, despacho pendiente, documento ambiguo/no emitido, archivo público, hash/version alterados, permiso documental denegado antes de Drive, apertura repetida idempotente y lock ocupado.
10. Verificar que la apertura registra FechaApertura, SHA256Apertura, EstadoAcuse e HistorialEventosJSON; el lock siempre se libera.

## Verificación

- Ejecutar node --test sobre toda la suite.
- Ejecutar node --check para los archivos JS/GS aplicables según los workflows del repositorio.
- Ejecutar git diff --check y revisar el diff limitado a los archivos de la tarea.
- Ejecutar los GitHub Actions activados por el cambio; registrar exactamente resultados y límites.
- No afirmar ejecución real de Apps Script/Drive/Sheets ni despliegue si no se ejecutan.

## Fuera de alcance de C3.088

registerDepartmentalDocumentDelivery, retryDepartmentalDocumentDelivery, revokeDepartmentalDocumentDeliveryLink y dispatchDocumentDelivery_ se reservan para C3.089. Se preservan sus revalidaciones post-lock y las comprobaciones previas/posteriores a notificaciones exigidas por user-document-delivery-permission.contract.test.js.

## Criterios de cierre

- DOCUMENT_DELIVERY_HEADERS_ existe y todos los índices usados por el módulo están cubiertos.
- Outbox y my-outbox reutilizan un único preflight RBAC por ruta; la llamada directa al helper conserva autorización.
- La denegación PREVIEW_CONTENT no lee Drive ni modifica la entrega.
- E2E por doPost cubre los casos positivos/negativos definidos y pasa.
- Sin regresiones en contratos de revalidación de registro/retry/revoke/dispatch.
- Checkpoint C3.088 creado con commit propio; siguiente tarea C3.089.


## Resultado y cierre C3.088
- Esquema DOCUMENT_DELIVERY_HEADERS_ declarado y verificado contra todos los map.* usados.
- Outbox y my-outbox reutilizan autorización del router mediante acción canónica; fallback directo sigue protegido.
- Apertura comprueba PREVIEW_CONTENT antes de leer Drive; lock, privacidad, hash, versión, destinatario, expiración, idempotencia e historial conservados.
- GitHub Actions Developer Service Registry 47463707586: 1,499 PASS / 0 FAIL; 16 node --check y git diff --check PASS.
- CLI local, Apps Script/Drive/Sheets reales y beta: NOT RUN.
- Siguiente tarea elegible C3.089: USER departmental delivery con efectos externos — register, retry, revoke y dispatch; preservar revalidaciones post-lock y controles antes/después de notificaciones.
