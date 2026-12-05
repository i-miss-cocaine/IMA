# Plan Maestro IMA — Ciclo 4, parte activa 027
**Tarea matriz:** C4-003 — deduplicación semántica y reconciliación global.  
**Fecha:** 2026-12-05 · **Norma única:** `Normas_Desarollo.md` 1.11.  
**Estado:** seis tareas relacionadas pero independientes; fuentes preservadas y relaciones explícitas.

## Clasificación semántica
- TASK-163 (notificaciones financieras) y TASK-194 (notificaciones de biblioteca) comparten el motor multicanal, pero sus eventos, destinatarios y reglas son distintos. No se fusionan.
- TASK-197 (transporte), TASK-203 (asistencia a servicios complementarios) y TASK-211 (actividades extracurriculares) son servicios operativos distintos.
- TASK-392 es el catálogo/parametrización central de servicios; se relaciona con TASK-197/203/210/211, pero no sustituye sus procesos operativos.
- TASK-210 (cafetería/tienda) ya está en la parte 026; se relaciona con TASK-392 y no se duplica.
- Las tareas F10 de asistencia docente son captura/gestión académica; no son duplicados de la asistencia a servicios complementarios ni de la nómina.
- Mapa histórico: TASK-163/TASK-194 en parte 009; TASK-197/203/211/TASK-392 en parte 016. La fuente de TASK-392 continúa en el siguiente segmento y se conserva completa abajo.

**Fuentes:** `pendientes/Padre/Pendientes_legacy/Parte_001.md` (TASK-163, blob `6d8051ec957f114d2e90de6e0966d43d5ea12431`); `Parte_002.md` (TASK-194/197/203, blob `9d84325c207eb534c4d196807662f193713c2b1a`); `Parte_003.md` (TASK-211/392, blob `702b9759757d3fea6e57746dc14f04a013de7680`); `Parte_004.md` (continuación TASK-392, blob `cb8a28735b96833f47b8168797217f25a11b23d9`).

---

<!-- ID: TASK-163 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-163] Automatización de notificaciones de cargos, vencimientos, pagos y obligaciones familiares
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección B (B.9) y Sección J (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Comunicación institucional familiar y reducción de morosidad)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `BandejaNotificaciones`
  - `js/student.js`
  - `dashboard-contabilidad.html`
- **Dependencias Expuestas:** `sendMultiChannelNotification`, `BandejaNotificaciones`, `RelacionesFamiliares`, `permisoFinanciero`
- **Descripción del Alcance:**
  No todos los eventos financieros generan comunicaciones automáticas. En particular, la creación de nuevos cargos y vencimientos próximos no están conectados completamente con avisos multicanal a las familias.
  Requerimientos Funcionales Detallados:
  1. Notificaciones automáticas para eventos financieros clave: generación de mensualidad, cargo extraordinario, aviso preventivo de vencimiento, vencimiento acaecido, inicio de mora, recargo aplicado, recepción de comprobante, aprobación de pago, rechazo con motivo, recibo CUV disponible, factura fiscal emitida, acreditación a billetera y reembolsos.
  2. Recordatorios preventivos configurables: disparar avisos automáticos a los 5, 3 y 1 día antes de la fecha límite de pago.

<!-- ID: TASK-194 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-194] Notificaciones multicanal de vencimientos y disponibilidad de reservas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8031-8055; clave TASK-195; asignación única: Docente -->

---


<!-- ID: TASK-197 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-197] Portal administrativo, operativo y familiar de transporte escolar
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8143-8171; clave TASK-199; asignación única: Secretaria -->

---


<!-- ID: TASK-203 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-203] Control de asistencia y participación en servicios complementarios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8451-8476; clave TASK-211; asignación única: Docente -->

---


