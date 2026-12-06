# Plan Maestro IMA — Ciclo 4, parte activa 055
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** `Normas_Desarollo.md` 1.12.

## TASK-153 — snapshot documental y destinatario vigentes antes/después del despacho

### Hallazgo confirmado
El registro y el reintento verificaban hash/versión del documento antes de llamar al dispatcher, pero el intervalo entre esa lectura y el efecto externo permitía que cambiara el documento emitido. La cola de correo comprobaba enlace/consentimiento/dirección, pero no volvía a comprobar el snapshot emitido ni el estado activo del destinatario.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- Se creó `validateDepartmentalDocumentDeliverySnapshot_`: comprueba fila única, enlace ACTIVO, expiración, documento emitido vigente, solicitud, destinatario, versión, SHA-256 del archivo privado y cuenta destinataria activa.
- `validateDepartmentalDocumentEmailRetry_` reutiliza esa validación y añade consentimiento y coincidencia exacta de email. Por ello la cola de reintentos comprueba snapshot y destinatario antes de reservar y antes de enviar.
- `sendMultiChannelNotification` valida el snapshot en la creación de la notificación incluso para canal solo plataforma, y vuelve a validarlo para canal correo antes de reservar MailApp.
- Al finalizar `dispatchDocumentDelivery_`, se vuelve a consultar el documento y el destinatario. Si cambiaron o dejaron de estar vigentes durante el efecto externo, no se marca el despacho como aceptado; se registra evento y error de reconciliación.
- Los errores de documento no vigente se reflejan como `Cancelado_Documento_No_Vigente` / `DOCUMENTO_NO_VIGENTE` en la cola.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Verificación |
|---|---|---|---|
| Documento emitido y snapshot coincidentes | Posible cambio entre lectura previa y envío | Helper de snapshot en preflight y cola | Revisión manual de comparación documentId/solicitud/destinatario/versión/hash |
| Archivo privado e íntegro | Reintento no recalculaba el hash | Reutilización de getIssuedDocumentSnapshot_ antes del efecto | Revisión manual de rama hash/archivo privado |
| Destinatario vigente | Cola podía usar destinatario inactivo | Estado de cuenta consultado en helper y al finalizar despacho | Revisión manual de errores de destinatario |
| No aceptar envío con documento cambiado | Falta de verificación posterior al efecto | Recheck post-dispatch y evento DOCUMENT_OR_RECIPIENT_CHANGED_AFTER_DISPATCH | Revisión manual de rama de no aceptación |
| Estados de cola coherentes | Errores de snapshot quedaban genéricos | Estados Cancelado_Documento_No_Vigente / DOCUMENTO_NO_VIGENTE | Revisión manual de mapeos en reintento y envío inicial |

### Verificación y límites
- **PASS — inspección manual del diff:** helper, llamadas desde envío inicial y reintento, y verificación post-dispatch revisados.
- **PASS — revisión manual de errores:** documento no emitido, archivo no disponible/no privado, hash/versión/solicitud no coincidente y destinatario inactivo.
- **BLOCKED — ejecución manual desplegada:** requiere Apps Script/Sheets/Drive reales y mutación concurrente del archivo/registro.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- **Límite externo:** un cambio del archivo en Drive que ocurra después del preflight puede suceder fuera del ScriptLock. El recheck posterior detecta la discrepancia y evita aceptar el despacho, pero no puede retirar una notificación ya enviada.

### Commit y estado
- Commit funcional: `7f8d327499203b43c3fffbcf3593a1fd32b2297a`.
- Recheck del destinatario y mapeo ampliado: `4a3524e3059133ab9de13d5b225a839ebc12b8e1`.
- C4-002 / TASK-153 permanece EN EJECUCIÓN. No cerrar sin pruebas manuales desplegadas y aceptación completa de todos los criterios originales.
