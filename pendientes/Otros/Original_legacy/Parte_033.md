- **Archivos/módulos afectados:** `js/ui-common.js`, `initOfflineDB`, `queueOfflineAction`, `syncOfflineQueue`, Service Worker y gestión de cola.
- **Dependencias:** F28-Task02 (Service Worker), IndexedDB, tokens de idempotencia y resolución de conflictos.
- **Alcance técnico:** disparo y reintento de sincronización; no cambia reglas de negocio ni permite repetir mutaciones no idempotentes.
- **Criterios de aceptación verificables:** (1) registro de sync ocurre cuando se encola trabajo y hay soporte; (2) evento ejecuta sincronización controlada; (3) fallback online/manual funciona sin Background Sync; (4) operaciones no se duplican; (5) conflictos conservan opciones de resolución; (6) errores transitorios reintentan según política; (7) pruebas con navegador compatible/no compatible y red intermitente.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: F29-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK06] Implementar validación en tres fases con simulación dryRun
- **Hallazgo de origen:** BR-29-06; F29-04 y F29-11; secciones C.4/C.11, G e I.
- **Severidad:** Alta / P1 (con controles P0 de integridad). **Objetivo:** detectar errores estructurales, de identidad y relacionales antes de escribir en destino.
- **Acción ejecutable:** implementar fases de validación de esquema/tipos, identidad/duplicados y relaciones/reglas de negocio; añadir `dryRun` obligatorio para simulaciones, matriz de errores exportable y bloqueo de escritura si existen errores críticos.
- **Archivos/módulos:** servicios Academic/Accounting/Developer, `validateImportPreview`, `importDataWithColumnMapping`, `AuditoriaMigraciones`, F25-Task03.
- **Dependencias/riesgos:** F29-Task01/02/03/13, F25-Task03 y F25-Task05; riesgo de que dryRun ejecute escrituras indirectas o de que validaciones incompletas permitan datos corruptos.
- **Alcance:** validación previa sin mutación de destino; no sustituir pruebas piloto ni conciliación final.
- **Criterios de aceptación:** dryRun no crea/edita/elimina datos ni dispara notificaciones; tres fases identifican errores y severidad; reporte identifica fila/campo/regla; errores críticos bloquean commit; reejecución determinista; pruebas con archivos inválidos, relaciones faltantes y reimportación.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe reconoce preview básico, pero no modo dryRun integral sin escrituras.

---

<!-- ID: F29-TASK15 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK15] Transferir documentos y archivos institucionales conservando sus relaciones
- **Hallazgo de origen:** F29-08; sección C.8 y H.
- **Severidad:** Alta / P1. **Objetivo:** trasladar archivos y expedientes sin perder metadatos, referencias, propiedad ni permisos.
- **Acción ejecutable:** implementar proceso de transferencia con manifiesto, IDs estables, checksum, metadatos, ACL revisadas y actualización de referencias en expedientes; registrar archivos omitidos o duplicados y permitir reanudación.
- **Archivos/módulos:** servicios User/Academic/Developer, Google Drive, expedientes, `AuditoriaMigraciones` y F29-Task11.
- **Dependencias/riesgos:** F29-Task01/06/07/11/13 y TASK-151/152; riesgo de enlaces rotos, exposición de archivos o pérdida de metadatos.
- **Alcance:** transferencia y vinculación documental; F29-Task11 verifica checksum, esta tarea ejecuta la migración y preserva permisos.
- **Criterios de aceptación:** manifiesto de origen/destino completo; referencias actualizadas; ACL de destino no más permisivas; checksum coincide; duplicados se identifican; fallos son reanudables; pruebas de archivo grande, sin permisos, referencia rota y archivo duplicado.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz H acredita URLs de Drive, pero clasifica la migración documental como parcial.

---

<!-- ID: F29-TASK18 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK18] Fortalecer trazabilidad de lotes, reportes y medición de capacidad de migración
- **Hallazgo de origen:** F29-19/F29-20; secciones C.19/C.20 y H.
- **Severidad:** Alta / P1. **Objetivo:** conocer qué se migró, cuándo, por quién, con qué resultado y bajo qué límites operativos.
- **Acción ejecutable:** ampliar `AuditoriaMigraciones` y `getMigrationLogs` con executionId, sourceId, entity, lote, cursor, inicio/fin, filas leídas/escritas/rechazadas, bytes, duración, reintentos, error, checksum y actor; medir cuotas reales y emitir reportes/alertas.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `AuditoriaMigraciones`, `getMigrationLogs`, TASK-064.
- **Dependencias/riesgos:** F29-Task09/16, TASK-064 y AUD-NG-145; riesgo de bitácora incompleta, métricas estimadas presentadas como reales o exposición de PII.
- **Alcance:** observabilidad específica de migración; no duplicar el monitor general de cuotas ni registrar payloads sensibles completos.
- **Criterios de aceptación:** cada lote correlacionado; métricas de capacidad etiquetadas por fuente y ventana; logs sanitizados; reportes reproducibles; alertas de cuota/tiempo; checkpoints verificables; pruebas de fallo/reanudación y conciliación de contadores.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación coordinada con TASK-064/AUD-NG-145).
- **Evidencia de cierre:** pendiente; la matriz H califica trazabilidad y reportes de migración como parciales.

