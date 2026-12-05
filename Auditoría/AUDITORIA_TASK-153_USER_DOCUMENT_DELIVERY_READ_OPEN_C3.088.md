# Auditoría técnica — TASK-153 USER departmental document delivery: outbox y apertura C3.088

**Sesión:** IMA-ITER-20261205-008  
**Rama autorizada:** NG_beta_0.0.0.1_work  
**Checkpoint de entrada:** C3.087 / IMA-ITER-20261205-007  
**HEAD de entrada:** 51caad21dc10eba5e1784050811cdca255d0a6a0  
**Fuente normativa única:** Normas_Desarollo.md

## 1. Alcance

Esta iteración se limita a los recorridos de lectura y apertura autenticada de entregas documentales USER:
- getDepartmentalOutbox
- getMyDepartmentalOutbox
- openDepartmentalDocumentDelivery

Los flujos con efectos externos de registro, reintento, revocación y despacho se separan para C3.089. No se modifican contratos institucionales ajenos a la plataforma.

## 2. Hallazgos verificables

### D1 — Esquema de EntregasDocumentales no declarado
El código de user-service referencia DOCUMENT_DELIVERY_HEADERS_ en ensureDocumentDeliverySheet_, getDocumentDeliverySheetForRead_, writeDocumentDeliveryRow_ y registerDepartmentalDocumentDelivery, pero la variable no está declarada en ninguno de los ocho archivos .gs versionados. En consecuencia, los flujos que intentan validar o escribir el esquema fallan con ReferenceError o DOCUMENT_DELIVERY_SCHEMA_MISMATCH. El árbol de la rama de trabajo fue revisado; la rama base no contiene aún este módulo de entrega.

### D2 — Permiso RBAC repetido en el helper de remitente
doPost valida el permiso y establece __imaRouteAuthorizedAction después del preflight. getDocumentDeliverySenderContext_ vuelve a ejecutar validateRolePermission(action,payload), sin consumir el marcador del router. Esto duplica la evaluación RBAC para outbox y my-outbox. El mapa DOCUMENT_PERMISSION_LEGACY_PERMISSION_ACTION_MAP_ ya canoniza getMyDepartmentalOutbox a getDepartmentalOutbox y debe reutilizarse para comparar acciones.

### D3 — Apertura lee Drive antes del permiso documental
openDepartmentalDocumentDelivery obtiene getIssuedDocumentSnapshot_ —que lee el archivo privado y calcula SHA-256— antes de evaluar PREVIEW_CONTENT con assertUserDocumentOperationPermission_. Un destinatario cuyo permiso documental esté denegado provoca una lectura interna innecesaria del archivo. La comprobación documental debe preceder al acceso a Drive, manteniéndose dentro del ScriptLock.

### D4 — Controles existentes que deben conservarse
- findDocumentDeliveryRow_ exige una sola coincidencia de EntregaID.
- getIssuedDocumentSnapshot_ exige documento emitido único, destinatario resuelto, hash/version, archivo privado y hash real coincidente.
- openDepartmentalDocumentDelivery valida institución, destinatario, estado del enlace, expiración, despacho aceptado y coincidencia de snapshot.
- La apertura se registra bajo ScriptLock con historial de eventos y respuesta idempotente; no devuelve fileData, DriveFileId ni URL del archivo.
- getDepartmentalOutbox limita por institución/departamento y filtra cada fila por READ_METADATA; getMyDepartmentalOutbox fija remitente al actor.
- Los contratos de user-document-delivery-permission exigen revalidación post-lock para revocación y comprobaciones de autorización antes/después de notificaciones. No se eliminarán en C3.088 ni C3.089.

## 3. Brecha de verificación

Existe contrato unitario para permisos del remitente y revalidación de acciones con efectos, pero no hay E2E por doPost para outbox ni apertura autenticada. Por ello no se ha probado el encadenamiento real router → helper → hojas → snapshot privado → registro de apertura.

## 4. Decisión técnica

1. Declarar DOCUMENT_DELIVERY_HEADERS_ como esquema canónico y único para la hoja EntregasDocumentales.
2. Hacer que getDocumentDeliverySenderContext_ reutilice el permiso ya validado por doPost cuando el marcador de ruta, canonizado mediante el mapa de acciones legado, coincide con el permiso requerido. Las llamadas directas sin marcador seguirán validando.
3. Mover PREVIEW_CONTENT antes de getIssuedDocumentSnapshot_ en openDepartmentalDocumentDelivery, conservando el lock, las comprobaciones de destinatario/institución/estado y la integridad del archivo.
4. Crear E2E por doPost para outbox, my-outbox y apertura, incluidos permisos, alcance, expiración/revocación, privacidad, hash, idempotencia y liberación del lock.
5. Mantener registro/retry/revoke/dispatch y sus revalidaciones explícitas para C3.089.

## 5. Riesgo y límites

- No se dispone de ejecución contra la hoja real de producción; una hoja existente con encabezados diferentes debe fallar cerrado y requerirá migración planificada, no adaptación silenciosa.
- Los adaptadores de sesión/RBAC y permisos documentales del E2E serán deterministas; las funciones de router, filtro, ownership por destinatario, snapshot, hash, privacidad, lock y escritura de apertura se ejecutarán desde el código productivo.
- No se ejecutará despliegue ni escritura en Apps Script real.


## Resultado C3.088
- Se declaró DOCUMENT_DELIVERY_HEADERS_ en backend/user-service/Code.gs con los 33 campos consumidos por el módulo. La prueba E2E carga la declaración productiva y verifica que cubre todos los campos map.* usados en el módulo, sin encabezados duplicados.
- getDocumentDeliverySenderContext_ canoniza el marcador __imaRouteAuthorizedAction mediante DOCUMENT_PERMISSION_LEGACY_PERMISSION_ACTION_MAP_. getDepartmentalOutbox y getMyDepartmentalOutbox reutilizan el preflight de doPost; llamadas directas sin marcador conservan validateRolePermission. El marcador del cliente se elimina al entrar al router.
- openDepartmentalDocumentDelivery ejecuta PREVIEW_CONTENT antes de getIssuedDocumentSnapshot_; una denegación documental no lee Drive. Se conservan ScriptLock, destinatario/institución, estado/expiración del enlace, despacho aceptado, unicidad de entrega/documento, archivo privado, SHA-256, versión, idempotencia y evento.
- E2E por doPost cubre outbox por institución/departamento, my-outbox por remitente, permiso canónico, marcador falsificado, fallback directo, apertura, destinatario incorrecto, enlace revocado/expirado, permiso denegado antes de Drive, archivo público, hash/version, IDs ambiguos, idempotencia y timeout de lock.
- PASS: GitHub Actions Developer Service Registry 47463707586, SHA 193f84cab8e52c2192b1a38615da0142b7db17bb.
- PASS: 1,499 tests / 0 fail; 16/16 node --check; git diff --check HEAD^ HEAD.
- Solo se activó Developer Service Registry para este commit; no se observó ejecución de otro workflow.
- Node CLI local: NOT RUN; suite remota en GitHub Actions Node.js 24.22.3. Apps Script/Drive/Sheets reales, navegador y beta: NOT RUN.
- C3.088 CERRADO para outbox y apertura USER. TASK-153 criterio 5 permanece PARCIAL: registro, retry, revoke y dispatch USER pendientes para C3.089.
