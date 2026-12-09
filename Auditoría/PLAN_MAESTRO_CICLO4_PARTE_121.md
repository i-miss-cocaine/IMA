# Plan Maestro IMA — Ciclo 4, parte activa 121

**Tarea:** TASK-687 · **Prioridad:** P2 · **Hallazgo:** AUD-NG-358 (MEDIO).  
**Fuente original:** `Auditoría/AUD-NG-393_ADENDA_9_IDS_C3.075.md`, snapshot de `pendientes/Dirección/Pendientes.md`.  
**Fecha:** 2026-12-08 · **Norma:** NDASC 1.12 · **Estado:** contratos implementados/verificados estáticamente; beta manual pendiente.  
**Commit de ajuste de UI/contrato:** `5a3c24340852b9e96c21ab4a9db6cdb48912e84c`.

## Requisito original preservado
- Objetivo: garantizar que las acciones del panel de desarrollador lleguen a un dispatcher y handler reales.
- Archivos de alcance: `js/api.js`, `js/developer.js`, `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`.
- Acciones auditadas: USER:getBackupsList, USER:restoreSpreadsheetBackup, USER:runSystemMaintenance y ACADEMIC:exportSchoolYearArchive.
- Aceptación: cada llamada activa tiene dispatcher, handler y permiso; identidad derivada de sesión; no mostrar éxito ficticio; errores/respuestas documentados y probados.

## Investigación comparativa aplicada
- Google Apps Script Web Apps: `doPost(e)` recibe solicitudes HTTP y la implementación define si ejecuta como propietario o usuario que accede; por eso el contrato no debe confiar en campos de rol enviados por el cliente. https://developers.google.com/apps-script/guides/web
- Google Cloud API Gateway: proporciona una interfaz REST consistente y enruta solicitudes al backend correspondiente, con autenticación y seguimiento; IMA conserva el mismo principio con wrappers por servicio y dispatchers propietarios. https://docs.cloud.google.com/api-gateway/docs/about-api-gateway
- Reddit r/GoogleAppsScript (hilo 2021): participantes advierten que un Web App público no debe confiar únicamente en conocer la URL; recomiendan validar OAuth o un secreto de solicitud. Evidencia anecdótica, no guía normativa. https://www.reddit.com/r/GoogleAppsScript/comments/l1vxr7
- Reddit r/GoogleAppsScript (hilo marzo 2026): se reportan problemas de despliegue doPost/302 y diferencias entre crear una nueva implementación y versionar una existente; refuerza que la beta debe probar el deployment real, no solo el código fuente. Evidencia anecdótica. https://www.reddit.com/r/GoogleAppsScript/comments/1s06gil
- Decisión: conservar el dispatcher dueño del recurso, derivar identidad en backend desde claims de sesión, validar permisos allí y no crear un endpoint ZIP sin contrato/handler real.

## Auditoría de wrappers y consumidores
| Wrapper | Consumidor observado | Servicio/acción real | Resultado |
|---|---|---|---|
| `createBackup` | `developer.js` y `runMaintenance` | ACADEMIC:createSystemBackup | Activo y protegido |
| `getBackupsList` | `developer.js` | ACADEMIC:listSystemBackups | Reenrutado al propietario ACADEMIC |
| `previewBackupRestoreImpact` | `developer.js` | ACADEMIC:previewBackupRestoreImpact | Activo |
| `restoreBackup` | `developer.js` | ACADEMIC:restoreSystemBackup | Activo; preview/hash/confirmación requeridos |
| `runMaintenance` | `developer.js` | USER:executeDataRetentionPolicyCheck | Activo; backup preventivo obligatorio |
| `checkAllMicroservicesHealth` | `developer.js` | USER/ACADEMIC/TASK/EXAM:ping | Activo |
| `checkMicroserviceHealth` | `checkAllMicroservicesHealth` | ping por servicio | Consumidor interno verificado |
| `fetchRegisteredServiceApi` | API compartida / contrato de service registry; no pertenece al flujo de backups | resolución central por ServiceID | Se conserva como API genérica, no se duplica en developer.js |
| `logStructuredEvent` | utilidad global fuera del panel de backups | USER:recordStructuredLog | Se conserva como API genérica; no se añade consumidor artificial |

