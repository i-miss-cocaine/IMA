  - CA-009: Dos solicitudes concurrentes que intentan ocupar la misma plaza no exceden la capacidad configurada.
  - CA-010: Una transición no permitida es rechazada sin modificar parcialmente el expediente.
  - CA-011: Un traslado incompleto queda identificado como pendiente de resolución, sin presentar al estudiante como correctamente transferido.
  - CA-012: La promoción o repitencia no modifica las calificaciones históricas.
  - CA-013: Una graduación correctamente registrada conserva el acceso autorizado al expediente histórico.
  - CA-014: Las operaciones retroactivas pueden distinguirse de las realizadas en tiempo real.
  - CA-015: Los registros relacionados mantienen una situación coherente después de un fallo simulado y su recuperación.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-06 | Fuentes: completadas.md -->
### [ ] [TAREA-F7-IMP-06] Ampliar la gestión de disponibilidad, equipamiento y capacidad de espacios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-06 (P1 · Gestión de Espacios)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación de recursos compartidos)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `SedesAulas`, `getClassroomResources`, `saveClassroomResource`, `RecursosReutilizables`, `checkScheduleConflict`
- **Descripción del Alcance:**
  Ampliación de la gestión de aulas y espacios físicos para incluir requerimientos de equipamiento específico, períodos temporales de mantenimiento e indisponibilidad, y comparación entre la capacidad real del espacio y la matrícula efectiva de la sección.

  Requisitos Funcionales:
  1. Permitir registrar las características de cada espacio relevantes para la planificación.
  2. Representar la capacidad máxima y los requisitos de equipamiento cuando sean aplicables.
  3. Identificar los recursos compartidos que pueden utilizarse simultáneamente y aquellos que requieren exclusividad.
  4. Registrar intervalos de indisponibilidad por mantenimiento, reparación u otras causas.
  5. Evitar nuevas asignaciones dentro de intervalos de indisponibilidad.
  6. Detectar las clases futuras afectadas cuando un aula o recurso deje de estar disponible.
  7. Permitir consultar la ocupación por día, semana, período académico y recurso.
  8. Permitir identificar espacios alternativos que satisfagan las restricciones de una actividad.
  9. Distinguir entre espacios activos, temporalmente indisponibles e inactivos.
  10. Evitar que la desactivación de un recurso elimine su historial de utilización.
  11. Integrar la disponibilidad de los recursos con la validación de horarios.
  12. Evitar que la capacidad de un aula se confunda con la matrícula efectiva de una sección.
- **Criterios de Aceptación:**
  - CA-F7-39: Un aula indisponible no puede asignarse a una nueva actividad dentro del intervalo restringido.
  - CA-F7-40: Una actividad que requiere equipamiento específico no se asigna a un espacio incompatible.
  - CA-F7-41: Una restricción nueva identifica las asignaciones futuras afectadas.
  - CA-F7-42: El sistema permite consultar las reservas existentes y sus intervalos.
  - CA-F7-43: La desactivación de un aula no elimina las referencias históricas.
  - CA-F7-44: Las reglas de capacidad solo se aplican cuando existe información suficiente y una política definida.
- **Estado:** Pendiente

---

<!-- ID: TASK-196 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-196] Reestructuración de rutas, paradas, horarios y asignaciones asimétricas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-07, PT-21-08) y Plan de Implementación TAREA 08
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Rutas independientes de ida/regreso, días lectivos específicos y gestión de paradas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`manageTransportRoute`, `getTransportRoutes`, `assignStudentTransport`)
  - `TransporteRutas`
  - Hoja `TransporteParadas`
  - `TransporteAsignaciones`
- **Dependencias Expuestas:** `TransporteRutas`, `F21-Task01`, `F21-Task05`
- **Descripción del Alcance:**
  Las paradas están embebidas en cadenas JSON dentro de `TransporteRutas` y no se diferencian las rutas de mañana (ida) de las de tarde (retorno), ni se contemplan días específicos de servicio.
  Requerimientos Funcionales Detallados:
  1. Desacoplamiento de paradas:
     - Crear la hoja `TransporteParadas`: `ParadaID`, `RutaID`, `NombreParada`, `DireccionReferencia`, `Latitud`, `Longitud`, `OrdenSecuencia`, `HorarioPlanificado`, `EstadoParada`.
  2. Rutas asimétricas y días lectivos:
     - Configurar tipo de recorrido: `IdaManana`, `RetornoTarde`, `Completa`.
     - Permitir que un estudiante tenga una ruta de ida y otra distinta de regreso, o paradas diferentes según el sentido.
     - Configurar días de operación de la asignación: `["Lunes", "Martes", "Miercoles", "Jueves", "Viernes"]`.
     - Permitir cambios temporales de parada sin modificar la asignación permanente del alumno.
