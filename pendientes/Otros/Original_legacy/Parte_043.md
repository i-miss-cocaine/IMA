- **Severidad/Clasificación:** Alta (Fortalecimiento de calidad y prevención de regresiones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `runConcurrencyAndConsistencySuite`, `checkScheduleConflict`, `getTeacherTeachingLoad`
- **Descripción del Alcance:**
  Construir una batería automatizada de pruebas de regresión e integración para el módulo de planificación académica que evalúe sintéticamente la prevención de conflictos, cargas docentes, sustituciones y la concurrencia en la publicación de horarios.

  Requisitos Funcionales:
  1. Identificar las pruebas automatizadas existentes relacionadas con la Fase 7.
  2. Incorporar pruebas para: creación y actualización de horarios, conflictos docentes, conflictos de aulas, conflictos de secciones, disponibilidad laboral, carga docente, excepciones del calendario, programación de evaluaciones, sustituciones, publicación y cancelación, notificaciones y deduplicación, permisos, integración con asistencia y portales.
  3. Incluir casos límite, datos inválidos y errores de persistencia.
  4. Verificar que las operaciones fallidas no generen cambios parciales.
  5. Incorporar pruebas de concurrencia para las operaciones críticas.
  6. Comprobar las relaciones entre los datos persistidos y las vistas.
  7. Separar las pruebas unitarias, de integración y de extremo a extremo.
  8. Utilizar datos de prueba controlados y evitar modificar información real.
  9. Registrar los resultados de las ejecuciones.
  10. Permitir repetir las pruebas después de una corrección o ampliación.
- **Criterios de Aceptación:**
  - CA-F7-148: Cada requisito crítico cuenta con pruebas reproducibles.
  - CA-F7-149: Los conflictos obligatorios se detectan en los escenarios previstos.
  - CA-F7-150: Las asignaciones válidas siguen funcionando.
  - CA-F7-151: Las pruebas de permisos demuestran que las operaciones restringidas son rechazadas.
  - CA-F7-152: Los fallos no dejan datos inconsistentes.
  - CA-F7-153: Las pruebas de integración comprueban las relaciones entre los módulos implicados.
  - CA-F7-154: Los resultados permiten identificar qué pruebas se ejecutaron, cuáles fallaron y cuáles no pudieron completarse.
- **Estado:** Pendiente
<!-- Regla del Backlog: Las tareas deben estar ordenadas estrictamente por su nivel de importancia y severidad en orden descendente, asignando identificadores consecutivos en formato F8-TaskXX. -->

---

<!-- ID: TASK-198 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-198] Seguimiento GPS, visualización de vehículos y estimación de llegada (ETA)
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-26), Sección C (1.10) y Plan de Implementación TAREA 10
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Certidumbre familiar en paradas, telemetría y mapa en tiempo real protegido)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `updateTripLocation`, `getTripLiveLocation`, `reportTripDelay`)
  - Hoja `TransporteTelemetria`
  - `TransporteViajes`
- **Dependencias Expuestas:** `TransporteViajes`, Leaflet / Maps API, `F21-Task02`
- **Descripción del Alcance:**
  No existe captura de coordenadas GPS ni visualización de recorridos activos para las familias.
  Requerimientos Funcionales Detallados:
  1. Telemetría y posición del vehículo:
     - Transmisión periódica de coordenadas desde el dispositivo autorizado del conductor/unidad.
     - Mostrar la hora de la última actualización, diferenciando posiciones recientes, desactualizadas y sin conexión.
     - Visualización del vehículo y secuencia de paradas en un mapa interactivo para tutores autorizados.
  2. Estimación de llegada y retrasos:
     - Calcular tiempo estimado de llegada (ETA) a las paradas pendientes.
     - Botón para que el chofer reporte retrasos imprevistos (tráfico, desvío) con minutos estimados.
     - Finalizar el seguimiento inmediatamente al cerrar el recorrido protegiendo la privacidad vehicular.
- **Criterios de Aceptación:**
  - Se reciben y actualizan coordenadas GPS vinculadas al recorrido activo.
  - Una posición antigua se identifica claramente como desactualizada.
  - El acceso al mapa está estrictamente restringido a los tutores de los alumnos a bordo.
  - El seguimiento se desactiva al completarse el viaje.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8348-8371; clave TASK-207; asignación única: Otros -->

---

<!-- ID: TASK-207 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-207] Funcionamiento con conectividad intermitente y sincronización de operaciones móviles
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-25), Sección C (1.9) y Plan de Implementación TAREA 19
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Continuidad operativa en ruta sin internet, caché local y sincronización idempotente)
- **Archivos Involucrados:**
  - `js/portal-padres.js` / Interfaz de Conductor
  - `backend/accounting-service/Code.gs` (`recordStudentBoarding`, `recordStudentAlighting`)
- **Dependencias Expuestas:** `F21-Task03`, IndexedDB / LocalStorage
- **Descripción del Alcance:**
  Si el dispositivo del chofer o acompañante pierde señal celular durante el recorrido, no se pueden registrar abordajes ni consultar pasajeros en parada.
  Requerimientos Funcionales Detallados:
  1. Operación offline y sincronización:
     - Descarga previa de la lista de pasajeros y paradas del viaje al iniciar la jornada.
     - Permitir registrar abordajes, descensos e incidencias sin conexión a internet guardándolos en almacenamiento local seguro (`IndexedDB`).
     - Al recuperar conectividad, sincronizar automáticamente los eventos pendientes enviando identificadores únicos idempotentes para evitar duplicaciones.
     - Mostrar en pantalla el indicador de eventos pendientes de sincronizar.
- **Criterios de Aceptación:**
  - Los abordajes y descensos se pueden registrar sin señal celular.
  - Al volver la conexión, los eventos se sincronizan sin duplicados en el servidor.
  - Se distingue visualmente entre eventos locales y confirmados en servidor.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8922-8959; clave TASK-224; asignación única: Otros -->

---

<!-- ID: TASK-261 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-261] [P1] Motor Declarativo de Mapeo, Transformación y Homologación de Datos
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10339-10367; clave TASK-265; asignación única: Otros -->

---

<!-- ID: TASK-265 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-265] [P1] Motor de Procesamiento por Lotes Paginados y Reanudación de Migraciones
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10368-10393; clave TASK-266; asignación única: Otros -->

---

<!-- ID: TASK-266 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-266] [P1] Catálogo Maestro de Fuentes y Sistemas de Origen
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10394-10419; clave TASK-267; asignación única: Otros -->

---

<!-- ID: TASK-267 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-267] [P1] Ampliación de la Bitácora y Gestión Detallada de Incidencias de Migración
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10482-10508; clave TASK-273; asignación única: Otros -->

---

<!-- ID: TASK-273 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-273] [P1] Optimización de Almacenamiento, Métricas de Rendimiento y Escalabilidad
- **Orden de Ejecución:** 26
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`evaluateTransactionalStorageMigrationNeed`, `measureExecutionMetrics`)
