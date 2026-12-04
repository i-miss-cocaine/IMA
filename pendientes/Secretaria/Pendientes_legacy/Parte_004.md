- **Dependencias Expuestas:** `ROLE_PERMISSIONS`, `validateRolePermission`, `RelacionesFamiliares`, `ExpedientesEstudiantes`, `ExpedientesLaborales`, `TransporteRutas`, `TransporteAsignaciones`, `TransporteViajes`
- **Descripción del Alcance:**
  `getTransportAssignments` devuelve todas las asignaciones institucionales cuando se invoca sin el parámetro `estudianteUserId`, permitiendo a usuarios con rol `Padre` o `Estudiante` consultar rutas, horarios y paradas de otros menores ajenos a su núcleo familiar.
  Requerimientos Funcionales Detallados:
  1. Aislamiento estricto por rol e identidad verificada:
     - Los padres y tutores únicamente podrán consultar estudiantes vinculados a sus relaciones familiares autorizadas en `RelacionesFamiliares`, usando `ExpedientesEstudiantes` para resolver la titularidad.
     - Los estudiantes únicamente podrán consultar su propia información personal de transporte.
     - Los conductores y acompañantes únicamente podrán consultar las rutas, paradas y pasajeros que tengan asignados para sus recorridos vigentes.
     - Los administradores y directores podrán consultar información global según sus privilegios.
  2. Blindaje de consultas sin parámetros:
     - La ausencia de filtros o parámetros no debe provocar una consulta general; debe devolver exclusivamente el ámbito autorizado del usuario autenticado.
     - Las solicitudes que intenten consultar estudiantes ajenos deben rechazarse con registro de auditoría (`UNAUTHORIZED_ACCESS_ATTEMPT`).
     - Las coordenadas GPS, direcciones residenciales y horarios de menores deben tratarse como información restringida; los enlaces de seguimiento no deben permitir acceso público a la ubicación de vehículos sin token de sesión válido.
     - Revocar los accesos de forma inmediata cuando cambie la relación familiar, el rol o la asignación del personal.
- **Criterios de Aceptación:**
  - Un padre no puede consultar estudiantes de otra familia, incluso manipulando el ID en la solicitud.
  - Un estudiante no puede consultar las asignaciones de otro estudiante.
  - Un conductor no puede consultar rutas ajenas a su asignación activa.
  - Una consulta sin filtros nunca devuelve todos los estudiantes de la institución a un rol no directivo.
  - Las coordenadas GPS no son accesibles mediante enlaces públicos sin autenticación.
  - Se auditan los intentos de acceso no autorizado.
- **Estado histórico anterior:** Completada en código/CI (C1.963); BETA-FUNC-134 pendiente de validación real.
- **Estado:** Pendiente.


- **Reconciliación de endpoint GPS:** getTransportTripLiveLocation no existe en el backend auditado; no hay endpoint público de GPS. Las rutas y asignaciones existentes exigen sesión, permiso y ámbito; no se creó un endpoint GPS ni un enlace público.
- **Evidencia C1.963:** workflow ACCOUNTING Transport Local Contracts, run 45298723761, SUCCESS; Node.js 24 y syntax-check de accounting-service y contratos; 12 scripts de contrato ejecutados sin fallos, incluidos TASK-030 transport access scope, permisos de lectura, scope/ownership, asignación y concurrencia, rutas, métricas y 24 aserciones del contrato de relación familiar ABAC.
- **Alcance de evidencia:** no se reejecutó la suite histórica completa de 207/207 escenarios Fase 21; ese resultado permanece como antecedente histórico y no se reclama como verificación actual. No hubo despliegue ni pruebas contra hojas reales.
- **Pendiente no bloqueante:** BETA-FUNC-134 requiere validar el aislamiento en Apps Script/Sheets desplegados con usuarios y datos sintéticos.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1847-1878; clave TASK-031; asignación única: Secretaria -->

---

<!-- ID: TASK-031 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-031] Control de abordaje, descenso y asistencia de pasajeros mediante QR y registro asistido
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-20), Sección G (Defecto 3) y Plan de Implementación TAREA 03
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Seguridad de menores a bordo, prevención de extravíos y trazabilidad de viaje)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `recordStudentBoarding`, `recordStudentAlighting`, `getTripPassengerManifest`)
  - Hoja `TransporteAsistenciaViajes`
  - Hoja `TransporteViajes`
