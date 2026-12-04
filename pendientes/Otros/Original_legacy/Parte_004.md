- **Criterios de aceptación:** clave reservada antes de ejecutar; concurrentes comparten resultado; misma clave con payload distinto se rechaza; resultado durable; expiración no permite repetir operación confirmada.
- **Prioridad:** P0. **Estado:** Pendiente de ampliación.
- **Reconciliación:** TASK-045 está etiquetada F23-Task02, pero su alcance real es idempotencia y no el router del informe. AUD-NG-025 demuestra que CacheService no ofrece reserva atómica/durable. Se asigna F23-Task06 para evitar colisión.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F23-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK08] Proteger la cadena criptográfica de decisiones y correcciones
- **Hallazgo de origen:** F23-018 y F23-028; TASK-049 y AUD-NG-026/AUD-NG-087..089.
- **Severidad:** Crítica. **Objetivo:** detectar alteración, omisión o corrección no autorizada de decisiones.
- **Acción ejecutable:** incluir en hash actor, acción, observaciones, IP confiable, decisión original y motivo; verificar continuidad de hashes; marcar hashes ausentes; proteger correcciones con lock, actor verificado, vínculo a solicitud original y lista cerrada de acciones.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `processWorkflowDecision`, `verifyWorkflowDecisionAuditChain`, `recordWorkflowDecisionCorrection`, `RevisionesDecisionesTramite`.
- **Dependencias/riesgos:** F23-Task01, identidad y almacenamiento inmutable; riesgo de historial aparentemente íntegro pero manipulable.
- **Alcance:** historial de decisiones/correcciones.
- **Criterios de aceptación:** hash cubre campos probatorios; cadena enlaza eventos; hash ausente/desconectado falla; consultas parciales validan cadena completa; corrección exige actor/permiso y misma solicitud; lock evita ramas concurrentes.
- **Prioridad:** P0. **Estado:** Pendiente de ampliación.
- **Reconciliación:** TASK-049 está etiquetada F23-Task06, ID ausente del plan original; se asigna F23-Task08. AUD-NG-026/087 continuidad y hashes ausentes; AUD-NG-088 campos probatorios excluidos; AUD-NG-089 actor/solicitud/acción no validados y falta de lock.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F23-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK09] Implementar suite conductual e integración de regresión de workflows
- **Hallazgo de origen:** F23-032, métricas I, AUD-NG-081 y AUD-NG-090.
- **Severidad:** Alta (calidad crítica). **Objetivo:** demostrar contratos funcionales, seguridad y no regresión de las 32 capacidades.
- **Acción ejecutable:** ejecutar decisiones, idempotencia, resolución real de fuentes, catálogo de servicios, HMAC entre servicios, cadena de decisiones/correcciones, Inbox, SLA y ramas condicionales sobre fixtures aislados.
- **Archivos/módulos:** `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs`, servicios User/Academic/Accounting.
- **Dependencias/riesgos:** F23-Task01..08 y F23-Task10; riesgo de PASS estructural.
- **Alcance:** pruebas conductuales aisladas; no usar hojas productivas.
- **Criterios de aceptación:** persistencia/estado/permisos/concurrencia/rollback verificados; llamadas interservicio reales en entorno de prueba; replay/firma inválida rechazados; cobertura trazable de 32 capacidades; fixtures y limpieza deterministas.
- **Prioridad:** P0 Calidad. **Estado:** Pendiente.
- **Reconciliación:** AUD-NG-081 encuentra aserciones estructurales para TASK-046/047; AUD-NG-090 encuentra `includes` para TASK-048/049 sin ejecutar comunicación ni manipulación real. Los resultados 235/235, 239/239 y 243/243 no sustituyen evidencia conductual.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F23-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK10] Crear catálogo central de servicios/cuentas y control de plano autenticado
- **Hallazgo de origen:** F23-023/F23-024; TASK-047 y AUD-NG-078..082.
- **Severidad:** Crítica. **Objetivo:** mantener fuente de verdad de servicios, cuentas propietarias, endpoints, Spreadsheets, dominios y permisos.
- **Acción ejecutable:** exigir metadatos al registrar servicio; validar propiedad/acceso/recurso; rechazar wildcard por defecto; eliminar defaults ficticios y success ante errores; versionar cambios con actor verificado y escritura atómica; exigir sesión autenticada para el plano de control.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `registerServiceInstance`, `getCentralServiceRegistry`, `updateServiceStatus`, `CatalogoServicios`, `HistorialServiciosDistribuidos`, `ROLE_PERMISSIONS`, `doPost`.
- **Dependencias/riesgos:** F23-Task02/F23-Task07, cuentas Workspace y secretos; riesgo de privilegios globales o datos enviados a cuenta incorrecta.
- **Alcance:** catálogo y administración de instancias; no confiar en authRole del payload.
- **Criterios de aceptación:** endpoint/propietario/Spreadsheet/dominio/permisos obligatorios; wildcard denegado salvo excepción; errores explícitos; estado e historial atómicos; actor desde sesión; sin token falla cerrado; salud de cuenta verificada.
- **Prioridad:** P0. **Estado:** Pendiente de ampliación.
- **Reconciliación:** TASK-047 está etiquetada F23-Task04, pero su alcance es catálogo de servicios, no motor condicional. AUD-NG-078 registro incompleto/wildcard; AUD-NG-079 fallback hardcodeado; AUD-NG-080 actor cliente e historial no atómico; AUD-NG-082 authRole cliente sin token. Se asigna F23-Task10.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F24-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_24_INFORMES_INDICADORES_ANALISIS_INSTITUCIONAL.md -->
### [ ] [F24-TASK01] Crear catálogo central de informes con permisos efectivos por informe
- **Hallazgo de origen:** F24-001, F24-010, E.1 y G.1; TASK-050 y AUD-NG-091..AUD-NG-100.
- **Severidad:** Crítica. **Objetivo:** ofrecer un catálogo unificado que anuncie únicamente informes disponibles para el rol y que cada identificador ejecute su generador correcto con filtros efectivos.
- **Acción ejecutable:** consolidar catálogo con ID, nombre, categoría, servicio propietario, generador, filtros, formatos, roles, estado y descripción; implementar resolución por informe en User/Academic/Accounting; validar permisos tanto al listar como al generar; eliminar datos ficticios de producción; conectar búsqueda y filtros en UI.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `getInstitutionalReportCatalog`, `getAcademicInstitutionalReportCatalog`, `generateInstitutionalReport`, `renderReportsCenterUI`, `ROLE_PERMISSIONS`.
- **Dependencias/riesgos:** RBAC/ABAC, catálogo de servicios, filtros y fuentes de datos; riesgo de exponer informes no autorizados o devolver métricas ficticias.
- **Alcance:** catálogo, despacho y autorización de informes; no asumir que declarar metadatos equivale a implementar el generador.
- **Criterios de aceptación:** cada ID del catálogo resuelve generador real; servicios propietarios se enrutan correctamente; permiso se valida en operación de generación y no solo en listado; rol deriva de sesión verificada; perfiles declarados coinciden con ROLE_PERMISSIONS; fuentes vacías producen cero/sin datos, nunca métricas ficticias; filtros limitan registros; búsqueda UI incluye área; informes inactivos/IDs desconocidos se rechazan.
- **Prioridad:** P0. **Estado:** Pendiente de ampliación.
- **Reconciliación:** TASK-050/F24-Task01 aparece [ ] en encabezado pero conserva Estado [ ] Pendiente y criterios sin marcar. AUD-NG-091 catálogo no conectado a generadores; AUD-NG-092 acción académica sin función local; AUD-NG-093 rol del cliente/default Director; AUD-NG-094 perfiles no concedidos en ROLE_PERMISSIONS; AUD-NG-095 pruebas solo `includes`; AUD-NG-096 contradicción de estado; AUD-NG-097 permiso no validado en generador; AUD-NG-098 métricas ficticias; AUD-NG-099 filtros no aplicados; AUD-NG-100 búsqueda UI ausente/área omitida. Ampliar TASK-050 y no certificar cierre.
- **Evidencia de cierre:** pendiente para los diez hallazgos; la prueba histórica 247/247 solo acredita aserciones de presencia.

