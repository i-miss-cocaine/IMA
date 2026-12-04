  - Se pueden registrar requerimientos de accesibilidad física autorizados.
  - La asignación valida la compatibilidad del vehículo.
  - La información operativa es confidencial y solo accesible al personal de ruta.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8372-8395; clave TASK-208; asignación única: Secretaria -->

---

<!-- ID: TASK-208 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-208] Checklist preoperacional y control de seguridad vehicular diaria
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-39), Sección C (3.4) y Plan de Implementación TAREA 20
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Prevención de accidentes, inspección preoperacional diaria y responsabilidad de choferes)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `recordPreTripInspection`, `getPreTripInspections`)
  - Hoja `TransporteInspecciones`
  - `TransporteVehiculos`
- **Dependencias Expuestas:** `TransporteVehiculos`, `F21-Task05`, `F21-Task07`
- **Descripción del Alcance:**
  No existe una inspección digital diaria obligatoria del estado del vehículo antes de salir a transportar estudiantes.
  Requerimientos Funcionales Detallados:
  1. Inspección preoperacional móvil:
     - El conductor completa una lista de comprobación antes de arrancar la unidad: frenos, neumáticos, luces, cinturones, extintor y botiquín.
     - Registro de kilometraje matutino inicial.
     - Si se reporta un defecto crítico de seguridad, el sistema bloquea el inicio ordinario de la ruta y genera una orden de mantenimiento correctivo inmediata.
- **Criterios de Aceptación:**
  - El conductor registra el checklist desde su teléfono antes del primer viaje.
  - Los defectos críticos impiden el inicio del recorrido hasta su resolución.
  - Se conserva el historial de inspecciones por unidad vehicular.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8396-8420; clave TASK-209; asignación única: Secretaria -->

---

<!-- ID: TASK-209 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-209] Optimización de rutas, orden de paradas y planificación de recorridos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.4) y Plan de Implementación TAREA 21
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Reducción de tiempos de viaje, ahorro de combustible y ordenamiento lógico de paradas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `optimizeRouteStopsSequence`)
  - `TransporteParadas`
  - `TransporteRutas`
- **Dependencias Expuestas:** `TransporteParadas`, Geocodificación / Maps API, `F21-Task09`
- **Descripción del Alcance:**
  Las paradas se ingresan en orden manual sin herramientas de optimización ni cálculo de distancias reales entre puntos.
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
- **Evidencia de implementación y verificación:** se incorporaron optimizeRouteStopsSequence, getRouteOptimizationProposals, approveRouteStopsOptimization y rejectRouteStopsOptimization. El optimizador valida coordenadas, ventanas horarias, velocidad promedio configurada y duración de paradas; calcula distancias con Haversine y tiempo estimado; conserva origen y destino; genera una propuesta sin modificar la ruta activa.
- **Control de cambios:** aprobación/rechazo explícitos por Dirección/Subdirección/Administrador; la aprobación comprueba que la ruta no haya cambiado desde la propuesta. manageTransportRoute comparte ScriptLock para evitar carreras con la aprobación.
- **Pruebas:** tests/security/accounting-transport-route-optimization.test.js PASS en Node.js 24.22.2; cubre orden optimizado, ventanas, coordenadas inválidas, propuesta sin mutación, aprobación, rechazo, idempotencia de decisión, conflicto por ruta obsoleta, RBAC y lock. Syntax-check Apps Script PASS.
- **CI final:** Department Scope Contract 43615291620 SUCCESS; Identity Mapping 43615291629 SUCCESS; Department Reference Consumers 43615291613 SUCCESS. El primer run 43615033670 detectó una variable const reasignada; se corrigió y el run final aprobó.
- **Limitaciones:** no se integró geocodificación externa; cada parada debe recibir lat/lng válidos mediante la gestión de rutas. La velocidad promedio se proporciona en la solicitud, sin asumir una velocidad predeterminada. Apps Script/Sheets real NOT RUN. BETA-FUNC-093 pendiente.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8477-8514; clave TASK-212; asignación única: Secretaria -->

---

<!-- ID: TASK-212 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-212] Explorador documental institucional unificado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8515-8554; clave TASK-213; asignación única: Secretaria -->

---

<!-- ID: TASK-213 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-213] Gestión de múltiples firmantes y enrutamiento secuencial o paralelo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8555-8592; clave TASK-214; asignación única: Secretaria -->

---

<!-- ID: TASK-214 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-214] Formularios descargables, imprimibles y recepción posterior de documentos escaneados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8593-8632; clave TASK-215; asignación única: Secretaria -->

---