- **Dependencias Expuestas:** `TransporteAsignaciones`, `TransporteRutas`, `sendMultiChannelNotification`
- **Descripción del Alcance:**
  No existe un mecanismo para registrar cuándo un estudiante sube o baja del vehículo escolar, ni se conoce quién permanece a bordo durante el trayecto.
  Requerimientos Funcionales Detallados:
  1. Registro individual de eventos de abordaje y descenso:
     - Vincular cada evento con: Estudiante, Recorrido (`viajeId`), Ruta, Vehículo, Parada, Fecha/Hora, Usuario registrador y Conductor/Acompañante responsable.
     - Identificar al estudiante mediante credencial QR individual institucional.
     - Permitir registro manual asistido en pantalla táctil cuando el escaneo óptico no esté disponible, registrando quién ejecutó la acción.
  2. Validaciones operativas y prevención de duplicados:
     - Validar que el estudiante pertenezca al recorrido y jornada correspondientes; si un alumno intenta abordar una ruta incorrecta, alertar de inmediato.
     - Evitar registros duplicados de abordaje o descenso (descartar doble escaneo accidental).
     - Identificar estudiantes asignados que debían abordar en la parada y no lo hicieron (ausencias en parada).
     - Identificar en tiempo real qué estudiantes fueron registrados como abordados pero aún no registran descenso.
     - Mantener el historial inmutable de eventos con soporte para almacenamiento local offline y sincronización posterior.
- **Criterios de Aceptación:**
  - Un estudiante asignado registra su abordaje mediante QR o marcado manual con hora exacta.
  - Un estudiante ajeno a la ruta es advertido y rechazado salvo autorización excepcional registrada.
  - Un escaneo repetido no duplica el evento ni altera las métricas de pasajeros a bordo.
  - El descenso queda vinculado exactamente al mismo viaje de abordaje.
  - El personal de ruta puede consultar en todo momento la lista de pasajeros esperados y el estado individual de cada uno.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1879-1908; clave TASK-032; asignación única: Secretaria -->

---

<!-- ID: TASK-032 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-032] Gestión de personas autorizadas para recoger y recibir estudiantes en paradas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-15, PT-21-16), Sección C (1.8) y Plan de Implementación TAREA 04
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Custodia legal, seguridad en entrega de infantes y prevención de entregas a personas no autorizadas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `getAuthorizedPickupPersons`, `recordStudentSafeDelivery`)
  - Hoja `TransportePersonasAutorizadas`
  - `ExpedientesFamiliares`
- **Dependencias Expuestas:** `ExpedientesFamiliares`, `TransporteAsignaciones`, `F21-Task03`
- **Descripción del Alcance:**
  No existe una relación funcional entre las asignaciones de transporte y las personas autorizadas en los expedientes familiares para recibir a los menores en las paradas residenciales.
  Requerimientos Funcionales Detallados:
  1. Catálogo de personas autorizadas por estudiante:
     - Consultar personas autorizadas registradas en el expediente familiar con nombre completo, documento de identidad (DPI/DNI), parentesco, teléfono y fotografía.
     - Permitir autorizaciones permanentes y temporales con fechas de inicio y finalización.
     - Permitir revocación inmediata de autorizaciones y registrar restricciones especiales de entrega (ej. medidas de protección legal).
  2. Protocolo de entrega y validación en parada:
     - Al registrar el descenso de un menor que requiere entrega a un adulto, la app del acompañante debe mostrar exclusivamente los adultos autorizados vigentes.
     - Registrar obligatoriamente el responsable que realiza la entrega, el adulto que recibe, fecha, hora y ubicación física.
     - Impedir la entrega ordinaria a personas que no figuren como autorizadas; ante emergencias familiares, exigir autorización formal de Dirección con registro documentado.
- **Criterios de Aceptación:**
  - Solo se muestran los adultos autorizados vigentes para el estudiante en su parada de destino.
  - Una autorización vencida o revocada bloquea la entrega ordinaria.
  - Se registra con precisión quién entregó y quién recibió al menor.
  - Las excepciones requieren autorización documentada de un perfil facultado.
  - Los documentos de identidad no son visibles para usuarios sin privilegios.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1909-1938; clave TASK-033; asignación única: Secretaria -->

---

<!-- ID: TASK-033 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-033] Administración de flota vehicular, conductores, acompañantes y documentación habilitante
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-01, PT-21-03, PT-21-04), Sección C (1.1, 1.2) y Plan de Implementación TAREA 05
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Habilitación legal de transporte escolar, pólizas de seguros vigentes y licencias de conducir pesada)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `manageTransportVehicle`, `getTransportVehicles`, `manageTransportDriver`, `getTransportDrivers`)
  - Hoja `TransporteVehiculos`
  - Hoja `TransporteConductores`
  - `TransporteRutas`