---

<!-- ID: F24-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_24_INFORMES_INDICADORES_ANALISIS_INSTITUCIONAL.md -->
### [ ] [F24-TASK02] Crear diccionario semántico centralizado de indicadores institucionales
- **Hallazgo de origen:** F24-008 y G.2; TASK-051.
- **Severidad:** Crítica. **Objetivo:** asegurar que cada indicador tenga una definición única, fórmula, unidad, fuente y política de actualización.
- **Acción ejecutable:** crear catálogo versionado de indicadores con código, nombre, área, definición, fórmula, unidad, granularidad, fuentes, filtros permitidos, periodicidad, propietario y fecha de vigencia; exponer `getInstitutionalIndicatorsDictionary` y reutilizarlo en informes/dashboards.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, nueva hoja `DiccionarioIndicadoresInstitucionales`, `getInstitutionalIndicatorsDictionary`.
- **Dependencias/riesgos:** catálogo de informes F24-Task01, fuentes académicas/financieras y DataMart F24-Task03; riesgo de fórmulas divergentes o cambios sin versionado.
- **Alcance:** definición semántica y metadatos; no sustituir cálculos fuente sin pruebas de conciliación.
- **Criterios de aceptación:** indicadores con fórmula/unidad/fuente explícitas; versiones efectivas por período; 12 indicadores esenciales iniciales como mínimo; informes consumen definiciones centrales; cambios preservan versiones históricas; valores concilian con fuente transaccional.
- **Prioridad:** P0. **Estado:** Pendiente de revalidación.
- **Reconciliación:** TASK-051/F24-Task02 registra un diccionario inicial de 12 indicadores, pero su encabezado [ ] contradice el Estado interno [ ] Pendiente. No se encontró evidencia posterior de integración de todas las fórmulas; conservar el ID y verificar consumo real.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F24-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_24_INFORMES_INDICADORES_ANALISIS_INSTITUCIONAL.md -->
### [ ] [F24-TASK11] Implementar suite conductual integral de informes y analítica
- **Hallazgo de origen:** F24-Task01..Task10 y métricas de cobertura de sección I; TASK-054 como referencia posterior.
- **Severidad:** Alta (calidad). **Objetivo:** comprobar autorización, exactitud matemática, filtros, agregación, exportación y distribución con datos controlados.
- **Acción ejecutable:** ampliar suite para ejecutar catálogo por rol, generadores por ID, cálculos académicos/financieros, filtros, DataMart, exportación CSV/XLSX, triggers y alertas; comparar resultados con fixtures conocidos y verificar que no se usen datos ficticios en producción.
- **Archivos/módulos:** `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs`, servicios User/Academic/Accounting y entorno de pruebas aislado.
- **Dependencias/riesgos:** F24-Task01..Task10; riesgo de PASS estructural y mutación de datos reales.
- **Alcance:** pruebas conductuales en entorno aislado; no enviar correos reales ni escribir en hojas productivas.
- **Criterios de aceptación:** pruebas por cada informe/rol/filtro; no autorizado recibe denegación; cifras concilian con fixtures; exportaciones contienen datos esperados; triggers/alertas son idempotentes; limpieza/rollback; evidencia reproducible por caso.
- **Prioridad:** P0 Calidad. **Estado:** Pendiente.
- **Reconciliación:** TASK-054 es referencia posterior para regresión conductual; coordinar su alcance y no duplicar suite. Las 53/53 pruebas históricas del informe no demuestran por sí solas los criterios añadidos por AUD-NG-091..100.