- Aliases obsoletos `restoreSpreadsheetBackup` y `runSystemMaintenance`: no existen en `js/api.js`.
- No se mantiene `USER:getBackupsList`: se reenvía al dueño real ACADEMIC:listSystemBackups.
- No se mantiene `USER:restoreSpreadsheetBackup`: se reenvía al dueño real ACADEMIC:restoreSystemBackup.
- No se mantiene `USER:runSystemMaintenance`: se reenvía al handler real USER:executeDataRetentionPolicyCheck.
- `ACADEMIC:exportSchoolYearArchive`: no hay handler ni consumidor UI activo; el panel presenta `school-year-archive-unavailable`, sin wrapper, botón ZIP ni enlace de descarga simulado. No se crea una falsa acción.

## Verificación por criterio
- Dispatcher + handler + permiso:
  - ACADEMIC:listSystemBackups: dispatcher presente; handler `listSystemBackups`; permisos de backup para Administrador/Desarrollador.
  - ACADEMIC:restoreSystemBackup: dispatcher presente; handler `restoreSystemBackup`; solo Administrador.
  - USER:executeDataRetentionPolicyCheck: dispatcher presente; handler `executeDataRetentionPolicyCheck`; solo Administrador.
  - ACADEMIC:exportSchoolYearArchive: sin llamada activa ni UI habilitada; se muestra indisponible.
- Identidad: backend de backups usa `getVerifiedRequestSessionClaims_` y `getBackupAdminContext_`; mantenimiento usa actor verificado y validación de rol. No se acepta `authRole` del cliente como identidad.
- Integridad de operación: restauración exige preview ligado al mismo fileId, simulationId, simulationHash y confirmación explícita; mantenimiento crea PRE_MAINTENANCE backup antes de ejecutar la política.
- Errores/respuestas: wrappers normalizan respuestas; la UI verifica status, evita filas de muestra y no declara éxito cuando el servicio devuelve error/partial.
- Corrección adicional: se eliminó la palabra engañosa `simulada` del log de restauración; la acción es una restauración institucional real y confirmada.
- Contrato reforzado: se añadieron aserciones de consumidores reales en `developer.js` y ausencia del texto de restauración simulada.

## Archivos modificados
- `js/developer.js`
- `tests/contracts/developer-ops-wrappers.contract.test.js`

## Archivos auditados sin cambios
- `js/api.js`
- `developer-dashboard.html`
- `backend/academic-service/Code.gs`
- `backend/user-service/Code.gs`
- `tests/contracts/developer-service-registry.contract.test.js`

## Verificación y límites
- PASS (inspección estática): tres acciones activas tienen dispatcher, handler y permiso; wrappers consumidos por developer.js; alias obsoletos ausentes.
- PASS (inspección estática): no existe wrapper/botón de exportación ZIP no soportada.
- PASS (inspección estática): 14 pruebas de contrato fuente presentes, incluida la matriz de consumidores; no ejecutadas.
- NOT RUN: Node.js/CLI y GitHub Actions, conforme NDASC 1.12 §2.3.
- BLOCKED: beta manual del panel con deployment Apps Script, cuenta Administrador/Desarrollador, Drive y hojas sintéticas; verificar backup real, preview, restauración, mantenimiento, roles y respuestas de error.
- No se declara aceptación funcional hasta ejecutar BETA-687-01..06 en el entorno desplegado.

## Continuidad
TASK-687 queda implementada en código, beta pendiente. La ausencia de exportación de archivo escolar no bloquea el panel: la función no tiene contrato activo ni botón. Continuar con la siguiente tarea técnica independiente elegible; TASK-691 sigue dependiendo de TASK-685 y TASK-693 de TASK-691/TASK-692.