---

<!-- ID: F30-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK06] Unificar trazabilidad y correlación de eventos interservicio (Trace ID)
- **Hallazgo de origen:** F30-05; ausencia de visor interactivo con `correlationId` transversal.
- **Severidad:** Alta / P1. **Objetivo:** reconstruir el recorrido completo de una operación entre microservicios desde un único identificador.
- **Acción ejecutable:** ampliar `AUD-NG-145` y `AUD-NG-083` para generar/propagar `correlationId` y `requestId` desde el cliente hasta cada servicio; conectar eventos y logs en un visor con filtros por usuario autorizado, servicio, acción, fecha y severidad.
- **Archivos/módulos:** `js/api.js`, servicios User/Academic/Accounting/Task/Exam/Developer, `logStructuredEvent`, `RegistroEventos`, `LogsSistema`, dashboard Developer.
- **Dependencias/riesgos:** AUD-NG-145, AUD-NG-083 y AUD-NG-161; riesgo de fuga de PII o de correlaciones incompletas si un servicio no propaga el contexto.
- **Alcance:** correlación técnica y visor; no sustituir la auditoría de negocio ni exponer payloads sensibles.
- **Criterios de aceptación:** ID generado en entrada y propagado en llamadas; eventos de todos los servicios lo conservan; visor ordena la cadena temporal; filtros RBAC/ABAC; sanitización antes de persistir/mostrar; pruebas extremo a extremo con fallos y llamadas anidadas.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de AUD-NG-145/AUD-NG-083).
- **Evidencia de cierre:** pendiente; el informe identifica bitácoras estructuradas pero no un visor de correlación interservicios.

---

<!-- ID: F30-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK08] Implementar delegación temporal de responsabilidades y aprobaciones
- **Hallazgo de origen:** F30-07; ausencia de delegación automática durante vacaciones/incapacidad.
- **Severidad:** Alta / P1. **Objetivo:** mantener continuidad de aprobaciones sin transferir privilegios permanentes ni permitir autoaprobaciones indebidas.
- **Acción ejecutable:** ampliar el motor de workflows con delegación que especifique delegante, delegado, acciones permitidas, ámbito, inicio/fin, motivo, límites y revocación; resolver la delegación server-side y conservar identidad de ambos actores.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `saveApprovalWorkflow`, `processWorkflowDecision`, `ROLE_PERMISSIONS`, `DelegacionesTemporales` y auditoría.
- **Dependencias/riesgos:** RBAC/ABAC, F23-Task12 (delegación contextual del motor de trabajo) y AUD-NG-024 (identidad del revisor); riesgo de escalamiento, delegación circular o aprobación por actor no habilitado.
- **Alcance:** delegación acotada y revocable; no cambiar el rol base del delegado ni permitir delegar acciones no delegables.
- **Criterios de aceptación:** vigencia temporal estricta; ámbito y acciones permitidas; actor original y delegado registrados; revocación inmediata; delegación no puede ampliarse a sí misma; conflictos/autoaprobación bloqueados; pruebas de expiración, revocación, delegación anidada y acceso fuera de ámbito.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F30-07 confirma flujos de aprobación pero no delegación temporal general.

---

<!-- ID: F30-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK09] Crear tablas de agregación precalculadas para tableros institucionales
- **Hallazgo de origen:** F30-09; consultas consolidadas con latencia superior a tres segundos en hojas grandes.
- **Severidad:** Alta / P1. **Objetivo:** reducir latencia de dashboards mediante agregaciones reproducibles y actualizadas.
- **Acción ejecutable:** coordinar con F24-Task03 el DataMart institucional; definir agregados canónicos por período/área/rol, triggers reanudables, versión de fórmula y fecha de actualización; cambiar dashboards a consultas paginadas sobre agregados.
- **Archivos/módulos:** servicios Academic/Accounting/User/Developer, `TablasAgregadas` o DataMart canónico, dashboards y triggers.
- **Dependencias/riesgos:** F24-Task03 (DataMart), F24-Task02 (diccionario de indicadores), TASK-064 (telemetría) y TASK-429 (rendimiento UI); riesgo de agregados desactualizados o fórmulas divergentes.
- **Alcance:** agregaciones de lectura para dashboards; no crear un DataMart paralelo ni reemplazar fuentes transaccionales.
- **Criterios de aceptación:** esquema canónico; actualización idempotente; snapshots versionados; frescura visible; conciliación contra fuentes; consultas más rápidas medidas con dataset de referencia; recuperación de trigger y cambios retroactivos controlados.
- **Prioridad:** P1. **Estado:** Pendiente (coordinación con F24-Task03).
- **Evidencia de cierre:** pendiente; F30-09 indica que las consultas pueden superar tres segundos y requiere tablas precalculadas.

---

