     - Registrar metadatos: nombre original, tipo MIME, tamaño en bytes, fecha de origen, fecha de migración, expediente relacionado, categoría documental y estado de integridad.
  2. *Verificación de integridad por hash SHA-256:*
     - Calcular y comparar el hash SHA-256 del archivo en origen y en destino para garantizar que no hubo alteraciones.
  3. *Auditoría y saneamiento documental:*
     - Detectar archivos duplicados, corruptos, incompletos o sin expediente asociado.
     - Permitir reconstruir referencias si se reorganizan carpetas.
     - Migración por lotes reanudable y reporte descargable de archivos aceptados y fallidos.
     - Verificación estricta de permisos para evitar que documentos privados queden expuestos públicamente.
- **Criterios de Aceptación:**
  - [ ] Los documentos migrados conservan el mismo SHA-256 que sus archivos originales.
  - [ ] Los enlaces internos funcionan tras reorganizar carpetas en Drive.
  - [ ] Los archivos corruptos o sin expediente se identifican y reportan.
  - [ ] La migración de archivos puede reanudarse sin duplicar elementos.
  - [ ] Los permisos de acceso se ajustan al perfil institucional autorizado.
- **Estado:** [ ] Pendiente

---
---
### [TASK-263] [F29-Task09] [P1] Migración de Asistencia y Registros Operativos Históricos Consolidados
- **Orden de Ejecución:** 9
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`importAttendanceHistoricalSummary`, `getAsistenciaEstudiante`)
  - Hojas: `AsistenciasDiarias`, `AsistenciasHistoricasConsolidadas`
- **Subcapacidades Relacionadas:** F29-10.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task03].
- **Problema Detectado y Riesgos:**
  La plataforma admite asistencia diaria detallada, pero muchas fuentes legadas solo conservan acumulados anuales o porcentajes de asistencia por ciclo. Forzar la creación de fechas ficticias o no admitir consolidados impide migrar el historial de conducta y asistencia.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Soporte para detalle diario y acumulados consolidados:*
     - Importar registros diarios cuando existan.
     - Crear tabla `AsistenciasHistoricasConsolidadas` para fuentes con totales por ciclo/parcial.
     - Diferenciar: asistencias, inasistencias justificadas, inasistencias injustificadas, retardos y porcentajes consolidados.
  2. *Preservación de fidelidad y reglas de integridad:*
     - Prohibición estricta: No inventar fechas individuales cuando el origen solo contiene totales acumulados.
     - Conservar ciclo, grado, sección, período y método de cálculo del porcentaje.
     - No mezclar acumulados históricos con la asistencia diaria del ciclo activo.
     - Detección de inconsistencias (ej. inasistencias superiores a los días lectivos oficiales).
- **Criterios de Aceptación:**
  - [ ] Se importan históricos de asistencia tanto en detalle diario como en consolidados anuales.
  - [ ] Los acumulados se muestran en los expedientes sin generar fechas ficticias.
  - [ ] Los registros históricos de asistencia no alteran los porcentajes del ciclo activo actual.
  - [ ] Los reportes diferencian claramente el nivel de detalle disponible.
- **Estado:** [ ] Pendiente

---
---
### [TASK-264] BLOQUE 2. MOTOR DE MIGRACIÓN, SIMULACIÓN Y PROCESAMIENTO

---
### [TASK-265] [F29-Task11] [P1] Motor de Procesamiento por Lotes Paginados y Reanudación de Migraciones
- **Orden de Ejecución:** 11
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`processMigrationChunkAsync`, `getMigrationChunkProgress`)
  - `backend/developer-service/Code.gs`
  - Propiedades del script (`PropertiesService.getScriptProperties()`)
