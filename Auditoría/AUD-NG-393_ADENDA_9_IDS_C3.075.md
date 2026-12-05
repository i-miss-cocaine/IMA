# Adenda de IDs actuales fuera del Plan Maestro — C3.075

**Propósito:** reconciliar los nueve IDs presentes en los backlogs actuales pero ausentes del inventario histórico del Plan Maestro.
**Fuente exacta:** snapshots completos anteriores a la fragmentación documental; se conservan los bloques sin reescritura.
**No se crean requisitos:** cada bloque es copia literal del archivo de origen indicado en su comentario y referencia.

<!-- Source snapshot e70b18b08a442d9ee000c8ade39f2423d221ebe8 | pendientes/Dirección/Pendientes.md | Dirección -->

<!-- ID: TASK-687 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->
### [ ] [TASK-687] Reparar los contratos API activos sin dispatcher
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-358, MEDIO/P2.
- **Objetivo:** garantizar que las acciones del panel de desarrollador lleguen a un dispatcher y handler reales.
- **Archivos:** js/api.js, js/developer.js, backend/user-service/Code.gs, backend/academic-service/Code.gs.
- **Acción:** implementar o reenrutar USER:getBackupsList, USER:restoreSpreadsheetBackup, USER:runSystemMaintenance y ACADEMIC:exportSchoolYearArchive; revisar wrappers declarados sin consumidores antes de conservarlos.
- **Criterios:** cada llamada activa tiene dispatcher, handler y permiso; la identidad se deriva de la sesión; no se muestra éxito ficticio; errores y respuestas quedan documentados y probados.
- **Estado:** Pendiente.

---

<!-- ID: TASK-688 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->

---

<!-- Source snapshot e70b18b08a442d9ee000c8ade39f2423d221ebe8 | pendientes/Dirección/Pendientes.md | Dirección -->

<!-- ID: TASK-688 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->
### [ ] [TASK-688] Completar handlers referenciados por los dispatchers
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-359, ALTO/P1.
- **Objetivo:** eliminar referencias a funciones inexistentes y evitar escrituras con respuesta de error ambigua.
- **Archivos:** backend/user-service/Code.gs, backend/academic-service/Code.gs, backend/task-service/Code.gs.
- **Acción:** implementar o retirar purgeSecurityCaches, dispatchSecurityEvent, processSecurityEventQueue, getSecurityEventsQueue, generateInstitutionalReport y generateAcademicArchiveZip; hacer atómica o reanudable la actualización de manageAccountState y su evento.
- **Criterios:** ningún case llama un handler ausente; cada handler tiene permiso y persistencia definidos; un error no deja una escritura confirmada con respuesta fallida sin correlación; pruebas cubren fallos antes/después de persistir.
- **Estado:** Pendiente.

---

<!-- ID: TASK-690 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->

---

<!-- Source snapshot e70b18b08a442d9ee000c8ade39f2423d221ebe8 | pendientes/Dirección/Pendientes.md | Dirección -->

<!-- ID: TASK-690 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->
### [ ] [TASK-690] Eliminar el secreto predecible del restablecimiento de contraseña
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-361, CRÍTICO/P0 condicionado a ausencia de Script Property.
- **Objetivo:** impedir la falsificación de tokens de recuperación.
- **Archivos:** backend/user-service/Code.gs, Script Properties, requestPasswordRecovery/resetPassword.
- **Acción:** eliminar IMA-PORTAL-DEVELOPMENT-KEY-UNSECURE como fallback; requerir secreto aleatorio externo al repositorio y fallar cerrado si falta; rotar clave e invalidar tokens previos; introducir JTI/uso único y revocación.
- **Criterios:** sin secreto no se emiten ni aceptan tokens; token alterado/falsificado/expirado/reutilizado se rechaza; un token válido solo cambia la contraseña una vez; no se filtran secretos en logs/frontend.
- **Estado:** Pendiente.


