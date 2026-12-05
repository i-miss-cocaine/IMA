# Plan Maestro IMA — Ciclo 4, parte activa 010
**Fecha:** 2026-12-05 · **Tarea:** C4-002 / TASK-153 · **Estado:** EN EJECUCIÓN.

## Implementación parcial y verificación

### 1. Protección de revocación/expiración concurrente
- dispatchDocumentDelivery_ vuelve a leer el registro vigente al cerrar el efecto externo.
- No sobrescribe enlaces REVOCADO, EXPIRADO o estados no activos.
- Si detecta vencimiento durante el despacho, marca EXPIRADO, registra evento y conserva el estado de enlace.
- Contratos: dos casos para revocación concurrente y expiración.
- Código: 30d4c54184a2dda804ee82d7bf27838f4f34427c; contratos: bcbf34529fbb2e865214db6fdab205dfc9602ecf.
- Actions 47466262634: 1,501/1,501 PASS; sintaxis y diff-check PASS.

### 2. Reintentos de email
- Hallazgo corregido: retryFailedNotificationsQueue era el mecanismo de reintento real, pero mantenía ScriptLock durante MailApp y no revalidaba consentimiento ni email/link actuales.
- Refactor: reserva ENVIANDO_CORREO y timestamp de intento bajo lock; MailApp se ejecuta fuera del lock; finalización vuelve a adquirir lock y no sobrescribe una reserva cambiada.
- Para ENTREGA_DOCUMENTAL se verifica destinatario vigente, cuenta/estado, consentimiento, dirección de email y enlace activo/no expirado. Si no cumple, se cancela el reintento y se sincroniza EstadoCorreo con evento.
- Reserva abandonada con más de 10 minutos puede recuperarse; el envío externo mantiene semántica de mejor esfuerzo/at-least-once si el proceso cae después de que MailApp acepte el mensaje y antes de persistir el resultado.
- Contratos: tests/contracts/user-document-delivery-email-retry.contract.test.js; casos de éxito fuera de lock, consentimiento revocado, enlace revocado, reserva reciente/obsoleta y error temporal.
- Código: 87b5362d1c4d6ae89114eeeb804a0d48f48d00af; test extractor fix: ee73f3d4fad600edae8c7343d98e657bbbae4d69.
- Actions 47467064014: 1,506/1,506 PASS, 0 fallos; node --check y diff-check PASS.

### 3. Cobertura E2E del ciclo de efectos externos
- Añadido tests/e2e/user-document-delivery-effects.e2e.test.js: registro, idempotencia, retry, snapshot modificado, revocación idempotente, carrera revoke-vs-dispatch y denegaciones de consentimiento/scope/permiso.
- Primera ejecución 47467190160 falló por mocks incompletos de idempotencia en doPost; el harness se corrigió agregando getIdempotencyPayloadSignature/saveIdempotentResult/clearIdempotencyReservation_.
- Commit del harness corregido: 5da63f11533740b79f1490f46040b04925c1a0e4.
- Actions 47467262567: **1,513/1,513 PASS**, incluyendo los siete casos E2E; sintaxis y diff-check PASS.
- Se añadieron dos contratos más para email cambiado y enlace expirado. Actions 47467387490: **1,515/1,515 PASS**, 0 fallos; git diff --check, 16 pasos node --check y suite contracts/E2E PASS.

## Pendiente de cierre C4-002
- Revisar el diff final y añadir casos de despacho con estado no reintentable si la inspección del código revela una brecha adicional.
- Ejecutar regresión completa tras cualquier cambio; crear checkpoint y commit de cierre.
- Apps Script real, Sheets/Drive, MailApp y beta institucional siguen NOT RUN; deben quedar como limitación explícita, no como PASS.