- **Subcapacidades Relacionadas:** F29-02, F29-11, F29-20.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task04], [F29-Task10].
- **Problema Detectado y Riesgos:**
  Las ejecuciones de Apps Script tienen un límite estricto de 6 minutos (360 segundos). Archivos grandes de notas o transacciones abortan a mitad de camino, dejando datos incompletos y bloqueando la migración.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Lotes configurables y segmentación:*
     - Procesar archivos en lotes paginados con tamaño adaptable según la entidad (ej. 100 filas para notas, 50 para transacciones con documentos).
  2. *Persistencia de progreso y reanudación:*
     - Guardar en `PropertiesService` el estado y puntero: `{ ejecucionId, etapa, filaActual, totalFilas, estado }`.
     - Permitir pausar, reanudar y cancelar una migración. Reanudar sin duplicar filas ya confirmadas.
  3. *Control de concurrencia y optimización I/O:*
     - Utilizar `LockService` para evitar que dos ejecuciones simultáneas procesen el mismo lote.
     - Operaciones de lectura y escritura agrupadas por matrices para evitar cuotas de Sheets.
- **Criterios de Aceptación:**
  - [ ] Una migración de 10,000 filas se completa mediante ejecuciones encadenadas sin violar el límite de 6 minutos.
  - [ ] Una interrupción de red permite reanudar desde el último registro confirmado.
  - [ ] Las ejecuciones concurrentes no producen duplicados ni inconsistencias.
- **Estado:** [ ] Pendiente

---
---
### [TASK-266] [F29-Task12] [P1] Catálogo Maestro de Fuentes y Sistemas de Origen
- **Orden de Ejecución:** 12
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`manageMigrationSourceCatalog`, `getMigrationSources`)
  - Hoja: `CatalogoFuentesMigracion`
- **Subcapacidades Relacionadas:** F29-01, F29-19.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task03], [F29-Task04].
- **Problema Detectado y Riesgos:**
  La bitácora registra nombres de archivos planos, pero no existe un catálogo centralizado que describa las fuentes institucionales, responsables, restricciones de privacidad y condiciones de extracción.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructura del catálogo de fuentes:*
     - Columnas: `[fuenteId, nombreSistema, departamentoResponsable, custodioDatos, tipoInformacion, formatosDisponibles, identificadoresClave, volumenEstimado, periodoHistorico, fechaUltimoCorte, frecuenciaActualizacion, restriccionesPrivacidad, ubicacionArchivos, estadoFuente]`
  2. *Gestión del ciclo de vida de fuentes:*
     - Clasificar fuentes como: `Activa`, `Historica`, `Archivada`, `Retirada`.
     - Vincular cada ejecución de migración a una fuente del catálogo.
     - Conservar perfiles de mapeo asociados a cada fuente y trazabilidad de cambios en sus metadatos.
- **Criterios de Aceptación:**
  - [ ] Toda migración ejecutada queda ligada a una fuente formal del catálogo.
  - [ ] Se consulta quién es el custodio de la información y qué datos contiene.
  - [ ] Los metadatos de la fuente se conservan históricamente aunque los archivos cambien.
- **Estado:** [ ] Pendiente

---
---
### [TASK-267] [F29-Task15] [P1] Ampliación de la Bitácora y Gestión Detallada de Incidencias de Migración
- **Orden de Ejecución:** 15
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`getMigrationLogs`, `exportMigrationFailureSheet`)
  - Hoja: `AuditoriaMigraciones`, `AuditoriaMigracionesDetalle`
- **Subcapacidades Relacionadas:** F29-19.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task04], [F29-Task10], [F29-Task11].
- **Problema Detectado y Riesgos:**
  La bitácora actual almacena un JSON truncado con un máximo de 10 errores. Si un archivo de 2,000 filas tiene 150 errores, los últimos 140 se pierden y no se pueden exportar para su corrección.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Registro granular de incidencias:*
     - Almacenar cada falla en `AuditoriaMigracionesDetalle`: `[ejecucionId, filaNum, idOrigen, entidad, campoAfectado, valorOriginal, valorTransformado, reglaIncumplida, descripcionError, severidad, etapa, estadoResolucion]`.
  2. *Exportación de plantilla de corrección:*
     - Permitir descargar en Excel/CSV todos los registros fallidos conservando sus IDs originales para corrección externa y reimportación incremental.
  3. *Historial completo de intentos y comparativas:*
     - Sin límite de 10 errores; permitir comparar ejecuciones sucesivas de la misma fuente.
