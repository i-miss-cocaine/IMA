     - Prevención de duplicados mediante claves idempotentes y gestión de reintentos controlados.
     - Los fallos en el canal de comunicación no deben alterar el estado operativo del viaje.
- **Criterios de Aceptación:**
  - Cada evento operativo dispara las notificaciones configuradas a los tutores correspondientes.
  - No se envían avisos a destinatarios ajenos a la familia del menor.
  - Se registran fallos y reintentos sin generar mensajes duplicados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-200] [ ] [F21-Task13] Facturación automática de servicios y cargos recurrentes en estados de cuenta
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-44), Sección C (1.16) y Plan de Implementación TAREA 12
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Automatización de cobros mensuales, integridad financiera y conciliación de servicios)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`assignStudentTransport`, nueva función `generateTransportMonthlyCharges`)
  - `TransporteAsignaciones`
  - `CargosEstudiante`
  - `ConceptosCobro`
- **Dependencias Expuestas:** `TransporteAsignaciones`, `CargosEstudiante`, `ConceptosCobro`, `F21-Task01`
- **Descripción del Alcance:**
  La contratación de transporte no está vinculada con la generación automática de cargos en los estados de cuenta estudiantiles.
  Requerimientos Funcionales Detallados:
  1. Tarifas y cargos recurrentes:
     - Asociar a cada ruta su tarifa mensual según modalidad (completa ida/vuelta vs media tarifa).
     - Generar automáticamente los cargos mensuales en `CargosEstudiante` para las asignaciones activas.
     - Prorrateo automático en altas o cancelaciones a mitad de mes.
     - Prevención estricta de cargos duplicados mediante clave idempotente (`TRN-MES-AÑO-ESTUDIANTE`).
     - Al cancelar el servicio, detener la facturación de los períodos posteriores.
- **Criterios de Aceptación:**
  - Asignar transporte genera el cargo correspondiente en el estado de cuenta mensual.
  - Reprocesar la facturación no duplica cargos del mismo mes.
  - Cancelar el servicio detiene los cobros futuros de manera transparente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-201] [ ] [F21-Task14] Gestión integral de incidencias, averías y emergencias durante recorridos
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

---
---
### [TASK-202] [ ] [F21-Task15] Inscripción, contratación, cancelación y lista de espera de servicios complementarios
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

---
---
### [TASK-203] [ ] [F21-Task16] Control de asistencia y participación en servicios complementarios
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-42), Sección C (1.17) y Plan de Implementación TAREA 15
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Asistencia a actividades extracurriculares, talleres, clubes y raciones de cafetería)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs` (nueva función `recordActivityAttendance`)
  - Hoja `ServiciosAsistencia`
  - `ActividadesExtracurriculares`
- **Dependencias Expuestas:** `ActividadesExtracurriculares`, `F21-Task15`
- **Descripción del Alcance:**
  Las actividades extracurriculares carecen de un mecanismo interactivo para que los monitores o docentes pasen lista por sesión y los padres consulten la asistencia.
  Requerimientos Funcionales Detallados:
  1. Registro de asistencia por sesión:
     - Identificar alumnos inscritos en la actividad.
     - Registrar: presente, ausente, tardanza, ausencia justificada y retiro anticipado con fecha, hora y responsable.
     - Evitar asistencias duplicadas y permitir consulta de historial individual desde el portal de padres.
- **Criterios de Aceptación:**
  - Los encargados de club o taller registran asistencia por sesión.
  - Solo se pueden registrar estudiantes formalmente inscritos.
  - Los padres pueden consultar el récord de asistencia de sus hijos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-204] [ ] [F21-Task17] Solicitudes familiares de cambios temporales o permanentes de transporte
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

---
---
### [TASK-205] [ ] [F21-Task18] Administración centralizada de tarifas, contratos y condiciones de servicios
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.16) y Plan de Implementación TAREA 17
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Políticas tarifarias configurables, vigencias contractuales y descuentos institucionales)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - Hoja `ServiciosTarifas`
  - `CargosEstudiante`
- **Dependencias Expuestas:** `ConceptosCobro`, `CargosEstudiante`, `F21-Task13`
- **Descripción del Alcance:**
  Las tarifas de transporte y servicios están dispersas en código sin un catálogo maestro configurable con fechas de vigencia y condiciones comerciales.
  Requerimientos Funcionales Detallados:
  1. Catálogo maestro de tarifas:
     - Definir tarifas por servicio, modalidad, ruta, período y vigencias de fecha.
     - Configurar descuentos por hermanos, becas y reglas de cobro por alta o baja a mitad de período.
     - Un cambio de tarifa para un ciclo futuro nunca debe modificar cargos de períodos ya cerrados.
- **Criterios de Aceptación:**
  - Se administran tarifas con vigencia desde el panel contable.
  - Los cargos históricos permanecen inalterables ante cambios de tarifas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-206] [ ] [F21-Task19] Gestión de necesidades especiales de movilidad y accesibilidad en transporte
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
  - Se pueden registrar requerimientos de accesibilidad física autorizados.
  - La asignación valida la compatibilidad del vehículo.
  - La información operativa es confidencial y solo accesible al personal de ruta.
- **Estado:** [ ] Pendiente

---
---
### [TASK-207] [ ] [F21-Task20] Funcionamiento con conectividad intermitente y sincronización de operaciones móviles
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

---
---
### [TASK-208] [ ] [F21-Task21] Checklist preoperacional y control de seguridad vehicular diaria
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

---
---
### [TASK-209] [ ] [F21-Task22] Optimización de rutas, orden de paradas y planificación de recorridos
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
