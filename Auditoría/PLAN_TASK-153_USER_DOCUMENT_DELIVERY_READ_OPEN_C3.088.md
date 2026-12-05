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
