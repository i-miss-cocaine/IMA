- **Dependencias/riesgos:** F20-Task01, estados de préstamo/reserva, zona horaria y canales habilitados; riesgo de spam o notificación a destinatario incorrecto.
- **Alcance:** avisos transaccionales; no crear un segundo sistema de notificaciones.
- **Criterios de aceptación:** evento válido genera un aviso por usuario; vencimiento usa fecha local; reserva notifica solo cuando el ejemplar está disponible; fallos quedan registrados; preferencias/consentimientos respetados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se acredita integración multicanal en el inventario fuente.

---

<!-- ID: F21-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK06] Configurar rutas asimétricas de ida/regreso y días específicos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones C.1.3-C.1.5, D, F/F21-03..F21-06 y H P1.
- **Severidad:** Alta. **Objetivo:** modelar rutas diferentes por jornada, días lectivos y eventos.
- **Acción ejecutable:** permitir segmentos de ida/regreso independientes, paradas ordenadas, horarios por día de semana, rutas especiales y vigencias; validar consistencia con vehículo, conductor y asignaciones.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `manageTransportRoute`, `getTransportRoutes`, `TransporteRutas`, `js/accounting.js`.
- **Dependencias/riesgos:** F21-Task05, calendario lectivo, paradas georreferenciadas y asignaciones; riesgo de rutas ambiguas o asignaciones en horarios incompatibles.
- **Alcance:** configuración de recorridos; no confundir ida y regreso como una sola secuencia.
- **Criterios de aceptación:** ida/regreso con paradas/horarios propios; días lectivos configurables; eventos/vigencias; validación de conflictos; rutas publicadas se reflejan en portal familiar y manifiestos.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Reconciliación:** TASK-034 aparece etiquetada F21-Task06, pero su contenido corresponde al cierre seguro del viaje; no se considera implementación de rutas asimétricas.
- **Evidencia de cierre:** pendiente; no se encontró evidencia de rutas asimétricas por día/jornada.

---

<!-- ID: F21-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK09] Integrar cobros recurrentes de transporte con cuentas estudiantiles
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones A.1.9, C.1.14-C.1.17, D/F21-25/F21-26 y H P1.
- **Severidad:** Alta. **Objetivo:** reflejar tarifas y servicios contratados en el estado de cuenta del estudiante.
- **Acción ejecutable:** configurar tarifa por ruta/servicio/período; crear cargos mensuales idempotentes vinculados a estudiante, contrato y período; gestionar altas, bajas, cambios y prorrateos; conciliar con pagos.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `CargosEstudiante`, `PagosAbonos`, `TransporteAsignaciones`, módulo de servicios.
- **Dependencias/riesgos:** inscripción, tarifas, cuentas por cobrar y ciclo escolar; riesgo de cargos duplicados o cobros después de una baja.
- **Alcance:** facturación de transporte; no ejecutar cobros bancarios ni crear cargos sin contrato/servicio vigente.
- **Criterios de aceptación:** tarifa versionada; cargo único por estudiante/servicio/período; prorrateo y cancelación auditables; conciliación con pagos; reintentos idempotentes.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe indica facturación parcial y ausencia de cargo automático recurrente completo.

---

<!-- ID: F21-TASK15 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK15] Auditar y migrar datos históricos de transporte al modelo maestro
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** registro TASK-036 de Auditoria.txt (etiquetado allí como F21-Task08, pero su alcance real es auditoría/migración, no GPS).
- **Severidad:** Alta. **Objetivo:** corregir rutas sin vehículo maestro, paradas JSON no estructuradas y asignaciones huérfanas sin crear entidades ficticias.
- **Acción ejecutable:** implementar/ejecutar `auditAndMigrateTransportData` con diagnóstico previo, reporte de discrepancias, vinculación de vehículos reales, normalización de paradas JSON y resolución de asignaciones huérfanas; autoaprovisionar solo cuando exista evidencia de una unidad real.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `auditAndMigrateTransportData`, `TransporteRutas`, `TransporteVehiculos`, `TransporteAsignaciones`.
- **Dependencias/riesgos:** F21-Task05/F21-Task06, identificadores maestros y relaciones de estudiantes; riesgo de inventar vehículos o reasignar estudiantes incorrectamente.
- **Alcance:** migración y reconciliación de datos existentes; no generar unidades ficticias ni borrar asignaciones sin resolución.
- **Criterios de aceptación:** informe antes/después; cada ruta refiere vehículo maestro válido o queda bloqueada para revisión; paradas usan esquema JSON validado; asignaciones huérfanas resueltas con evidencia; operación idempotente y auditable.
- **Prioridad:** P1 (asignada por impacto de integridad de datos; el registro TASK-036 no declara prioridad).
- **Estado:** Pendiente de revalidación (TASK-036 registra implementación, pero no evidencia suficiente de migración productiva).
- **Reconciliación:** TASK-036 está etiquetada F21-Task08 en Auditoria.txt, pero el contenido corresponde a migración de datos. Se crea F21-Task15 para preservar la tarea de migración sin apropiarse del ID F21-Task08 reservado en el informe para GPS.
- **Evidencia de cierre:** pendiente; el registro describe autoaprovisionamiento correctivo, pero no adjunta inventario de migración antes/después ni evidencia productiva.

