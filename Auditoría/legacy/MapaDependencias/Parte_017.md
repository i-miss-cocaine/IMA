### Pruebas y dependencias
- tests/regression/academic-grading-suite.js y modular-dashboard-suite.js no contienen casos F5-016 ni pruebas conductuales del formulario.
- AUD-NG-211 ya cubre el helper incompleto, errores sin asociación y falta de live announcer; ampliarlo con el caso de admisiones, sin nuevo AUD-NG.
- TASK-258 cubre accesibilidad transversal; TASK-484 cubre pruebas conductuales; TASK-492 campos; TASK-493 modal compartido; TASK-130 ayudas; AUD-NG-181 Escape/retorno de foco; T-UX-20 y TASK-494 adaptación móvil/overlays. No duplicar sus alcances.
- Acciones locales F5-016-A01..A06: stepper de seis pasos; validación y estado de error; teclado/anuncios/modal; contraste y auditoría efectiva; pruebas responsive desde 320px; pruebas conductuales. Detalle y criterios verificables en AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-016.md.

### Dictamen
TAREA-F5-016 NO CUMPLE. La navegación anterior, resumen y estado de carga están implementados estáticamente; el stepper, validación, semántica, contraste, gestión de foco, auditoría WCAG y pruebas no satisfacen el alcance completo.


## TAREA-F5-017 - detección de duplicados, validación y calidad de datos de aspirantes (C1.213)

### Flujo de detección
- dashboard-secretaria.html (222-237) -> modal de detalle -> secretary.js/openAdmissionDetailModal (197) -> checkAdmissionDuplicates(solicitudId).
- secretary.js/checkAdmissionDuplicates (1228-1315) -> ACADEMIC/findDuplicateStudents -> Code.gs (10107-10195) -> SolicitudesAdmision, ExpedientesEstudiantes y Usuarios.
- findDuplicateStudents: el join de Usuarios[0] con ExpedientesEstudiantes[1] trata PersonaID como UserId; el esquema declara FechaNacimiento en índice 3, pero el comparador usa índice 7 (EstadoExpediente). La coincidencia alta contra expedientes no es fiable.
- Clasificación media: el handler usa email coincidente O teléfono coincidente, sin comprobar nombres similares ni exigir ambos datos. La comparación telefónica usa sufijo de ocho dígitos y no es simétrica.
- normalizeString (Code.gs:79-82) quita diacríticos y espacios externos, pero no puntuación/caracteres especiales ni espacios internos redundantes. createAdmissionRequest (984-1100) solo valida presencia de nombres/apellidos/grado; no valida formatos de identidad, email, teléfono ni fecha.
- createAdmissionRequest está en PUBLIC_ACTIONS (265); el bloqueo compara DNI textual únicamente entre solicitudes activas del mismo año lectivo y no consulta ExpedientesEstudiantes. El mensaje de error incluye el ID de la solicitud existente y refleja el nombre enviado en el payload (no lee el nombre desde la fila duplicada).
- convertAdmissionToStudent (2156-2380, aprox. 2240-2255) puede seleccionar un expediente por coincidencia de identificación dentro de Observaciones y reutilizarlo sin resolución manual previa.

### Resolución, permisos y privacidad
- ROLE_PERMISSIONS (168-260): findDuplicateStudents está permitido a Director/Subdirector/Secretaría/Secretaria/Administrador; resolveAdmissionDuplicate no está concedido a Secretaria sin tilde. Desarrollador tampoco tiene los endpoints, aunque dashboard-secretaria.html lo admite en su guard de entrada.
- resolveAdmissionDuplicate (10218-10281) valida solicitud, tipo de resolución y motivo mínimo, pero lee authUserId/authRole del payload en vez de _verifiedUserId/_verifiedRole; el flujo de UI no envía esos campos.
- candidates devuelve email sin enmascarar aunque el panel no lo presenta. secretary.js interpola nombreCompleto, código, DNI y motivo dentro de innerHTML sin escape contextual.
- El panel ofrece consulta y resolución manual, pero la discrepancia de roles puede hacer que algunos usuarios vean acciones que el servidor rechaza.

