- **Acción ejecutable:** ampliar `evaluateAndDispatchEarlyWarningAlerts` con reglas versionadas para morosidad/sobrecostos; consumir datos confirmados, período y umbrales institucionales; deduplicar por indicador/entidad/período y notificar responsables autorizados.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `AlertasTempranas`, `ReglasAutomatizacionAlertas`, servicio de notificaciones.
- **Dependencias/riesgos:** F24-Task02/03, fuentes financieras y F11-Task08; riesgo de alertas basadas en mocks o períodos mezclados.
- **Alcance:** alertas descriptivas y reglas; no sustituir revisión humana ni duplicar motor de notificaciones.
- **Criterios de aceptación:** solo datos reales/confirmados; filtros por año/período; reglas configurables/versionadas; deduplicación por entidad/indicador/período; evidencia de envío por destinatario; falsos positivos medibles.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Reconciliación:** F11-Task08 aparece históricamente marcada completa, pero auditoría posterior señala métricas mock; reutilizar su mecanismo de alertas solo después de verificar fuentes reales, no asumir su cierre.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F25-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_25_INTEGRACIONES_EXTERNAS.md -->
### [ ] [F25-TASK06] Estandarizar conectores reutilizables bajo un contrato común
- **Hallazgo de origen:** F25-012 y sección C.
- **Severidad:** Media. **Objetivo:** evitar controladores independientes incompatibles para cada integración.
- **Acción ejecutable:** definir interfaz común de conector (configuración, autenticación, health check, request, response, error, timeout, retry, versión); adaptar pasarelas, SACE, Sheets, correo y calendario sin duplicar lógica transversal.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, servicios Accounting/Academic/User, conectores externos y `CatalogoIntegraciones`.
- **Dependencias/riesgos:** F25-Task01 y contratos API; riesgo de abstracción excesiva o romper integraciones estables.
- **Alcance:** capa común y adaptadores; no reescribir integraciones completas sin pruebas de compatibilidad.
- **Criterios de aceptación:** contrato versionado; adaptadores implementan operaciones mínimas; errores normalizados; timeouts/retries configurables; credenciales no se exponen; pruebas por conector y compatibilidad hacia atrás.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe clasifica los controladores como independientes y pide estandarización.

---

<!-- ID: F25-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_25_INTEGRACIONES_EXTERNAS.md -->
### [ ] [F25-TASK07] Sincronizar calendarios institucionales con Google Calendar/iCal
- **Hallazgo de origen:** F25-010 y sección C.
- **Severidad:** Media. **Objetivo:** sincronizar eventos institucionales con calendarios externos y reflejar cambios en ambas direcciones.
- **Acción ejecutable:** implementar conectores OAuth/ICS para exportar/importar eventos; mantener externalEventId, zona horaria, versión y origen; resolver actualizaciones concurrentes, cancelaciones y eventos duplicados.
- **Archivos/módulos:** servicios User/Academic, calendario institucional interno, `CatalogoIntegraciones`, almacenamiento de tokens OAuth.
- **Dependencias/riesgos:** F25-Task01/F25-Task06, permisos de calendario y consentimiento; riesgo de duplicar eventos o filtrar datos personales.
- **Alcance:** sincronización externa bidireccional; el calendario interno existente no equivale a integración externa.
- **Criterios de aceptación:** OAuth/scopes mínimos; import/export con IDs externos; zona horaria explícita; deduplicación; conflictos resueltos con regla documentada; revocación de tokens; auditoría de cambios y errores.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe confirma calendario interno pero falta sincronización externa iCal/Google Calendar.

---

<!-- ID: F26-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_26_CONFIGURACION_INSTITUCIONAL_PERSONALIZACION.md -->
### [ ] [F26-TASK05] Incorporar reversión verificable de parámetros críticos
- **Hallazgo de origen:** F26-012 y protección de parámetros críticos F26-011; G.5.
- **Severidad:** Media / P2. **Objetivo:** restaurar una versión previa de configuración ante cambios erróneos sin perder trazabilidad.
- **Acción ejecutable:** ampliar `TASK-062` con historial persistente e inmutable de versiones y operación `rollbackSystemConfiguration`; validar permiso reforzado, ámbito, versión destino y dependencias; registrar quién solicitó/aprobó/ejecutó la reversión; aplicar reversión como nueva versión compensatoria, nunca sobrescribir el historial.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `ConfiguracionSistema`, `RegistroEventos`, catálogo/versionado central de configuración.
- **Dependencias/riesgos:** `TASK-062`, F26-Task01 y dependencias de configuración entre servicios; riesgo de restaurar una clave incompatible con el estado actual o borrar evidencia histórica.
- **Alcance:** ampliar TASK-062; conservar el historial y no hacer rollback destructivo ni revertir automáticamente datos transaccionales dependientes.
- **Criterios de aceptación:** cada versión conserva valor anterior/nuevo, actor, fecha y motivo; rollback crea nueva versión; se valida autorización y compatibilidad; previsualización muestra impacto; operación idempotente y auditable; pruebas de restauración, rechazo, concurrencia y recuperación ante fallo parcial.
- **Prioridad:** P2. **Estado:** Pendiente (alcance F26 vinculado a TASK-062).
- **Evidencia de cierre:** pendiente; la bitácora FASE2-T17 señala que el catálogo contiene texto de rollback pero no historial persistente ni ejecución real.

