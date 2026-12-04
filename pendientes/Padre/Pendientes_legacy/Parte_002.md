  3. Enrutamiento por permisos: validar `permisoFinanciero` en `RelacionesFamiliares` para que solo los responsables autorizados reciban información financiera de sus hijos.
  4. Canales de comunicación: bandeja interna, correo electrónico y notificaciones push/PWA.
  5. Plantillas y contenido: nombre del estudiante, concepto, período, importe, fecha de vencimiento, saldo pendiente, enlace autenticado y pasos para reportar pago.
  6. Deduplicación y resiliencia: registrar clave de deduplicación (`deduplicationKey`), reintentos seguros y garantía de que una falla en el servidor de correo nunca revierta la transacción financiera.
  7. Preferencias familiares: permitir al tutor definir canales preferidos y consultar el buzón histórico.
- **Criterios de Aceptación:**
  - La generación de una mensualidad genera la notificación al tutor legal con permiso financiero.
  - Los recordatorios preventivos se despachan conforme al cronograma configurado.
  - Un apoderado sin permiso financiero no recibe alertas con montos de saldos.
  - La aprobación o rechazo de un comprobante notifica de inmediato al tutor.
  - Un error temporal de correo no afecta la persistencia del pago registrado en el backend.
  - Los reintentos de notificación no producen mensajes duplicados a la familia.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6926-6958; clave TASK-164; asignación única: Contabilidad -->

---

<!-- ID: TASK-168 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-168] Reasignación administrativa de pagos y corrección de distribuciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección B (B.5) y Sección J (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Flexibilidad operativa y resolución de pagos mal aplicados)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `PagosAbonos`
  - `CargosEstudiante`
  - `DistribucionPagosConjuntos`
  - `BilleteraSaldoFavor`
- **Dependencias Expuestas:** `reassignPaymentAllocation`, `PagosAbonos`, `CargosEstudiante`
- **Descripción del Alcance:**
  El sistema permite registrar pagos, pero no dispone de un procedimiento administrativo controlado para reasignar abonos aplicados al cargo o al estudiante equivocado.
  Requerimientos Funcionales Detallados:
  1. Implementar la función `reassignPaymentAllocation` en `backend/accounting-service/Code.gs`.
  2. Permitir seleccionar: pago original, cargo de origen, cargo de destino, monto a reasignar, justificación obligatoria y usuario autorizador.
  3. Validaciones de seguridad: verificar que el abono exista y esté aplicado; comprobar que el monto no exceda el disponible; validar que el cargo destino exista y pertenezca al mismo estudiante o a un hermano con relación familiar autorizada.
  4. Reversión y reasignación limpia: actualizar el cargo de origen (restituyendo el saldo pendiente) y aplicar al cargo destino sin duplicar el movimiento de ingreso de efectivo en el libro de caja ni alterar el recibo global.
  5. Posibilidad de transferir saldos no reasignados directamente a la billetera familiar.
  6. Auditoría inmutable de la reasignación con registro de diffs contables.
- **Criterios de Aceptación:**
  - Una reasignación de pago no duplica los ingresos en caja ni en reportes contables.
  - El cargo de origen recupera exactamente su saldo pendiente no cubierto.
  - El cargo de destino recibe el abono correspondiente actualizando su estado a `Parcial` o `Pagado`.
  - Se rechaza cualquier intento de reasignar más dinero del efectivamente liquidado en el pago.
  - La operación queda registrada con trazabilidad completa de origen y destino.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7276-7313; clave TASK-174; asignación única: Contabilidad -->

---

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

<!-- ID: TASK-210 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-210] Consolidación de cafetería y tienda con estados de cuenta familiares
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
- **Requisitos de autorización y experiencia (decisión de producto C1.725):**
  - Mantener autenticación de credenciales al iniciar sesión y sesión persistente en el dispositivo; no exigir reingreso por consultas, transacciones ni actualizaciones ordinarias.
  - Definir un máximo configurable de sesiones/dispositivos activos por usuario y una política clara al alcanzar el límite.
  - Evitar verificaciones costosas o redundantes por acción; reutilizar el contexto de sesión validado y conservar controles esenciales de servidor ligeros, sin reautenticación visible por operación.
  - Incorporar PIN familiar separado para que un padre/madre/tutor autorizado apruebe el uso o autorización del crédito. El alumno no puede autoaprobar su propio crédito. No confundir este PIN con la autenticación de inicio de sesión.
  - El PIN no se almacena en texto claro. Aún debe definirse si la aprobación se realiza por compra o al autorizar un cupo, y el procedimiento de recuperación/cambio.
- **Auditoría de preparación C1.723:** los callsites actuales no implementan validación PIN, ownership del responsable, idempotencia financiera persistente ni reversión coordinada de crédito. Sin cambios de código en C1.723/C1.725.
- **Configuración de aprobación familiar (decisión C1.726):** desde Configuración → Opciones del Rol del panel del padre/tutor se podrá seleccionar la modalidad `POR_COMPRA` (cada pedido requiere aprobación explícita del tutor mediante PIN antes de aplicar el débito) o `POR_CUPO` (el tutor usa el PIN al autorizar/activar el cupo; las compras posteriores se permiten dentro de los límites aprobados sin solicitar el PIN en cada compra). La preferencia se guarda y aplica en servidor, asociada al tutor; no se confía en valores enviados por el estudiante ni en almacenamiento local del navegador. Si falta una configuración válida o la autorización no puede verificarse, el débito se deniega. El alumno nunca puede aprobar su propio consumo ni modificar la política del tutor.
- **PIN:** permanece separado de la sesión de inicio; nunca se almacena en texto claro. El procedimiento exacto de alta, cambio y recuperación del PIN se definirá dentro de la implementación segura sin habilitar vías de autoaprobación.
- **Implementación parcial C1.727:** modalidad POR_COMPRA/POR_CUPO persistida por tutor autenticado desde Opciones del Rol; validación server-side de rol y relación familiar; autorización de cupo limitada al tutor vinculado; lectura de autorizaciones aislada por tutor/estudiante; límites positivos y escritura serializada. Mientras el flujo PIN no esté implementado y verificado, los tres puntos de entrada de débito por crédito familiar rechazan la operación (fail-closed). No se marca completada la tarea.

- **Implementación parcial C1.728:** PIN familiar de 6 dígitos almacenado como HMAC-SHA256 con salt individual; cambio requiere PIN actual; cinco fallos bloquean 15 minutos; aprobación POR_CUPO verifica PIN y registra tutor/fecha; migración de esquemas y sanitización de logs. POR_COMPRA y la integración de débito/ledger continúan bloqueadas; no se habilita crédito todavía.
- **Implementación parcial C1.729:** el HMAC de PIN usa un secreto dedicado persistente distinto del secreto de sesión. El estado de cuenta incorpora consumos aprobados y reversos en sección separada, sin sumarlos a cargos de colegiatura; el padre/tutor solo consulta estudiantes vinculados por relación activa aprobada y el alumno solo su propia cuenta. POR_COMPRA, débito coordinado y reversos de pedidos siguen pendientes.