- **Criterios de Aceptación:**
  - [ ] Se almacena y consulta el 100% de las incidencias sin truncamiento.
  - [ ] Es posible descargar el listado de filas fallidas para corrección.
  - [ ] Reimportar el archivo corregido procesa únicamente los registros pendientes.
- **Estado:** [ ] Pendiente

---
---
### [TASK-268] BLOQUE 3. INTEROPERABILIDAD Y CAPACIDADES DE IMPORTACIÓN

---
### [TASK-269] [F29-Task16] [P1] Importación y Exportación Integral de Información SACE
- **Orden de Ejecución:** 16
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importSACEDataFile`, `exportSACETemplateData`)
  - Módulos de compatibilidad SACE en `developer-service`
- **Subcapacidades Relacionadas:** F29-01, F29-03, F29-16.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01] a [F29-Task04], [F29-Task10].
- **Problema Detectado y Riesgos:**
  Existe validación de plantillas SACE, pero falta el flujo completo de importación masiva de calificaciones y matrículas desde los archivos oficiales ministeriales y la exportación verificada con perfiles versionados.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Importador de archivos oficiales SACE:*
     - Reconocer automáticamente plantilla, ciclo, grado, sección y centro educativo.
     - Validar RNE (13 dígitos) y mapear con identidades institucionales existentes.
     - Importar calificaciones y matrículas con vista previa obligatoria.
  2. *Exportación y revalidación:*
     - Exportar datos al formato ministerial oficial exacto y comparar contra los registros de origen.
     - Conservar perfiles versionados ante cambios futuros en las plantillas de la Secretaría de Educación.
- **Criterios de Aceptación:**
  - [ ] Importa plantillas SACE oficiales asociando los registros a los expedientes institucionales correspondientes.
  - [ ] Exporta datos en el formato ministerial exacto pasando la validación estructural.
  - [ ] Se conserva la versión de plantilla utilizada.
- **Estado:** [ ] Pendiente

---
---
### [TASK-270] [F29-Task18] [P1] Migración Histórica de Contabilidad, Cuentas por Cobrar y Obligaciones Administrativas
- **Orden de Ejecución:** 18
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importAccountingHistoricalLedger`)
  - Hojas: `PlanCuentasContables`, `MovimientosCajaBancos`, `SaldosInicialesCorte`
- **Subcapacidades Relacionadas:** F29-07, F29-18.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task03], [F29-Task06], [F29-Task13].
- **Problema Detectado y Riesgos:**
  La migración contable carece de homologación del plan de cuentas y de trazabilidad entre facturas históricas, abonos parciales y el balance de apertura.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Homologación de cuentas contables y terceros:*
     - Mapear plan de cuentas legado con el catálogo estándar de la institución.
     - Conservar números originales de facturas, recibos y referencias bancarias.
  2. *Integración con el modelo de corte:*
     - Importar saldos de cuentas por cobrar y por pagar integrados con `SaldosInicialesCorte`.
     - Los movimientos históricos pueden consultarse sin duplicar saldos operativos.
- **Criterios de Aceptación:**
  - [ ] Los saldos iniciales contables coinciden con el balance de apertura aprobado.
  - [ ] Las facturas y pagos históricos conservan sus referencias y archivos de soporte asociados.
  - [ ] Se previene cualquier duplicación de obligaciones activas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-271] BLOQUE 4. PILOTOS, TRANSICIÓN Y CONTINUIDAD OPERATIVA