<!-- ID: TASK-211 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-211] Ampliación del sistema de actividades extracurriculares y sus servicios asociados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
- **Implementación C1.736:** configuración y edición de actividades con horario, responsables, supervisores, fechas, cupo máximo y tarifa; preservación de valores en actualizaciones parciales; validación de JSON, fechas y capacidad ya comprometida.
- **Inscripciones familiares:** nuevo registro ServiciosInscripciones con verificación de relación activa Padre/Tutor/Responsable ↔ estudiante, límite de cupos bajo ScriptLock, lista de espera, promoción ordenada, cancelación segura e idempotencia.
- **Facturación:** cada inscripción con tarifa crea un cargo CEX-* en CargosEstudiante usando el esquema contable de 12 columnas y ClaveUnicaDedupe; la lista de espera no genera cargo hasta obtener plaza. El estado pagado se refleja como inscripción confirmada. Cancelar una inscripción pagada requiere gestión administrativa y no anula el cargo pagado.
- **Transporte extraordinario:** asociación de actividad/inscripción a una ruta existente y activa de TransporteRutas, con fecha de evento y destino obligatorios; se vuelve a validar al inscribir.
- **Interfaz:** panel administrativo en el dashboard dinámico para configurar/editar actividades y panel familiar para consultar estudiantes vinculados, inscribir, ver estados y cancelar inscripciones no pagadas.
- **Seguridad y concurrencia:** permisos explícitos para Director/Subdirector y Padre/Tutor/Responsable; identidad verificada del servidor; relación familiar activa; ScriptLock en configuración, inscripción, consulta familiar y cancelación; protección de cupos, cargos duplicados y doble promoción de lista de espera.
- **Pruebas:** tests/security/academic-extracurricular-enrollment.test.js valida configuración, preservación de actualizaciones parciales, JSON/fechas, ruta activa, permisos, capacidad, lista de espera, promoción, facturación deduplicada, pago, cancelación y acceso familiar. Node.js 24.22.2 PASS; sintaxis Apps Script y JavaScript PASS.
- **GitHub Actions:** Department Scope Contract 43628920481 SUCCESS en HEAD final; Department Scope 43628902385 SUCCESS, Department Reference Consumers 43628902415 SUCCESS y Task-Service security 43628902373 SUCCESS para el cambio de permisos/backend.
- **Cierre:** TASK-211 satisfecha en código, revisión y CI. Validación funcional con una implementación beta real de Apps Script/Sheets y prueba E2E en navegador quedan pendientes de despliegue.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8633-8681; clave TASK-216; asignación única: Docente -->

---


<!-- ID: TASK-392 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-392] Configuración centralizada de servicios complementarios institucionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.14) y Plan de Implementación TAREA 32
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Arquitectura reutilizable de servicios escolares, parametrización y escalabilidad)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - Hoja `ServiciosCatalogoInstitucional`
- **Dependencias Expuestas:** `CafeteriaMenu`, `TiendaProductos`, `ActividadesExtracurriculares`
- **Descripción del Alcance:**
  Los servicios escolares se crearon como funciones aisladas, dificultando la incorporación de nuevas ofertas (tutorías, club de robótica, seguro médico opcional) sin reescribir código.
  Requerimientos Funcionales Detallados:
  1. Catálogo maestro de servicios complementarios:
     - Configurar servicios con categoría, modalidad (recurrente, por consumo, por evento), cupos, responsables, tarifas y reglas de autorización familiar.
     - Permitir habilitar o pausar servicios por período lectivo conservando la información histórica.
- **Criterios de Aceptación:**
  - Se pueden parametrizar nuevos servicios complementarios desde la plataforma.
  - Los servicios existentes continúan funcionando con plena compatibilidad.
- **Implementación C1.737:** catálogo ServiciosCatalogoInstitucional con clave, categoría, modalidad, cupo, responsables, tarifa, reglas familiares, año lectivo, vigencia, estado, origen y metadatos; alta/edición y activación/pausa por año desde panel administrativo.
- **Compatibilidad:** cafetería, tienda y actividades existentes se exponen como servicios heredados sin migrar ni reescribir sus registros. La ausencia de una configuración conserva el comportamiento anterior; una pausa por año bloquea nuevos pedidos/inscripciones del servicio correspondiente.

- **Integridad:** ScriptLock serializa alta/edición/pausa con creación de pedidos de tienda y cafetería. La validación de disponibilidad se realiza dentro del lock; el cambio de año crea una versión nueva y conserva el registro histórico; se rechazan IDs inexistentes y duplicados por servicio/año.
- **Seguridad:** acciones de escritura restringidas a Administrador/Director/Subdirector/Contador con identidad verificada; consulta familiar limitada al período actual; lectura histórica restringida a perfiles administrativos.
- **Pruebas:** `tests/security/accounting-complementary-services.test.js` cubre compatibilidad heredada, alta/upsert, versionado por año, duplicados, estados por período, permisos y orden de exclusión mutua antes de consultar/modificar existencias. Node.js 24.22.2 y sintaxis Apps Script/JS PASS en GitHub Actions.
- **Estado:** Pendiente.