### Bitácora, corrección y pruebas
- resolveAdmissionDuplicate escribe ocho valores en HistorialCambiosEntidad con orden distinto al escritor canónico ACADEMIC de nueve columnas (recordEntityChangeLog, 1568-1595); catch vacío y logStructuredEvent silencian fallos. Reconciliar con AUD-NG-224/TASK-504 y AUD-NG-145; no duplicar.
- No se encontró endpoint ni UI para corregir datos de SolicitudesAdmision con historial de valor anterior/nuevo.
- TC-04-DUPLICATE_SEARCH_INTEGRITY (aprox. Code.gs:4008) pasa {nombre,dni} y espera coincidencias, pero findDuplicateStudents consume nombres/apellidos/identificacion y devuelve candidates; el caso no valida el contrato real.
- tests/regression/academic-grading-suite.js y modular-dashboard-suite.js no contienen pruebas específicas de F5-017. Reconciliar con AUD-NG-161 y coordinar F5-007-A05/F5-012 H8 para salida segura.
- Acciones locales: F5-017-A01 validación/normalización; A02 detección y bloqueo exacto; A03 revisión manual y conversión; A04 privacidad/permisos/renderizado; A05 bitácora con actor verificado; A06 corrección trazable; A07 pruebas conductuales. Detalle y criterios en AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-017.md.

### Dictamen
TAREA-F5-017 NO CUMPLE. La búsqueda, panel y decisiones manuales existen parcialmente; los defectos de validación, relación/índices, niveles de coincidencia, vinculación automática, privacidad, autorización, bitácora y pruebas impiden aceptar la tarea.


## TAREA-F5-017 - Detección de duplicados, validación y calidad de datos (C1.214)

### Contrato y flujo backend
- `createAdmissionRequest` (backend/academic-service/Code.gs:984-1100) se expone en `PUBLIC_ACTIONS` (265). Valida presencia de nombres/apellidos/grado, compara solicitudes del mismo año y escribe en `SolicitudesAdmision`; no llama a `findDuplicateStudents` ni consulta `ExpedientesEstudiantes`.
- `normalizeString` (79-82) es dependencia transversal: minúsculas + NFD/eliminación de diacríticos + trim; no normaliza puntuación ni espacios internos.
- Esquema definido para `ExpedientesEstudiantes`: [ExpedienteID, PersonaID, CodigoInstitucional, FechaNacimiento, Nacionalidad, DireccionResidencia, FotografiaUrl, EstadoExpediente, FechaCreacion, FechaActualizacion, Observaciones]. `findDuplicateStudents` (10107-10217) cruza `Usuarios[0]` con `ExpedientesEstudiantes[1]` (PersonaID), y lee fecha de nacimiento desde índice 7 (EstadoExpediente) en vez del índice 3.
- `findDuplicateStudents` lee `SolicitudesAdmision`, `ExpedientesEstudiantes` y `Usuarios`; clasifica exacta/alta/media y devuelve `candidates`. Coincidencia media usa email O teléfono, no ambos más similitud nominal. Solo excluye Rechazada/Retirada, por lo que estados no activos como Convertida pueden seguir apareciendo.
- `resolveAdmissionDuplicate` (10218-10281) actualiza estado/observaciones/ExpedienteID y registra historial. No valida destino referencial, actor confiable ni lock/idempotencia; su append de historial no usa el contrato canónico.
- `convertAdmissionToStudent` (2156-2380) crea/recupera expediente; busca coincidencia por `Observaciones.includes(identificacion)` y reutiliza ese expediente sin resolución explícita. Esta ruta conecta admisión, expediente, tutor, matrícula y documentos.
- `recordEntityChangeLog` (1568-1595) establece el contrato académico de nueve columnas para `HistorialCambiosEntidad`; el escritor ad hoc de resolución añade ocho columnas con orden incompatible. Relación global existente: AUD-NG-224/TASK-504.

### Seguridad y UI
- RBAC: `validateRolePermission` (524-583) valida token y puede aplicar `getDynamicPermissionsForRole`; `ROLE_PERMISSIONS` diferencia `Secretaría` y `Secretaria`. El estado de la matriz dinámica productiva no se inspeccionó.
- `js/secretary.js` (1228-1355) llama endpoints y renderiza candidatos; campos de nombres, IDs, identificación y motivo se interpolan en `innerHTML` sin escape contextual. `dashboard-secretaria.html` (222-237) contiene el panel; su guard de roles permite también Desarrollador, cuya autorización estática no concede estas acciones.
- `createAdmissionRequest` público devuelve ID de una solicitud preexistente al detectar duplicado; `findDuplicateStudents` devuelve email completo a roles autenticados autorizados, dato que la UI no necesita.
- `checkAdmissionDuplicates` contiene el renderizado; ChangesLogs menciona `renderAdmissionDuplicatesSection`, función no localizada.

