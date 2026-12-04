- **Criterios de aceptación:** definir nombre/esquema canónico (resolver diferencia entre `ResumenesIndicadoresDiarios` de E y `ResumenesIndicadoresHistoricos` de G); actualización idempotente; snapshots versionados; reconciliación contra fuentes; triggers recuperables; consultas paginadas/rápidas; períodos cerrados preservados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Reconciliación:** TASK-235 aparece como trabajo relacionado con series temporales en auditoría posterior; verificar su alcance antes de implementar otro agregador. La mejora de DataMart y escalabilidad no queda demostrada por consultas en tiempo real.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F24-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_24_INFORMES_INDICADORES_ANALISIS_INSTITUCIONAL.md -->
### [ ] [F24-TASK04] Implementar exportador server-side de informes en CSV y XLSX
- **Hallazgo de origen:** F24-013, F24-A08, E.3 y G.4; relación con TASK-237.
- **Severidad:** Alta. **Objetivo:** entregar archivos estructurados descargables que correspondan exactamente a los datos y filtros autorizados del informe.
- **Acción ejecutable:** implementar `exportInstitutionalReportToFile` para CSV UTF-8 y XLSX; validar rol, ID, filtros y formato en backend; generar archivo temporal privado y devolver descarga protegida; registrar generación y expiración.
- **Archivos/módulos:** servicios User/Academic/Accounting, `exportInstitutionalReportToFile`, módulo de reportes y Google Drive/descarga.
- **Dependencias/riesgos:** F24-Task01/02, permisos y DataMart; riesgo de exportar datos no filtrados o compartir archivos públicamente.
- **Alcance:** exportación CSV/XLSX; `window.print()` no cuenta como exportación estructurada.
- **Criterios de aceptación:** CSV con UTF-8/escape correcto; XLSX válido; filtros/permisos iguales al informe visible; totales concilian; archivo privado; descarga autenticada; expiración y limpieza; errores no exponen rutas internas.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Reconciliación:** TASK-237 es referencia posterior para exportación estructurada; verificar su implementación antes de duplicar. La evidencia del informe solo acredita impresión web, no archivo binario CSV/XLSX.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F24-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_24_INFORMES_INDICADORES_ANALISIS_INSTITUCIONAL.md -->
### [ ] [F24-TASK08] Implementar series temporales y análisis longitudinal por cohortes
- **Hallazgo de origen:** F24-012, F24-A03, F24-A06 y J; relación con TASK-235.
- **Severidad:** Alta. **Objetivo:** analizar evolución de matrícula, rendimiento y asistencia entre ciclos y cohortes de ingreso.
- **Acción ejecutable:** generar series por período/año lectivo y cohortes estables; conservar denominadores, filtros y cambios de definición; mostrar comparativas de retención, aprobación y progresión.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `getCurricularAnalyticsReport`, `getAdmissionAnalyticsReport`, `ResumenesIndicadoresHistoricos`, dashboards.
- **Dependencias/riesgos:** F24-Task02/03, identidad histórica y particiones; riesgo de comparar poblaciones o fórmulas distintas.
- **Alcance:** tendencias y cohortes; no inferir causalidad a partir de correlaciones descriptivas.
- **Criterios de aceptación:** cohortes con regla de ingreso explícita; series comparables por año/período; definiciones versionadas; datos faltantes visibles; reconciliación con fuentes y cortes históricos.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Reconciliación:** TASK-235 es referencia posterior para series temporales; coordinar su cobertura y evitar crear un segundo motor longitudinal.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F25-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_25_INTEGRACIONES_EXTERNAS.md -->
### [ ] [F25-TASK08] Implementar motor de reconciliación bidireccional y consistencia de integraciones
- **Hallazgo de origen:** F25-014 y sección C.
- **Severidad:** Alta. **Objetivo:** detectar y resolver divergencias entre fuentes institucionales y sistemas externos.
- **Acción ejecutable:** crear reconciliador por conector con checkpoint, cursor, versión, clave natural, detección de cambios, resolución de conflictos, reintentos y bitácora; distinguir conflicto, duplicado, error transitorio y dato no sincronizable.
- **Archivos/módulos:** servicios Accounting/Academic/Developer, `AuditoriaMigraciones`, `CatalogoIntegraciones`, cola de trabajos.
- **Dependencias/riesgos:** F25-Task01/06/07, claves maestras y políticas de autoridad de datos; riesgo de sobrescribir el registro más reciente o crear ciclos de sincronización.
- **Alcance:** reconciliación por fuente y entidad; no asumir sincronización automática como sobrescritura bidireccional sin política.
- **Criterios de aceptación:** autoridad por campo definida; cambios con versión/fecha/origen; conflictos enviados a revisión cuando no hay regla; reintentos idempotentes; checkpoints recuperables; informe de diferencias y conciliación final; trazabilidad completa.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe indica que solo se registran ejecuciones en AuditoriaMigraciones y falta reconciliación bidireccional automática.

