<!-- ID: TASK-215 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-215] Generación masiva de documentos oficiales por grado, sección o grupo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-37), Sección C (2.4) y Plan de Trabajo TAREA 22-08
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Productividad en secretaría de fin de año, emisión masiva de diplomas y constancias escolares)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `batchGenerateSchoolDocuments`)
  - `PlantillasEscolares`
  - `DocumentosEscolaresEmitidos`
  - `js/teacher.js`
- **Dependencias Expuestas:** Motor de plantillas, CUV, correlativos, expedientes estudiantiles y almacenamiento documental (`F22-Task02`, `LockService`).
- **Descripción del Alcance:**
  La generación documental funciona individualmente, pero no permite emitir eficientemente documentos oficiales para grupos completos de estudiantes en secretaría de fin de ciclo.
  Requerimientos Funcionales Detallados:
  1. Emisión por lotes (Batch Processing):
     - Permitir seleccionar un conjunto de estudiantes mediante criterios: Año lectivo, Nivel educativo, Grado, Sección, Jornada, Grupo, o Estado de matrícula.
     - Seleccionar el tipo de documento y la plantilla que se utilizará.
     - Generar un documento independiente para cada estudiante completando las variables con sus datos particulares.
     - Asignar un correlativo independiente y un CUV único a cada documento del lote.
     - Evitar duplicados cuando se repita una operación por error mediante claves de idempotencia.
     - Permitir excluir estudiantes que no cumplan los requisitos de emisión (ej. retención de notas por morosidad o expediente incompleto).
  2. Experiencia de procesamiento y descarga:
     - Mostrar vista previa y resumen antes de confirmar la operación.
     - Procesar lotes grandes sin bloquear la interfaz mostrando progreso individual y general.
     - Permitir descargar los documentos individualmente o agrupados en un archivo comprimido ZIP.
     - Registrar el resultado de cada documento, separando documentos exitosos de los que presenten errores.
     - Permitir reanudar una operación interrumpida sin duplicar documentos ya emitidos.
- **Criterios de Aceptación:**
  - [ ] Se puede seleccionar un grado y sección completos.
  - [ ] Se genera un documento por cada estudiante elegible.
  - [ ] Cada documento contiene los datos del alumno correspondiente.
  - [ ] No se repiten CUV ni números correlativos.
  - [ ] Un error individual no invalida los documentos correctamente generados del lote.
  - [ ] Se puede consultar el resultado de cada elemento del lote.
  - [ ] Una operación interrumpida puede reanudarse sin duplicaciones.
  - [ ] Los documentos pueden descargarse individualmente y en conjunto (ZIP).
  - [ ] El historial identifica quién ejecutó la emisión y cuándo.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8802-8854; clave TASK-221; asignación única: Secretaria -->

---

