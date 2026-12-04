  Requerimientos Funcionales Detallados:
  1. Optimización y ordenamiento de paradas:
     - Con las coordenadas geográficas de las paradas, calcular distancias y tiempos aproximados de recorrido.
     - Ofrecer sugerencias de ordenamiento de paradas para minimizar tiempo y trayecto total, respetando ventanas de horario escolar.
     - Permitir a la administración comparar la ruta actual con la propuesta optimizada y aprobar o rechazar los cambios.
     - Prohibido modificar automáticamente rutas activas sin la confirmación de un operador facultado.
- **Criterios de Aceptación:**
  - Las paradas poseen coordenadas geográficas válidas.
  - Se generan propuestas de ordenamiento lógico de paradas.
  - La propuesta requiere aprobación directiva antes de aplicarse oficialmente.
- **Estado:** [ ] Pendiente

---

## BLOQUE 3: ADMINISTRACIÓN AVANZADA, EXCURSIONES, PLANIFICACIÓN, PROVEEDORES Y ANALÍTICA (P2)

---
---
### [TASK-210] [ ] [F21-Task31] Consolidación de cafetería y tienda con estados de cuenta familiares
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E, Sección C (1.14) y Plan de Implementación TAREA 30
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Consolidación financiera, prevención de doble cobro y conciliación de consumos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`processFamilyCreditPurchase`, `createCafeteriaOrder`, `createStoreOrder`)
  - `CafeteriaPedidos`
  - `TiendaOrdenes`
  - `CargosEstudiante`
- **Dependencias Expuestas:** `CafeteriaPedidos`, `TiendaOrdenes`, `CargosEstudiante`, `F15-Task01`
- **Descripción del Alcance:**
  La cafetería, tienda y crédito familiar operan correctamente pero falta consolidar sus consumos con la facturación institucional para evitar discrepancias o dobles cobros.
  Requerimientos Funcionales Detallados:
  1. Consolidación financiera de consumos:
     - Conservar las reglas de crédito familiar autorizadas por PIN de tutores.
     - Vincular cada consumo con el estudiante y responsable financiero.
     - Consolidar los cargos en el estado de cuenta escolar impidiendo que una compra ya deducida del crédito familiar vuelva a generar un cargo manual en colegiatura.
     - Gestionar anulaciones y devoluciones con reversión del saldo de crédito familiar.
