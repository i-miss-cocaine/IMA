     - Permitir múltiples archivos adjuntos por solicitud, conservando cada uno su propio hash y metadatos independientes.
     - Mantener la protección de privacidad de los archivos en Drive, garantizando que la comprobación de integridad no requiera hacer públicos los enlaces.
  4. *Parametrización configurable en plataforma:*
     - Ajuste institucional en `ConfiguracionInstitucional`: `BLOQUEO_AUTOMATICO_POR_DISCREPANCIA_HASH` (Valores: `ESTRICTO_BLOQUEAR_ACCESO_Y_NOTIFICAR_AUDITORIA` vs. `ADVERTENCIA_VISUAL_REVISOR`).
- **Criterios de Aceptación:**
  - [ ] Subir un archivo y comprobar que se calcula y almacena su hash SHA-256.
  - [ ] Descargar el mismo archivo y comprobar que el hash recalculado coincide exactamente.
  - [ ] Sustituir o modificar el archivo en el almacenamiento y verificar que el sistema detecta y alerta la discrepancia.
  - [ ] Presentar una nueva evidencia subsanada y comprobar que la original sigue disponible y consultable por los roles autorizados.
  - [ ] Aprobar una solicitud y comprobar que la decisión queda vinculada a los hashes de las evidencias efectivamente revisadas.
  - [ ] Verificar que un usuario sin permisos no puede sustituir ni eliminar archivos aprobados.
  - [ ] Simular un fallo al calcular o verificar el hash y comprobar que el archivo no se marca como verificado.
  - [ ] Comprobar que cada adjunto de una solicitud mantiene un identificador y hash independiente.
  - [ ] Verificar que los enlaces privados continúan protegidos contra accesos no autenticados.
  - [ ] Comprobar que las evidencias históricas pueden verificarse sin alterar su contenido ni marcas temporales.
- **Dependencias:** Almacenamiento documental existente, sistema de permisos, F34-Task01.
- **Estado:** [ ] Pendiente

---
---
### [TASK-107] [F34-Task03] [P0] Consulta contextual de justificaciones de asistencia para docentes mediante permisos ABAC
- **Prioridad:** P0 (Crítica)
- **Orden de Ejecución:** 3 (Control de acceso basado en atributos y privacidad docente)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`getTeacherStudentJustifications`)
  - `backend/user-service/Code.gs`
  - `js/teacher.js`
  - `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** F34-01, F34-04, F34-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-11), Matriz CAR-F34-04 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los docentes no disponen de una consulta específica que les permita visualizar las justificaciones de inasistencia de los estudiantes matriculados en sus asignaturas. La protección contextual para padres ya está implementada, pero falta extender el acceso a los docentes según sus asignaciones académicas efectivas. Si se les concediera acceso global verían expedientes de otros grupos y notas privadas, y si no se les concede quedan desinformados del motivo de la inasistencia.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Control de acceso basado en atributos (ABAC):*
     - Incorporar la consulta `getTeacherStudentJustifications(payload)` validando en backend la relación entre:
       * Docente autenticado (`_verifiedUserId`).
       * Asignaturas que imparte (`AsignacionesDocentes`).
       * Secciones o grupos asignados activamente.
       * Estudiantes matriculados en sus listas (`MatriculasEstudiantes`).
       * Fechas y sesiones de clase afectadas (`SesionesAsistencia`).
     - La consulta debe limitarse estrictamente a los estudiantes asignados en el período lectivo correspondiente.
     - Cuando una justificación afecte varias asignaturas impartidas por distintos docentes, cada docente debe consultar únicamente las sesiones que le corresponden en su horario.
  2. *Segregación de confidencialidad y datos sensibles:*
     - Mostrar únicamente la información indispensable para la función docente:
       * Nombre del estudiante y grado/sección.
       * Fecha o período justificado.
       * Estado de la solicitud (`Aprobada`, `Pendiente`, `Rechazada`).
       * Resultado de la revisión administrativa.
       * Observaciones públicas de Secretaría.
       * Evidencias autorizadas para conocimiento docente.
     - Ocultar estrictamente notas administrativas internas, detalles clínicos reservados, información médica innecesaria o disputas de custodia legal familiar.
  3. *Constancia de conocimiento docente:*
     - Permitir que el docente registre una constancia digital de conocimiento o conformidad sobre la inasistencia justificada sin alterar la resolución emitida por Secretaría.
     - Mantener el acceso contextual histórico cuando el docente cambie de sección o finalice el período académico según las directrices institucionales.
  4. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `DOCENTE_VISIBILIDAD_EVIDENCIAS_MEDICAS` (Valores: `SOLO_DICTAMEN_SECRETARIA` [recomendado por privacidad] vs. `PERMITIR_VER_CONSTANCIA_MEDICA_COMPLETA`).
- **Criterios de Aceptación:**
  - [ ] Un docente consulta exclusivamente las justificaciones de estudiantes matriculados en sus secciones y asignaturas activas.
  - [ ] Un docente no puede consultar justificaciones de alumnos que no pertenecen a su asignación académica (rechazo con error 403).
  - [ ] Si una excusa cubre varias asignaturas, cada docente visualiza únicamente las sesiones correspondientes a su carga horaria.
  - [ ] Alterar manualmente identificadores en la solicitud no permite eludir los filtros ABAC ni acceder a expedientes ajenos.
  - [ ] La consulta docente no expone observaciones administrativas privadas ni información sensible no pertinente.
  - [ ] El docente puede registrar constancia de conocimiento sin modificar la decisión tomada por Secretaría.
  - [ ] Todos los intentos de acceso no autorizado son auditados en `RegistroEventos`.
  - [ ] La consulta se integra en la interfaz docente sin interferir con la bandeja de tareas y entregas de aula virtual.
- **Dependencias:** F34-Task01 (unificación de justificaciones), sistema de asignaciones docentes y matrícula.
- **Estado:** [ ] Pendiente

---
---
### [TASK-108] [F34-Task02] [P0] Bandeja de salida institucional y control de entregas con acuses de recibo
- **Prioridad:** P0 (Crítica)
- **Orden de Ejecución:** 4 (Trazabilidad y fehaciencia de comunicaciones despachadas)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getDepartmentalOutbox`, `recordDocumentDeliveryReceipt`, `recordDocumentOpenReceipt`, `sendInstitutionalDispatch`)
  - `backend/accounting-service/Code.gs`
  - Hoja de Cálculo: `EntregasDocumentales`
