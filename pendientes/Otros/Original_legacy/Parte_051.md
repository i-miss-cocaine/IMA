  2. Definir un mapa explícito y validado de tipo de resultado a destino real. Los tipos `news` y `request` deben abrir el registro correcto por su identificador y contexto; no basta con cerrar el modal y mostrar un toast. El tipo `user` no debe tratarse automáticamente como expediente estudiantil si su naturaleza/destino es distinto.
  3. Mantener la navegación segura para resultados válidos y rechazar tipos o destinos desconocidos sin presentar una navegación ficticia. Reutilizar la salida segura y la validación de datos exigidas por TASK-482.
  4. Aplicar una estrategia global de relevancia y límites por entidad antes del corte final. Los expedientes no deben ocupar todos los primeros 20 lugares e impedir que usuarios, noticias o trámites pertinentes aparezcan; preservar coincidencias exactas y criterios de orden definidos.
  5. Evitar que una respuesta de una consulta anterior sobrescriba los resultados de una consulta más reciente. Usar cancelación o identificador de solicitud/consulta y actualizar el DOM únicamente con la respuesta vigente.
  6. Si `fetchApi` no existe, falla la configuración o la solicitud no puede iniciarse, sustituir el indicador de carga por un estado de error recuperable y liberar el estado de espera. No dejar el Omnibox indefinidamente en “Buscando resultados”.
  7. Incorporar pruebas conductuales reproducibles para atajos en campos editables, navegación de cada tipo, orden y límite multi-entidad, respuestas fuera de orden, ausencia de `fetchApi`, error de red y recuperación. Reconciliar con TASK-484 para no duplicar el framework general de pruebas UX.
- **Criterios de Aceptación:**
  - Ctrl+K/Cmd+K abre el Omnibox desde contextos no editables y no roba la escritura ni interrumpe composición/edición dentro de controles.
  - Cada tipo de resultado permitido abre el módulo y registro correctos; noticias y trámites no se limitan a un mensaje informativo.
  - Los tipos no reconocidos no ejecutan navegación arbitraria ni anuncian éxito.
  - Una búsqueda multi-entidad relevante conserva representación de las entidades autorizadas; el límite global no excluye sistemáticamente categorías por el volumen de expedientes.
  - Al escribir consultas consecutivas, solo la respuesta correspondiente a la última consulta modifica los resultados visibles.
  - La ausencia de `fetchApi`, un fallo de red o una respuesta inválida producen un estado visible de error y permiten volver a intentar.
  - Los casos positivos, negativos y de concurrencia quedan cubiertos por pruebas conductuales; los casos no ejecutados no cuentan como aprobados.
- **Relaciones y límites:** TASK-481 resuelve autorización/alcance de datos; TASK-482 resuelve XSS y salida segura; TASK-484 define pruebas conductuales UX-01..UX-09. TASK-491 cubre navegación y resiliencia del consumidor Omnibox sin duplicar esos alcances.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-493 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-18.md -->
### [ ] [TASK-493] Completar y asegurar el modal compartido de detalle
- **Hallazgo de origen:** AUD-NG-209 (ALTO/P1); coordinación con T-UX-19/AUD-NG-211.
- **Severidad:** Alta. **Objetivo:** ofrecer un modal reutilizable, seguro, accesible e integrado que permita consultar detalles y ejecutar acciones sobre el registro correcto.
- **Acción ejecutable:** definir contrato explícito para acciones/callbacks e ID del registro; escapar texto y atributos o construir DOM mediante APIs seguras; aplicar allowlist para atributos/clases; implementar foco inicial, confinamiento, cierre Escape, restauración de foco y teardown; conectar consumidores reales y estados de carga/error.
- **Archivos/módulos:** `js/ui-common.js` (`renderSharedDetailViewModal`, `trackModalFocus`); `css/style.css`; consumidores de dashboards y navegación.
- **Dependencias/riesgos:** TASK-482 (patrón seguro Omnibox), TASK-486 (restauración de contexto), TASK-258 (accesibilidad), TASK-484 (pruebas UX); riesgo de XSS, pérdida de foco, callbacks huérfanos y acción sobre registro equivocado.
- **Alcance:** componente de detalle compartido; no duplicar seguridad específica del Omnibox ni navegación de retorno ya cubierta por TASK-486.
- **Criterios de aceptación:** no se inserta HTML no confiable; acciones declaradas se ejecutan sobre ID persistente; modal anuncia título y descripción; foco entra, permanece y retorna correctamente; Escape/cierre operan; listeners se desmontan; consumidores integrados; pruebas de XSS, teclado, foco, acciones y estados.
- **Prioridad:** P1 (hallazgo AUD-NG-209). **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; helper sin acciones ni consumidores detectados, con concatenación insegura y gestión de foco incompleta.