- **Criterios de Aceptación:**
  - Toda compra autorizada se asienta una sola vez en el estado de cuenta o crédito familiar.
  - Se impiden cobros duplicados por el mismo consumo.
  - Los reportes de ventas coinciden exactamente con los movimientos registrados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-211] [ ] [F21-Task32] Ampliación del sistema de actividades extracurriculares y sus servicios asociados
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E, Sección C (1.14) y Plan de Implementación TAREA 31
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Gestión integral de clubes, deportes, tutorías, cupos y cobros asociados)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs` (`saveExtracurricularActivity`, `getExtracurricularActivities`)
  - `backend/accounting-service/Code.gs`
  - `ActividadesExtracurriculares`
  - `ServiciosInscripciones`
- **Dependencias Expuestas:** `ActividadesExtracurriculares`, `ServiciosInscripciones`, `CargosEstudiante`
- **Descripción del Alcance:**
  Las actividades extracurriculares registran metadatos pero carecen de gestión de inscripciones formales, cupos, listas de espera y vinculación con cobros de mensualidad.
  Requerimientos Funcionales Detallados:
  1. Ciclo completo de actividades extracurriculares:
     - Configurar sesiones, horarios, docentes responsables, cupos máximos y tarifas de inscripción.
     - Gestionar inscripciones desde el portal familiar con autorización de los padres.
     - Vincular con `CargosEstudiante` para generar el cargo por membresía de taller o club deportivo.
     - Permitir asociar actividades con transporte extraordinario para partidos o presentaciones fuera de sede.
- **Criterios de Aceptación:**
  - Las actividades controlan cupos máximos de inscripción.
  - Las inscripciones pagadas generan el cargo en el estado de cuenta del estudiante.
  - Los padres pueden consultar y gestionar las actividades de sus hijos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-212] [ ] [F22-Task05] Explorador documental institucional unificado
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-01), Sección G (Defecto 4) y Plan de Trabajo TAREA 22-05
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Visibilidad institucional, búsqueda 360° de expedientes y eliminación de dispersión documental)
- **Archivos Involucrados:**
  - `dashboard-director.html`
  - `dashboard-secretaria.html`
  - `js/secretaria.js`
  - `backend/accounting-service/Code.gs` (nueva función `searchUnifiedDocumentRepository`)
- **Dependencias Expuestas:** Persistencia documental existente, Google Drive, expedientes estudiantiles y laborales, permisos RBAC/ABAC y registros de trámites.
- **Descripción del Alcance:**
  Los documentos se encuentran distribuidos entre diferentes hojas, carpetas y módulos sin una interfaz centralizada que permita consultar y administrar el archivo documental institucional de forma integral.
  Requerimientos Funcionales Detallados:
  1. Organización y clasificación multidimensional:
     - Desarrollar un explorador centralizado para navegar por: Expedientes de estudiantes, Expedientes familiares, Expedientes de empleados, Departamentos institucionales, Tipos de documentos, Solicitudes y trámites, Documentos emitidos, Documentos pendientes de aprobación, Documentos firmados, Documentos vencidos, Documentos archivados, y Documentos financieros/administrativos.
     - La clasificación debe utilizar metadatos y relaciones documentales, no depender exclusivamente de la ubicación física del archivo en Drive.
  2. Búsqueda y filtros combinables:
     - Filtros por: Nombre del estudiante o empleado, Identificador institucional, Grado y sección, Departamento, Categoría documental, Tipo de trámite, Fechas (creación, emisión, vencimiento), Estado, Responsable, Firmante, Código CUV y Número correlativo.
     - Ordenamiento por fecha, nombre, categoría y estado.
  3. Visualización y acciones autorizadas:
     - Previsualizar el documento (PDF e imágenes), descargarlo, consultar metadatos, ver historial, consultar firmas y evidencias, ver expediente al que pertenece, acceder a versiones anteriores y archivar.
     - Reunir información de registros existentes sin crear copias innecesarias de archivos en Drive.
     - Paginación o carga progresiva, filtros persistentes durante navegación y diseño adaptable a móvil, tablet y escritorio.
- **Criterios de Aceptación:**
  - [ ] Un documento escolar emitido aparece en el explorador.
  - [ ] Un documento laboral aparece en el explorador.
  - [ ] Un archivo adjunto a una solicitud aparece relacionado con ella.
  - [ ] Un mismo documento puede localizarse desde su expediente y desde su categoría sin duplicarse.
  - [ ] Los filtros pueden combinarse.
  - [ ] La búsqueda por CUV y número correlativo funciona.
  - [ ] La previsualización y descarga respetan los permisos.
  - [ ] Un usuario no puede consultar documentos de expedientes ajenos a su ámbito de autorización.
  - [ ] El explorador identifica correctamente documentos pendientes, firmados, vencidos y archivados.
  - [ ] La consulta no depende de que los archivos permanezcan en una carpeta física con un nombre determinado.
- **Estado:** [ ] Pendiente

---
---
### [TASK-213] [ ] [F22-Task06] Gestión de múltiples firmantes y enrutamiento secuencial o paralelo
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-17), Sección D y Plan de Trabajo TAREA 22-06
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Contratos con firma de ambos padres, convenios laborales firmados por director y docente, y aprobaciones encadenadas)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs` (`submitAuthorizationRequest`, `respondToAuthorizationRequest`, `registerDocumentSignature`)
  - `SolicitudesAutorizacion`
  - `FirmasConformidades`
- **Dependencias Expuestas:** `F22-Task02`, `F22-Task03`, `F22-Task04`, solicitudes de autorización, notificaciones y expedientes familiares.
- **Descripción del Alcance:**
  El sistema permite registrar conformidades y gestionar autorizaciones de tutores, pero no dispone de un flujo general para que varios participantes firmen el mismo documento siguiendo un orden o participando simultáneamente.
  Requerimientos Funcionales Detallados:
  1. Configuración de múltiples firmantes por documento:
     - Definir para cada firmante: identidad, rol, relación con el estudiante o proceso, tipo de participación, orden de firma, mecanismo de autenticación y fecha límite.
  2. Modalidades secuencial y paralela:
     - Secuencial: el siguiente firmante recibe la solicitud cuando el anterior completa su firma.
     - Paralela: todos los firmantes autorizados pueden firmar sin esperar a los demás.
     - Permitir combinar ambas modalidades mediante etapas.
     - Soportar procesos como: firma de ambos padres o tutores, firma de tutor y dirección, firma de docente y coordinador, firma de empleado y representante institucional.
  3. Reglas de completitud y enrutamiento:
     - Diferenciar entre: todos los firmantes obligatorios, cualquiera de los firmantes autorizados, o firmantes opcionales.
     - Impedir que un participante firme en nombre de otro sin una autorización válida.
     - Registrar cada actuación individualmente.
     - Permitir rechazar, declinar o cancelar una solicitud.
     - Generar el documento final y certificado de finalización cuando se cumplan las condiciones configuradas.
- **Criterios de Aceptación:**
  - [ ] Se puede configurar un proceso con dos o más firmantes.
  - [ ] El flujo secuencial respeta el orden establecido.
  - [ ] El flujo paralelo permite firmar independientemente.
  - [ ] El sistema identifica qué participantes han firmado y cuáles están pendientes.
  - [ ] Una firma no autorizada es rechazada.
  - [ ] Una firma duplicada no altera el estado del proceso.
  - [ ] La negativa de un firmante produce el resultado configurado.
  - [ ] El documento final contiene todas las firmas requeridas.
  - [ ] El certificado identifica el orden y la fecha de cada firma.
  - [ ] Una transacción incompleta no se presenta como finalizada.
