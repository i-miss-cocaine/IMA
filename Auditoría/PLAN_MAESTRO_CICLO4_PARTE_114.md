# Plan Maestro IMA — Ciclo 4, parte activa 114
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Matriz de criterios originales
| Criterio original | Estado de implementación en código | Evidencia actual | Aceptación pendiente |
|---|---|---|---|
| A. Identidad, ámbito institucional/departamental y permisos SHARE/REVOKE_ACCESS | Implementado según revisión estática de handlers y revalidación bajo lock | `registerDepartmentalDocumentDelivery`, `retryDepartmentalDocumentDelivery`, `revokeDepartmentalDocumentDeliveryLink`, `dispatchDocumentDelivery_` | Casos positivos/negativos reales con remitente, destinatario, institución y departamento |
| B. Documento emitido, snapshot, destinatario, hash y versión coincidentes | Implementado con preflight completo, comparación metadata-only bajo lock y revalidación previa/posterior a MailApp | Helpers `validateDepartmentalDocumentEmailRetry_`, `validateDocumentEmailRetrySnapshot_`, `sameDocumentDeliverySnapshot_` | Cambios reales de archivo/hash/versión y destinatario durante la operación |
| C. Consentimiento, canal, idempotencia y deduplicación | Implementado; ausencia de consentimiento suprime solo email y permite notificación interna; rearme explícito | `dispatchDocumentDelivery_`, `sendMultiChannelNotification`, `rearmDepartmentalDocumentEmailRetry_` | Casos reales de opt-in posterior, cambio de email y reintento autorizado |
| D. ScriptLock, revocación/expiración, efectos externos y estados independientes | Implementado parcialmente en código; MailApp/Drive fuera de lock, reservas con token, resultado desconocido y reconciliación | `retryFailedNotificationsQueue`, `cancelPendingDepartmentalDocumentEmailRetry_`, `expireDepartmentalDocumentDeliveryIfDue_` | Carreras reales register/retry/revoke/dispatch; aceptación MailApp antes/después de revocación |
| E. Contratos Node/E2E, `node --check`, diff-check y GitHub Actions | NOT RUN en esta iteración conforme a NDASC 1.12 §2.3 | Contratos fuente añadidos/actualizados; no ejecutados | Ejecución autorizada conforme a norma vigente y reporte de resultados reales |

## Escenarios manuales para beta
Todos permanecen BLOCKED hasta disponer de Apps Script/Sheets/Drive/Mail desplegados con cuentas de prueba.

| ID | Escenario | Resultado esperado | Estado |
|---|---|---|---|
| BETA-01 | Remitente autorizado, misma institución/departamento, documento emitido y destinatario válido | Un registro de entrega, una notificación interna, correo enviado si existe consentimiento; sin apertura/acuse automático | BLOCKED |
| BETA-02 | Remitente sin SHARE o fuera de ámbito | Denegación sin escritura ni efecto externo | BLOCKED |
| BETA-03 | Destinatario sin email o sin consentimiento | Notificación interna registrada; correo `NO_SOLICITADO`; no llamar MailApp | BLOCKED |
| BETA-04 | Consentimiento otorgado después del despacho | Rearme explícito; preflight actual; una reserva de correo | BLOCKED |
| BETA-05 | Dirección de correo cambia antes del envío | No enviar a dirección obsoleta; cancelar o dejar pendiente según clasificación | BLOCKED |
| BETA-06 | Archivo/hash/versión cambia antes del envío | No enviar; no confirmar entrega documental obsoleta | BLOCKED |
| BETA-07 | Dos reintentos concurrentes | Un token ganador; un solo efecto MailApp por reserva | BLOCKED |
| BETA-08 | Revocación antes de MailApp | Reserva pendiente cancelada; no enviar | BLOCKED |
| BETA-09 | Revocación durante MailApp | Token invalidado; resultado en vuelo `Resultado_Desconocido`; no afirmar cancelación/entrega | BLOCKED |
| BETA-10 | MailApp acepta y finalización falla | Reserva vencida desconocida; no reenvío automático; reconciliación solo con evidencia | BLOCKED |
| BETA-11 | Link expira durante apertura o reintento | Link terminal, cola pendiente cancelada; correo en vuelo desconocido | BLOCKED |
| BETA-12 | Reintento explícito desde `Resultado_Desconocido` | Revalidación completa y advertencia de posible duplicado; requiere acción autorizada | BLOCKED |
| BETA-13 | Falla sincronización cola/documento después de Entregado | Worker reconcilia estado documental sin volver a enviar | BLOCKED |
| BETA-14 | Notificación marcada leída sin abrir documento | Solo `Leido`; sin `FechaApertura` ni acuse | BLOCKED |
| BETA-15 | Apertura autenticada y confirmación explícita | Hash/versión de apertura; acuse explícito separado | BLOCKED |

## Riesgos y límites conocidos
- Sheets y MailApp no forman una transacción distribuida; una llamada MailApp aceptada seguida de fallo de escritura puede producir resultado ambiguo.
- La validación final minimiza la ventana previa al efecto, pero no puede retirar un correo una vez aceptado por MailApp.
- `Resultado_Desconocido` evita reintentos automáticos duplicados; un rearme manual puede duplicar un mensaje anterior y queda registrado como decisión explícita.
- Las inspecciones estáticas no equivalen a aceptación funcional. No declarar PASS hasta ejecutar los escenarios reales.

## Estado
C4-002 / TASK-153 permanece EN EJECUCIÓN. Los criterios A–D tienen implementación revisada estáticamente; E y la aceptación beta están pendientes. No cerrar la tarea.

## Siguiente tarea elegible
Continuar con C4-003 — deduplicación global de tareas — mientras beta de C4-002 permanece bloqueada, sin perder el estado de aceptación pendiente de TASK-153.
