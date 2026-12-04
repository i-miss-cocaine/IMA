- **Acción ejecutable:** integrar vencimientos, ausencias y procesos laborales al bus institucional; definir destinatarios por rol/ámbito, preferencias, deduplicación, estado de entrega y manejo de fallos.
- **Archivos/módulos:** accounting-service, user-service, `BandejaNotificaciones` y dashboard RR. HH.
- **Dependencias/riesgos:** preferencias, permisos, identidad, idempotencia y privacidad; riesgo de duplicación o divulgación de información sensible.
- **Alcance:** entrega push integrada; no crear segundo motor ni incluir diagnósticos médicos o datos sensibles en el mensaje.
- **Criterios de aceptación:** máximo una notificación por destinatario/evento; destinatarios autorizados; preferencias respetadas; fallos trazados/recuperables; contenido no expone datos sensibles.
- **Prioridad:** P2. **Estado:** Pendiente. **Tipo:** nueva tarea derivada de la tabla E.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F17-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md -->
### [ ] [F17-TASK11] Implementar suite automatizada de pruebas y regresión de la Fase 17
- **Severidad:** Media-alta (Aseguramiento de Calidad)
- **Componentes Afectados:** `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs`.
- **Solución Propuesta:** Crear `runPhase17PayrollAndCompensationRegressionSuite` validando las deducciones de ley, horas extras del Art. 330, partida doble y boletas de pago.

- **Hallazgo de origen:** backlog G.3 y SC-17 de sección I (suite pendiente de desarrollo).
- **Severidad:** Media-alta. **Objetivo:** comprobar cálculo salarial, novedades, obligaciones legales, contabilidad y boletas con pruebas conductuales.
- **Acción ejecutable:** crear `runPhase17PayrollAndCompensationRegressionSuite` con pruebas para salario contractual y cambios intra-período, horas extras/ausencias/incapacidades, préstamos, aportes patronales, ISR anualizado, 13º/14º mes, asiento de partida doble, boletas y privacidad ABAC; integrar casos de AUD-NG-019..022 y AUD-NG-028.
- **Archivos/módulos:** `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs`, servicios accounting y datos de prueba aislados.
- **Dependencias/riesgos:** harness de pruebas, Apps Script, datos aislados, reglas fiscales versionadas y contratos de servicio; riesgo de falsos PASS si solo se comprueba presencia de símbolos o variables simuladas.
- **Alcance:** regresión específica de planillas/compensaciones; reutilizar infraestructura de pruebas existente y no duplicar suites genéricas.
- **Criterios de aceptación:** casos positivos/negativos ejecutan operaciones reales o dobles conductuales fieles; pruebas detectan los defectos AUD-NG-019..022 y AUD-NG-028; se validan persistencia, idempotencia, concurrencia y permisos; resultados reproducibles con entorno/versión/evidencia.
- **Prioridad:** P2 (severidad media-alta). **Estado:** Pendiente.
- **Reconciliación:** AUD-NG-161 documenta suites nominales que no prueban operaciones reales y no cubren planilla; la suite Fase 17 debe reutilizar el harness sin duplicar infraestructura, pero demostrar los contratos específicos de nómina.
- **Evidencia de cierre:** pendiente; el informe indica expresamente que SC-17 no dispone de suite automatizada específica.

---

<!-- ID: F19-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK08] Identificar activos y artículos mediante códigos QR/Barcode
- **Hallazgo de origen:** secciones C.2.7, D, E/F19-07 y H P2.
- **Severidad:** Media. **Objetivo:** facilitar identificación física y consulta móvil sin digitación manual.
- **Acción ejecutable:** generar códigos QR/barcode únicos para activos y artículos; permitir lectura desde interfaz móvil para consultar ficha, ubicación, custodio y movimientos autorizados.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `ActivosPatrimoniales`, `CatalogoArticulos`, `js/accounting.js` y vistas móviles.
- **Dependencias/riesgos:** F19-Task05, identificadores persistentes, permisos y biblioteca de generación/lectura; riesgo de códigos duplicados o exposición de datos patrimoniales.
- **Alcance:** identificación y consulta; no incluir información sensible en el QR ni permitir cambios sin autenticación.
- **Criterios de aceptación:** código único y estable; lectura devuelve ficha correcta; activos/artículos inactivos se identifican como tales; acceso respeta rol; reimpresión no genera ID nuevo.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara ausente la trazabilidad QR/barcode.

---

