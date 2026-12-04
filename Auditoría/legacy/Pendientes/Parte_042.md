  1. Inspección física obligatoria al devolver:
     - Permitir registrar en la devolución la condición física del material: `Excelente`, `Bueno`, `DeterioradoNormal`, `DañadoGrave`, `Incompleto/FaltanPaginas`.
     - Si la condición es `Excelente` o `Bueno`, cerrar el préstamo y marcar el ejemplar como `available`.
     - Si la condición es `DañadoGrave` o `Incompleto`, cambiar el estado del ejemplar a `maintenance` (en reparación) o `damaged` (dañado fuera de servicio).
     - Generar automáticamente la incidencia en `BibliotecaIncidencias` vinculada al préstamo y al usuario que entregó el material dañado.
  2. Cálculo de días de mora:
     - Calcular automáticamente si hubo retraso respecto a la `FechaDevolucionPrevista` y registrar los días de mora acumulados.
- **Criterios de Aceptación:**
  - Devolver un libro en buen estado lo restituye a disponibilidad para préstamo.
  - Devolver un libro dañado lo coloca en estado de reparación y registra la incidencia asociada al estudiante responsable.
  - Se calculan de forma exacta los días de retraso si el libro fue entregado después de la fecha límite.
- **Estado:** [ ] Pendiente

---
---
### [TASK-192] [ ] [F20-Task07] Renovaciones de préstamo con bloqueo automático por reservas en lista de espera
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C y Plan de Trabajo P1
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Equidad en el acceso a recursos bibliográficos, control de lista de espera y límites de renovación)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `renewLibraryLoan`, `processLibraryLoan`)
  - `BibliotecaPrestamos`
  - `BibliotecaReservas`
- **Dependencias Expuestas:** `BibliotecaPrestamos`, `BibliotecaReservas`, `F20-Task01`
- **Descripción del Alcance:**
  No existe la capacidad de renovar préstamos. Los usuarios deben devolver el libro físicamente y solicitarlo de nuevo, y no se comprueba si otros estudiantes están esperando la obra mediante una reserva activa.
  Requerimientos Funcionales Detallados:
  1. Función `renewLibraryLoan`:
     - Permitir solicitar la renovación de un préstamo activo antes de su vencimiento.
     - Validar que el usuario no haya excedido el número máximo de renovaciones permitidas por obra (predeterminado: máximo 1 renovación).
  2. Bloqueo por reservas pendientes:
     - Antes de conceder la renovación, verificar si existen solicitudes activas en `BibliotecaReservas` para la misma obra.
     - Si existen reservas en lista de espera de otros usuarios, bloquear la renovación obligando a entregar el libro en su fecha para atender a los estudiantes en espera.
- **Criterios de Aceptación:**
  - Un usuario puede renovar su préstamo extendiendo la fecha de vencimiento según las reglas de su rol.
  - Si la obra cuenta con una reserva pendiente de otro estudiante, el sistema rechaza la renovación informando de la lista de espera.
  - Se impide renovar un préstamo más de las veces autorizadas por la política de circulación.
- **Estado:** [ ] Pendiente

---
---
### [TASK-193] [ ] [F20-Task08] Portal OPAC de consulta y autoservicio para estudiantes y docentes
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C (2.10) y Plan de Trabajo P1
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Experiencia de usuario estudiantil, fomento de la lectura escolar y autoservicio digital)
- **Archivos Involucrados:**
  - `dashboard-estudiante.html`
  - `dashboard-profesor.html`
  - `js/student.js`
  - `js/teacher.js`
  - `backend/accounting-service/Code.gs` (`getLibraryBooks`, `getLibraryLoans`, `reserveLibraryBook`)
- **Dependencias Expuestas:** `getLibraryBooks`, `getLibraryLoans`, `reserveLibraryBook`, `F20-Task01`
- **Descripción del Alcance:**
  Los estudiantes y profesores no disponen de una vista amigable donde buscar libros en el catálogo escolar, verificar en qué estantería se encuentran físicamente, consultar la fecha límite de sus préstamos activos o solicitar la reserva de un libro prestado.
  Requerimientos Funcionales Detallados:
  1. Buscador bibliográfico escolar (OPAC):
     - Buscador intuitivo con filtros por título, autor, materia y disponibilidad.
     - Tarjetas de libros con portada, descripción, número de ejemplares disponibles y ubicación en la biblioteca.
  2. Panel personal de préstamos del usuario:
     - Listado de libros que el estudiante tiene actualmente en su poder con la fecha de devolución prevista y semáforo de vencimiento (verde: a tiempo, amarillo: vence hoy, rojo: atrasado).
     - Botón de solicitar renovación si las reglas lo permiten.
     - Botón de reservar si el libro no tiene ejemplares disponibles en estantería.
- **Criterios de Aceptación:**
  - Los alumnos y docentes pueden buscar y localizar obras en el catálogo desde su portal personal.
  - Cada usuario visualiza únicamente sus propios préstamos y fechas de entrega.
  - La interfaz se adapta limpiamente a dispositivos móviles y computadoras.
- **Estado:** [ ] Pendiente

---
---
### [TASK-194] [ ] [F20-Task09] Notificaciones multicanal de vencimientos y disponibilidad de reservas
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C (2.6, 2.10) y Plan de Trabajo P1
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Reducción de morosidad en biblioteca, aviso oportuno de reservas disponibles y comunicación familiar)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `checkAndDispatchLibraryAlerts`)
  - `backend/user-service/Code.gs` (`sendMultiChannelNotification`)
  - `BibliotecaPrestamos`
  - `BibliotecaReservas`