- **Criterios de Aceptación:**
  - Las paradas se administran individualmente sin manipular JSON plano.
  - Un estudiante puede tener asignaciones independientes de ida y regreso.
  - Los estudiantes que viajan solo ciertos días no figuran en las listas de pasajeros de los días excluidos.
  - Las asignaciones respetan vigencias y horarios sin colisiones.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8089-8113; clave TASK-197; asignación única: Secretaria -->

---

<!-- ID: TASK-199 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-199] Sistema de notificaciones y comunicación de eventos de transporte
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-30), Sección C (1.11) y Plan de Implementación TAREA 11
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Avisos oportunos de abordaje/descenso, demoras y cambios operativos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs` (`sendMultiChannelNotification`, `retryFailedNotificationsQueue`)
  - `TransporteViajes`
  - `TransporteAsistenciaViajes`
- **Dependencias Expuestas:** `sendMultiChannelNotification`, `F21-Task03`, `F21-Task11`
- **Descripción del Alcance:**
  El servicio de notificaciones no está integrado con los eventos operativos del transporte escolar.
  Requerimientos Funcionales Detallados:
  1. Catálogo de alertas de transporte:
     - Notificar abordaje confirmado y descenso confirmado del menor a sus tutores autorizados.
     - Notificar proximidad del vehículo (ej. a 5 minutos de la parada).
     - Notificar retrasos viales, cambios de ruta o sustituciones de autobús/conductor.
  2. Canales y prevención de duplicados:
     - Envío por notificación interna, correo electrónico o WhatsApp institucional.
     - Prevención de duplicados mediante claves idempotentes y gestión de reintentos controlados.
     - Los fallos en el canal de comunicación no deben alterar el estado operativo del viaje.
- **Criterios de Aceptación:**
  - Cada evento operativo dispara las notificaciones configuradas a los tutores correspondientes.
  - No se envían avisos a destinatarios ajenos a la familia del menor.
  - Se registran fallos y reintentos sin generar mensajes duplicados.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8199-8226; clave TASK-201; asignación única: Secretaria -->

---

<!-- ID: TASK-201 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-201] Gestión integral de incidencias, averías y emergencias durante recorridos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-33), Sección C (1.12) y Plan de Implementación TAREA 13
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Seguridad escolar, respuesta ante emergencias, averías mecánicas y escalamiento directivo)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `reportTransportIncident`, `getTransportIncidents`, `resolveTransportIncident`)
  - Hoja `TransporteIncidencias`
  - `MantenimientoOrdenes`
- **Dependencias Expuestas:** `TransporteRutas`, `TransporteVehiculos`, `sendMultiChannelNotification`, `F21-Task07`
- **Descripción del Alcance:**
  No existe un sistema específico para registrar y atender incidencias viales, averías mecánicas o emergencias médicas durante el transporte.
  Requerimientos Funcionales Detallados:
  1. Expediente de incidencias de transporte:
     - Registrar: averías mecánicas, accidentes, retrasos graves, ausencias no notificadas, emergencias médicas y problemas de conducta.
     - Identificar: recorrido, vehículo, conductor, estudiantes afectados, nivel de gravedad (`Baja`, `Media`, `Alta`, `Critica`) y evidencias.
  2. Escalamiento y resolución:
     - Incidencias críticas alertan de inmediato a Dirección y tutores de los alumnos a bordo.
     - Las fallas mecánicas generan automáticamente órdenes de trabajo en `MantenimientoOrdenes` y marcan la unidad fuera de servicio.
     - Prohibido cerrar incidencias graves sin documentar las medidas adoptadas y el resultado.
- **Criterios de Aceptación:**
  - Los conductores pueden reportar averías o accidentes desde su móvil durante el viaje.
  - Las averías inmovilizantes bloquean el autobús y generan la orden de taller.
  - Dirección y familias reciben avisos inmediatos ante emergencias.
  - Se preserva el historial de resolución de todas las incidencias.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8227-8251; clave TASK-202; asignación única: Secretaria -->

---

<!-- ID: TASK-202 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-202] Inscripción, contratación, cancelación y lista de espera de servicios complementarios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E, Sección C (1.15) y Plan de Implementación TAREA 14
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ciclo formal de contratación de servicios extracurriculares, cupos y listas de espera)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `enrollComplementaryService`, `cancelComplementaryService`)
  - Hoja `ServiciosInscripciones`
  - `ActividadesExtracurriculares`
- **Dependencias Expuestas:** `ActividadesExtracurriculares`, `CargosEstudiante`, `F21-Task13`
- **Descripción del Alcance:**
  Falta un flujo integrado para formalizar inscripciones, controlar cupos máximos, gestionar listas de espera y procesar cancelaciones de servicios complementarios.
  Requerimientos Funcionales Detallados:
  1. Inscripción y cupos de servicios:
     - Registrar estudiante, servicio, fecha de inicio, condiciones y vigencia.
     - Control de cupo máximo; si se llena, enrutar automáticamente a lista de espera.
     - Gestión de cancelaciones con fecha efectiva y detención de cobros futuros.
     - Consultar solicitudes e inscripciones desde el portal familiar.
- **Criterios de Aceptación:**
  - Se puede inscribir y cancelar un servicio complementario de forma trazable.
  - Se respetan los cupos máximos sin sobrecupos.
  - Las cancelaciones conservan el historial y ajustan la facturación.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8276-8299; clave TASK-204; asignación única: Secretaria -->

---

<!-- ID: TASK-204 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-204] Solicitudes familiares de cambios temporales o permanentes de transporte
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-13), Sección C (1.10) y Plan de Implementación TAREA 16
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Canal digital formal de solicitudes, eliminación de mensajes informales y control de paradas alternas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `requestTransportChange`, `reviewTransportChange`)
  - Hoja `TransporteSolicitudesCambio`
  - `TransporteAsignaciones`
- **Dependencias Expuestas:** `TransporteAsignaciones`, `F21-Task10`, `sendMultiChannelNotification`
- **Descripción del Alcance:**
  Las familias no tienen un medio formal para avisar ausencias de un día o solicitar bajada en una parada alterna, dependiendo de llamadas o mensajes informales al chofer.
  Requerimientos Funcionales Detallados:
  1. Flujo de solicitudes familiares:
     - Solicitar: "No viajará hoy" (evita detenciones innecesarias) o "Bajará en parada alterna autorizada".
     - Establecer vigencia y horario límite de envío matutino y vespertino.
     - Al ser aprobada, actualizar la hoja de ruta del chofer para ese día sin alterar la asignación permanente del alumno.
- **Criterios de Aceptación:**
  - Los padres envían solicitudes de cambio desde su portal web.
  - La hoja de ruta del conductor refleja el cambio temporal automáticamente.
  - La asignación permanente se restituye al expirar la vigencia temporal.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8323-8347; clave TASK-206; asignación única: Secretaria -->

---

<!-- ID: TASK-206 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-206] Gestión de necesidades especiales de movilidad y accesibilidad en transporte
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.4, 1.20) y Plan de Implementación TAREA 18
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Inclusión escolar, adaptabilidad vehicular y confidencialidad de datos médicos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `TransporteAsignaciones`
  - `TransporteVehiculos`
  - `ExpedientesMedicos`
- **Dependencias Expuestas:** `TransporteVehiculos`, `TransporteAsignaciones`, `F21-Task02`
- **Descripción del Alcance:**
  No se contemplan requerimientos operativos de movilidad o accesibilidad física para estudiantes que requieren rampa, asistencia en abordaje o asientos especiales.
  Requerimientos Funcionales Detallados:
  1. Requerimientos de accesibilidad operativa:
     - Registrar requerimientos de movilidad física autorizados en el expediente del alumno.
     - Validar que la unidad asignada a la ruta cuente con las características de accesibilidad requeridas (ej. rampa hidráulica, espacio para silla de ruedas).
     - Mostrar instrucciones operativas estrictamente al conductor y acompañante de la ruta, manteniendo absoluta confidencialidad frente a otros usuarios.
- **Criterios de Aceptación:**