---

<!-- ID: F25-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_25_INTEGRACIONES_EXTERNAS.md -->
### [ ] [F25-TASK04] Crear endpoint autenticado de webhooks para confirmaciones de pasarelas de pago
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F25-011, sección F.1 y G.4.
- **Severidad:** Alta. **Objetivo:** recibir confirmaciones asíncronas de pago y conciliarlas con transacciones institucionales.
- **Acción ejecutable:** implementar `handlePaymentGatewayWebhook`; validar firma HMAC sobre el cuerpo original, timestamp, nonce/eventId y proveedor configurado; comprobar importe/moneda/referencia; reservar evento idempotentemente y actualizar estado de pago solo después de validar.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `configureGatewayIntegration`, `IntegracionesPasarelas`, `TransaccionesPasarela`, `PagosAbonos`, `AuditoriaMigraciones`.
- **Dependencias/riesgos:** catálogo de integraciones F25-Task01, secretos seguros, conciliación y pagos; riesgo de falsificación, replay o acreditar pagos inexistentes.
- **Alcance:** recepción y conciliación; no confiar en la URL/importe/estado del cliente ni considerar la prueba sintética como webhook real.
- **Criterios de aceptación:** firma HMAC verificada; timestamp/nonce/eventId anti-replay; proveedor y endpoint autorizados; importe/moneda/referencia concilian; evento idempotente; discrepancias quedan en revisión; errores no acreditan pago.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara que las pasarelas se prueban sintéticamente y no existe endpoint autenticado de webhooks.

---

<!-- ID: F25-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_25_INTEGRACIONES_EXTERNAS.md -->
### [ ] [F25-TASK05] Procesar importaciones masivas en lotes reanudables
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F25-019, sección F.3 y G.5.
- **Severidad:** Alta. **Objetivo:** procesar archivos de más de 1,000 registros sin exceder el límite de ejecución de Apps Script.
- **Acción ejecutable:** particionar importaciones en bloques configurables (200 filas iniciales); persistir ejecuciónId, cursor, total, estado, errores y próximo lote; reanudar por trigger/worker; validar cada lote y evitar duplicados al reintentar.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `importDataWithColumnMapping`, `validateImportPreview`, `AuditoriaMigraciones`, cola de trabajos y triggers.
- **Dependencias/riesgos:** F25-Task02/03, cuotas GAS y consistencia de destino; riesgo de duplicación o lote parcialmente aplicado.
- **Alcance:** importación fraccionada; no mantener una sola ejecución síncrona para todo el archivo.
- **Criterios de aceptación:** chunk size configurable y validado; checkpoint durable; reanudación desde cursor; progreso visible; errores por fila/lote; rollback/compensación documentados; reintentos idempotentes; importación final concilia total leído/escrito/rechazado.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe advierte que archivos mayores a 1,000 filas pueden exceder seis minutos.

---

<!-- ID: F29-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK09] Procesar migraciones por lotes paginados y reanudables bajo límites GAS
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** BR-29-05; F29-11 y F29-20; secciones C.11/C.20, G e I.
- **Severidad:** Alta / P1. **Objetivo:** completar migraciones grandes sin exceder tiempo/cuotas y sin duplicar filas al reanudar.
- **Acción ejecutable:** particionar lotes (100 iniciales, configurables), persistir executionId/cursor/estado en PropertiesService o cola durable, controlar tiempo restante, checkpoints, backoff y reanudación; registrar fallos por fila y compensaciones.
- **Archivos/módulos:** servicios Academic/Accounting/Developer, `AuditoriaMigraciones`, `importDataWithColumnMapping`, triggers/colas y `PropertiesService`.
- **Dependencias/riesgos:** F29-Task01/06/07, F25-Task05 y TASK-154/TASK-227/TASK-265; riesgo de duplicación, cursor perdido o reintentos tras escritura parcial.
- **Alcance:** ejecución masiva y reanudación; no mantener un único proceso síncrono ni usar offsets inestables sin orden canónico.
- **Criterios de aceptación:** chunk size validado; cursor/checkpoint durable; idempotencia por registro/lote; pausa antes del límite; reanudación desde último commit; errores exportables; progreso reconciliable; pruebas con timeout, reinicio, lote parcialmente escrito y replay.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe señala riesgo de abortos por límite de seis minutos y falta de puntero persistente general.