### Pruebas y tareas
- `TC-04-DUPLICATE_SEARCH_INTEGRITY` (Code.gs: aprox. 4008) envía `{nombre,dni}` y espera `coincidencias`, incompatible con el contrato `{nombres,apellidos,identificacion}` / `candidates`.
- `tests/regression/academic-grading-suite.js` y `modular-dashboard-suite.js` no contienen referencias a F5-017 ni a sus endpoints.
- Tareas locales F5-017-A01..A07: validación/normalización; matching/bloqueo; revisión manual y destino válido; privacidad/RBAC/render seguro; actor y bitácora; corrección trazable; pruebas conductuales/TC-04. Todas Pendientes; detalles en `AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-017.md`.
- Dependencias transversales: AUD-NG-145 (PII/logs), AUD-NG-224/TASK-504 (historial canónico) y AUD-NG-161 (concurrencia/idempotencia de pruebas).
- Dictamen: TAREA-F5-017 NO CUMPLE.


## TAREA-F5-018 - Experiencia multiestudiante y resumen familiar (C1.215)

### Contexto y rutas
- `student-dashboard.html` (SHA 6379ea0ed39d71b89747a0280bb925fdf12202c1) no contiene `family-student-switcher-container`, `family-student-switcher`, `family-consolidated-summary-container` ni `family-applicant-tracking-container`.
- `js/student.js` (SHA e2888cea60322e49a40b89adadb8010489605dcc): guard de rol 25-31; initFamilyStudentSwitcher 184-250; renderFamilyConsolidatedSummary 408-510; openJointPaymentModal/submitJointFamilyPaymentForm 512-657; llamada init 745. El guard solo permite Estudiante/Alumno. El selector sustituye currentUser y localStorage por el DTO del hijo, sin token.
- `js/api.js` (SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9) fetchApi 11-65 solo añade requesterUserId/requesterRole; no añade sessionToken. USER/getUserVerifiedRole exige sessionToken/authToken/token.
- USER ROLE_PERMISSIONS 926-982 no autoriza getFamilyConsolidatedSummary ni submitJointFamilyPayment a Padre/Tutor/Responsable; dispatcher sí contiene los casos 1431-1432. USER/getFamilyConsolidatedSummary 3629-3704 llama getGuardianStudents sin token.
- USER/getGuardianStudents 3480-3578; getOrCreateSheet/RelacionesFamiliares 874 define ocho columnas, updateFamilyLinkPermissions 3463-3478 escribe columna 9, y getGuardianStudents lee r[8] con fallback de todos los permisos true.
- USER/revokeFamilyLink 3442-3461 actualiza la hoja, pero el selector solo consulta al cargar; no hay refresco/invalidez de estado en la UI.

### Integración financiera
- ACCOUNTING `CargosEstudiante` (SHA 38b979d41596b85e888b4a7060b37bbac0840a28, línea 131): CargoID, Fecha, UserId, Concepto, MontoBase, Descuento, MontoFinal, Estado, FechaVencimiento, Observaciones, ClaveUnicaDedupe, BatchId. USER/getFamilyConsolidatedSummary 3664-3668 compara c[1] con UserId, c[6] con Estado y suma c[4]; índices incompatibles. Omite Parcial y no concilia pagos confirmados.
- ACCOUNTING `ComprobantesPago` (línea 134): ComprobanteID, Fecha, UserId, Alumno, CargoID, MontoReportado, MetodoPago, Referencia, ComprobanteUrl, Estado, Observaciones.
- USER/submitJointFamilyPayment 3705-3757 escribe un comprobante a nombre de userIdResponsable y filas en DistribucionPagosConjuntos; no valida propiedad, relación, permiso, cargo ni montos; no exige lock/idempotencia. El resumen no consume DistribucionPagosConjuntos.
- ACCOUNTING/reviewPaymentVoucher 4183-4210 pasa row[2], row[4] y row[5] a recordStudentPayment; para un pago conjunto aplica el total al responsable y al cargo genérico CARGO-CONJUNTO, no a cada hijo.
- USER/getFamilyConsolidatedSummary no agrega calificaciones/tareas/asistencia/avisos; tareasPendientesCount siempre 0. La UI convierte datos ausentes/errores RBAC en ausencia de estudiantes o importes cero.