- **Dependencias Expuestas:** `TransporteRutas`, `MantenimientoOrdenes`, `ROLE_PERMISSIONS`
- **Descripción del Alcance:**
  Las rutas utilizan campos de texto libre para `UnidadCodigo` y `ConductorEmpleadoId` sin una entidad independiente que administre placas, capacidad oficial de asientos, vigencia de seguros de accidentes, revisión mecánico-técnica ni licencias de conducir.
  Requerimientos Funcionales Detallados:
  1. Gestión de vehículos:
     - Registrar: código interno único, placa/matrícula, marca, modelo, año, capacidad oficial autorizada, tipo de vehículo (autobús, microbús, camioneta), características de accesibilidad, propietario/proveedor, estado operativo (`Disponible`, `Asignado`, `EnMantenimiento`, `FueraServicio`, `Retirado`), pólizas de seguro, revisión mecánica, fechas de vencimiento y kilometraje.
     - Impedir la asignación operativa de vehículos con seguro o revisión vencida.
  2. Gestión de conductores y acompañantes:
     - Conductores: vincular con expediente de personal, registrar licencia, categoría (pesada/comercial), vigencia, capacitaciones, estado de habilitación, y clasificar conductores titulares y sustitutos. Impedir asignaciones con licencia vencida.
     - Acompañantes (monitoras): registrar personal acompañante, capacitaciones y permitir asignar uno o varios acompañantes por ruta con trazabilidad de sustituciones.
- **Criterios de Aceptación:**
  - Se puede crear, editar y consultar vehículos y personal en maestros independientes.
  - La placa y el código interno no generan duplicados indebidos.
  - La capacidad se obtiene directamente del registro vehicular autorizado.
  - Un vehículo fuera de servicio o con póliza vencida no puede asignarse a una ruta activa.
  - Un conductor con licencia vencida queda bloqueado para operar recorridos.
  - Las sustituciones quedan registradas sin borrar la asignación titular histórica.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1939-1969; clave TASK-034; asignación única: Secretaria -->

---

<!-- ID: TASK-034 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-034] Cierre obligatorio de recorrido, control de pasajeros y confirmación de unidad vacía
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-24), Sección C (1.9) y Plan de Implementación TAREA 06
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Seguridad infantil absoluta, prevención de niños olvidados a bordo y protocolo de fin de viaje)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `finalizeTransportTrip`)
  - Hoja `TransporteViajes`
  - Hoja `TransporteAsistenciaViajes`
- **Dependencias Expuestas:** `F21-Task03`, `TransporteRutas`, `sendMultiChannelNotification`
- **Descripción del Alcance:**
  No existe un procedimiento de cierre que compruebe que todos los estudiantes han descendido del vehículo escolar, dejando desprotegida una situación de alto riesgo infantil.
  Requerimientos Funcionales Detallados:
  1. Protocolo de fin de recorrido:
     - Incorporar estados de recorrido: `Programado`, `Iniciado`, `EnCurso`, `PendienteDeCierre`, `CerradoNormal`, `CerradoConIncidencia`.
     - Comparar la lista de pasajeros abordados contra los eventos de descenso registrados.
     - Si existen estudiantes que continúan registrados a bordo sin descenso, bloquear el cierre ordinario del viaje y disparar una alarma prioritaria en pantalla.
  2. Confirmación de inspección física (Barrido de asientos):
     - Exigir una inspección física del interior de la unidad al conductor y acompañante.
     - Registrar la confirmación explícita y obligatoria: "Inspección física realizada: 0 estudiantes a bordo".
     - Permitir cierre excepcional únicamente mediante justificación documentada con autorización directiva.
     - Registrar hora exacta, usuarios responsables y resultado de la inspección.
- **Criterios de Aceptación:**
  - El sistema detecta automáticamente pasajeros sin descenso registrado.
  - El cierre normal se bloquea taxativamente si quedan pasajeros pendientes a bordo.
  - La inspección física final queda registrada con responsable y fecha.
  - Se generan alertas inmediatas cuando se detecta un pasajero sin descenso confirmado.
  - El historial permite reconstruir con exactitud el cierre de cada recorrido escolar.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1970-1999; clave TASK-035; asignación única: Secretaria -->

---

<!-- ID: TASK-035 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-035] Integración con mantenimiento y bloqueo de vehículos no disponibles
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-36), Sección C (1.13) y Plan de Implementación TAREA 07
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Seguridad vial, prevención de fallas mecánicas en ruta y coherencia con activos fijos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `TransporteVehiculos`
  - `ActivosPatrimoniales`
  - `MantenimientoOrdenes`