---

<!-- ID: F29-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK13] Completar inventario, extracción y mapeo declarativo de fuentes legadas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F29-01/F29-02/F29-03; secciones B, C.1-C.3 y H.
- **Severidad:** Alta / P1. **Objetivo:** asegurar que cada fuente y estructura origen tenga un destino y una transformación documentados antes de migrar.
- **Acción ejecutable:** inventariar sistemas, bases, archivos, entidades, responsables, volumen, calidad y dependencias; crear conectores de extracción de solo lectura; versionar perfiles de mapeo origen-destino, transformaciones y reglas de normalización; conservar muestras/checksums.
- **Archivos/módulos:** servicios Academic/Accounting/Developer, `AuditoriaMigraciones`, `validateImportPreview`, F25-Task02 (perfiles de mapeo) y F25-Task01 (catálogo de integraciones).
- **Dependencias/riesgos:** acceso autorizado a fuentes legadas, F29-Task01/06 y F25-Task02; riesgo de extraer datos incompletos o mapear campos incompatibles.
- **Alcance:** inventario, extracción y transformación reproducible; no conectar fuentes sin autorización ni modificar los sistemas origen.
- **Criterios de aceptación:** catálogo de fuentes con propietario y fecha; extracción reproducible/solo lectura; perfiles versionados; campos sin correspondencia quedan identificados; conteos/checksums de origen; pruebas con formatos, codificaciones y columnas variables.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz H califica inventario, extracción y mapeo como parciales.

---

<!-- ID: F30-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK07] Integrar pasarela alternativa de notificaciones y gestión de cuotas de correo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F30-06; cuota diaria MailApp y ausencia de SMTP alternativo.
- **Severidad:** Alta / P1. **Objetivo:** mantener entrega de notificaciones críticas cuando se agote o degrade la cuota de Google Apps Script.
- **Acción ejecutable:** ampliar `TASK-316` y `TASK-064` para registrar cuota disponible, clasificar prioridad, encolar envíos, conmutar a proveedor alternativo configurado y deduplicar por destinatario/evento; exigir configuración y prueba del proveedor antes de activarlo.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `sendMultiChannelNotification`, `retryFailedNotificationsQueue`, `CanalesProveedoresConfig`, monitor de cuotas y UI administrativa.
- **Dependencias/riesgos:** TASK-316 (multicanal/reintentos), TASK-064 (cuotas/alertas), F25-Task01 (catálogo de integraciones); riesgo de duplicar envíos, exponer datos a proveedor o exceder límites del canal alternativo.
- **Alcance:** failover de correo y canales; no enviar datos sensibles a proveedores no aprobados ni asumir SMTP disponible sin credenciales/consentimiento.
- **Criterios de aceptación:** cuota medida/estimada identificada; umbral configurable (85% inicial); prioridad de mensajes; failover solo ante condición definida; idempotencia/deduplicación compartida; consentimiento y secretos seguros; pruebas de cuota agotada, proveedor caído, reintento y no duplicación.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de TASK-316/TASK-064).
- **Evidencia de cierre:** pendiente; F30-06 identifica ausencia de pasarela SMTP alternativa y riesgo de agotamiento de cuota.

---

<!-- ID: F35-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK06] Persistir perfiles de mapeo reutilizables por formato y origen
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F35-14; CAR-F35-14.
- **Severidad:** Alta / P1 en la matriz E. **Objetivo:** reutilizar correspondencias de columnas para proveedores y archivos recurrentes.
- **Acción ejecutable:** ampliar F25-Task02 con perfiles de importador que guarden origen/proveedor, entidad destino, encabezados, mapeo, reglas, locale y versión; validar compatibilidad antes de aplicar.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `PerfilesMapeoImportacion`, `importDataWithColumnMapping`, UI de mapeo.
- **Dependencias/riesgos:** F25-Task02, F35-Task01/02/17; riesgo de reutilizar perfiles obsoletos o de otro módulo.