<!-- ID: TASK-227 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-16.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-227] [P1] [Notificaciones - Sistema Centralizado de Notificaciones por Eventos del Workflow]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-203 (ALTO/P1); parte de AUD-NG-206 (ALTO/P1).
- **Severidad:** Alta. **Objetivo:** restablecer la lectura de notificaciones con un contrato único, consistente y compatible con todos los productores.
- **Acción ejecutable:** declarar y validar explícitamente los filtros de `getUnifiedNotifications`; corregir la consulta que hoy puede producir `ReferenceError`; unificar el esquema de `BandejaNotificaciones` y el orden/tipo de sus columnas para `createUserNotification` y `sendMultiChannelNotification`; añadir migración/validación de registros históricos sin desplazar campos.
- **Archivos/módulos:** `backend/user-service/Code.gs`; `getUnifiedNotifications`; `getUserNotifications`; `getOrCreateSheet`; `createUserNotification`; `sendMultiChannelNotification`; hoja `BandejaNotificaciones`.
- **Dependencias/riesgos:** coordinar con TASK-316 y TASK-045; riesgo de interpretar campos desplazados como destinatario, fecha, estado o destino de acción.
- **Alcance:** contrato backend y persistencia de notificaciones; no asumir que la existencia de endpoints demuestra integración con paneles.
- **Criterios de aceptación:** lectura sin excepciones con hoja vacía y con datos; esquema único versionado; ambos productores escriben el mismo orden y tipos; filtros por usuario/categoría/estado funcionan; registros antiguos migrados o rechazados de forma explícita; pruebas de compatibilidad y regresión.
- **Prioridad:** P1. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; el informe documenta variables no declaradas y escrituras incompatibles de nueve y doce columnas.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task09`, `F23-Task12`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-016, F23-006, F23-004.
- **Problema Detectado:**
  Las notificaciones están distribuidas en diferentes funciones y no todas las transiciones generan avisos automáticos consistentes.
- **Requisitos Funcionales:**
  1. Centralizar la generación de notificaciones vinculadas a eventos del motor de flujos.
  2. Admitir notificaciones por:
     - Creación de solicitudes.
     - Asignación de tareas.
     - Cambio de responsable o derivación.
     - Aprobación de etapa.
     - Rechazo definitivo.
     - Devolución para correcciones.
     - Vencimiento próximo de SLA.
     - Escalamiento jerárquico.
     - Finalización y resolución del trámite.
     - Error crítico de procesamiento.
  3. Permitir configurar destinatarios por rol, departamento o usuario individual.
  4. Permitir definir plantillas dinámicas con variables de contexto.
  5. Incluir datos contextuales y enlaces directos a la operación.
  6. Diferenciar notificaciones informativas de tareas que requieren acción.
  7. Registrar el estado del envío en la bitácora.
  8. Evitar envíos duplicados de notificaciones.
  9. Permitir configuración de preferencias de notificación para avisos opcionales.
  10. Mantener los avisos obligatorios de seguridad y responsabilidad institucional.
  11. Permitir reintentar entregas fallidas.
  12. Evitar que una notificación enviada se interprete erróneamente como una aprobación de facto.
- **Comportamiento Esperado:**
  Los cambios del proceso generarán notificaciones mediante un mecanismo común, sin que cada módulo implemente su propio sistema aislado.
- **Criterios de Aceptación:**
  - [ ] Crear una solicitud y verificar que se despachan los avisos al asignado.
  - [ ] Aprobar y rechazar una etapa y verificar las notificaciones resultantes.
  - [ ] Simular un error de envío y comprobar que se encola para reintento.
  - [ ] Comprobar que no se envían notificaciones duplicadas ante reintentos.
  - [ ] Verificar que los destinatarios no reciben información ajena a sus permisos de acceso.

- **Ampliación C1.57 / T-UX-16 (2026-11-06):**
  - **AUD-NG-203 (ALTO/P1):** `getUnifiedNotifications` (backend/user-service/Code.gs:4033-4072) usa `categoria`, `leido` y `userId` sin declararlos; `getUserNotifications` delega directamente en esta función. Con filas existentes la consulta puede fallar por ReferenceError. Además, getOrCreateSheet define 9 columnas (línea 892), createUserNotification escribe 9 (5007-5030) y sendMultiChannelNotification escribe 12 con orden distinto (4818-4885); el lector interpreta mal las filas multicanal.
  - **AUD-NG-206 (ALTO/P1):** centralizar deduplicación para todos los productores. sendMultiChannelNotification busca la clave y luego hace append sin reserva atómica; llamadas concurrentes pueden duplicar. createUserNotification no acepta ni persiste clave. Coordinar con TASK-045.
  - Definir esquema versionado con ID estable, destinatario, tipo, origen, entidad relacionada, título, mensaje, categoría, prioridad, fecha, leído/fecha de lectura, enlace, acción requerida, estado de entrega y clave de deduplicación. Migrar o leer de forma compatible las filas históricas de 9/12 columnas.
  - Validar enlaces y contenido según TASK-475; no incluir notas internas ni interpretar una notificación como decisión de workflow.
  - **Criterios adicionales:** consultas con y sin filtros funcionan; contadores coinciden con filas autorizadas; los campos se leen correctamente en ambos formatos; dos creaciones concurrentes con la misma clave producen un evento; cada aviso contiene origen, fecha, contexto y destino.

- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9104-9133; clave TASK-229; asignación única: Secretaria -->

---

<!-- ID: TASK-262 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-262] [P1] Migración e Integridad Criptográfica de Documentos y Archivos Institucionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 7
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`verifyAndMigrateDriveDocumentsBatch`)
  - Google Drive API / Carpetas de almacenamiento institucional
  - Hojas: `DocumentosEscolaresEmitidos`, `ExpedientesAlumnos`
- **Subcapacidades Relacionadas:** F29-08, F29-21.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task04].
- **Problema Detectado y Riesgos:**
  Los documentos institucionales se relacionan mediante URLs de Google Drive. Si las carpetas se reorganizan, los enlaces web se rompen. Asimismo, no existe una verificación criptográfica de que los archivos trasladados conservan su contenido íntegro sin alteraciones o corrupciones.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Identificador inmutable y metadatos:*
     - Almacenar el `driveFileId` persistente en lugar de enlaces web temporales.
     - Registrar metadatos: nombre original, tipo MIME, tamaño en bytes, fecha de origen, fecha de migración, expediente relacionado, categoría documental y estado de integridad.
  2. *Verificación de integridad por hash SHA-256:*
     - Calcular y comparar el hash SHA-256 del archivo en origen y en destino para garantizar que no hubo alteraciones.
  3. *Auditoría y saneamiento documental:*
     - Detectar archivos duplicados, corruptos, incompletos o sin expediente asociado.
     - Permitir reconstruir referencias si se reorganizan carpetas.
     - Migración por lotes reanudable y reporte descargable de archivos aceptados y fallidos.
     - Verificación estricta de permisos para evitar que documentos privados queden expuestos públicamente.
- **Criterios de Aceptación:**
  - [ ] Los documentos migrados conservan el mismo SHA-256 que sus archivos originales.
  - [ ] Los enlaces internos funcionan tras reorganizar carpetas en Drive.
  - [ ] Los archivos corruptos o sin expediente se identifican y reportan.
  - [ ] La migración de archivos puede reanudarse sin duplicar elementos.
  - [ ] Los permisos de acceso se ajustan al perfil institucional autorizado.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10886-10928; clave TASK-288; asignación única: Secretaria -->

---

<!-- ID: TASK-288 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-288] [F31-T07] [P1] Constructor Visual Universal de Formularios Digitales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 7
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`saveInstitutionalFormSchema`, `getFormSchemaWithFields`)
  - `js/ui-common.js` (Constructor visual arrastrar y soltar)
  - Hoja: `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** F31-04, F31-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-04) y Backlog de Implementación F31-T07.
