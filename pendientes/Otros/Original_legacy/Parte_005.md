- **Archivos/módulos:** `js/config.js`, `js/ui-common.js`, `js/api.js`, componentes de reportes/tablas y módulos financieros; `ConfiguracionSistema`.
- **Dependencias/riesgos:** F26-Task01 y configuración regional institucional; riesgo de alterar valores numéricos subyacentes al formatear o de confundir UTC con hora local.
- **Alcance:** presentación y parseo explícito de valores; no cambiar importes almacenados ni asumir que el símbolo monetario determina la moneda.
- **Criterios de aceptación:** HNL/L se muestra según configuración regional; decimales y separadores son consistentes; fechas/horas respetan zona horaria institucional; almacenamiento y cálculos conservan valores numéricos/instantes originales; pruebas incluyen cero, negativos, nulos, decimales, límites de fecha y cambio de locale/zona.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica formateo manual y falta de normalización universal en frontend.

---

<!-- ID: F27-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_27_PLATAFORMA_TECNICA_CONTINUIDAD_Y_RECUPERACION.md -->
### [ ] [F27-TASK01] Implementar alertas tempranas de cuotas y límites de Google Apps Script
- **Hallazgo de origen:** E.1; F27-007 y F27-001 como dependencias de observabilidad.
- **Severidad:** Alta / P0. **Objetivo:** detectar consumo real de cuotas y límites antes de que afecten la continuidad del servicio.
- **Acción ejecutable:** ampliar `TASK-064` con medición por servicio/acción/ventana de cuotas reales, límites aplicables, proyección de agotamiento, umbrales configurables y alertas deduplicadas; distinguir valores medidos, estimados y no disponibles; registrar fuente, timestamp y frescura.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `backend/developer-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `js/api.js`, `RegistroEventos` y panel de observabilidad.
- **Dependencias/riesgos:** `TASK-064`, `AUD-NG-144` (health checks), `AUD-NG-145` (bitácora) y `AUD-NG-161` (pruebas); riesgo de confundir estimaciones o métricas incompletas con cuotas oficiales.
- **Alcance:** monitor preventivo de cuotas y límites GAS/API; no duplicar health checks, bitácora ni colas/reanudación.
- **Criterios de aceptación:** cada métrica identifica cuota, unidad, fuente y ventana; valores no disponibles no se presentan como cero; umbral 80% configurable; alertas deduplicadas por servicio/cuota/ventana; panel indica frescura y estado; pruebas con umbrales, cuota desconocida, reinicio de ventana y fallos de fuente.
- **Prioridad:** P0. **Estado:** Pendiente (ampliación de TASK-064).
- **Reconciliación:** AUD-NG-163 ya fue marcada duplicada/consolidada. TASK-064 cubre cuotas/capacidad/alertas; AUD-NG-144/AUD-NG-145 cubren salud y bitácora. No reactivar AUD-NG-163 ni crear un monitor paralelo.
- **Evidencia de cierre:** pendiente; la auditoría TAREA-03 documentó porcentajes fijos, métricas parciales y ausencia de alertas preventivas con umbrales reales.

---

<!-- ID: F27-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_27_PLATAFORMA_TECNICA_CONTINUIDAD_Y_RECUPERACION.md -->
### [ ] [F27-TASK02] Desacoplar reintentos asíncronos y aplicar circuit breaker
- **Hallazgo de origen:** E.2; F27-008 como dependencia de continuidad.
- **Severidad:** Alta / P0. **Objetivo:** evitar que fallos persistentes de servicios secundarios bloqueen la petición síncrona del usuario.
- **Acción ejecutable:** coordinar la ampliación de `TASK-065` con `TASK-154`, `TASK-227` y `TASK-265` para usar una cola durable con checkpoint, cursor, backoff exponencial con jitter, límite de intentos, dead-letter/revisión, circuit breaker por dependencia y reanudación; responder al usuario con estado pendiente cuando el trabajo sea diferido.
- **Archivos/módulos:** `js/api.js`, `js/persistence.js`, `backend/developer-service/Code.gs`, servicios que delegan en otros microservicios, cola de trabajos y triggers.
- **Dependencias/riesgos:** `TASK-065`, `TASK-154`, `TASK-227`, `TASK-265`, idempotencia y trazabilidad; riesgo de ejecutar dos veces operaciones no idempotentes o de perder trabajos al agotar cuota.
- **Alcance:** reintentos y circuit breaker de operaciones diferibles; no convertir operaciones financieras o académicas críticas en eventual-consistency sin garantías de reserva, idempotencia y confirmación.
- **Criterios de aceptación:** trabajo persiste antes de confirmar aceptación; reintento no bloquea petición original; backoff/jitter y máximo configurables; circuit breaker abre/cierra con umbrales y ventana; fallos terminales quedan visibles; checkpoints y reanudación no duplican efectos; pruebas de caída, timeout, recuperación, replay y agotamiento de cuota.
- **Prioridad:** P0. **Estado:** Pendiente (cobertura coordinada con TASK-065/TASK-154/TASK-227/TASK-265).
- **Reconciliación:** Auditoria.txt identifica TASK-154/TASK-227/TASK-265 como cobertura de checkpoints/colas/reanudación y TASK-065 como cola/reintentos/sincronización. No crear una cola paralela ni duplicar esos IDs.
- **Evidencia de cierre:** pendiente; el informe describe reintentos en el hilo síncrono y no acredita cola desacoplada ni circuit breaker común.

---

<!-- ID: F28-TASK01 | Fuentes: AUDITORIAS/AUDITORIA-FASE-28-ACCESIBILIDAD-MOVILIDAD-CONTINUIDAD.md -->
### [ ] [F28-TASK01] Aislamiento de borradores por usuario y sesión
- **Tipo:** tarea ya identificada en el plan de resolución de esta auditoría; se formaliza sin crear un ID paralelo.
- **Hallazgo de origen:** brecha B03; la clave actual `draft_ + inp.id` no incorpora identidad y puede exponer borradores entre usuarios que comparten dispositivo.
- **Severidad:** Crítica (P0), por riesgo de exposición de datos entre cuentas.
- **Objetivo:** impedir lectura cruzada de borradores y garantizar purga al cerrar sesión.
- **Acción concreta:** derivar el identificador de usuario desde la sesión autenticada; namespacing de claves por usuario/sesión e input; validar el contexto al restaurar; purgar borradores al cerrar sesión y al cambiar de cuenta; definir tratamiento de migración de claves antiguas sin asociarlas a un usuario incorrecto.
- **Archivos/módulos afectados:** `js/ui-common.js`, `auditAndFixAccessibility`, `logoutUser` y gestión de sesión.
- **Dependencias:** autenticación/token de sesión; reglas de retención y recuperación de borradores.
- **Alcance técnico:** almacenamiento local de borradores de formularios; no incluye la cola offline ni los documentos de IndexedDB.
- **Criterios de aceptación verificables:** (1) claves incluyen identidad autenticada y ámbito de sesión; (2) usuario A nunca restaura borradores de usuario B en el mismo dispositivo; (3) logout/cambio de cuenta invalida o purga el contexto anterior; (4) datos antiguos no se asignan a un usuario por inferencia; (5) pruebas multiusuario y de cierre de sesión cubren guardar/restaurar/purgar.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; esta auditoría documenta la brecha, no una corrección.

---

<!-- ID: F29-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK01] Crear tabla central e inmutable de correspondencia de identificadores
- **Hallazgo de origen:** BR-29-01; F29-05; secciones C.5, G y H.
- **Severidad:** Crítica / P0. **Objetivo:** mantener correspondencia biunívoca entre identificadores legados y los nuevos sin duplicar entidades en reimportaciones.
- **Acción ejecutable:** crear `CorrespondenciaIdentificadores` con sistemaOrigen, entidad, idOriginal, idNuevo, fechaMigracion, lote, checksum y estado; imponer unicidad por origen/entidad/idOriginal; resolver referencias antes de escribir; permitir reanudación y reimportación idempotente.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `AuditoriaMigraciones`, catálogos maestros y procesos de importación.
- **Dependencias/riesgos:** identificadores canónicos, F25-Task03 (duplicados/referencias) y TASK-118 (identificadores estables); riesgo de colisión, unión incorrecta de personas o referencias huérfanas.
- **Alcance:** identidad de origen/destino y relaciones; no reemplazar identificadores oficiales ni deduplicar por nombre sin validación.
- **Criterios de aceptación:** clave única validada en servidor; mapeo estable y auditable; importación repetida no crea nuevos IDs; referencias hijas se transforman con la tabla; conflictos se detienen y quedan en revisión; pruebas con colisiones, reintentos, sistemas origen distintos y rollback.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz H confirma ausencia de tabla de correspondencias.

---

<!-- ID: F29-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK04] Implementar rollback con extracción de transacciones delta posteriores al corte
- **Hallazgo de origen:** BR-29-04; F29-17; secciones C.17, G y J.
- **Severidad:** Crítica / P0. **Objetivo:** permitir retorno al sistema legado sin perder altas, cobros, notas y movimientos generados después del Go-Live.
- **Acción ejecutable:** implementar `exportPostCutoverDeltaTransactions` con cursor/checkpoint, exportación firmada y manifiesto; definir orden de replay, idempotencia, conciliación y responsables; preparar procedimiento de retorno y ensayo en entorno aislado.
- **Archivos/módulos:** servicios Academic/Accounting/User, `AuditoriaMigraciones`, respaldos y almacenamiento de exportación.
- **Dependencias/riesgos:** F29-Task01/02/03/08/16, F27-Task03 y AUD-NG-146/TASK-151/TASK-152; riesgo de replay duplicado, pérdida de orden o rollback parcial.
- **Alcance:** exportación/reconciliación de deltas posteriores al corte; no ejecutar retorno automático sobre producción ni borrar la base nueva.
- **Criterios de aceptación:** cada delta incluye ID estable, tipo, timestamp, origen, versión y relación; exportación reproducible e íntegra; replay idempotente; conciliación de totales; rollback ensayado y aprobado; No-Go ante delta no conciliado.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara que no existe exportador de transacciones posteriores al corte.

---

<!-- ID: F29-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK05] Activar cuentas migradas mediante token temporal de un solo uso
- **Hallazgo de origen:** BR-29-07; F29-09; secciones C.9 y G.
- **Severidad:** Alta / P0. **Objetivo:** habilitar cuentas trasladadas sin reutilizar ni exponer contraseñas legadas.
- **Acción ejecutable:** implementar `activateMigratedAccount` con token aleatorio de alta entropía, expiración, uso único y vinculación a cuenta/institución; exigir cambio de contraseña y revocar tokens/sesiones anteriores según política.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `Usuarios`, `RegistroEventos`, flujo de recuperación y notificaciones.
- **Dependencias/riesgos:** AUD-NG-001 (sesión/token), AUD-NG-127 (secreto HMAC), F29-Task17 (roles y permisos); riesgo de apropiación de cuentas o filtración de credenciales.
- **Alcance:** activación segura de cuentas migradas; no enviar contraseñas en texto claro ni aceptar rol/propietario del payload.
- **Criterios de aceptación:** token criptográficamente aleatorio, hash almacenado, vencimiento y uso único; identidad/propietario verificados; cambio de contraseña obligatorio; sesión previa revocada; eventos sanitizados; pruebas de replay, expiración, cuenta equivocada, abuso de intentos y notificación.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica ausencia de flujo de activación temporal para cuentas migradas.

---

<!-- ID: F29-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK08] Ejecutar cutover controlado con congelamiento y sincronización delta
- **Hallazgo de origen:** F29-15; secciones C.15, I y J.
- **Severidad:** Crítica / P0. **Objetivo:** controlar el punto de corte para impedir escrituras divergentes entre sistema legado y nuevo.
- **Acción ejecutable:** definir ventana, responsables y autorización; congelar escrituras en legado; capturar delta final; migrar, conciliar y ejecutar smoke tests; habilitar nuevo sistema solo tras Go; documentar No-Go y rollback.
- **Archivos/módulos:** servicios de migración, integraciones legadas, `AuditoriaMigraciones`, configuración de modo lectura/escritura y checklist operativo.
- **Dependencias/riesgos:** F29-Task04/06/07/16/17, backups F27 y autorización institucional; riesgo de doble escritura, pérdida de movimientos o corte sin retorno.
- **Alcance:** procedimiento y control de activación; no autorizar cutover productivo durante esta normalización documental.
- **Criterios de aceptación:** ventana y responsables aprobados; freeze verificable; delta final completo; conciliación 100% en dimensiones críticas; smoke tests aprobados; Go/No-Go firmado; rollback ensayado; comunicación y soporte post-Go definidos.
- **Prioridad:** P1 según plan I (con controles de seguridad P0). **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz H marca transición operativa ausente y el plan J define un flujo Go/No-Go aún no implementado.

---

<!-- ID: F29-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK12] Retirar sistemas legados de forma controlada y en solo lectura
- **Hallazgo de origen:** F29-18; secciones C.18, I y J.
- **Severidad:** Alta / P0 en el apartado C; prioridad P2 en el plan I. **Objetivo:** impedir escrituras posteriores al corte y conservar acceso histórico sujeto a retención legal.
- **Acción ejecutable:** crear checklist de retiro con aprobación institucional, inventario final, exportación, snapshot, modo solo lectura, revocación de credenciales de escritura y calendario de retención; mantener ruta de consulta/auditoría.
- **Archivos/módulos:** infraestructura/credenciales de sistemas legados, procedimientos de operación, `AuditoriaMigraciones` y políticas de retención.
- **Dependencias/riesgos:** F29-Task04/07/08/11/16; riesgo de retirar fuente antes de conciliar o destruir evidencia legal.
- **Alcance:** retiro lógico y control de accesos; no eliminar sistemas ni datos históricos sin aprobación legal/documentada.
- **Criterios de aceptación:** acta de conciliación y aprobación; snapshot íntegro; escritura bloqueada y verificada; consultas históricas disponibles; retención y legal hold configurados; procedimiento de recuperación y responsables documentados.
- **Prioridad:** P2 según plan I (el apartado C marca P0; discrepancia preservada). **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el registro H señala ausencia de checklist y modo solo lectura.

---

<!-- ID: F30-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK04] Proteger documentos sensibles mediante enlaces temporales firmados
- **Hallazgo de origen:** F30-04; descargas directas de PDF y comprobantes desde endpoints doGet.
- **Severidad:** Crítica / P0. **Objetivo:** impedir acceso no autenticado o persistente a comprobantes y documentos oficiales.
- **Acción ejecutable:** sustituir enlaces públicos/permanentes por URLs de corta duración o tokens firmados HMAC; validar destinatario, documento, institución, expiración y uso; auditar emisión/consumo y revocar enlaces cuando cambie el permiso.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`, Google Drive, generadores PDF y handlers `doGet`.
- **Dependencias/riesgos:** AUD-NG-127 (secreto HMAC), TASK-296 (sanitización y enlaces Drive seguros), AUD-NG-158 (autorización contextual); riesgo de filtración de documentos financieros/académicos.
