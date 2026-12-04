- **Archivos Involucrados:** backend/accounting-service/Code.gs; backend/developer-service/Code.gs; tests/regression/academic-grading-suite.js; tests/regression/
- **Dependencias Expuestas:** PT22-01 a PT22-12, PT22-DEV-01 a PT22-DEV-03, generateSchoolDocument, validateFileBinaryIntegrity, registerDocumentSignature, generateSignatureAuditCertificate y checkAdvancedSignatureStatus.
- **Descripción del Alcance:** Implementar pruebas que invoquen operaciones reales en entorno aislado y verifiquen bytes, archivos, persistencia, estados, permisos, hashes, certificados y respuestas PSC. Reemplazar casos que solo calculan un hash local o verifican la longitud/cadena por aserciones sobre resultados y datos persistidos. Eliminar resultados hardcodeados pass:true y validaciones de presencia como sustituto de pruebas.
- **Criterios de Aceptación:** Cada criterio de TASK-038 a TASK-041 tiene al menos una prueba funcional reproducible; se prueban archivos falsificados/corruptos, cambios de bytes, duplicados, estados no terminales, callback falsificado y permisos; los casos fallidos producen FAIL; no hay expected/actual constantes que se aprueben sin ejecutar la comprobación.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-087 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-087] Verificar la continuidad real de la cadena y rechazar hashes ausentes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-087 (TASK-049 / F23-Task06)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; RevisionesDecisionesTramite; servicio de auditoría
- **Dependencias Expuestas:** verifyWorkflowDecisionAuditChain, hashPrevio, hashActual, hash génesis y checkpoints.
- **Descripción del Alcance:** Validar cada hash y además comprobar que hashPrevio coincida exactamente con hashActual del evento inmediatamente anterior, comenzando por el valor génesis. Marcar como inconsistencia cualquier hash vacío, enlace roto, evento eliminado o secuencia incompleta; al filtrar por solicitud, verificar el tramo global correspondiente sin perder continuidad.
- **Criterios de Aceptación:** Cambiar un dato, quitar un hash, alterar un enlace o eliminar una fila de prueba produce cadena inválida; una cadena completa se verifica de forma determinista; el último hash se compara con un checkpoint confiable.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-123 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-123] Restringir la consulta de asistencia de padres y tutores a sus representados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-123 (REQ-EXP-004).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; módulo de relaciones familiares.
- **Dependencias Expuestas:** `getDailyAttendance`, `getClassAttendance`, `getStudentAttendanceSummary`, `ROLE_PERMISSIONS`, `validateContextualAccess` y `RelacionesFamiliares`.
- **Descripción del Alcance:** Los roles Padre, Tutor y Responsable tienen permisos para consultar asistencia. `getDailyAttendance` devuelve todos los registros de una fecha, `getClassAttendance` puede devolver todos los registros si no se envía sesionId y `getStudentAttendanceSummary` acepta cualquier userId. La validación contextual restringe al propio estudiante, pero no comprueba la relación familiar de estos roles. Validar cada consulta contra los vínculos activos del titular y denegar consultas institucionales amplias.
- **Criterios de Aceptación:** Un padre/tutor solo puede consultar los estudiantes vinculados y vigentes; no puede consultar otro userId ni la asistencia completa de una fecha/grupo; estudiantes solo ven su propia información; pruebas cruzadas con dos familias.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-125 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-125] Preservar historial inmutable de correcciones de asistencia
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-125 (REQ-EXP-004).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; pruebas de asistencia.
- **Dependencias Expuestas:** `saveClassAttendance`, `saveDailyAttendance`, `RegistrosAsistencia`, actor autenticado y registro de auditoría.
- **Descripción del Alcance:** Las funciones de guardado actualizan en sitio los campos de asistencia de una sesión/estudiante y reemplazan la marca temporal; no conservan el estado anterior ni registran quién realizó la corrección. Añadir un historial append-only antes de modificar una fila existente, sin impedir correcciones autorizadas.
- **Criterios de Aceptación:** Cada corrección conserva estado/observación/justificación anterior y nuevo, actor, fecha y motivo; la fila actual refleja el último estado; los registros de auditoría no se editan ni borran; pruebas cubren múltiples correcciones y concurrencia.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-229 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-229] [P1] [Ciclo de Vida de Trámites - Devolución, Rechazo y Corrección Controlada de Trámites]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `SolicitudesTramites`, `RevisionesDecisionesTramite`, `F23-Task01`, `F23-Task07`.
- **Capacidades Relacionadas:** F23-018, F23-014.
- **Problema Detectado:**
  Las devoluciones están implementadas parcialmente y las observaciones no siempre son obligatorias.