- **Problema o Carencia:**
  La plataforma permite almacenar definiciones de formularios y procesar solicitudes, pero la configuración basada en estructuras JSON no ofrece a los responsables institucionales una experiencia suficientemente accesible para diseñar y mantener formularios complejos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Constructor visual interactivo:*
     - Crear formularios desde cero o duplicar formularios existentes mediante interfaz visual de arrastrar y soltar.
     - Reordenar campos y secciones, agruparlos por categorías y crear formularios multipágina.
     - Configurar títulos, instrucciones y descripciones por sección.
     - Previsualizar el formulario en vistas de escritorio y móvil durante el diseño.
     - Guardar borradores sin publicarlos, duplicar, versionar y archivar formularios.
  2. *Catálogo completo de tipos de campos:*
     - Texto corto y texto multilínea, número entero y decimal.
     - Fecha, hora, fecha y hora combinadas, correo electrónico y teléfono.
     - Listas desplegables, selección múltiple, botones de opción (radio) y casillas de verificación (checkboxes).
     - Campos de dirección, firma manuscrita digitalizada, adjuntos de archivos y campos calculados.
     - Campos ocultos controlados por el sistema, separadores y textos informativos.
     - Selectores alimentados dinámicamente por catálogos institucionales autorizados (grados, secciones, materias).
  3. *Propiedades y configuración de campos:*
     - Etiqueta visible, descripción y texto de ayuda (placeholder), valor predeterminado.
     - Obligatoriedad (requerido/opcional), longitud mínima y máxima, límites numéricos y formato/patrón regex de validación con mensaje de error personalizado.
     - Identificador estable del campo para conservar compatibilidad entre versiones.
     - Configuración de adjuntos por tipos MIME y tamaño máximo permitido.
  4. *Vinculación con plantillas documentales:*
     - Asociar un formulario con una o varias plantillas autorizadas.
     - Mapear las respuestas del formulario a las variables dinámicas de la plantilla.
     - Permitir formularios que solo recopilen información sin emitir documentos, así como formularios que generen automáticamente un documento oficial tras su aprobación.
- **Criterios de Aceptación:**
  - [ ] Se pueden crear formularios complejos con todos los tipos de campos implementados sin escribir JSON manual.
  - [ ] Se pueden reorganizar campos y páginas conservando sus propiedades al guardar y reabrir.
  - [ ] Las respuestas se almacenan con identificadores estables y no se alteran al editar versiones posteriores.
  - [ ] Los formularios publicados se pueden diligenciar desde los perfiles autorizados y generan el documento correspondiente.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10929-10965; clave TASK-289; asignación única: Secretaria -->

---

<!-- ID: TASK-289 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-289] [F31-T08] [P1] Motor Centralizado de Reglas Condicionales y Formularios Dinámicos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 8
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