- **Subcapacidades Relacionadas:** F34-02, F34-09, F34-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-02), Matriz CAR-F34-02 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existe consulta de trámites enviados por usuarios mediante `getAdministrativeRequests`, pero no existe una bandeja formal de salida para que Secretaría, Dirección, Contabilidad y otros departamentos puedan controlar los documentos que emiten y verificar qué ocurrió después del envío. Actualmente no se diferencian de forma suficiente el envío solicitado, la entrega, la apertura, la lectura y la recepción formal, dejando a la institución sin respaldo legal probatorio ante citaciones o notificaciones oficiales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Bandeja de salida personal y departamental:*
     - Incorporar vistas de bandeja de salida personal (`mis despachos`) y departamental (`despachos del departamento`).
     - Registrar y consultar cada emisión con:
       * Identificador único de entrega (`entregaId`).
       * Identificador del documento (`documentoId`).
       * Identificador del trámite o expediente relacionado (`tramiteId`).
       * Remitente (`emisorUserId`).
       * Departamento de origen.
       * Destinatario o destinatarios (individual o lista).
       * Fecha y hora ISO de emisión y despacho.
       * Documento y versión exacta enviada.
       * Archivos adjuntos y sus hashes asociados.
       * Medio o canal de entrega (portal institucional, correo, notificación push).
       * Estado individualizado de cada destinatario.
  2. *Diferenciación rigurosa de estados y acontecimientos de entrega:*
     - Diferenciar inequívocamente y sin equiparaciones automáticas:
       * `Preparado`: Documento elaborado en borrador.
       * `Envío Solicitado`: Encolado para despacho.
       * `Enviado`: Emitido por el servidor.
       * `Entregado`: Depositado en el canal o casilla del destinatario.
       * `Abierto o Consultado`: El destinatario abrió o descargó el documento.
       * `Recibido Formalmente`: El destinatario confirmó la recepción expresa.
       * `Respondido`: El trámite derivó en una contestación.
       * `Devuelto o Rechazado`: Rebotado por dirección inválida o rechazo.
       * `Fallido`: Error técnico de transmisión.
     - Regla estricta: La apertura de una notificación o recepción de un correo jamás debe interpretarse como recepción formal de un documento oficial vinculante.
  3. *Acuses de recibo verificables y reenvíos:*
     - Generar acuse de recibo con identificador único, marca temporal, IP y hash del documento recibido al momento en que el destinatario confirme la recepción.
     - En envíos multidestinatario, conservar el estado de entrega y lectura independiente para cada uno.
     - Permitir reenviar documentos ante fallos de entrega sin sobrescribir ni borrar los intentos fallidos previos.
     - Mantener la relación con el expediente original evitando generar copias huérfanas.
  4. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `MODALIDAD_ACUSE_RECIBO_NOTIFICACIONES`: Valores `EXPLICITO_CLIC_CONFIRMACION` (exige botón de aceptación de recibido) vs. `AUTOMATICO_POR_LECTURA` (toma la apertura como recepción con advertencia).
- **Criterios de Aceptación:**
  - [ ] Emitir un documento desde un departamento y comprobar que aparece de inmediato en su bandeja de salida.
  - [ ] Verificar que remitente, destinatario, fecha, versión documental y hashes quedan registrados en `EntregasDocumentales`.
  - [ ] Comprobar que un fallo de transmisión no se marque falsamente como entrega exitosa.
  - [ ] Abrir el documento desde la cuenta del destinatario y verificar que se registra la consulta sin marcarlo automáticamente como "Recibido Formalmente".
  - [ ] Confirmar formalmente la recepción y comprobar la generación del acuse con IP y marca de tiempo.
  - [ ] Enviar a múltiples destinatarios y verificar que cada uno conserva su propio estado de lectura y entrega.
  - [ ] Intentar consultar la bandeja de salida de otro departamento sin autorización y verificar que el acceso es denegado (error 403).
  - [ ] Comprobar que un reenvío conserva el historial del intento previo sin destruirlo.
  - [ ] Modificar una copia posterior del documento y verificar que el acuse original permanece vinculado a la versión efectivamente recibida.