- **Requisitos Funcionales:**
  1. Exigir una justificación obligatoria en devoluciones para corrección y rechazos definitivos.
  2. Diferenciar formalmente devolución para corrección (`DEVUELTO_CORRECCION`) de rechazo definitivo (`RECHAZADO`).
  3. Identificar los campos, anexos o documentos que deben corregirse cuando corresponda.
  4. Permitir que el solicitante corrija exclusivamente la información autorizada.
  5. Conservar la versión anterior de la solicitud antes de las correcciones.
  6. Registrar las modificaciones posteriores con trazabilidad de cambios.
  7. Permitir reenviar el trámite a revisión una vez completadas las correcciones.
  8. Determinar qué etapas deben repetirse después de una corrección según las reglas del flujo.
  9. Impedir modificaciones de campos reservados que no corresponden al solicitante.
  10. Notificar al solicitante las observaciones y acciones necesarias de corrección.
- **Comportamiento Esperado:**
  Una solicitud devuelta debe regresar al responsable correspondiente para su corrección, conservando las decisiones y observaciones anteriores.
- **Criterios de Aceptación:**
  - [ ] Intentar devolver una solicitud sin observaciones y comprobar que la operación es rechazada.
  - [ ] Devolver la solicitud con observaciones válidas y verificar el cambio de estado a `Requiere Corrección`.
  - [ ] Corregir la información requerida como solicitante y reenviar a revisión.
  - [ ] Verificar el historial de versiones y decisiones preservando los eventos previos.
  - [ ] Comprobar que las etapas se repiten o reanudan según las reglas configuradas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9134-9164; clave TASK-230; asignación única: Secretaria -->

---

<!-- ID: TASK-230 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-230] [P1] [Ciclo de Vida de Trámites - Cancelación y Desistimiento de Solicitudes por el Solicitante]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `SolicitudesTramites`, `F23-Task01`, `F23-Task12`.
- **Capacidades Relacionadas:** F23-019.
- **Problema Detectado:**
  No existe una capacidad formal para que el solicitante retire un trámite cuando todavía es posible cancelarlo.
- **Requisitos Funcionales:**
  1. Permitir al solicitante gestionar el desistimiento o cancelación de un trámite propio.
  2. Definir en qué estados iniciales o intermedios se permite el desistimiento voluntario.
  3. Impedir la cancelación cuando la operación ya haya producido efectos irreversibles (ej. pagos aplicados, actas emitidas), salvo procedimiento de reversión formal.
  4. Registrar el motivo detallado del desistimiento.
  5. Notificar a los revisores y responsables involucrados en la etapa activa.
  6. Cancelar automáticamente las tareas pendientes asociadas en la bandeja unificada.
  7. Detener recordatorios, alertas y temporizadores de escalamiento de SLA.
  8. Registrar en auditoría las acciones que ya se habían ejecutado previo a la cancelación.
  9. Permitir que un administrador gestione excepciones justificadas de cancelación.
  10. Mantener el expediente histórico del proceso cancelado con estado `Desistida_Por_Usuario`.
- **Comportamiento Esperado:**
  El solicitante podrá desistir de operaciones pendientes dentro de las condiciones permitidas, sin eliminar los registros ni alterar el historial de auditoría.
- **Criterios de Aceptación:**
  - [ ] Cancelar un trámite recién presentado y comprobar su paso a estado `Desistida_Por_Usuario`.
  - [ ] Intentar cancelar un trámite ya resuelto o aprobado definitivamente y comprobar su bloqueo.
  - [ ] Cancelar un trámite con aprobaciones parciales y verificar la detención de etapas subsiguientes.
  - [ ] Verificar la cancelación y retiro de tareas dependientes en la bandeja unificada.
  - [ ] Comprobar que se detienen los temporizadores y recordatorios de SLA.
  - [ ] Consultar el historial y verificar el registro del motivo de desistimiento.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9449-9496; clave TASK-239; asignación única: Secretaria -->

---

<!-- ID: TASK-239 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-239] [P1] [Distribución y Seguridad - Distribución Segura y Compartición de Informes Institucionales]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Programador (`F24-Task10`), exportador (`F24-Task08`), catálogo y permisos (`F24-Task01`).
- **Capacidades Relacionadas:** F24-015, F24-010.
- **Problema Detectado:**
  No existe un mecanismo institucional para enviar informes automáticamente por correo electrónico ni para compartirlos mediante enlaces temporales protegidos.
