# Plan Maestro IMA — Ciclo 4, parte activa 093
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Corregir el contrato de validación del correo de entregas documentales para que la comparación de snapshot entre el preflight externo y la comprobación bajo ScriptLock disponga de la misma identidad documental y destinatario.

## Auditoría integrada y hallazgo
`validateDepartmentalDocumentEmailRetry_` delegaba la comprobación a `validateDepartmentalDocumentDeliverySnapshot_`, verificaba consentimiento y dirección, pero al devolver éxito descartaba `snapshot` y `recipient`. Los consumidores `sendMultiChannelNotification` y `retryFailedNotificationsQueue` comparan ambas lecturas mediante `sameDocumentDeliverySnapshot_`, que exige esos datos. Por tanto, la comprobación comparativa fallaba de forma cerrada incluso cuando documento, versión, hash y destinatario no habían cambiado; los correos documentales quedaban sin enviar o se cancelaban como si el documento hubiera cambiado.

## Implementación
- `backend/user-service/Code.gs`: la validación exitosa conserva y devuelve `recipient` y `snapshot` junto con el estado y el ID de entrega. No cambia las validaciones de consentimiento, dirección, enlace, archivo, hash ni versión.
- `tests/contracts/user-document-delivery-email-retry.contract.test.js`: se añade una aserción de contrato fuente para evitar que el resultado de validación vuelva a perder el snapshot o el destinatario.
- No se modifica el algoritmo de reserva, el token, el timeout de recuperación, el CAS ni las transiciones terminales.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Comparar documento/versión/hash antes y después de reservar | El wrapper eliminaba `snapshot` y hacía fallar `sameDocumentDeliverySnapshot_` | Devolver `validation.snapshot` | Diff de `validateDepartmentalDocumentEmailRetry_` |
| Confirmar destinatario y consentimiento vigentes | El wrapper verificaba, pero descartaba el destinatario validado | Devolver `recipient` validado | Diff de `validateDepartmentalDocumentEmailRetry_` |
| Prevenir regresión del contrato | No había aserción de preservación de esos campos | Aserción fuente añadida | `user-document-delivery-email-retry.contract.test.js` |

## Verificación y límites
- Revisión estática del flujo: PASS; el objeto exitoso ahora contiene los campos requeridos por `sameDocumentDeliverySnapshot_`.
- Revisión estática de alcance: el cambio se limita al retorno del helper y a una aserción contractual.
- Node CLI, `node --check`, suites y GitHub Actions: NOT RUN conforme a NDASC 1.12 §2.3 (no se ejecutan suites automatizadas por rutina).
- Beta manual Apps Script/Sheets/Mail: BLOCKED / pendiente de entorno desplegado y cuentas institucionales; no se declara envío real satisfactorio.
- TASK-153 permanece EN EJECUCIÓN; este ajuste no satisface ni cierra sus seis criterios globales.

## Siguiente tarea elegible
Continuar con la verificación de estados terminales y recuperación de reservas de correo, en especial la reconciliación tras expiración de reserva y cambios de documento/destinatario, sin repetir la implementación de preservación de snapshot.