- **Estado:** [ ] Pendiente

---
---
### [TASK-214] [ ] [F22-Task07] Formularios descargables, imprimibles y recepción posterior de documentos escaneados
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-07), Sección C (2.6) y Plan de Trabajo TAREA 22-07
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Inclusión digital, atención a familias sin acceso continuo a internet y digitalización física en ventanilla)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `FormulariosInstitucionales`
  - `SolicitudesTramites`
- **Dependencias Expuestas:** Diseñador de formularios, generación PDF, repositorio documental, solicitudes y validación de archivos (`F22-Task01`).
- **Descripción del Alcance:**
  El diseñador de formularios digitales está implementado, pero no se dispone de un flujo completo para descargar formularios en blanco, completarlos manualmente y reincorporarlos al expediente institucional.
  Requerimientos Funcionales Detallados:
  1. Versiones imprimibles de formularios:
     - Permitir generar una versión imprimible de cada formulario institucional.
     - Descargar el formulario en PDF sin respuestas ni datos personales cuando se solicite en blanco.
     - Permitir generar versión personalizada con datos institucionales o del estudiante cuando corresponda.
     - Incorporar identificador único de formulario o trámite, instrucciones de llenado y espacios adecuados para datos, fechas, firmas manuscritas y sellos.
  2. Recepción y carga de documentos completados manualmente:
     - Permitir cargar posteriormente el formulario escaneado o fotografiado desde el portal de secretaría o familiar.
     - Relacionar el archivo recibido con el formulario original, la solicitud, el estudiante y el responsable de recepción.
     - Permitir revisar la legibilidad antes de aceptarlo y mantener el archivo original escaneado.
     - Diferenciar documentos completados manualmente de los completados digitalmente.
     - Permitir que secretaría solicite una corrección o nueva carga cuando el escaneo sea ilegible o incompleto.
- **Criterios de Aceptación:**
  - [ ] Un formulario puede descargarse en blanco en formato PDF limpio y legible.
  - [ ] El PDF conserva su estructura y campos legibles al imprimirse.
  - [ ] Cada descarga puede identificarse mediante un código único.
  - [ ] El formulario escaneado puede cargarse posteriormente.
  - [ ] El archivo queda relacionado con la solicitud original.
  - [ ] Un escaneo ilegible puede devolverse para corrección.
  - [ ] El sistema conserva el archivo original recibido.
  - [ ] Se registra quién lo recibió, cuándo y cuál fue el resultado de la revisión.
  - [ ] El proceso funciona desde dispositivos móviles y computadoras.
- **Estado:** [ ] Pendiente

---
---
### [TASK-215] [ ] [F22-Task08] Generación masiva de documentos oficiales por grado, sección o grupo
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-37), Sección C (2.4) y Plan de Trabajo TAREA 22-08
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Productividad en secretaría de fin de año, emisión masiva de diplomas y constancias escolares)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `batchGenerateSchoolDocuments`)
  - `PlantillasEscolares`
  - `DocumentosEscolaresEmitidos`
  - `js/teacher.js`
- **Dependencias Expuestas:** Motor de plantillas, CUV, correlativos, expedientes estudiantiles y almacenamiento documental (`F22-Task02`, `LockService`).
- **Descripción del Alcance:**
  La generación documental funciona individualmente, pero no permite emitir eficientemente documentos oficiales para grupos completos de estudiantes en secretaría de fin de ciclo.
  Requerimientos Funcionales Detallados:
  1. Emisión por lotes (Batch Processing):
     - Permitir seleccionar un conjunto de estudiantes mediante criterios: Año lectivo, Nivel educativo, Grado, Sección, Jornada, Grupo, o Estado de matrícula.
     - Seleccionar el tipo de documento y la plantilla que se utilizará.
     - Generar un documento independiente para cada estudiante completando las variables con sus datos particulares.
     - Asignar un correlativo independiente y un CUV único a cada documento del lote.
     - Evitar duplicados cuando se repita una operación por error mediante claves de idempotencia.
     - Permitir excluir estudiantes que no cumplan los requisitos de emisión (ej. retención de notas por morosidad o expediente incompleto).
  2. Experiencia de procesamiento y descarga:
     - Mostrar vista previa y resumen antes de confirmar la operación.
     - Procesar lotes grandes sin bloquear la interfaz mostrando progreso individual y general.
     - Permitir descargar los documentos individualmente o agrupados en un archivo comprimido ZIP.
     - Registrar el resultado de cada documento, separando documentos exitosos de los que presenten errores.
     - Permitir reanudar una operación interrumpida sin duplicar documentos ya emitidos.
- **Criterios de Aceptación:**
  - [ ] Se puede seleccionar un grado y sección completos.
  - [ ] Se genera un documento por cada estudiante elegible.
  - [ ] Cada documento contiene los datos del alumno correspondiente.
  - [ ] No se repiten CUV ni números correlativos.