- **Requisitos Funcionales:**
  1. Permitir distribuir informes generados a destinatarios autorizados de forma segura.
  2. Incorporar despacho por correo electrónico institucional (`MailApp` / notificaciones multicanal).
  3. Permitir seleccionar destinatarios individuales y grupos o departamentos institucionales.
  4. Permitir adjuntar archivos estructurados o enviar enlaces temporales protegidos.
  5. Incorporar enlaces de acceso seguro con:
     - Identificador criptográfico único.
     - Fecha y hora de vencimiento.
     - Estado activo o revocado.
     - Lista de destinatarios autorizados por email/userId.
     - Permisos de solo consulta sin reenvío no autorizado.
  6. Evitar enlaces públicos o URLs abiertas que permitan acceder a información institucional restringida sin autenticación.
  7. Revalidar los permisos institucionales al momento en que el usuario abre un enlace compartido.
  8. Permitir revocar anticipadamente el acceso a un enlace distribuido.
  9. Registrar fecha, usuario emisor, informe, destinatarios y aperturas en bitácora de distribución.
  10. Integrar la distribución con las programaciones automáticas de informes.
  11. Permitir notificar inmediatamente a los administradores ante fallos de entrega.
  12. Evitar envíos duplicados mediante claves de idempotencia en la distribución.
- **Cambios Necesarios:**
  - Incorporar un servicio de distribución institucional (`distributeInstitutionalReport`).
  - Integrar el envío con el programador de tareas y el exportador de archivos.
  - Implementar control de acceso y verificación de identidad en enlaces temporales.
  - Incorporar registro de entregas en hoja `DistribucionInformesLogs`.
  - Implementar plantillas de correo institucionales formales con advertencias de confidencialidad.
  - Añadir controles de validación de destinatarios y permisos antes del despacho.
- **Comportamiento Esperado:**
  Un informe podrá enviarse automáticamente a los responsables autorizados. Si se utiliza un enlace, el acceso estará sujeto a identidad, permisos y vigencia.
  El archivo enviado no debe contener información que el destinatario no tenga derecho a consultar.
- **Criterios de Aceptación:**
  - [ ] Un informe puede enviarse exitosamente a un destinatario institucional autorizado.
  - [ ] Un intento de envío a un destinatario no autorizado es bloqueado por el servidor.
  - [ ] Un enlace temporal vencido o revocado impide el acceso al informe.
  - [ ] La modificación o revocación de permisos se refleja inmediatamente en el siguiente intento de acceso.
  - [ ] Todos los envíos de informes quedan debidamente registrados en la bitácora de auditoría.
  - [ ] Un fallo de entrega de correo no se registra falsamente como envío satisfactorio.
  - [ ] Los reintentos controlados no generan envíos duplicados hacia los destinatarios.
  - [ ] La distribución automática conserva fielmente los filtros y el período de datos configurados.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9790-9850; clave TASK-248; asignación única: Secretaria -->

---

<!-- ID: TASK-248 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-248] [P1] [Formularios Dinámicos - Ampliar los Formularios Institucionales con un Constructor Visual de Campos Dinámicos]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - Hojas `FormulariosInstitucionales`, `RespuestasFormularios`
  - `js/ui-common.js`
- **Subcapacidad Relacionada:** F26-007.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** `FormulariosInstitucionales`, almacenamiento de registros, roles y permisos, catálogos existentes y motor de precedencia.
- **Problema Detectado:**
  Existe una estructura `FormulariosInstitucionales` con esquemas JSON de campos, pero falta una herramienta visual para crear y administrar campos personalizados sin modificar directamente el código. La plataforma necesita convertir la definición de formularios en una capacidad administrable, con validaciones, reglas condicionales, reutilización y control de permisos.
- **Requisitos Funcionales:**
  1. Constructor visual de campos:
     - Interfaz para crear, editar, ordenar y configurar campos personalizados.
     - Agregar campos, editar etiquetas y descripciones, seleccionar tipos de datos, definir obligatoriedad, establecer valores predeterminados y límites.
     - Ordenar campos mediante controles visuales y agrupar por secciones temáticas.
     - Previsualizar el formulario interactivo en tiempo real.
     - Guardar borradores y publicar versiones oficiales.
     - Desactivar campos sin destruir información histórica previamente capturada.
