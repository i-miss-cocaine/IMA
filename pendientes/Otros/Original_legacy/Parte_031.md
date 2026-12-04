- **Alcance:** UI para alertas existentes; no duplicar cálculo backend ni enviar notificaciones sin autorización.
- **Criterios de aceptación:** alertas visibles solo a roles autorizados; filtros por vencimiento/estado; datos concilian con API; estados distinguibles; acceso no autorizado denegado.
- **Prioridad:** P1. **Estado:** Pendiente. **Tipo:** nueva tarea derivada de la tabla E.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F16-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK12] Validar colisiones entre jornadas laborales y horarios académicos
- **Hallazgo de origen:** tabla E/F16-09: horarios docentes cruzados en memoria y falta validación de colisiones.
- **Severidad:** Alta (P1 en tabla E). **Objetivo:** impedir asignaciones incompatibles a una misma persona.
- **Acción ejecutable:** validar disponibilidad al crear/modificar jornadas, turnos, sustituciones y asignaciones docentes; comparar intervalos, vigencia, zona horaria y persona; rechazar conflictos antes de persistir.
- **Archivos/módulos:** accounting-service, academic-service, `HorariosLaborales`, `AsignacionesTurnosLaborales`, `AsignacionesDocentes`.
- **Dependencias/riesgos:** modelos de horario/sustitución, concurrencia y calendarios; riesgo de doble asignación o jornadas imposibles.
- **Alcance:** validación cruzada laboral/académica; no rediseñar motores de horarios.
- **Criterios de aceptación:** conflictos detectados antes de guardar; intervalos válidos siguen funcionando; pruebas cubren cruces de día, vigencia y concurrencia; error identifica colisión sin exponer datos ajenos.
- **Prioridad:** P1. **Estado:** Pendiente. **Tipo:** nueva tarea derivada de la tabla E.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F18-TASK08 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK08] Capitalizar activos fijos desde la recepción de compras
- **Severidad:** Alta (Control patrimonial institucional)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `ActivosPatrimoniales`, `RecepcionesCompra`.
- **Solución Propuesta:** Si la compra está categorizada como "Bienes Capitalizables / Activos", permitir crear el registro del activo con número de serie, ubicación y custodio directamente desde la recepción.

- **Hallazgo de origen:** sección G, necesidad de integrar compras de bienes capitalizables con el registro patrimonial.
- **Severidad:** Alta. **Objetivo:** mantener trazabilidad entre recepción física y alta patrimonial.
- **Acción ejecutable:** permitir crear el activo desde la recepción cuando la compra esté clasificada como bien capitalizable, capturando serie, ubicación y custodio.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `ActivosPatrimoniales`, `RecepcionesCompra`.
- **Dependencias/riesgos:** clasificación contable y recepción confirmada; riesgo de activos duplicados o dados de alta sin recepción.
- **Alcance:** alta patrimonial desde recepción; no incluye depreciación ni bajas de activos.
- **Criterios de aceptación:** solo recepciones conformes permiten alta; cada activo conserva vínculo con orden/recepción; número de serie y registro no se duplican.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se aportan pruebas de integración.

---

<!-- ID: F19-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK06] Programar mantenimiento preventivo recurrente y alertas anticipadas
- **Hallazgo de origen:** sección C.2.15 y H P1.
- **Severidad:** Alta. **Objetivo:** generar planes periódicos de mantenimiento antes del vencimiento de cada intervención.
- **Acción ejecutable:** añadir periodicidad por activo/ubicación, próxima fecha, responsable y tolerancia; generar órdenes o alertas anticipadas sin duplicar órdenes abiertas.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `manageMaintenanceOrder`, `getMaintenanceOrders`, `MantenimientoOrdenes`, dashboard de mantenimiento y mecanismo de programación disponible.
- **Dependencias/riesgos:** historial de órdenes, estado del activo, repuestos y alertas; riesgo de generar órdenes duplicadas o programar equipos dados de baja.
- **Alcance:** planificación recurrente y alertas; no sustituir el flujo de mantenimiento correctivo.
- **Criterios de aceptación:** frecuencia configurable; próxima fecha calculada; alertas previas; una sola orden activa por ciclo; reprogramación/cancelación trazable; activos fuera de servicio excluidos según regla.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe indica que solo se pueden registrar órdenes preventivas manuales.

---

<!-- ID: F20-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK07] Implementar renovaciones con bloqueo por reservas pendientes
- **Hallazgo de origen:** secciones C.3, D/F20-14, E.5 y G P1.
- **Severidad:** Alta. **Objetivo:** permitir renovación controlada sin perjudicar a usuarios en lista de espera.
- **Acción ejecutable:** agregar acción de renovación que valide préstamo activo, límite de renovaciones, mora y reservas pendientes; actualizar fecha prevista con política vigente.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `processLibraryLoan` o acción de renovación dedicada, `BibliotecaPrestamos`, `BibliotecaReservas`.
- **Dependencias/riesgos:** F20-Task01 y F20-Task04; riesgo de extender préstamos cuando existe reserva o de renovar préstamos vencidos sin regularización.
- **Alcance:** renovación de préstamos; no sustituir el flujo de devolución.
- **Criterios de aceptación:** renovación solo si cumple política; reserva pendiente bloquea renovación; máximo configurable; nueva fecha se calcula; evento queda auditado.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara ausente el control de renovación.