---

<!-- ID: F25-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_25_INTEGRACIONES_EXTERNAS.md -->
### [ ] [F25-TASK01] Crear catálogo unificado de integraciones externas
- **Hallazgo de origen:** F25-001, secciones B/C y G.1.
- **Severidad:** Crítica. **Objetivo:** gobernar desde una única fuente las integraciones SACE, pasarelas, Google Sheets, correo y calendarios.
- **Acción ejecutable:** crear `CatalogoIntegraciones` con ID, proveedor, servicio, tipo, endpoint, estado, propietario, método de autenticación, versión de contrato, scopes, timeout, política de reintentos, última verificación y permisos; conectar los servicios existentes a este catálogo.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`, `IntegracionesPasarelas`, `CatalogoSpreadsheets`, nueva hoja `CatalogoIntegraciones`.
- **Dependencias/riesgos:** cuentas de servicio, secretos, OAuth, endpoints externos y permisos; riesgo de credenciales expuestas o configuración inconsistente.
- **Alcance:** catálogo y gobernanza; no almacenar secretos en texto claro ni duplicar datos operativos de cada conector.
- **Criterios de aceptación:** catálogo único con IDs estables; integraciones activas/inactivas y propietario verificable; secretos referenciados desde almacenamiento seguro; health check y última verificación registrados; cambios auditados/versionados; servicios consultan el catálogo en vez de listas locales.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe confirma tablas aisladas y ausencia de catálogo unificado.

---

<!-- ID: F25-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_25_INTEGRACIONES_EXTERNAS.md -->
### [ ] [F25-TASK02] Persistir perfiles reutilizables de mapeo de columnas para importaciones
- **Hallazgo de origen:** F25-003, sección F.2 y G.2.
- **Severidad:** Crítica. **Objetivo:** reutilizar configuraciones de mapeo para cargas recurrentes sin reconfiguración manual.
- **Acción ejecutable:** crear `PerfilesMapeoColumnas` con propietario, tipo de entidad, origen, encabezados, correspondencia destino, versión, estado y fecha; permitir guardar/cargar/editar perfiles con validación de compatibilidad.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `importDataWithColumnMapping`, `validateImportPreview`, `PerfilesMapeoColumnas`, UI de importación.
- **Dependencias/riesgos:** importador, catálogo de columnas destino, permisos y esquema de entidad; riesgo de aplicar un perfil obsoleto a columnas distintas.
- **Alcance:** perfiles versionados y reutilizables; no aplicar automáticamente un perfil incompatible.
- **Criterios de aceptación:** perfiles guardan mapping JSON validado; usuario autorizado puede reutilizar/duplicar/versionar; cambios de encabezado generan incompatibilidad explícita; previsualización confirma correspondencia antes de escribir; historial de perfil preservado.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe confirma que `columnaMapeo` se envía dinámicamente pero no se persiste en una hoja dedicada.

---

<!-- ID: F26-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_26_CONFIGURACION_INSTITUCIONAL_PERSONALIZACION.md -->
### [ ] [F26-TASK02] Centralizar el formateo regional de moneda, fechas, horas y números
- **Hallazgo de origen:** F26-001; sección C.1, F.3 y G.2.
- **Severidad:** Alta / P0. **Objetivo:** presentar valores consistentes según la configuración regional institucional, sin conversiones manuales divergentes.
- **Acción ejecutable:** crear helpers compartidos basados en `Intl.NumberFormat` y `Intl.DateTimeFormat`; consumir moneda/código, locale y zona horaria de configuración validada; sustituir concatenaciones manuales como `"L. " + monto` y formateadores locales dispersos; definir comportamiento para valores nulos, negativos, precisión y fechas ISO-8601.