### Persistencia y seguridad de interfaz
- `js/persistence.js` (SHA 94ac26feb4f7f31f1f3f2a238e164d23be565d94): STORES 10-12 declara nombres fijos; get(store,key) 77-93 recibe el store en primer argumento.
- `js/student.js`: fetchAllActivities 1165-1352 y caché perfil 2671-2700 pasan nombres dinámicos cache_estudiante_dashboard_<userId>/cache_estudiante_profile_<userId> como store, no como key. La primera lectura de dashboard queda fuera del try/finally.
- Selector, resumen y modal de pago interpolan nombres/IDs en innerHTML/atributos sin escape contextual.
- Tests disponibles: academic-grading-suite.js SHA a22cb3ef376fe09e65c1b17c2f4f5125290bfba6 y modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683; sin cobertura F5-018.

### Dependencias/tareas sin duplicación
- F5-018-A01..A05: contexto multiestudiante; resumen/estados; permisos/revocación; pago conjunto; pruebas.
- Ampliar F5-012-A01/A06/A07/A08; F5-009-A03/A04/A05/A08; F5-013-A01/A03/A04/A08/A09/A10.
- Ampliar AUD-NG-036 (relación), AUD-NG-222/TASK-502 (ABAC fail-closed), AUD-NG-133 (idempotencia de pagos), AUD-NG-145 (PII/trazabilidad) y AUD-NG-161 (pruebas de concurrencia). No crear IDs globales paralelos.
- Dictamen F5-018: NO CUMPLE. Cinco tareas locales Pendientes; detalle y criterios en AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-018.md.


## C1.216 — TAREA-F5-019: analítica y seguimiento operativo de admisiones

### Ruta de ejecución y autenticación
- dashboard-direccion.html (botón #btn-admission-analytics, línea 36; modal #modal-admission-analytics, líneas 82-171; enlace DOMContentLoaded, líneas 173+) -> js/teacher.js/openAdmissionAnalyticsModal (6-12) -> loadAdmissionAnalyticsData (14-101) -> fetchApi("ACADEMIC", "getAdmissionAnalyticsReport", {anolectivo}) -> js/api.js/fetchApi (11-181) -> POST al microservicio ACADEMIC.
- js/auth.js login handler (146-159) persiste currentUser sin sessionToken; js/api.js (46-57) agrega requesterUserId/requesterRole pero no token. El request F5-019 no incluye token explícito.
- ACADEMIC doPost (671+; case getAdmissionAnalyticsReport en 859) -> validateRolePermission (524+) -> verifySessionToken. getAdmissionAnalyticsReport no está en PUBLIC_ACTIONS (265); ROLE_PERMISSIONS (168+) lo concede a Director y Administrador wildcard. Sin token la consulta se rechaza antes del handler. Ampliar AUD-NG-001.

### Datos y métricas
- ACADEMIC/getOrCreateSheet (84+) inicializa SolicitudesAdmision; esquema (119): SolicitudID, FechaSolicitud, AnoLectivo, GradoSolicitado, NombresAspirante, ApellidosAspirante, Identificacion, FechaNacimiento, NombreResponsable, TelefonoContacto, EmailContacto, EstadoSolicitud, CanalIngreso, Observaciones, ExpedienteID. No incluye FechaActualizacion ni FechaDecision.
- ACADEMIC/createAdmissionRequest (984-1110) persiste los quince campos; updateAdmissionStatus (1928+) cambia EstadoSolicitud y Observaciones sin fecha de decisión/actividad en la fila.
- ACADEMIC/getAdmissionRequests (1113-1159) filtra estado/año/grado y mapea solicitudes; getAdmissionAnalyticsReport (11693-11817) lee toda la hoja y aplica solo anolectivo.
- getAdmissionAnalyticsReport calcula tasaConversionPct = Convertida / totalSolicitudes; debe usar cohorte admitida (Admitida + Convertida) o historial de decisiones. idxFechaMod busca FechaActualizacion/FechaModificacion, pero el esquema default no tiene ninguno; atencionCount queda en cero y el promedio es 0. solicitudesEstancadas usa antigüedad desde FechaSolicitud para Recibida/En_Revision; no consulta documentos, citas ni última actividad.
- El embudo se agrupa solo por GradoSolicitado; no hay dimensión nivel. El UI solo ofrece años 2025/2026; no hay filtros por periodo, nivel, departamento ni grado.