<!-- ID: F20-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK12] Identificar y escanear ejemplares mediante códigos QR/barcode
- **Hallazgo de origen:** secciones D/F20-07 y G P2.
- **Severidad:** Media. **Objetivo:** acelerar préstamos/devoluciones y reducir errores de digitación.
- **Acción ejecutable:** generar etiquetas QR/barcode por EjemplarID; permitir escaneo móvil para recuperar ficha y ejecutar operaciones autorizadas.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `BibliotecaEjemplares`, `js/accounting.js`, UI móvil.
- **Dependencias/riesgos:** F20-Task03, cámara/dispositivo, permisos y estado del ejemplar; riesgo de códigos duplicados o acceso no autorizado.
- **Alcance:** identificación de ejemplar; no incluir datos personales o historial de préstamos dentro del código.
- **Criterios de aceptación:** código único y estable; escaneo resuelve ejemplar correcto; etiqueta reimprimible sin cambiar ID; operaciones requieren autenticación y validación de estado.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara ausentes códigos QR/barcode.

---

<!-- ID: F21-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK11] Implementar checklist preoperacional de seguridad vehicular
- **Hallazgo de origen:** secciones C.1.13, D/F21-39 y H P2.
- **Severidad:** Media. **Objetivo:** detectar condiciones inseguras antes de iniciar un recorrido.
- **Acción ejecutable:** registrar inspección diaria de frenos, llantas, luces, cinturones, botiquín, salidas de emergencia y documentación; bloquear salida si hay defecto crítico y crear orden de mantenimiento.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `TransporteVehiculos`, `MantenimientoOrdenes`, UI de conductor.
- **Dependencias/riesgos:** F21-Task05 y mantenimiento; riesgo de habilitar unidad insegura por checklist incompleto.
- **Alcance:** inspección previa por viaje/turno; no reemplazar revisión técnico-mecánica legal.
- **Criterios de aceptación:** checklist fechado por conductor/unidad; campos obligatorios; defectos críticos bloquean despacho; orden de mantenimiento vinculada; auditoría conserva respuestas y responsable.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se acredita checklist preoperacional.

---

<!-- ID: F21-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK12] Gestionar solicitudes familiares de cambio temporal de parada
- **Hallazgo de origen:** secciones D/F21-43 y H P2.
- **Severidad:** Media. **Objetivo:** tramitar cambios temporales de parada con autorización verificable.
- **Acción ejecutable:** permitir que tutor autenticado solicite cambio con estudiante, fecha, parada actual/nueva, motivo y vigencia; someter a aprobación; actualizar manifiesto solo tras aprobar.
- **Archivos/módulos:** portal familiar, `backend/accounting-service/Code.gs`, `TransporteAsignaciones`, nueva entidad de solicitudes/cambios.
- **Dependencias/riesgos:** F21-Task02, F21-Task06, capacidad y horarios; riesgo de entregar menor en parada no autorizada.
- **Alcance:** cambio temporal autorizado; no modificar permanentemente ruta sin proceso administrativo.
- **Criterios de aceptación:** solicitante vinculado al estudiante; aprobación antes de aplicar; cambio con fecha de inicio/fin; conductor ve versión vigente; historial y notificación quedan registrados.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara ausente el trámite digital.

---

<!-- ID: F21-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK13] Administrar transporte extraordinario, excursiones y eventos deportivos
- **Hallazgo de origen:** secciones A.1.9, D/F21-36..F21-38 y H P2.
- **Severidad:** Media. **Objetivo:** gestionar viajes especiales con controles equivalentes de seguridad.
- **Acción ejecutable:** crear solicitud de viaje especial con destino, fecha/hora, pasajeros, autorización, vehículo, conductor, acompañantes, ruta y lista de entrega; validar seguros/licencias/capacidad y aprobación.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `TransporteRutas`, `TransporteVehiculos`, `TransporteViajes`, portal familiar y permisos.
- **Dependencias/riesgos:** F21-Task03/F21-Task04/F21-Task05; riesgo de excursiones sin autorización o sin control de pasajeros.
- **Alcance:** viajes fuera de ruta regular; no omitir abordaje, entrega autorizada ni cierre físico.
- **Criterios de aceptación:** autorización previa; unidad/conductor vigentes; cupo validado; manifiesto y responsables; entrega segura; cierre con barrido físico.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara ausente la gestión de viajes extraordinarios.

---