---

<!-- ID: F26-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_26_CONFIGURACION_INSTITUCIONAL_PERSONALIZACION.md -->
### [ ] [F26-TASK03] Implementar motor visual de campos personalizados para formularios institucionales
- **Hallazgo de origen:** F26-007; sección C.6 y G.3.
- **Severidad:** Media / P1. **Objetivo:** permitir que administradores autorizados configuren campos adicionales sin modificar código fuente.
- **Acción ejecutable:** ampliar `FormulariosInstitucionales` con un esquema versionado de campos (tipo, etiqueta, obligatoriedad, validaciones, opciones, orden, visibilidad y ámbito); implementar constructor visual, previsualización, publicación y compatibilidad de versiones; validar el esquema y los valores en backend antes de persistir respuestas.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `FormulariosInstitucionales`, UI administrativa y renderizadores/validadores de formularios.
- **Dependencias/riesgos:** F26-Task01 para ámbitos y permisos; riesgo de XSS, tipos incompatibles, pérdida de respuestas al cambiar esquemas o campos obligatorios retroactivos.
- **Alcance:** definición y ejecución de campos dinámicos; no permitir HTML/script arbitrario ni ejecutar lógica enviada por el cliente.
- **Criterios de aceptación:** tipos permitidos y validaciones server-side; esquema versionado; borradores y publicación separados; respuestas vinculadas a versión del formulario; cambios incompatibles advertidos; pruebas de permisos, XSS, validación, compatibilidad y recuperación de versiones.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existe un esquema JSON en `FormulariosInstitucionales`, pero el informe señala que falta el constructor visual dinámico.

---

<!-- ID: F26-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_26_CONFIGURACION_INSTITUCIONAL_PERSONALIZACION.md -->
### [ ] [F26-TASK04] Invalidar de forma reactiva la caché tras cambios de configuración
- **Hallazgo de origen:** F26-013; sección C.12, F.2 y G.4.
- **Severidad:** Alta / P1. **Objetivo:** impedir que clientes y servicios sigan usando parámetros obsoletos después de guardar cambios críticos.
- **Acción ejecutable:** ampliar la tarea oficial `TASK-062` para que el cambio de configuración incremente una versión/epoch, emita evento de invalidación, propague la nueva versión a los consumidores y fuerce relectura segura; definir TTL y fallback cuando el evento no llegue; cubrir cachés de navegador y backend.
- **Archivos/módulos:** `backend/user-service/Code.gs` (`saveSystemConfiguration`, `manageInstitutionalDataCache`); `js/api.js`, `js/config.js`, cachés institucionales y consumidores Academic/Accounting.
- **Dependencias/riesgos:** `TASK-062` (versionado, handshake, invalidación, concurrencia e historial); riesgo de invalidación parcial o tormenta de solicitudes al renovar caché.
- **Alcance:** ampliación de TASK-062, no tarea independiente duplicada; la invalidación global debe distinguirse de invalidación por institución/ámbito.
- **Criterios de aceptación:** guardar una clave cambia su versión; consumidores detectan versión obsoleta; evento/TTL recupera cachés desconectadas; aislamiento por institución/usuario; no se informa purga exitosa si no se ejecutó; pruebas de concurrencia, clientes desconectados, reintentos y consistencia eventual.
- **Prioridad:** P1. **Estado:** Pendiente (alcance F26 vinculado a TASK-062).
- **Evidencia de cierre:** pendiente; Auditoría FASE2-T17 documentó que `manageInstitutionalDataCache` solo registra FLUSH_GLOBAL y que `saveSystemConfiguration` no invoca invalidación. No se encontró evidencia de cierre conductual de TASK-062.