---

<!-- ID: TASK-498 | Fuentes: Pendientes.md -->
### [ ] [TASK-498] [P1] Aplicar límites de autoridad y ámbito al motor de delegaciones
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; js/ui-common.js; hoja DelegacionesSeguridad.
- **Origen del Hallazgo:** AUD-NG-219 / TAREA-F4-P1-01.
- **Dependencias Principales:** createSecurityDelegation, getSecurityDelegations, revokeSecurityDelegation, hasActiveDelegationForAction, validateRolePermission, ROLE_PERMISSIONS, dynamic_permissions_matrix y AUD-NG-160.
- **Problema Detectado:** Las delegaciones se conceden por acción sin aplicar el campo ambito; se aceptan acciones arbitrarias/comodín y no se verifica que el delegante pueda concederlas. Una delegación puede sobreponerse a una denegación dinámica y permitir delegación en cadena. La UI incluida en el alcance no permite crear, consultar ni revocar delegaciones.
- **Requisitos de Corrección:** Validar autoridad y usuario destino; restringir acciones delegables; aplicar ámbito de recurso en todos los servicios; impedir cadenas/ciclos no autorizados; conservar titular y ejecutor; completar el flujo UI de alta/consulta/revocación y estados.
- **Criterios de Aceptación:** No se autorizan recursos fuera del ámbito; un delegante no concede privilegios superiores a su autoridad; comodines y acciones sensibles requieren política explícita; la denegación dinámica no se omite de forma implícita; se bloquean cadenas no autorizadas; las operaciones quedan trazadas con titular/ejecutor/delegación; UI permite gestionar el ciclo de vida; pruebas conductuales cubren USER, ACADEMIC y ACCOUNTING.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-499 | Fuentes: Pendientes.md -->
### [ ] [TASK-499] [P1] Implementar ejecución real y programada de políticas de retención y archivo
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; PoliticasRetencionDatos y repositorios de expedientes/finanzas.
- **Origen del Hallazgo:** AUD-NG-146 / TAREA-F4-P1-02.
- **Dependencias Principales:** getRetentionPolicies, saveRetentionPolicy, executeDataRetentionPolicyCheck, USER_SESSIONS, STUDENT_EXPEDIENTS, FINANCIAL_RECORDS, AUD-NG-145, TASK-456 y TASK-398.
- **Problema Detectado:** El motor solo existe en USER y no tiene trigger. USER_SESSIONS no se procesa; STUDENT_EXPEDIENTS/FINANCIAL_RECORDS solo incrementan itemsArchived sin archivar registros. Las políticas admiten días inválidos/categorías arbitrarias y PRESERVE_LEGAL no se ejecuta.
- **Requisitos de Corrección:** Validar categorías y días positivos; implementar acciones efectivas por categoría; archivar con relaciones, metadatos, permisos de solo lectura y trazabilidad; aplicar legal hold; separar logs (AUD-NG-145) y respaldos (TASK-151/152); programar ejecuciones reales con lotes reanudables, exclusión mutua y reporte verificable.
- **Criterios de Aceptación:** Cada categoría tiene prueba de selección, elegibilidad, archivo/retención, legal hold y consulta histórica; itemsArchived coincide con registros efectivamente archivados; ejecuciones programadas quedan registradas; fallos parciales se reanudan sin duplicar ni perder relaciones; no se eliminan registros contables/académicos requeridos.
- **Relaciones y límites:** AUD-NG-145 cubre retención de bitácoras; AUD-NG-146 se amplía a este motor operativo; TASK-456 cubre conservación/disposición documental en Drive; TASK-398 cubre archivo de trámites.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-500 | Fuentes: Pendientes.md -->
### [ ] [TASK-500] [P1] Corregir anonimización de cuentas inactivas y preservar integridad relacional
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; Usuarios y relaciones de expedientes/finanzas.
- **Origen del Hallazgo:** AUD-NG-220 / TAREA-F4-P1-02.
- **Dependencias Principales:** executeDataRetentionPolicyCheck, Usuarios, lastAccess, failedAttempts, personaId, preservacionLegal y AUD-NG-145.
- **Problema Detectado:** Si no hay fecha de último acceso, el código usa el contador de intentos fallidos como timestamp. Solo sustituye nombre, correo y teléfono; conserva identificadores y relaciones y no respeta preservacionLegal.
- **Requisitos de Corrección:** Corregir fecha, detener anonimización sin fecha confiable, aplicar legal hold, transformar identificadores directos/indirectos, mantener integridad referencial en servicios académicos/contables e invalidar sesiones/cachés.
- **Criterios de Aceptación:** Cuentas sin fecha no se anonimizan por error; registros bajo preservación legal se excluyen; no hay reidentificación desde campos operativos; relaciones consistentes y operaciones auditadas.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-502 | Fuentes: Pendientes.md -->
### [ ] [TASK-502] [P1] Centralizar autorización contextual RBAC/ABAC con denegación fail-closed
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/task-service/Code.gs; backend/exam-service/Code.gs.
- **Origen del Hallazgo:** AUD-NG-222 / TAREA-F4-P1-04.
- **Problema Detectado:** No existe motor común para validar el contexto del recurso. Las implementaciones locales difieren; hay controles opcionales por campos del payload, excepciones silenciadas y servicios que no validan vínculos familiares, asignaciones docentes ni ámbitos.
- **Requisitos de Corrección:** Derivar identidad desde claims verificados; definir contrato contextual común por acción/recurso; validar relaciones familiares activas, asignaciones docentes, áreas y ámbitos institucionales; no confiar en IDs/contexto de autorización del cliente; denegar si falta un contexto requerido o falla la fuente de autorización; aplicar la política antes del handler en los cinco servicios; mantener excepciones administrativas explícitas y auditadas.
- **Criterios de Aceptación:** Pruebas positivas/negativas para estudiante propio/ajeno, familiar vinculado/no vinculado, docente asignado/no asignado, coordinador dentro/fuera de ámbito, ausencia de campos, hoja ausente/vacía y error de lectura; mismos resultados de política en los cinco servicios; no se habilita acceso por payload incompleto ni por error de consulta; sin regresiones en permisos administrativos y delegaciones autorizadas.
- **Relaciones y límites:** AUD-NG-105/106/108/128/130/136/217 y AUD-NG-002 mantienen hallazgos concretos; AUD-NG-160 cubre rol/cachés; AUD-NG-221 cubre dimensiones de matriz. No duplicar esas superficies.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-503 | Fuentes: Pendientes.md -->
### [ ] [TASK-503] [P1] Implementar panel y flujo end-to-end de derechos ARCO
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; js/ui-common.js; dashboards institucionales; politica-de-privacidad.html.
- **Origen del Hallazgo:** AUD-NG-223 / TAREA-F4-P1-05.
- **Problema Detectado:** Se persiste la solicitud, pero no se ejecuta el derecho ni existe interfaz de titular/administrador. No se modela la representación de menores ni la evidencia y plazo de tramitación.
- **Requisitos de Corrección:** Crear panel para titulares y administradores; distinguir titular y representante autorizado; verificar identidad/vínculo; registrar alcance, evidencia, responsable y plazo; definir transiciones controladas; ejecutar acceso/exportación, rectificación, eliminación con legal hold y oposición/restricción; registrar decisión y evidencia sin exponer PII; sincronizar la política publicada con las funciones realmente disponibles.
- **Criterios de Aceptación:** Cada tipo de derecho tiene flujo de solicitud, validación, decisión, ejecución y cierre; los tutores solo actúan sobre titulares representados y verificados; no se elimina información bajo conservación legal; solicitudes completadas tienen evidencia de resultado; los usuarios solo consultan sus solicitudes; el panel administrativo filtra y tramita con permisos; pruebas positivas/negativas cubren identidad, representación, legal hold, estados y fallos parciales.
- **Relaciones y límites:** AUD-NG-145/146 y TASK-499/TASK-500 cubren logs/retención/anonimización; AUD-NG-222/TASK-502 cubre autorización contextual; no duplicar.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-504 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F4-P1-06.md ; Pendientes.md -->
### [ ] [TASK-504] Unificar y hacer verificable el historial de cambios de entidades
- **Hallazgo de origen:** AUD-NG-224, sección «Reconciliación y nuevo registro» y hallazgos 1 a 4 de este informe. HistorialCambiosEntidad mezcla contratos incompatibles entre USER y ACADEMIC, permite escritores ad hoc, no garantiza la persistencia de los eventos, carece de versionado e integridad verificable y presenta deficiencias de lectura, autorización y paginación.
- **Severidad:** Alto.
- **Objetivo:** disponer de un historial de entidades coherente, íntegro, consultable y atribuible, cuya escritura y lectura conserven el mismo contrato en todos los servicios y cuya evidencia permita detectar alteraciones o discontinuidades.
- **Acción ejecutable:**
  1. Definir un esquema canónico versionado para HistorialCambiosEntidad (identificador único, tipo e ID de entidad, acción, snapshots JSON, actor verificado, fecha, correlationId, versión, hash previo y hash actual, más metadatos de esquema).
  2. Implementar un único escritor compartido o contrato común para USER y ACADEMIC; sustituir los helpers divergentes y los appendRow ad hoc identificados en el informe.
  3. Diseñar y ejecutar una migración idempotente de filas históricas, identificando el formato de origen, preservando los datos originales y registrando filas ambiguas o inválidas para revisión; no reinterpretar silenciosamente columnas.
  4. Encadenar y verificar la integridad/versionado del historial general de entidades. Mantener separado el alcance de TASK-049, que protege RevisionesDecisionesTramite, y definir recuperación/continuidad ante registros previos o fallos.
  5. Hacer que las mutaciones que requieren auditoría reciban confirmación de persistencia; propagar el fallo de registro de forma controlada para impedir respuestas de éxito engañosas y definir compensación o estado recuperable cuando la mutación ya se haya aplicado.
  6. Aplicar sanitización consistente y minimización de PII antes de persistir snapshots, coordinando la política de redacción con AUD-NG-145 sin duplicar su tarea.
  7. Corregir getEntityAuditHistory y getAcademicPlanningAuditLogs para leer el contrato canónico; validar límites, añadir paginación estable por cursor y aplicar autorización RBAC/ABAC por acción, entidad y ámbito. Conceder únicamente los accesos necesarios para la consulta de admisiones de Secretaría.
  8. Actualizar la UI consumidora de Secretaría para presentar historial, errores y estados de consulta de forma fiel; no presentar historial vacío cuando existan filas incompatibles o errores de lectura.