---

<!-- ID: F21-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK07] Desarrollar portal operativo y familiar de transporte escolar
- **Hallazgo de origen:** secciones A.2, B, C.1.18, D/F21-28 y H P1.
- **Severidad:** Alta. **Objetivo:** habilitar administración, operación de conductores y consulta familiar segura.
- **Acción ejecutable:** crear vistas responsivas para administración de rutas/asignaciones, operación de conductores y consulta familiar de hijos, paradas, horarios, estado de viaje y solicitudes; aplicar filtros ABAC y sesión autenticada.
- **Archivos/módulos:** dashboards institucionales, dashboard de padres, `js/accounting.js`, `backend/accounting-service/Code.gs`.
- **Dependencias/riesgos:** F21-Task02, F21-Task03, F21-Task05 y F21-Task06; riesgo de exponer ubicación de menores o presentar datos desactualizados.
- **Alcance:** interfaz de transporte; no asumir que los endpoints existentes equivalen a portal funcional.
- **Criterios de aceptación:** panel admin gestiona rutas; conductor ve solo viaje asignado; padre ve solo sus hijos; estado/ETA muestra timestamp de actualización; UI móvil accesible; acciones respetan RBAC/ABAC.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Reconciliación:** TASK-035 aparece etiquetada F21-Task07, pero su contenido es sincronización de mantenimiento con estado del vehículo, no portal operativo/familiar. No se considera evidencia de este portal.
- **Evidencia de cierre:** pendiente; el informe declara ausente la interfaz dedicada.

---

<!-- ID: F21-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK08] Implementar seguimiento GPS, ETA y alertas de retraso/desvío
- **Hallazgo de origen:** secciones A.1.7, B, C.1.10-C.1.11, D/F21-10/F21-11 y H P1.
- **Severidad:** Alta. **Objetivo:** ofrecer seguimiento de recorridos con privacidad estricta y alertas oportunas.
- **Acción ejecutable:** registrar posiciones GPS de viaje con timestamp, precisión y viaje activo; calcular ETA por parada; detectar retrasos/desvíos; enviar avisos solo a tutores/roles autorizados y no exponer enlaces públicos.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, servicio GPS/telemetría, `TransporteViajes`, `TransporteRutas`, servicio multicanal y portal familiar.
- **Dependencias/riesgos:** F21-Task02/F21-Task06/F21-Task07, conectividad y proveedor GPS; riesgo de rastreo indebido de menores o datos GPS obsoletos.
- **Alcance:** telemetría y avisos; no almacenar ubicación indefinidamente ni compartir enlaces públicos.
- **Criterios de aceptación:** posición asociada a viaje activo; ETA indica hora de actualización; desvío/retraso genera evento; acceso requiere sesión y relación autorizada; política de retención aplicada; fallos de señal se muestran como datos no actualizados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Reconciliación:** TASK-036 aparece etiquetada F21-Task08, pero su contenido es auditoría/migración de datos; no se considera implementación GPS.
- **Evidencia de cierre:** pendiente; el informe declara ausente el seguimiento GPS.

---

<!-- ID: F22-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md -->
### [ ] [F22-TASK07] Habilitar formularios imprimibles y carga posterior de escaneos
- **Hallazgo de origen:** secciones D/F22-06/F22-07 y H P1.
- **Severidad:** Alta. **Objetivo:** permitir completar formularios manualmente y vincular el escaneo al expediente correcto.
- **Acción ejecutable:** generar PDF en blanco desde definición/versionado del formulario; al cargar escaneo, validar binariamente con F22-Task01, asociar FormID/versión/solicitud/estudiante y registrar estado de revisión.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `FormulariosInstitucionales`, `SolicitudesTramites`, `dashboard-padres.html`, `js/portal-padres.js`.
- **Dependencias/riesgos:** F22-Task01, formularios versionados, almacenamiento privado y expediente; riesgo de escaneos huérfanos o asignados a otra persona.
- **Alcance:** descarga de formulario en blanco y recepción del escaneo; no tratar el escaneo como firma avanzada.
- **Criterios de aceptación:** PDF corresponde a versión publicada; carga valida contenido; documento queda asociado a solicitud/expediente; revisión humana conserva responsable/fecha; acceso privado.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz no acredita el ciclo descarga-imprime-escanea.

---

