# Plan Maestro IMA — Ciclo 4, parte activa 049
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Seguridad académica, firmas y flujos de importación

### AUD-NG-013 / AUD-NG-032 — Acceso a expedientes sensibles de seguimiento estudiantil
**Canónico provisional:** AUD-NG-032 · **Alias/origen ampliado:** AUD-NG-013. Solapamiento del mismo control en `getAttendanceFollowupCases`, `saveAttendanceFollowupCase` y `addCaseFollowUpNote`: rol exclusivamente verificado, categoría confidencial aunque se omita/manipule y ownership del expediente. AUD-NG-032 amplía cobertura a lectura, creación y notas.

<!-- ID: AUD-NG-013 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-013] Corregir la suplantación de rol en consultas de expedientes de bienestar
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-013
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** getAttendanceFollowupCases, validateStudentWelfareAccess, _verifiedRole, CasosSeguimiento
- **Descripción del Alcance:** Utilizar exclusivamente _verifiedRole para decisiones de autorización y eliminar la precedencia de authRole suministrado por el cliente. Aplicar la verificación de confidencialidad a toda consulta, aunque categoriaCaso se omita o manipule.
- **Criterios de Aceptación:** Un Profesor, Secretaría o Subdirector no puede elevar su rol enviando authRole; los casos confidenciales quedan restringidos según la configuración institucional; los intentos no autorizados generan auditoría.
- **Estado:** [ ] Pendiente

---



<!-- ID: AUD-NG-032 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-032] Restringir el acceso y las operaciones sobre expedientes sensibles de seguimiento estudiantil
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-032 (F10-Task01 y F11-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** validateRolePermission, getAttendanceFollowupCases, saveAttendanceFollowupCase, addCaseFollowUpNote, ROLE_PERMISSIONS, expedientes de seguimiento estudiantil
- **Descripción del Alcance:** Derivar el rol privilegiado exclusivamente de la sesión verificada; impedir que authRole del payload prevalezca sobre _verifiedRole. Aplicar autorización por expediente y categoría en lectura, creación y agregado de notas. Ejecutar la protección confidencial aunque categoriaCaso se omita o manipule. Verificar que el usuario tenga autorización sobre el expediente concreto.
- **Criterios de Aceptación:** Una cuenta Secretaria no obtiene acceso confidencial enviando authRole de Consejeros; omitir o manipular categoriaCaso no evita restricciones; las operaciones de escritura rechazan expedientes ajenos; las notas confidenciales no se exponen a roles no autorizados; se prueban roles, categorías omitidas/manipuladas y expedientes de otros estudiantes.
- **Estado:** [ ] Pendiente

---



---

### AUD-NG-027 — Identidad verificada y documento exacto en conformidades
**Relación:** alias/subrequisito de TASK-148 (integridad criptográfica de firma y documento), no una segunda implementación. TASK-148 conserva AUD-NG-027 como requisito de identidad/rol desde sesión, hash calculado sobre documento exacto y autorización para trámite.

<!-- ID: AUD-NG-027 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-027] Vincular las conformidades con la identidad verificada y el documento exacto
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-027
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** registerDocumentSignature, FirmasConformidades, _verifiedUserId, _verifiedRole, generateSignatureAuditCertificate
- **Descripción del Alcance:** Obtener firmante y rol desde la sesión autenticada; exigir documentoHash calculado sobre el documento exacto y verificar que el firmante esté autorizado para ese trámite. No presentar un hash SHA-256 de datos controlados por el cliente como prueba de firma avanzada.
- **Criterios de Aceptación:** No es posible firmar en nombre de otro usuario; toda conformidad se vincula a documento y versión identificables; los registros incompletos o sin autorización se rechazan.
- **Estado:** [ ] Pendiente

---



---

### AUD-NG-036 — Relación legal del tutor e identidad en autorizaciones/lecturas
**Relación:** subrequisito de F11-TASK05 (consentimiento y confirmaciones familiares), no alias completo. Verificar `RelacionesFamiliares` vigente y `_verifiedUserId` en solicitudes, respuestas y recibos de lectura.

<!-- ID: AUD-NG-036 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-036] Verificar la relación legal del tutor y la identidad en solicitudes y confirmaciones de lectura
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-036 (F11-Task05)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** getAuthorizationRequests, submitAuthorizationRequest, respondToAuthorizationRequest, submitAnnouncementReceiptConfirmation, RelacionesFamiliares, _verifiedUserId, _verifiedRole


