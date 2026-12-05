# Plan Maestro IMA — Ciclo 4, parte activa 001

**Fecha:** 2026-12-05 · **Rama:** NG_beta_0.0.0.1_work  
**Autoridad:** Normas_Desarollo.md 1.10  
**Función:** registro oficial de tareas activas del Ciclo 4. Complementa el índice del Plan Maestro; no es un registro de auditoría.

## C4-002 — TASK-153 USER departmental document delivery / efectos externos (C3.089)

**Estado:** EN EJECUCIÓN · **Prioridad:** P0  
**Alcance:** registerDepartmentalDocumentDelivery, retryDepartmentalDocumentDelivery, revokeDepartmentalDocumentDeliveryLink y dispatchDocumentDelivery_.

### Requisitos que deben conservarse
- Identidad y ámbito institucional/departamental del remitente; permisos SHARE y REVOKE_ACCESS.
- Documento emitido, snapshot, destinatario, hash y versión coincidentes.
- Consentimiento de correo validado antes de enviar; canal soportado.
- Idempotencia de registro y deduplicación de notificaciones.
- ScriptLock para reserva/escritura y revocación; revalidación de actor/ámbito/permiso bajo lock donde corresponde.
- No mantener el lock durante llamadas externas.
- Control de estado de enlace, expiración y documento vigente antes y después del efecto externo.
- Estados de despacho, correo, acuse y enlace independientes y coherentes.
- Registro de eventos y errores recuperables; no filtrar contenido, Drive IDs ni URLs privadas.
- Apertura y recepción no se infieren de que una notificación haya sido aceptada por la bandeja interna.

### Investigación de referencia aplicada
- Google Classroom API: cursos, CourseWork, StudentSubmissions, return/turnIn, OAuth scopes por recurso y notificaciones Pub/Sub. Referencia de flujo: distribuir actividad → recibir entrega → revisar/devolver; la notificación es un evento, no la entrega misma.
- Xero Invoices: factura/bill con estado, historial, archivos adjuntos, envío por correo y OnlineInvoiceUrl; la URL no está disponible para borradores. BankTransactions es una entidad separada y no equivale a estados de cuenta ni pagos aplicados.
- QuickBooks Online: facturación, gastos, conciliación y reportes centralizados; funciones varían por plan/país.
- Opiniones Capterra consultadas: Classroom recibe elogios por facilidad e integración, con quejas de notificaciones saturadas, navegación histórica y reportes/gradebook limitados. QuickBooks recibe elogios por acceso remoto/facturación, con quejas de precios, glitches, desconexiones y soporte. Son opiniones de usuarios, no prueba técnica ni consenso universal.
- Decisión IMA: separar documento, entrega, notificación interna, correo, enlace, apertura y acuse; idempotencia por transición/destinatario; estados auditables; revocación efectiva y reintentos sin duplicados.

Fuentes:
- https://developers.google.com/workspace/classroom/guides/coursework-integration
- https://developers.google.com/workspace/classroom/guides/auth
- https://developers.google.com/workspace/classroom/best-practices/push-notifications
- https://developer.xero.com/documentation/api/accounting/invoices
- https://developer.xero.com/documentation/api/accounting/banktransactions
- https://www.capterra.com/p/186631/Google-Classroom/reviews/
- https://www.capterra.com/p/190778/QuickBooks-Online/reviews/
- Ver matriz extendida: docs/research/PLATAFORMAS_REFERENCIA_FUNCIONAL.md.

### Auditoría integrada única — código en HEAD 85bd274
1. dispatchDocumentDelivery_ revalida identidad/scope/SHARE antes y después del efecto externo, pero al releer la fila solo comprueba ACEPTADO_POR_PLATAFORMA; no comprueba si el enlace fue revocado o expiró durante la llamada. Puede sobrescribir el estado de despacho tras una revocación concurrente.
2. sendMultiChannelNotification deduplica por destinatario+deduplicationKey bajo lock. Si el primer envío de email falla, una llamada posterior devuelve la notificación existente antes de reintentar MailApp; EstadoCorreo=PENDIENTE_REINTENTO puede quedar atascado.
3. retryDepartmentalDocumentDelivery lee la fila antes de dispatch; el estado mutable debe validarse contra la fila vigente antes de confirmar el efecto.
4. user-document-delivery-permission.contract.test.js cubre denegación/preflight, pero no el ciclo completo ni la carrera revoke-vs-dispatch o reintento de email. C3.088 E2E cubre outbox/apertura, no los cuatro efectos externos.
5. Registro y revocación ya conservan controles bajo ScriptLock; no eliminarlos. No ejecutar la llamada externa dentro del lock.

### Plan de implementación
A. En el cierre de dispatch, consultar el estado vigente y no sobrescribir REVOCADO/EXPIRADO; registrar estado/evento consistente.
B. Añadir E2E/contratos de register/retry/revoke/dispatch con permisos positivos/negativos, snapshot, consentimiento, dedupe, errores externos y lock.
C. Habilitar reintento real de email pendiente sin duplicar la notificación interna; reservar el intento bajo lock, evitar envíos concurrentes y recuperar intentos abandonados con timeout definido.
D. Probar carreras entre register/retry/revoke/dispatch y cambios de documento/destinatario/consentimiento.
E. Ejecutar Node contracts/E2E, node --check, diff-check y Actions. Beta real se registra aparte.

**Criterio de cierre:** todos los requisitos y escenarios anteriores pasan con evidencia; solo entonces [x] y checkpoint. Apps Script/Sheets/Drive real se clasifica separadamente como beta.

## C4-003 — Deduplicación global de tareas
**Estado:** PENDIENTE. Contrastar ID, título, objetivo, criterios, dependencias y comportamiento entre Plan Maestro, siete backlogs y hallazgos. Clasificar duplicado exacto / solapamiento parcial / independiente. Registrar ID canónico, aliases, requisitos fusionados, dependencias y procedencia. No eliminar IDs ni fusionar tareas distintas.

## C4-004 — Normalización de formato y estados
**Estado:** PENDIENTE. Formato obligatorio: ID/aliases; título; departamento/módulo; objetivo; requisitos funcionales/técnicos; seguridad/privacidad/integridad; alcance/exclusiones; dependencias; referencias; archivos; criterios numerados; pruebas local/CI/beta; prioridad/orden; estado; evidencia/commit/checkpoint; siguiente tarea.
Ninguna tarea hereda [x] en Ciclo 4. Los checks previos son historia; cada cierre exige revalidación y evidencia nueva.

## C4-001 — Consolidación normativa y migración de artefactos de auditoría
**Estado:** EN EJECUCIÓN. NDASC 1.10 concentra el proceso operativo; las auditorías dejan de ser fuente de tareas. Migrar todas las tareas abiertas/hallazgos accionables al Plan Maestro, reconciliar IDs/duplicados y retirar informes únicamente después de verificar su contenido. El árbol tiene 583 archivos bajo Auditoría, incluidos informes, planes, contratos, índices, checkpoints y partes históricas; no se borran en lote.