<!-- ID: F23-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK05] Implementar temporizadores SLA, escalamiento, notificaciones y métricas
- **Hallazgo de origen:** F23-006, F23-016, F23-027 y F23-030; H; AUD-NG-206.
- **Severidad:** Alta. **Objetivo:** detectar trámites estancados, escalar responsables y alertar sobre sobrecarga.
- **Acción ejecutable:** trigger programado que evalúe vencimiento por etapa/rol; registrar pausas y tiempos de ciclo; escalar según política; notificar con deduplicación atómica; generar alertas de carga excesiva.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `processWorkflowSLAEscalations`, `FlujosAprobacion`, `SolicitudesTramites`, `BandejaNotificaciones`, `sendMultiChannelNotification`, `createUserNotification`.
- **Dependencias/riesgos:** F23-Task03, TASK-316/TASK-318 y preferencias; riesgo de spam o escalamiento incorrecto.
- **Alcance:** SLA y alertas; no crear segundo motor multicanal.
- **Criterios de aceptación:** trigger reanudable/idempotente; escalamiento usa etapa/rol vigente; pausas excluidas según política; deduplicación resistente a concurrencia; entregas/fallos registrados; métricas y sobrecarga calculadas.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Reconciliación:** TASK-318/TASK-316 son componentes relacionados; AUD-NG-206 detecta lectura+append no atómica y ausencia de `deduplicationKey` persistida. Coordinar sin duplicar notificaciones.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F23-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK11] Diseñar interfaz visual de flujos con validación de etapas
- **Hallazgo de origen:** F23-001 y sección C (diseñador BPMN/No-Code).
- **Severidad:** Media. **Objetivo:** permitir configurar flujos sin editar JSON plano manualmente.
- **Acción ejecutable:** crear editor visual de etapas, roles, transiciones, condiciones y estados terminales; validar esquema/referencias antes de publicar; versionar cambios.
- **Archivos/módulos:** dashboard de administración, `backend/user-service/Code.gs`, `saveApprovalWorkflow`, `FlujosAprobacion`.
- **Dependencias/riesgos:** F23-Task01/F23-Task04, esquema BPMN/JSON y permisos; riesgo de publicar flujos inválidos.
- **Alcance:** diseñador/validador; no ejecutar código arbitrario.
- **Criterios de aceptación:** crear/editar visualmente; validar pasos iniciales/revisión/terminales; detectar referencias/compuertas inválidas; vista previa; publicación versionada y auditada.
- **Prioridad:** P2 (propuesta operativa). **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica JSON plano y ausencia de diseñador.

---

<!-- ID: F24-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_24_INFORMES_INDICADORES_ANALISIS_INSTITUCIONAL.md -->
### [ ] [F24-TASK05] Programar y distribuir automáticamente informes institucionales
- **Hallazgo de origen:** F24-014, F24-015 y G.5.
- **Severidad:** Alta. **Objetivo:** entregar balances y estados académicos periódicamente a destinatarios autorizados.
- **Acción ejecutable:** crear `scheduleInstitutionalReportDispatch` con informe, filtros, periodicidad, zona horaria, destinatarios, formato, vigencia y propietario; ejecutar triggers con deduplicación; usar enlaces privados temporales o adjuntos protegidos.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `backend/accounting-service/Code.gs`, `ProgramacionInformes`, `sendMultiChannelNotification`, `MailApp`, dashboard de informes.
- **Dependencias/riesgos:** F24-Task01/04, preferencias/consentimientos, RBAC/ABAC y cuotas; riesgo de divulgar informes financieros/académicos a destinatarios incorrectos.
- **Alcance:** programación y distribución; no compartir hojas públicas ni enviar datos sensibles a listas sin validación.
- **Criterios de aceptación:** programación con propietario/periodicidad/zona horaria; destinatarios verificados; filtros se conservan; envío idempotente; enlaces privados con expiración; fallos/reintentos registrados; revocación de schedule; cuota y límite de ejecución controlados.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara ausentes programación y distribución automática.

---

<!-- ID: F24-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_24_INFORMES_INDICADORES_ANALISIS_INSTITUCIONAL.md -->
### [ ] [F24-TASK09] Desarrollar metas, analítica predictiva y detección de anomalías
- **Hallazgo de origen:** F24-021, F24-A01, F24-A02 y J.
- **Severidad:** Media. **Objetivo:** comparar resultados reales con metas y detectar patrones atípicos para revisión humana.
- **Acción ejecutable:** crear `MetasIndicadores` con indicador, unidad, período, unidad institucional, objetivo, responsable y vigencia; añadir detección de anomalías académicas/financieras con umbrales explicables y validación humana; reservar analítica predictiva para modelos evaluados y versionados.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `MetasIndicadores`, dashboards.
- **Dependencias/riesgos:** F24-Task02/03/08, calidad histórica y gobernanza; riesgo de presentar predicciones como hechos o sesgos por datos incompletos.
- **Alcance:** metas y señales explicables; no automatizar decisiones académicas/financieras a partir de predicciones.
- **Criterios de aceptación:** metas con propietario y período; cálculo real vs objetivo; anomalías explicables con fuente; modelo predictivo evaluado/validado antes de uso; revisión humana; sesgos y falsos positivos documentados.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica metas, predicción y anomalías como ausentes/parciales.

---

<!-- ID: F24-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_24_INFORMES_INDICADORES_ANALISIS_INSTITUCIONAL.md -->
### [ ] [F24-TASK10] Ampliar alertas tempranas a riesgo financiero y operativo con datos reales
- **Hallazgo de origen:** F24-022, F24-A02 y F11-Task08 como dependencia cruzada.
- **Severidad:** Media. **Objetivo:** detectar morosidad, sobrecostos y desviaciones operativas además del riesgo académico.