---

### AUD-NG-034 — Autorización por participante en comunicaciones institucionales
**ID independiente:** AUD-NG-034. Relacionado con TASK-227/TASK-316 (infraestructura de notificaciones) y TASK-153/TASK-636 (identidad/ámbito), pero no duplicado: el centro de comunicaciones requiere ownership por conversación, participante, remitente y adjunto.

<!-- ID: AUD-NG-034 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-034] Aplicar autorización por participante e identidad verificada al centro de comunicaciones institucionales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-034 (F11-Task03)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs, dashboard-direccion.html, js/secretary.js, js/teacher.js
- **Dependencias Expuestas:** getInstitutionalConversations, getConversationMessages, sendInstitutionalMessage, archiveInstitutionalConversation, validateRolePermission, _verifiedUserId, _verifiedRole, adjuntosUrls, participantes
- **Descripción del Alcance:** Exigir identidad autenticada en consulta, lectura, envío y archivo. Filtrar conversaciones y mensajes por pertenencia efectiva; derivar remitenteUserId del servidor; impedir lectura con solo conversationId; comprobar participación antes de archivar. Validar propiedad y permisos de cada adjunto. Completar la integración de interfaz sin asumir que existe js/principal.js.
- **Criterios de Aceptación:** Omitir o manipular userId no amplía conversaciones; conocer conversationId no permite leer sin ser participante; remitente coincide con _verifiedUserId; solo participantes autorizados archivan; adjuntos ajenos se rechazan; las interfaces que ofrecen mensajería consumen endpoints existentes y manejan respuestas y errores.
- **Estado:** [ ] Pendiente

---



---

### AUD-NG-026 — Continuidad criptográfica de auditoría de workflows
**ID independiente relacionado:** AUD-NG-026. Complementa F23-TASK14 (auditoría de negocio) y TASK-278 (correlación técnica); no es un Trace ID. Requiere hash encadenado con todos los campos prometidos, continuidad `hashPrevio == hashActual anterior` y anclaje/autenticación que impida recalcular libremente la hoja.

<!-- ID: AUD-NG-026 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-026] Completar la continuidad y cobertura de datos de la cadena de auditoría de workflows
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-026
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** processWorkflowDecision, verifyWorkflowDecisionAuditChain, RevisionesDecisionesTramite, computeDocumentSHA256
- **Descripción del Alcance:** Incluir en el hash todos los campos cuya integridad se promete proteger y verificar que cada hashPrevio coincide con el hashActual del evento anterior. Definir anclaje o autenticación criptográfica que impida recalcular hashes libremente tras modificar la hoja.
- **Criterios de Aceptación:** Alterar observaciones, actor, decisión, fecha o enlace previo produce una inconsistencia; la verificación comprueba continuidad global y por solicitud.
- **Estado:** [ ] Pendiente

---



---

### TASK-459 — Validación previa avanzada y simulación de impacto de importaciones
**ID independiente:** TASK-459 · **P2**. Es motor de simulación de datos/efectos, mientras TASK-323 es el asistente UX de cuatro pasos. La interfaz consume el motor; no duplicar simulación.

