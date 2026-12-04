**Estrategia de Ejecución:** Conservación y ampliación de capacidades funcionales existentes (`createSystemBackup`/`restoreSystemBackup` con protección de notas en `academic-service`, `validateImportPreview` y `importDataWithColumnMapping` en `accounting-service`, compatibilidad oficial SACE, lectura batch en `developer-service`). Corrección prioritaria de las brechas críticas de aislamiento criptográfico, correspondencia de identidades, saldos iniciales, rollback con delta post-corte, y activación segura de cuentas migradas.
**Organización:** 28 tareas organizadas en 6 bloques temáticos, ordenadas estrictamente por secuencia de ejecución y agrupadas por prioridad consolidada (P0: 14 tareas críticas, P1: 11 tareas de alta prioridad, P2: 3 tareas de media prioridad).

---
---
### [TASK-260] BLOQUE 1. IDENTIDAD, INTEGRIDAD Y CONSERVACIÓN DE INFORMACIÓN

---
### [TASK-261] [F29-Task03] [P1] Motor Declarativo de Mapeo, Transformación y Homologación de Datos
- **Orden de Ejecución:** 3
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `applyDataTransformations`)
  - Catálogos de configuración institucional en `backend/developer-service/Code.gs`
  - Hoja: `PerfilesMapeoMigracion`, `HomologacionCatalogos`
- **Subcapacidades Relacionadas:** F29-03, F29-16.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task02].
- **Problema Detectado y Riesgos:**
  El mapeo actual permite relacionar columnas de origen con campos de destino, pero carece de un sistema completo de transformación de datos y homologación de catálogos, dificultando importar información de sistemas con formatos de fecha, monedas, nomenclaturas y escalas diferentes.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Perfiles de importación declarativos y versionados:*
     - Definir y guardar perfiles reutilizables por sistema de origen y tipo de entidad.
     - Versionar perfiles para rastrear con qué reglas se ejecutó cada migración histórica.
  2. *Transformaciones configurables de datos:*
     - Fechas y horas (conversión automática entre `DD/MM/YYYY`, `YYYY-MM-DD`, marcas epoch).
     - Monedas y números (separadores de miles/decimales en Lempiras `HNL` y Dólares `USD`).
     - Normalización de texto (nombres, apellidos, limpieza de espacios dobles, mayúsculas/minúsculas).
     - Teléfonos (formato +504), correos electrónicos, estados, valores booleanos y tratamiento de nulos/vacíos.
     - Separación de un campo en varios (ej. nombre completo a primer nombre, segundo nombre, apellidos) y combinación de campos.
  3. *Tablas de homologación de catálogos:*
     - Homologar nomenclaturas de grados, secciones, modalidades, carreras, asignaturas, períodos, tipos de matrícula y estados académicos mediante tablas administrables en hoja `HomologacionCatalogos`.
  4. *Trazabilidad de transformación:*
     - Almacenar el valor original y el valor transformado para fines de auditoría.
     - Vista previa interactiva del resultado transformado antes de confirmar la importación.
  5. *Interoperabilidad con plantillas SACE y formatos estándar:*
     - Completar compatibilidad SACE para importación y exportación bidireccional.
     - Compatibilidad con CSV, Excel (XLSX) y estructuras JSON.
- **Criterios de Aceptación:**
  - [ ] Se importan fechas en diferentes formatos sin alterar su valor cronológico real.
  - [ ] Los importes monetarios en Lempiras se interpretan con exactitud independientemente de separadores.
  - [ ] Nombres equivalentes de asignaturas y grados se homologan mediante catálogos sin alterar código.
  - [ ] Las transformaciones conservan el dato original y el transformado.
  - [ ] Un perfil guardado puede reutilizarse en sucesivas importaciones.
  - [ ] La vista previa muestra el resultado final exacto de las transformaciones.
- **Estado:** [ ] Pendiente

---
---
### [TASK-262] [F29-Task07] [P1] Migración e Integridad Criptográfica de Documentos y Archivos Institucionales
- **Orden de Ejecución:** 7
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`verifyAndMigrateDriveDocumentsBatch`)
  - Google Drive API / Carpetas de almacenamiento institucional
  - Hojas: `DocumentosEscolaresEmitidos`, `ExpedientesAlumnos`
- **Subcapacidades Relacionadas:** F29-08, F29-21.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task04].
- **Problema Detectado y Riesgos:**
  Los documentos institucionales se relacionan mediante URLs de Google Drive. Si las carpetas se reorganizan, los enlaces web se rompen. Asimismo, no existe una verificación criptográfica de que los archivos trasladados conservan su contenido íntegro sin alteraciones o corrupciones.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Identificador inmutable y metadatos:*
     - Almacenar el `driveFileId` persistente en lugar de enlaces web temporales.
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