- **Dependencias:** F34-Task04 (integridad criptográfica), F34-Task06 (notificaciones de envío y entrega), historial institucional.
- **Estado:** [ ] Pendiente

---
---
### [TASK-109] [F35-Task01] [P0] Reconocimiento de archivos, detección de estructura y configuración de origen
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 1 (Lectura estructural de archivos base)
- **Componentes Afectados:**
  - `teacher-dashboard.html`: biblioteca SheetJS y modal `#modal-excel-importer`
  - `js/teacher.js`: controlador de carga y lectura mediante `FileReader`, `XLSX.read` y `sheet_to_json`
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `parseSpreadsheetMetadata`)
- **Subcapacidades Relacionadas:** F35-01, F35-02, F35-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-01, F35-02, F35-05), Matriz CAR-F35-01, CAR-F35-02 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El importador utiliza SheetJS para leer archivos, pero selecciona automáticamente la primera hoja y presupone rígidamente que los encabezados están en la primera fila. No permite elegir hojas, identificar encabezados desplazados ni delimitar las filas y columnas que deben procesarse. Tampoco existe una comprobación suficientemente estricta del archivo antes de analizarlo, generando columnas `__EMPTY` y datos desfasados ante archivos reales con membretes o notas institucionales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Selección de hojas y análisis de metadatos:*
     - Ampliar la lectura para que el usuario pueda seleccionar la hoja que desea importar cuando el archivo contenga varias.
     - Mostrar los nombres de las hojas disponibles, su cantidad aproximada de filas y columnas y una pequeña muestra de contenido.
     - Detectar automáticamente la fila probable de encabezados mediante el análisis de valores y estructura, sin asumir que corresponde a la primera fila.
  2. *Delimitación y configuración manual de rangos:*
     - Permitir seleccionar manualmente:
       * Hoja de origen.
       * Fila de encabezados.
       * Primera fila de datos.
       * Última fila de datos.
       * Rango de columnas a procesar.
     - Reconocer archivos que contengan títulos institucionales, fechas de generación, nombres de empresas, subtítulos, notas y espacios antes de los encabezados.
     - Detectar filas vacías, columnas completamente vacías y encabezados repetidos dentro de los datos.
     - Permitir procesar archivos sin encabezados, presentando las columnas mediante identificadores temporales descriptivos (Columna A, Columna B, Columna C).
     - Permitir excluir columnas y filas sin modificar el archivo original.
  3. *Reconocimiento estricto de CSV y validación de integridad:*
     - Reconocer correctamente CSV con delimitadores coma (`,`), punto y coma (`;`) y tabulación (`	`), siempre que el formato sea admitido.
     - Detectar o permitir configurar la codificación del CSV (UTF-8, ISO-8859-1/Latin-1), conservando caracteres acentuados, eñes y símbolos.
     - Validar que el contenido real corresponda al formato declarado y no confiar exclusivamente en la extensión del archivo.
     - Detectar archivos dañados, vacíos, protegidos con contraseña o cifrados que no puedan procesarse y explicar claramente el motivo del rechazo.
     - Mantener XLSX y CSV como formatos obligatorios. El formato XLS solo debe ofrecerse si se comprueba que la biblioteca y el flujo completo lo procesan correctamente con sus limitaciones.
  4. *Parametrización configurable en plataforma:*
     - Configuración en `ConfiguracionInstitucional`: `LIMITE_MAXIMO_FILAS_IMPORTACION` (por defecto 2,500 filas) y `LIMITE_MAXIMO_TAMANO_ARCHIVO_MB` (por defecto 15 MB) para evitar procesamientos que excedan las cuotas disponibles.
- **Criterios de Aceptación:**
  - [ ] Un XLSX con varias hojas permite seleccionar cualquiera de ellas mostrando su cantidad de filas.
  - [ ] Un archivo con encabezados en la fila 4 permite detectar o seleccionar esa fila sin generar columnas `__EMPTY` como campos de destino.
  - [ ] Un archivo sin encabezados permite asignar manualmente sus columnas mediante etiquetas temporales.
  - [ ] Las filas y columnas excluidas no aparecen en la validación ni en la importación.
  - [ ] Un CSV separado por punto y coma se procesa correctamente sin mezclar columnas.
  - [ ] Los archivos con codificación incompatible, contenido corrupto o formato no admitido se rechazan sin iniciar importaciones parciales.
  - [ ] El archivo original permanece intacto en el dispositivo del usuario.
- **Dependencias:** Lectura base de archivos en frontend/backend.
- **Estado:** [ ] Pendiente

---
---
### [TASK-110] [F35-Task02] [P0] Motor de reconocimiento semántico y correspondencia interactiva de columnas
- **Prioridad:** P0 (Bloqueante / Esencial)