<!-- ID: TASK-459 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-459] [P2] Validación previa avanzada y simulación de impacto de importaciones
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 9 (Simulación de consecuencias y control de celdas vacías)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`simulateImportImpactPreview`)
  - `js/teacher.js`, `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** F41-01, F41-02.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-01), E (E2E-41-02) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La previsualización actual se limita a revisar encabezados y correspondencias básicas, pero no permite simular las consecuencias que la importación tendrá sobre la base de datos antes de escribir. Celdas vacías en el archivo importado pueden borrar silenciosamente información preexistente en registros actualizados.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Clasificación predictiva de filas antes de confirmar:*
     - Comparar registros del archivo contra la base de datos clasificando cada fila en: `Nueva (INSERT)`, `Actualización (UPDATE)`, `Sin cambios`, `Duplicada en archivo`, `Incompatible`, `Conflicto de integridad`.
     - Mostrar comparativa lado a lado: valor actual vs valor propuesto para campos modificados.
  2. *Política de tratamiento de celdas vacías:*
     - Identificar campos vacíos que sobreescribirían datos existentes.
     - Permitir configurar la regla: `IGNORAR_VACIOS_CONSERVAR_ACTUAL` (predeterminada) vs `SOBREESCRIBIR_VACIAR_CAMPO` (solo con autorización expresa).
  3. *Exclusión selectiva y resumen de impacto:*
     - Permitir al usuario desmarcar o excluir filas específicas antes de ejecutar la importación.
     - Advertir si la importación intenta alterar identificadores críticos o relaciones activas.
     - Mostrar resumen consolidado del impacto antes de solicitar confirmación final.
- **Criterios de Aceptación:**
  - [ ] Ningún cambio se asienta en la base de datos hasta que el usuario confirme la simulación.
  - [ ] Campos vacíos en el archivo no borran información existente a menos que se autorice explícitamente.
  - [ ] Filas conflictivas pueden excluirse individualmente manteniendo el resto de la importación.
  - [ ] El resumen de la simulación coincide con el resultado final de la operación.
- **Dependencias:** F41-Task07, F41-Task01, F41-Task02.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16466-16495; clave TASK-460; asignación única: Otros -->

---



### TASK-460 — Centro de control y diagnóstico de importaciones masivas
**ID independiente:** TASK-460 · **P2**. Consola de consulta de lotes, tasas de error, descargas y reanudación/reversión; consume TASK-267 (bitácora/incidencias) y TASK-265 (lotes), no duplica esas capas.

<!-- ID: TASK-460 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-460] [P2] Centro de control y diagnóstico de importaciones masivas
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 10 (Consola de monitoreo, estadísticas y gestión de errores)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`getImportDiagnosticsDashboardData`)
  - `dashboard-direccion.html`, `js/config.js`
  - Hoja de Cálculo: `AuditoriaMigraciones`
- **Subcapacidades Relacionadas:** F41-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-10), E (E2E-41-12) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las importaciones se registran en `AuditoriaMigraciones`, pero no existe una consola centralizada que permita a Secretaría y Dirección consultar el historial de lotes, tasas de error por departamento, descargar registros rechazados o supervisar reversiones sin inspeccionar manualmente las hojas de cálculo.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Consola unificada de historial y métricas:*
     - Mostrar listado de importaciones con: archivo, usuario, fecha, departamento, total filas, exitosas, fallidas y estado (`completada`, `parcial`, `fallida`, `revertida`).
     - Filtros por estado, tipo de importación, usuario y periodo.
     - Métricas de duración, rendimiento y tasa de rechazos.
  2. *Diagnóstico granular y descarga de errores:*
     - Inspeccionar el detalle fila por fila de cualquier lote identificando causa exacta del error.
     - Permitir descargar un archivo Excel con las filas rechazadas y el motivo de error para su rápida corrección.
     - Mostrar botones de acción contextuales: `Reanudar lote`, `Revertir lote` o `Descargar errores`, habilitados únicamente cuando la operación sea aplicable y segura.
- **Criterios de Aceptación:**
  - [ ] Usuarios autorizados pueden consultar sus lotes de importación con filtros multicriterio.
  - [ ] Los administradores visualizan el historial institucional consolidado respetando roles.
  - [ ] Permite descargar las filas fallidas con el mensaje de error correspondiente.
  - [ ] Las acciones de reanudación y reversión solo están disponibles cuando el lote cumple las condiciones técnicas.
- **Dependencias:** F41-Task01, F41-Task02, F41-Task07.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16832-16869; clave TASK-473; asignación única: Otros -->

---



## Relaciones adicionales identificadas en Otros
- TAREA-F6-001: controles de gestión de expedientes duplicados según permisos efectivos; relacionada con TASK-501/502 y TASK-636.
- TAREA-F6-016: capacidad/errores de repositorio; relacionada con FASE2-T12/AUD-NG-178 y TAREA-F6-015.
- TAREA-F6-018: responsables legales y contactos de emergencia; relacionada con F11-TASK05/AUD-NG-036, pero es gestión de relaciones/contactos, no consentimiento.
- TAREA-F6-021: integridad y conciliación entre módulos; relacionada con TASK-359/TASK-662.
- TAREA-F6-022: versiones/integridad/recuperación documental; relacionada con TASK-148/TASK-262/TASK-351.
- TAREA-F6-027: respaldo/verificación de expediente; relacionada con TAREA-F6-011/036, no crear un motor de backup adicional.
- TAREA-F7-IMP-09: versionado/comparación/restauración de horarios; dominio distinto del versionado de documentos.
- TASK-389: import/export de rutas, paradas y padrón; relacionado con TASK-197/204/384, no duplicado.
