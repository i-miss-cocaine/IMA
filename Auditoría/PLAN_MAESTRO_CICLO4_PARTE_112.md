# Plan Maestro IMA — Ciclo 4, parte activa 112
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Evitar que la revocación o expiración del enlace describa como cancelado un correo que ya pudo haber entrado en la llamada externa MailApp.

## Auditoría integrada
`cancelPendingDepartmentalDocumentEmailRetry_` asignaba `Cancelado_Enlace_No_Activo` tanto a `Pendiente_Reintento` como a `Enviando_Correo` y `Resultado_Desconocido`. Para `Enviando_Correo`, no se puede saber si el proceso ya invocó MailApp ni si el proveedor aceptó el mensaje. Marcarlo cancelado afirmaba un resultado no demostrado.

## Implementación
- `Pendiente_Reintento` pasa a `Cancelado_Enlace_No_Activo`: no existía una reserva en vuelo ni un efecto externo iniciado.
- `Enviando_Correo` pasa a `Resultado_Desconocido`: MailApp pudo haber aceptado el mensaje; no se afirma éxito ni cancelación.
- `Resultado_Desconocido` permanece desconocido y se limpia el token.
- Si existe cualquier reserva ambigua, el estado documental se sincroniza como `RESULTADO_DESCONOCIDO`; de lo contrario, las pendientes canceladas sincronizan `ENLACE_NO_ACTIVO`.
- Se registra evento `MAIL_RESULT_UNKNOWN_DUE_LINK_TERMINAL` con el motivo de revocación/expiración.
- El estado del enlace permanece terminal; no se reactiva ni se reenvía automáticamente.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| No afirmar cancelación sin certeza | Enviando_Correo podía haber llamado MailApp | Convertir a Resultado_Desconocido | `cancelPendingDepartmentalDocumentEmailRetry_` |
| Cancelar pendientes reales | Pendiente_Reintento no había enviado | Mantener Cancelado_Enlace_No_Activo | Rama `nextState` |
| Preservar estado documental | Un único estado ENLACE_NO_ACTIVO ocultaba incertidumbre | Priorizar RESULTADO_DESCONOCIDO si hay en vuelo | Sincronización condicional |

## Verificación y límites
- Revisión estática: separación de pendientes y reservas en vuelo.
- Revisión estática: sincronización documental prioriza resultado desconocido cuando existe efecto externo ambiguo.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual con revocación durante llamada MailApp y comprobación de mensajes aceptados.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Auditar los caminos de expiración/revocación y los logs para que los resultados desconocidos permanezcan distinguibles hasta una reconciliación autorizada.