<!-- ID: F23-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK12] Integrar delegaciones temporales con transferencia efectiva de trámites
- **Hallazgo de origen:** F23-007 y J (delegación parcial).
- **Severidad:** Alta. **Objetivo:** dar continuidad durante ausencias sin perder responsabilidad ni trazabilidad.
- **Acción ejecutable:** al activar delegación vigente, transferir/compartir tareas según alcance y fechas; al vencer/revocar, reasignar pendientes al titular/supervisor; registrar cadena de delegación.
- **Archivos/módulos:** `backend/user-service/Code.gs`, delegaciones de seguridad, `SolicitudesTramites`, `RevisionesDecisionesTramite`, bandeja.
- **Dependencias/riesgos:** F23-Task03 y autorización contextual; riesgo de transferir fuera de ámbito o mantener acceso tras vencimiento.
- **Alcance:** delegación de tareas; no elevar permisos ni cambiar titularidad histórica.
- **Criterios de aceptación:** delegación con inicio/fin/alcance; tareas transferidas según política; vencimiento restaura asignación; decisiones atribuidas al autenticado; historial consultable.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la tabla J declara que la delegación no transfiere trámites.

---

<!-- ID: F23-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK13] Implementar colas asíncronas, control de cuotas, backoff y circuit breaker
- **Hallazgo de origen:** F23-011/F23-026 y secciones A/D/F/J.
- **Severidad:** Alta. **Objetivo:** evitar que tareas pesadas bloqueen el dispatcher o queden incompletas ante cuotas/red.
- **Acción ejecutable:** separar notificaciones, PDFs y asientos de la respuesta síncrona; encolar trabajos con ID/correlationId, estado, intentos y próxima ejecución; aplicar backoff exponencial, límites, circuit breaker y recuperación idempotente.
- **Archivos/módulos:** servicios User/Academic/Accounting/Developer, cola de trabajos, triggers, `delegateToTaskService`.
- **Dependencias/riesgos:** F23-Task06/F23-Task07, cuotas GAS y persistencia; riesgo de pérdida/duplicación o ejecución superior a seis minutos.
- **Alcance:** trabajos pesados y comunicación interservicio; no crear colas paralelas incompatibles.
- **Criterios de aceptación:** trabajo pesado retorna estado; cola persiste; reintentos exponenciales limitados; circuit breaker evita cascadas; fallos terminales visibles; idempotencia y correlationId preservados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica ejecución síncrona y ausencia de backoff/circuit breaker.

---

<!-- ID: F23-TASK14 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK14] Estandarizar auditoría estructurada de eventos de workflow
- **Hallazgo de origen:** F23-012 y J (eventos incompletos); coordinación con AUD-NG-145/AUD-NG-224 y TASK-504.
- **Severidad:** Alta. **Objetivo:** registrar transiciones, asignaciones, delegaciones, errores y escalamiento con actor y correlación.
- **Acción ejecutable:** integrar escritor canónico de eventos con actor autenticado, correlationId, entidad/solicitud, acción, estado anterior/nuevo, severidad y timestamp; sanitizar PII y no silenciar fallos.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `RevisionesDecisionesTramite`, `HistorialCambiosEntidad`, logger institucional.
- **Dependencias/riesgos:** F23-Task01/F23-Task08, esquema canónico; riesgo de PII expuesta o mutaciones sin evidencia.
- **Alcance:** eventos workflow; reutilizar AUD-NG-145/AUD-NG-224 y TASK-504, no crear segundo sistema.
- **Criterios de aceptación:** eventos de todas las transiciones; actor desde sesión; correlationId propagado; datos sensibles redactados; append fallido genera error/recuperación; consulta por solicitud/actor/fecha.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la tabla J identifica cobertura de auditoría incompleta.

---

<!-- ID: F24-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_24_INFORMES_INDICADORES_ANALISIS_INSTITUCIONAL.md -->
### [ ] [F24-TASK03] Implementar DataMart y agregaciones históricas periódicas para informes
- **Hallazgo de origen:** F24-016, F24-017, F24-024, E.2 y G.3; relación con TASK-235.
- **Severidad:** Crítica. **Objetivo:** reducir consultas repetitivas sobre hojas transaccionales y mantener indicadores históricos reproducibles.
- **Acción ejecutable:** diseñar agregados diarios/periódicos para matrícula, rendimiento, asistencia, cobranza, flujo de caja y operación; generar snapshots con período, fuente, versión del indicador y timestamp; programar triggers reanudables; definir una tabla canónica de agregación y particiones históricas.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `ResumenesIndicadoresDiarios` o `ResumenesIndicadoresHistoricos`, triggers Apps Script y reportes.
- **Dependencias/riesgos:** F24-Task02, fuentes distribuidas F24-025, cuotas Apps Script y períodos históricos; riesgo de agregados duplicados/desfasados o cambios retroactivos.
- **Alcance:** agregación y consulta histórica; no mantener dos DataMart paralelos con esquemas incompatibles.