---

<!-- ID: F27-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_27_PLATAFORMA_TECNICA_CONTINUIDAD_Y_RECUPERACION.md -->
### [ ] [F27-TASK05] Fortalecer modo fuera de línea y sincronización diferida
- **Hallazgo de origen:** F27-008; E.2 y dependencia de continuidad.
- **Severidad:** Media / P2. **Objetivo:** permitir captura offline controlada de asistencia y calificaciones y sincronizarla sin pérdida ni duplicación cuando vuelva la conectividad.
- **Acción ejecutable:** ampliar `TASK-065` y coordinar el alcance offline de `F28-Task03`; definir almacenamiento local por usuario/institución, cola durable, estado visible, claves idempotentes, validación de vigencia/permisos al sincronizar, detección de conflictos y resolución explícita; no presentar como sincronizado lo que solo está guardado localmente.
- **Archivos/módulos:** `js/persistence.js`, `js/api.js`, `js/teacher.js`, `backend/academic-service/Code.gs`, servicio de sincronización y almacenamiento local.
- **Dependencias/riesgos:** `TASK-065`, `F28-Task03`, `AUD-NG-006`, `AUD-NG-161`, autorización contextual y versionado de registros; riesgo de conflicto de calificaciones, duplicación o persistencia de datos sensibles en dispositivos compartidos.
- **Alcance:** captura offline limitada a operaciones autorizadas y reconciliables; no permitir cambios offline en datos publicados/cerrados sin flujo de rectificación.
- **Criterios de aceptación:** almacenamiento aislado por usuario/institución; cifrado/protección acorde a sensibilidad; cola durable y reanudable; sincronización idempotente; conflicto no se sobrescribe silenciosamente; expiración/revocación de sesión impide sincronización no autorizada; estado pendiente/error/sincronizado visible; pruebas de desconexión, reinicio, duplicado, conflicto y pérdida de sesión.
- **Prioridad:** P2. **Estado:** Pendiente (ampliación coordinada con TASK-065/F28-Task03).
- **Reconciliación:** F28-Task03 ya cubre Background Sync, fallback, idempotencia y conflictos; TASK-065 cubre cola/reintentos/sincronización. La Fase 27 conserva su trazabilidad, pero no crea una segunda cola offline.
- **Evidencia de cierre:** pendiente; el informe identifica fallback local puntual, no un modo offline integral de asistencia/calificaciones con sincronización diferida.

---

