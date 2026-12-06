# Plan Maestro IMA — Ciclo 4, parte activa 064
**Tarea matriz:** C4-002 / TASK-153 · Criterio 3 (listados de admisión/notificaciones) · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## TASK-153 — aislar el listado de notificaciones de admisión

### Evidencia del productor
Se inspeccionaron los productores reales en `backend/academic-service/Code.gs`:
- `createAdmissionRequest` inserta notificación con `categoria: "Admisiones"` y clave `NOTIF_RECV_<SolicitudID>`.
- `updateAdmissionStatus` inserta notificación con `categoria: "Admisiones"` y clave `NOTIF_STATUS_<SolicitudID>_<Estado>`.
Estos son los prefijos concretos de notificación de admisión identificados en el productor. Otras notificaciones institucionales usan categorías y claves distintas.

### Hallazgo confirmado
`getAdmissionNotificationLogs` validaba que el actor tuviera ámbito institucional para una consulta sin `solicitudId`, pero devolvía todas las filas de `BandejaNotificaciones`, incluidas notificaciones de otros módulos. Para una consulta por ID buscaba coincidencias de texto/clave sin exigir que la fila fuera una notificación de admisión. El handler tampoco verificaba el permiso dinámico específico y leía directamente `_verifiedRole`.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- El rol se obtiene con `getUserVerifiedRole`; se exige identidad verificada y permiso dinámico `getAdmissionNotificationLogs`.
- Todas las respuestas se limitan a filas cuya categoría sea `Admisiones` y cuya clave empiece por `NOTIF_RECV_` o `NOTIF_STATUS_`, según los productores reales.
- Si se envía `solicitudId`, se exige coincidencia por clave exacta/prefijo específico o token exacto del mensaje, después de filtrar por tipo de notificación.
- Se conserva el requisito de ámbito institucional para listados globales y ownership de `SOLICITUD_ADMISION` para consultas departamentales por ID.
- Se conserva el límite de 200 resultados y la forma de respuesta existente.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Logs solo de admisión | Sin ID devolvía toda BandejaNotificaciones | Categoría + prefijos reales del productor | Commit `b6d3f921d7cc13fb7e8639e6ade0b401fafbaba0` |
| Solicitud específica | Coincidencia no exigía categoría de admisión | Filtrado de módulo antes de solicitudId | Diff del commit |
| Permiso explícito | Handler solo validaba identidad/scope | Gate getAdmissionNotificationLogs | Diff del commit |
| Rol verificado | Leía _verifiedRole directamente | getUserVerifiedRole | Diff del commit |
| Alcance institucional/departamental | Existía scope/ownership parcial | Se conserva y se ejecuta antes de devolver filas | Código y diff |

### Verificación y límites
- Revisión manual del diff: comprobado que ninguna fila de otra categoría o con clave de otro módulo puede entrar al listado.
- **BLOCKED:** prueba manual beta con notificaciones de admisión y otros módulos no disponible en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- Escenarios manuales pendientes: listado institucional sin ID; búsqueda por solicitud exacta; consulta departamental propia; solicitud ajena; usuario sin permiso; mezcla de notificaciones Admisiones/Finanzas/Horarios.

### Estado
Criterio 3 continúa parcialmente abierto; se corrigió el aislamiento del listado de notificaciones de admisión. TASK-153 no se cierra.