===============================================================================
TAREAS DERIVADAS — AUDITORÍA TASK-639 / C1.302
===============================================================================

<!-- ID: TASK-691 | Fuentes: AUD-NG-374 / Auditoría/AUDITORIA_TASK-639_C1.302.md -->

---

<!-- Source snapshot e70b18b08a442d9ee000c8ade39f2423d221ebe8 | pendientes/Dirección/Pendientes.md | Dirección -->

<!-- ID: TASK-691 | Fuentes: AUD-NG-374 / Auditoría/AUDITORIA_TASK-639_C1.302.md -->
### [ ] [TASK-691] Consolidar redefiniciones globales en microservicios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-374, MEDIO/P2.
- **Fase PM:** PM-02 — Arquitectura, datos, contratos y persistencia.
- **Archivos:** backend/task-service/Code.gs; backend/accounting-service/Code.gs; backend/user-service/Code.gs.
- **Objetivo:** eliminar definiciones globales desplazadas y conservar un único contrato/implementación por símbolo.
- **Acción:** reconciliar normalizeString, uploadChunk, manageTransportRoute, getIdempotencyPayloadSignature, getNews, getInstitutionalAnnouncements, createInstitutionalAnnouncement, submitAnnouncementReceiptConfirmation y getAnnouncementReadReport; conservar los comportamientos y validaciones más completos, y actualizar dispatchers/callers solo si el contrato lo requiere.
- **Dependencias:** verificar previamente los controles de identidad/autorización relacionados con TASK-636 y TASK-685; no retirar validaciones vigentes.
- **Criterios:** una sola definición global por símbolo; consumidores y contrato documentados; pruebas de regresión para cargas segmentadas, rutas, noticias, comunicados e idempotencia.
- **Estado:** Pendiente.

---

<!-- ID: TASK-692 | Fuentes: AUD-NG-375 / Auditoría/AUDITORIA_TASK-639_C1.302.md -->

---

<!-- Source snapshot e70b18b08a442d9ee000c8ade39f2423d221ebe8 | pendientes/Dirección/Pendientes.md | Dirección -->

<!-- ID: TASK-692 | Fuentes: AUD-NG-375 / Auditoría/AUDITORIA_TASK-639_C1.302.md -->
### [ ] [TASK-692] Establecer propiedad única de handlers globales en dashboards
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-375, MEDIO/P2.
- **Fase PM:** PM-02 — Arquitectura, datos, contratos y persistencia.
- **Archivos:** js/secretary.js; js/teacher.js; js/ui-common.js; dashboard-direccion.html; dashboard-secretaria.html y dashboards consumidores.
- **Objetivo:** eliminar colisiones de símbolos globales y la dependencia accidental del orden de carga.
- **Acción:** asignar propietario por handler; separar funciones compartidas de las específicas por rol; consolidar contrato común y revisar cada consumidor.
- **Criterios:** cada símbolo global tiene propietario único; Secretaría, Docente y Dirección invocan el handler correcto; pruebas por dashboard confirman ausencia de sobrescrituras.
- **Estado:** Pendiente.

---

<!-- ID: TASK-693 | Fuentes: AUD-NG-376 / Auditoría/AUDITORIA_TASK-639_C1.302.md -->

---

<!-- Source snapshot e70b18b08a442d9ee000c8ade39f2423d221ebe8 | pendientes/Dirección/Pendientes.md | Dirección -->