---

<!-- ID: F27-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_27_PLATAFORMA_TECNICA_CONTINUIDAD_Y_RECUPERACION.md -->
### [ ] [F27-TASK03] Implementar restauración granular selectiva por tabla y entidad
- **Hallazgo de origen:** E.3; F27-003.
- **Severidad:** Alta / P1. **Objetivo:** restaurar una tabla o entidad concreta sin sobrescribir el resto de los datos institucionales.
- **Acción ejecutable:** ampliar el flujo oficial de respaldos/restauración (`AUD-NG-146`, `TASK-151`/`TASK-152)) con `targetSheets` o selector equivalente; generar diff/preview, validar esquema, checksum, dependencias y relaciones; aplicar restauración transaccional por etapas con copia de seguridad previa y plan de compensación.
- **Archivos/módulos:** `backend/academic-service/Code.gs` (`createSystemBackup`, `listSystemBackups`, `restoreSystemBackup`); `backend/developer-service/Code.gs`; metadatos de respaldos y hojas objetivo.
- **Dependencias/riesgos:** `AUD-NG-146`, `TASK-151`, `TASK-152`, integridad referencial y preservación de calificaciones históricas; riesgo de restaurar una hoja sin sus dependencias o perder datos posteriores al backup.
- **Alcance:** restauración selectiva y validada; no habilitar restauraciones parciales que rompan relaciones ni omitir checksum/confirmación de seguridad.
- **Criterios de aceptación:** selector solo acepta hojas permitidas; diff muestra altas/cambios/bajas; checksum SHA-256 se valida antes de escribir; preservación de notas y registros posteriores aplica también en modo selectivo; backup de seguridad antes de restaurar; rollback/compensación probado; operación auditada con actor, motivo y resultado.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de AUD-NG-146/TASK-151/TASK-152).
- **Reconciliación:** la bitácora TAREA-07 ya asigna backups/restauración a AUD-NG-146 y TASK-151/152. La fase conserva F27-Task03 como referencia local y añade el requisito de granularidad, sin crear un motor de respaldo alternativo.
- **Evidencia de cierre:** pendiente; el informe confirma restauración completa por bloque y ausencia de selección por tabla/entidad.

---

<!-- ID: F27-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_27_PLATAFORMA_TECNICA_CONTINUIDAD_Y_RECUPERACION.md -->
### [ ] [F27-TASK04] Crear panel unificado de rendimiento y detección de operaciones lentas
- **Hallazgo de origen:** F27-007; E.1 y E.4.
- **Severidad:** Media / P1. **Objetivo:** identificar latencia, operaciones lentas y degradación por servicio con datos observables y comparables.
- **Acción ejecutable:** ampliar `TASK-064` para métricas por servicio/acción/ventana y `TASK-252` para telemetría continua del rendimiento percibido; instrumentar inicio/fin, duración, resultado, dependencia, correlación y percentiles; definir umbrales y enlaces desde el panel a logs sanitizados.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, servicios User/Academic/Accounting/Task/Exam, `js/api.js`, `js/ui-common.js`, `RegistroEventos` y panel de salud/rendimiento.
- **Dependencias/riesgos:** `TASK-064`, `TASK-252`, `AUD-NG-144`, `AUD-NG-145`, `AUD-NG-161`; riesgo de instrumentación incompleta, cardinalidad excesiva o filtración de PII.
- **Alcance:** telemetría continua y panel de operaciones lentas; no duplicar métricas de cuota ni el trabajo específico de tablas/UI cubierto por TASK-429.
- **Criterios de aceptación:** duración por acción y servicio con timestamp/correlationId; percentiles y ventana temporal; errores y timeouts separados; umbrales configurables; logs relacionados y sanitizados; datos ausentes se muestran como desconocidos; pruebas con latencia/error simulados y verificación de agregados.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de TASK-064/TASK-252).
- **Reconciliación:** TASK-064 cubre métricas operativas y cuotas; TASK-252 cubre telemetría de rendimiento percibido; TASK-429 se limita al rendimiento de tablas/UI. Coordinar alcances y no crear un panel o sistema de métricas duplicado.
- **Evidencia de cierre:** pendiente; el informe solo acredita suites sintéticas y operaciones por lotes, no telemetría continua de tiempos por endpoint.

---

<!-- ID: F28-TASK02 | Fuentes: AUDITORIAS/AUDITORIA-FASE-28-ACCESIBILIDAD-MOVILIDAD-CONTINUIDAD.md -->
### [ ] [F28-TASK02] Registrar Service Worker y manifiesto PWA para activos estáticos offline
- **Tipo:** tarea ya identificada en el plan de resolución de esta auditoría.
- **Hallazgo de origen:** brecha de instalación PWA y caché offline; existe IndexedDB para datos, pero el informe no identifica manifiesto ni registro de Service Worker para activos estáticos.
- **Severidad:** Alta (P1).
- **Objetivo:** permitir que la aplicación instalada cargue su shell estático cuando no exista conexión.
- **Acción concreta:** definir manifiesto web con nombre, iconos, start_url, scope y display; registrar Service Worker con ciclo de actualización controlado; diseñar caché versionada para HTML/CSS/JS esenciales; definir estrategia de actualización, invalidación y fallback offline; no cachear respuestas privadas/sensibles sin política explícita.
- **Archivos/módulos afectados:** raíz web, HTML de entrada, configuración de build/deploy y nuevo manifiesto/Service Worker.
- **Dependencias:** estrategia de despliegue y versionado de activos; política de caché y seguridad de datos.
- **Alcance técnico:** shell y activos estáticos; no sustituye IndexedDB ni la cola de operaciones offline.
- **Criterios de aceptación verificables:** (1) manifest es válido y enlazado; (2) Service Worker se registra en contexto seguro y controla el scope previsto; (3) shell esencial carga sin red tras una primera visita; (4) actualización de versión invalida caché anterior sin dejar la app inutilizable; (5) no se almacenan respuestas privadas por defecto; (6) pruebas de primera carga, offline, actualización y rollback.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: F28-TASK03 | Fuentes: AUDITORIAS/AUDITORIA-FASE-28-ACCESIBILIDAD-MOVILIDAD-CONTINUIDAD.md -->
### [ ] [F28-TASK03] Integrar sincronización periódica mediante Background Sync cuando esté disponible
- **Tipo:** tarea ya identificada en el plan de resolución de esta auditoría.
- **Hallazgo de origen:** la sincronización se dispara principalmente por evento `online`; falta integración de Background Sync API donde el navegador la soporte.
- **Severidad:** Alta (P1).
- **Objetivo:** reintentar sincronización de acciones encoladas de forma resiliente cuando el navegador recupere conectividad.
- **Acción concreta:** registrar un sync tag para la cola offline; conectar el evento de Background Sync con `syncOfflineQueue`; implementar fallback para navegadores sin soporte; conservar idempotencia, orden, reintentos y resolución de conflictos; exponer resultado y errores.