---
### [TASK-272] BLOQUE 5. SEGURIDAD, PRIVACIDAD Y ESCALABILIDAD

---
### [TASK-273] [F29-Task26] [P1] Optimización de Almacenamiento, Métricas de Rendimiento y Escalabilidad
- **Orden de Ejecución:** 26
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`evaluateTransactionalStorageMigrationNeed`, `measureExecutionMetrics`)
  - `backend/accounting-service/Code.gs`
- **Subcapacidades Relacionadas:** F29-20.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task04], [F29-Task11], [F29-Task13].
- **Problema Detectado y Riesgos:**
  La evaluación actual de migración de almacenamiento solo mide un umbral fijo de 50,000 filas. No considera métricas continuas de latencia de lectura/escritura, frecuencia de consultas ni sobrecarga de cuotas de Apps Script.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Telemetría de rendimiento y cuotas:*
     - Medir tiempos de lectura, escritura, validación y conciliación.
     - Monitorear cuotas de Apps Script y llamadas a servicios externos.
     - Umbrales configurables de advertencia y riesgo.
  2. *Optimización de operaciones masivas:*
     - Consultas paginadas y estructuras de índice eficientes para correspondencias de migración.
     - Criterios multidimensionales (no solo conteo de filas, sino concurrencia y latencia) para justificar la transición a almacenamiento externo (SQL) manteniendo los mismos contratos de servicio.
- **Criterios de Aceptación:**
  - [ ] Se identifican los procesos que consumen mayores recursos y tiempos.
  - [ ] Las consultas grandes operan paginadas sin saturar memoria.
  - [ ] Existe evidencia técnica fundamentada para evaluar transiciones de almacenamiento.
- **Estado:** [ ] Pendiente

---
---
### [TASK-274] BLOQUE 6. CONSOLIDACIÓN Y CONTROL DE CALIDAD DE LA TRANSICIÓN

---
### [TASK-275] [F29-Task27] [P1] Panel de Control y Seguimiento Integral de Migraciones
- **Orden de Ejecución:** 27
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `dashboards/dashboard-desarrollador.html`, `js/ui-common.js`
  - `backend/accounting-service/Code.gs` (`getComprehensiveMigrationDashboardData`)
- **Subcapacidades Relacionadas:** F29-19.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Principales:** [F29-Task12], [F29-Task13], [F29-Task14], [F29-Task15], [F29-Task20], [F29-Task21].
- **Problema Detectado y Riesgos:**
  No existe una interfaz centralizada para supervisar en tiempo real el avance de las fuentes, lotes de datos, estado de simulaciones, incidencias pendientes, estado de pilotos y transición operativa.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Vista ejecutiva y operativa de migraciones:*
     - Mostrar por ejecución: fuente, entidad, archivo, responsable, fecha, estado, registros procesados, válidos, rechazados, porcentaje de avance, errores y resultado de conciliación.
     - Filtros multicriterio por fuente, entidad, fecha, estado y prioridad.
  2. *Monitoreo de etapas y pruebas posteriores:*
     - Estado de pruebas de humo post-migración, alertas financieras y de notas.
     - Estado de activaciones de usuarios y avances de pilotos.
     - Vistas diferenciadas por perfil: Dirección (consulta ejecutiva de indicadores) vs Administrador (control operativo).
- **Criterios de Aceptación:**
  - [ ] El panel presenta en tiempo real el estado verídico de todas las migraciones.
  - [ ] Permite identificar inmediatamente ejecuciones detenidas o con fallas críticas.
  - [ ] Los perfiles de consulta no pueden alterar ejecuciones ni forzar aprobaciones.
- **Estado:** [ ] Pendiente

---
---
### [TASK-276] [F29-Task28] [P1] Gestión Formal de Aprobaciones, Excepciones y Actas de Aceptación Institucional
- **Orden de Ejecución:** 28
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