<!-- ID: F28-TASK04 | Fuentes: AUDITORIAS/AUDITORIA-FASE-28-ACCESIBILIDAD-MOVILIDAD-CONTINUIDAD.md -->
### [ ] [F28-TASK04] Mejorar foco visible y atajos de teclado accesibles
- **Tipo:** tarea ya identificada en el plan de resolución de esta auditoría.
- **Hallazgo de origen:** el plan propone reforzar accesibilidad avanzada; la auditoría original declara navegación y foco como completos, por lo que esta tarea es una mejora incremental y no una declaración de incumplimiento WCAG ya demostrado.
- **Severidad:** Media (P2).
- **Objetivo:** facilitar navegación por teclado con foco visible y atajos que no interfieran con tecnologías de asistencia.
- **Acción concreta:** definir atajos documentados y configurables/no conflictivos; mejorar el indicador de foco de alto contraste; respetar preferencias de movimiento/teclado y evitar capturar combinaciones del navegador o lector de pantalla; anunciar ayuda de atajos.
- **Archivos/módulos afectados:** `css/style.css`, `js/ui-common.js`, navegación y componentes interactivos.
- **Dependencias:** sistema de diseño institucional, mapa de accesos directos y pruebas de accesibilidad.
- **Alcance técnico:** foco visible y atajos; no reabrir como fallidos todos los criterios ACC declarados verificados en el informe.
- **Criterios de aceptación verificables:** (1) foco visible en controles interactivos y contraste suficiente; (2) atajos documentados y no intrusivos; (3) no interceptan combinaciones reservadas de navegador/lector; (4) funcionan con teclado sin ratón; (5) pruebas manuales con teclado y lector de pantalla; (6) no hay regresión en navegación existente.
- **Prioridad:** P2.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: F28-TASK05 | Fuentes: AUDITORIAS/AUDITORIA-FASE-28-ACCESIBILIDAD-MOVILIDAD-CONTINUIDAD.md -->
### [ ] [F28-TASK05] Optimizar imágenes mediante compresión progresiva y lazy loading
- **Tipo:** tarea ya identificada en el plan de resolución de esta auditoría.
- **Hallazgo de origen:** oportunidad de optimización de medios identificada en el plan; el informe no demuestra un defecto reproducido, por lo que se clasifica como mejora de rendimiento.
- **Severidad:** Media (P2).
- **Objetivo:** reducir transferencia y memoria de imágenes sin degradación visual inaceptable.
- **Acción concreta:** comprimir fotografías de perfil y comprobantes en cliente antes de subir, respetando límites de tamaño/tipo y calidad; generar variantes apropiadas; aplicar lazy loading a imágenes fuera del viewport; mantener original cuando la compresión no sea segura o el formato no sea compatible.
- **Archivos/módulos afectados:** componentes de carga/preview de imágenes, formularios de perfil/comprobantes y vistas con galerías/listados.
- **Dependencias:** límites del backend, validación de archivos, formatos permitidos y métricas de rendimiento.
- **Alcance técnico:** imágenes rasterizadas y carga diferida; no comprimir documentos de forma destructiva ni alterar datos originales sin consentimiento.
- **Criterios de aceptación verificables:** (1) imágenes elegibles se comprimen antes de subir con límites configurados; (2) calidad/dimensiones cumplen umbral definido; (3) lazy loading carga recursos cercanos al viewport; (4) preview y fallback funcionan; (5) originales se preservan cuando no procede compresión; (6) pruebas comparan tamaño, calidad y comportamiento en móvil.
- **Prioridad:** P2.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: F30-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK12] Elaborar manuales operativos interactivos por departamento
- **Hallazgo de origen:** F30-11; ausencia de manuales de usuario de extremo a extremo.
- **Severidad:** Media / P2. **Objetivo:** permitir que Dirección, Secretaría, Docencia, Contabilidad y Familias ejecuten procesos habituales con instrucciones actualizadas.
- **Acción ejecutable:** crear guías por rol y proceso con pasos, requisitos, permisos, errores frecuentes, capturas/ayudas y fecha/versión; integrarlas en la ayuda contextual existente y asignar propietario editorial.
- **Archivos/módulos:** `docs/architecture/`, documentación operativa, ayuda contextual UI y catálogos de roles/procesos.
- **Dependencias/riesgos:** F38 (ayuda contextual/metadatos), TASK-129/TASK-130 (ayudas accesibles); riesgo de manuales obsoletos o que revelen operaciones fuera del rol.
- **Alcance:** manuales de uso y guías operativas; no duplicar documentación técnica de arquitectura ni exponer información sensible.
- **Criterios de aceptación:** guías por rol/proceso; pasos validados por responsable; versión y fecha; búsqueda/contextualización; accesibilidad; revisión tras cambios funcionales; pruebas de tareas con usuarios representativos.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F30-11 documenta arquitectura, pero identifica falta de manuales completos por departamento.

---

<!-- ID: F30-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK13] Crear módulo de inducción y certificación de competencias del personal
- **Hallazgo de origen:** F30-12; ausencia de capacitación por rol con evaluación previa a permisos operativos.
- **Severidad:** Media / P2. **Objetivo:** validar que el personal conoce los procesos y controles antes de ejecutar operaciones sensibles.
- **Acción ejecutable:** crear rutas de capacitación por rol, contenidos/versiones, ejercicios en sandbox, evaluación con umbral, intentos, vigencia y registro de certificación; vincular la certificación con habilitación solo cuando exista política institucional aprobada.
- **Archivos/módulos:** módulos de capacitación/ayuda, `backend/user-service/Code.gs`, catálogo de roles, almacenamiento de resultados y dashboard administrativo.
- **Dependencias/riesgos:** F30-Task12, F26-Task01 (ámbitos/permisos), F38 (ayuda contextual); riesgo de bloquear personal por fallos del módulo o de tratar un test como sustituto de autorización.
- **Alcance:** formación y evaluación; no conceder roles automáticamente ni retirar acceso crítico sin procedimiento de contingencia.
- **Criterios de aceptación:** contenidos por rol; entorno de práctica sin datos reales; evaluación versionada; resultados trazables; vigencia/recertificación; accesibilidad; política explícita para habilitación; pruebas de privacidad y permisos.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F30-12 solo identifica juegos/simuladores generales, no inducción ni evaluación institucional.

---

<!-- ID: F30-TASK14 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK14] Documentar runbooks de contingencia y recuperación operativa
- **Hallazgo de origen:** F30-11; falta de guías de resolución de incidentes para soporte técnico.
- **Severidad:** Media / P2. **Objetivo:** estandarizar respuesta a interrupciones, degradación, restauración y recuperación.
- **Acción ejecutable:** documentar runbooks con señales, diagnóstico, severidad, responsables, pasos seguros, escalamiento, criterios de recuperación, rollback y comunicación; versionarlos y ensayarlos en entorno aislado.
- **Archivos/módulos:** `AUDITORIAS/`, `docs/architecture/`, procedimientos de backup/restore, health checks, colas, cuotas y soporte.
- **Dependencias/riesgos:** F27-Task01..Task05, F29-Task04/08/16/18, TASK-064 y AUD-NG-146; riesgo de instrucciones obsoletas o de ejecutar comandos destructivos sin aprobación.
- **Alcance:** procedimientos operativos documentados y ensayados; no ejecutar restauraciones o cambios productivos como parte de la documentación.