<!-- ID: F30-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK11] Implementar alertas push ante degradación de salud de microservicios
- **Hallazgo de origen:** F30-15; ausencia de notificación proactiva al detectar fallos críticos repetidos.
- **Severidad:** Alta / P1. **Objetivo:** notificar a responsables sin depender de que consulten manualmente el dashboard.
- **Acción ejecutable:** ampliar `TASK-064` y `AUD-NG-144` con reglas de degradación, ventanas, umbrales, deduplicación, supresión temporal y despacho webhook; integrar canal autorizado y registro de entrega.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `getServiceHealthDiagnostics`, `ensureStandardObservabilitySheets`, `backend/user-service/Code.gs`, servicio de notificaciones y `CanalesProveedoresConfig`.
- **Dependencias/riesgos:** TASK-064 (métricas/cuotas), AUD-NG-144 (health checks), TASK-316 (multicanal); riesgo de tormenta de alertas o envío a endpoint no autorizado.
- **Alcance:** notificaciones push de salud; no duplicar monitor de métricas ni considerar una respuesta fallback como servicio saludable.
- **Criterios de aceptación:** reglas por servicio/dependencia; umbral y ventana configurables; alertas deduplicadas; webhook firmado/secretos seguros; prueba de recuperación y cierre; canal/propietario autorizado; logs sanitizados y fallos de entrega visibles.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de TASK-064/AUD-NG-144).
- **Evidencia de cierre:** pendiente; F30-15 confirma diagnósticos y latencia, pero no alertas push ante degradación repetida.

---

<!-- ID: F31-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK09] Validar criptográficamente adjuntos y aislar archivos potencialmente maliciosos
- **Hallazgo de origen:** F31-17; seguridad de adjuntos y plan G.9.
- **Severidad:** Alta / P1. **Objetivo:** evitar que archivos con extensión engañosa o contenido peligroso entren en expedientes.
- **Acción ejecutable:** ampliar validación de uploads con magic bytes/MIME real, lista permitida, tamaño, checksum, nombre seguro y almacenamiento privado; aislar archivos no verificables y registrar estado de análisis.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `uploadStudentDocument`, `DocumentosEstudiante`, `backend/user-service/Code.gs` y Drive.
- **Dependencias/riesgos:** TASK-296 (sanitización y enlaces Drive seguros), F29-Task11/15 (integridad y transferencia), F40 (seguridad documental); riesgo de malware, archivos públicos o falso MIME.
- **Alcance:** validación y aislamiento de adjuntos; no afirmar detección antivirus completa si solo se valida firma binaria.
- **Criterios de aceptación:** magic bytes y MIME coinciden; extensiones peligrosas rechazadas; tamaño y checksum registrados; Drive privado/ACL mínima; archivo sospechoso en cuarentena; pruebas de doble extensión, MIME falso, ZIP anidado, archivo corrupto y enlace anónimo.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el upload tiene límites y tipos permitidos, pero el plan exige validación binaria real y aislamiento.

---

<!-- ID: F31-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK10] Optimizar formularios móviles y accesibilidad WCAG
- **Hallazgo de origen:** F31-18; plan G.10.
- **Severidad:** Alta / P1. **Objetivo:** permitir diligenciamiento y edición táctil accesibles en pantallas pequeñas.
- **Acción ejecutable:** adaptar overlays y campos para touch/pointer, zoom, selección, foco, teclado, etiquetas, contraste y anuncios de estado; evitar que controles superpuestos bloqueen desplazamiento o lectura.
- **Archivos/módulos:** `js/teacher.js`, editor PDF Overlay, formularios y dashboards.
- **Dependencias/riesgos:** F28-Task04 (foco/atajos) y F28-Task05 (rendimiento UI) si aplican; TASK-129/TASK-130 (ayudas accesibles); riesgo de degradar precisión geométrica en PDF.
- **Alcance:** UX móvil y accesibilidad de formularios; no limitar la validación a responsive visual.
- **Criterios de aceptación:** operación táctil con gestos; navegación teclado/foco; nombres accesibles; contraste; zoom sin pérdida; pruebas con lectores de pantalla y dispositivos pequeños; WCAG 2.2 AA verificada por criterios.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz B pide mejorar manipulación táctil de overlays en pantallas pequeñas.

---

<!-- ID: F32-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK05] Ampliar tipos de controles superpuestos
- **Hallazgo de origen:** B.6, CAR-07 y plan H.5.
- **Severidad:** Alta / P1. **Objetivo:** cubrir entradas numéricas, moneda y selectores en plantillas PDF.
- **Acción ejecutable:** añadir controles numéricos con máscara/precisión, moneda HNL, listas desplegables y opciones procedentes de catálogos institucionales; persistir esquema y reglas del control.
- **Archivos/módulos:** `js/teacher.js`, `#field-props-form`, `configFormatoJSON`, `backend/accounting-service/Code.gs`.
- **Dependencias/riesgos:** F26-Task02 (formateo regional), F31-Task02 (constructor de formularios) y F32-Task14 (validación); riesgo de valores formateados que alteren el dato numérico.