<!-- ID: TASK-693 | Fuentes: AUD-NG-376 / Auditoría/AUDITORIA_TASK-639_C1.302.md -->
### [ ] [TASK-693] Formalizar contratos de helpers compartidos y guardas estáticas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-376, MEDIO/P2.
- **Fase PM:** PM-02 — Arquitectura, datos, contratos y persistencia.
- **Archivos:** backend/*/Code.gs; pruebas/reglas de arquitectura.
- **Objetivo:** evitar deriva entre helpers compartidos de servicios independientes y detectar regresiones de estructura.
- **Acción:** versionar contratos para autorización, sesión/HMAC, idempotencia, normalización y persistencia; incorporar análisis estático de redefiniciones globales y ciclos interservicio.
- **Dependencias:** TASK-691 y TASK-692; contratos de identidad/sesión PM-01.
- **Criterios:** propietario y versión contractual por servicio; divergencias intencionales documentadas; guardas distinguen duplicados del mismo ámbito, funciones locales y proyectos aislados; ciclos reales detectados con evidencia.
- **Estado:** Pendiente.


---

<!-- ID: TASK-694 | Origen: Solicitud de producto 2026-11-10; investigación en Auditoría/ARQUITECTURA_UNIVERSAL_MULTIINSTITUCIONAL_INVESTIGACION.md -->

---

<!-- Source snapshot dab3b747625654caa64636182538b000be22da99 | pendientes/Secretaria/Pendientes.md | Secretaría -->

<!-- ID: TASK-686 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->
### [ ] [TASK-686] Proteger lectura y escritura de borradores de admisión
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-357, ALTO/P1.
- **Objetivo:** evitar lectura o sobrescritura de borradores mediante email/identificación conocida.
- **Archivos:** backend/academic-service/Code.gs, admision.html, BorradoresAdmision.
- **Acción:** retirar la autorización basada solo en draftKey/email; usar capacidad aleatoria de alta entropía vinculada al borrador y con expiración; validar firma/propiedad en lectura y escritura; auditar revocación y cambios.
- **Criterios:** conocer email/DNI no permite leer ni sobrescribir; solo una capacidad válida recupera/actualiza; capacidad expirada/revocada falla; no se exponen borradores ajenos; pruebas de concurrencia y reintentos.
- **Estado:** Pendiente.

---

<!-- Source snapshot 6a838102d556be92a7b55faa2407c529955f2b39 | pendientes/Docente/Pendientes.md | Docente -->

<!-- ID: TASK-685 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->
### [ ] [TASK-685] Proteger las consultas de evaluaciones por estudiante
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-356, ALTO/P1.
- **Objetivo:** impedir lecturas anónimas o IDOR de exámenes, entregas, calificaciones y comentarios.
- **Archivos:** backend/exam-service/Code.gs, js/student.js, js/teacher.js.
- **Acción:** retirar getStudentExams/getAllExams de PUBLIC_ACTIONS salvo DTO público mínimo; exigir token vigente; derivar estudiante desde claims; verificar relación tutor/estudiante y asignación docente; no aceptar userId arbitrario.
- **Criterios:** sin token se rechaza; cambiar userId no permite consultar otro expediente; tutores y docentes solo acceden a relaciones/ámbitos vigentes; pruebas negativas y positivas por rol.
- **Estado:** Pendiente.

---

<!-- ID: TASK-689 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->

---

<!-- Source snapshot 6a838102d556be92a7b55faa2407c529955f2b39 | pendientes/Docente/Pendientes.md | Docente -->

<!-- ID: TASK-689 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->
### [ ] [TASK-689] Estabilizar identificadores y disponibilidad de bancos QuizPro
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-360, MEDIO/P2.
- **Objetivo:** conservar la identidad de cada pregunta y evitar niveles habilitados sin contenido.
- **Archivos:** js/config.js, js/quizpro.js, js/Banco_Preguntas/.
- **Acción:** asignar IDs estables y únicos a 791 preguntas; eliminar fallback aleatorio para datos persistidos; completar o deshabilitar explícitamente siete bancos vacíos; validar esquema antes de publicar.
- **Criterios:** el ID se conserva entre cargas; seen_questions/refuerzo y analítica usan IDs estables; combinaciones habilitadas contienen preguntas válidas; un banco vacío no genera recarga en bucle.
- **Estado:** Pendiente.