- **Dependencias Expuestas:** `sendMultiChannelNotification`, `BibliotecaPrestamos`, `BibliotecaReservas`
- **Descripción del Alcance:**
  No se emiten recordatorios previos al vencimiento de un préstamo bibliotecario ni se notifica automáticamente a un estudiante cuando el libro que reservó ha sido devuelto y está listo para ser retirado en el mostrador.
  Requerimientos Funcionales Detallados:
  1. Recordatorios preventivos de devolución:
     - Evaluación diaria de préstamos próximos a vencer: despachar aviso institucional 24 horas antes de la fecha límite de entrega.
     - Aviso de mora al día siguiente del vencimiento con instrucciones para la devolución inmediata.
  2. Notificación de reserva disponible:
     - Al procesar la devolución de un ejemplar que posee reservas pendientes en `BibliotecaReservas`, asignar el ejemplar a la primera reserva en cola y enviar notificación inmediata al estudiante beneficiario indicando el plazo límite para retirarlo (ej. 48 horas).
     - Si expira el plazo sin que el alumno retire el libro, liberar la reserva y notificar al siguiente en la lista de espera.
- **Criterios de Aceptación:**
  - El sistema envía notificación previa antes de que venza el plazo de entrega del libro.
  - Al devolver un libro reservado, el solicitante en lista de espera recibe el aviso de disponibilidad.
  - Las alertas utilizan claves de deduplicación diaria para evitar mensajes repetitivos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-195] [ ] [F20-Task10] Asociación curricular de obras bibliográficas con asignaturas y niveles
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C (2.8) y Plan de Trabajo P1
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Apoyo pedagógico, bibliografía recomendada por materia y pertinencia académica)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `linkBookToSubject`, `getBooksBySubject`)
  - Hoja `BibliotecaAsociacionesCurriculares`
  - `BibliotecaCatalogoObras`
  - `js/teacher.js`
- **Dependencias Expuestas:** `BibliotecaCatalogoObras`, Malla curricular académica
- **Descripción del Alcance:**
  Los libros del catálogo no están asociados con las asignaturas ni con los planes de estudio de la institución. Los docentes no pueden publicar listas de lecturas obligatorias o sugeridas para su clase directamente desde la biblioteca.
  Requerimientos Funcionales Detallados:
  1. Vínculo curricular de obras:
     - Asociar obras del catálogo a combinaciones de: Grado/Nivel educativo, Asignatura y Parcial/Período.
     - Clasificación pedagógica: `LecturaObligatoria`, `LecturaSugerida`, `MaterialConsultaTecnica`.
  2. Consulta de bibliografía de curso:
     - Permitir a los estudiantes de una clase consultar en un solo clic la bibliografía recomendada para sus materias activas y verificar en tiempo real si hay copias disponibles en la biblioteca física o enlaces en la biblioteca digital.
- **Criterios de Aceptación:**
  - Un docente puede vincular títulos del catálogo como lecturas recomendadas para su clase.
  - Los alumnos inscritos en la materia visualizan la lista bibliográfica con la disponibilidad de ejemplares.
- **Estado:** [ ] Pendiente

---

## TAREAS DE PRIORIDAD MEDIA (P2 - INTEGRACIÓN PATRIMONIAL, CÓDIGOS QR Y ADQUISICIONES)

---
---
### [TASK-196] [ ] [F21-Task09] Reestructuración de rutas, paradas, horarios y asignaciones asimétricas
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

---
---
### [TASK-197] [ ] [F21-Task10] Portal administrativo, operativo y familiar de transporte escolar
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-28), Sección C (1.18) y Plan de Implementación TAREA 09
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Interfaces adaptadas por perfil, usabilidad móvil para choferes y experiencia familiar)
- **Archivos Involucrados:**
  - `dashboard-contabilidad.html`
  - `dashboard-director.html`
  - `dashboard-padres.html`
  - `js/accounting.js`
  - `js/portal-padres.js`
- **Dependencias Expuestas:** `getTransportRoutes`, `getTransportAssignments`, `F21-Task01`, `F21-Task02`, `F21-Task05`
- **Descripción del Alcance:**
  El transporte escolar carece de interfaces visuales dedicadas en los dashboards escolares.
  Requerimientos Funcionales Detallados:
  1. Panel administrativo: gestión de flota, personal, rutas, paradas, cupos, incidencias y reportes.
  2. Vista móvil para conductor y acompañante: diseño táctil ligero con lista de paradas del viaje, estudiantes a recoger/entregar, botones rápidos de abordaje/descenso y botón de reporte de incidencias.
  3. Portal familiar: consulta para cada hijo de su ruta, parada, horario previsto, chofer/unidad asignada, estado del viaje y notificaciones.
- **Criterios de Aceptación:**
  - Cada rol accede únicamente a las pantallas y controles autorizados.
  - La interfaz móvil de conductores es ágil y utilizable en campo.
  - Las familias consultan exclusivamente la información de sus propios hijos sin fugas de datos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-198] [ ] [F21-Task11] Seguimiento GPS, visualización de vehículos y estimación de llegada (ETA)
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

---
---
### [TASK-199] [ ] [F21-Task12] Sistema de notificaciones y comunicación de eventos de transporte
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
