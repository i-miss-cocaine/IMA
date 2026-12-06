# Plan Maestro IMA — Ciclo 4, parte activa 056
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** `Normas_Desarollo.md` 1.12.

## TASK-153 — estado activo del destinatario en apertura y confirmación de recepción

### Hallazgo confirmado
Los handlers `openDepartmentalDocumentDelivery` y `confirmDepartmentalDocumentReceipt` verificaban sesión, institución y que el actor fuera el destinatario, pero no consultaban el estado actual de la cuenta. Una sesión verificada que permaneciera vigente después de desactivar la cuenta podía alcanzar la apertura o confirmación.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- Ambos handlers consultan `getDocumentDeliveryRecipient_(ss, actorId)` dentro del ScriptLock, después de comprobar destinatario e institución.
- Si la cuenta no existe, está duplicada o no está activa, la operación falla cerrada con el código de estado de destinatario; no registra apertura ni acuse.
- Se conserva la separación de estados: la apertura autenticada no equivale a confirmación explícita; el acuse automático por lectura sigue limitado a la modalidad configurada y registra advertencia de que no equivale a firma avanzada.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Verificación |
|---|---|---|---|
| Solo el destinatario activo abre el documento | Se validaba ID, pero no estado actual de cuenta | Consulta de destinatario activo bajo lock | Revisión manual de guard de apertura |
| Solo el destinatario activo confirma recepción | La confirmación no revalidaba cuenta | Consulta de destinatario activo bajo lock | Revisión manual de guard de confirmación |
| Apertura no se confunde con acuse explícito | Estados diferenciados en código | Se preservan APERTURA_AUTENTICADA y RECIBIDO_CONFIRMADO | Revisión manual de estados y condición confirmacionExplicita |

### Verificación y límites
- **PASS — inspección manual del diff:** ambas comprobaciones se ejecutan antes de modificar FechaApertura/FechaConfirmacion.
- **PASS — revisión manual de ramas:** cuenta inactiva o ausente retorna error antes de registrar apertura o acuse.
- **BLOCKED — prueba manual desplegada:** requiere cuentas reales y cambios de estado en Usuarios/Apps Script no disponibles en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.

### Commit y estado
- Commit funcional: `fc951709472c1a6565f4e254e8c88c91e0cb7ff7`.
- C4-002 / TASK-153 permanece EN EJECUCIÓN. No cerrar hasta completar criterios originales y verificación manual beta.
