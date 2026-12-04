- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`evaluateFormConditionalLogic`, `validateFormSubmissionRules`)
  - `js/ui-common.js`
  - Hoja: `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** F31-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-05) y Backlog de Implementación F31-T08.
- **Problema o Carencia:**
  La lógica condicional funciona en determinados formularios mediante scripts particulares en el cliente, pero carece de un motor centralizado, estandarizado y verificable en servidor para impedir inconsistencias o peticiones manipuladas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Constructor y evaluador de reglas condicionales:*
     - Reglas condicionales configurables visualmente desde el constructor.
     - Operadores de comparación: Igual, Diferente, Mayor que, Menor que, Contiene, No contiene, Está vacío y No está vacío.
     - Agrupación lógica de condiciones mediante operadores booleanos AND y OR.
  2. *Acciones dinámicas sobre el formulario:*
     - Mostrar u ocultar campos individuales o secciones completas.
     - Habilitar o deshabilitar campos según elecciones previas.
     - Cambiar dinámicamente la obligatoriedad de un campo (ej. requerir documento de traslado únicamente si el estudiante proviene de otro colegio).
     - Ramificaciones entre páginas del formulario y campos calculados en tiempo real.
     - Detección y prevención de referencias circulares o dependencias contradictorias antes de publicar el formulario.
  3. *Validación en servidor y seguridad:*
     - Validar las reglas condicionales tanto en cliente como en el backend.
     - Los campos ocultados dinámicamente no deben bloquear el envío por reglas de obligatoriedad que ya no aplican.
     - Rechazar en servidor envíos manipulados que intenten inyectar valores en campos que debían estar deshabilitados u ocultos.
     - Definir política para respuestas de campos que dejan de ser visibles al cambiar una opción previa.
- **Criterios de Aceptación:**
  - [ ] Se pueden configurar y evaluar reglas con combinaciones AND y OR complejas.
  - [ ] La visibilidad y obligatoriedad cambian en tiempo real de forma idéntica en escritorio y dispositivos móviles.
  - [ ] El servidor rechaza peticiones que violen las reglas condicionales configuradas.
  - [ ] Se detectan e informan dependencias circulares o reglas inválidas antes de la publicación.
  - [ ] Se pueden probar las reglas en un entorno de simulación previo al lanzamiento.
- **Estado:** [ ] Pendiente

---
---
### [TASK-290] [F31-T09] [P1] Guardado de Borradores, Continuidad de Formularios y Recuperación de Respuestas
- **Orden de Ejecución:** 9
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`saveFormDraftSubmission`, `getFormDraftSubmission`, `resolveFormSubmissionConflict`)
  - `js/ui-common.js`, `js/persistence.js`
  - Hoja: `BorradoresFormularios`, `SolicitudesTramites`
- **Subcapacidades Relacionadas:** F31-05, F31-18.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-05, F31-18) y Backlog de Implementación F31-T09.
- **Problema o Carencia:**
  Los trámites institucionales extensos que requieren múltiples pasos y adjuntos pueden perderse si el usuario sufre un cierre accidental, interrupción de conexión o cambio de dispositivo antes de enviar, perjudicando los procesos de matrícula y solicitudes.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Persistencia temporal de borradores:*
     - Guardado automático periódico en segundo plano y guardado manual con indicación de fecha y hora.
     - Recuperación fluida del último estado guardado al reanudar la sesión en cualquier dispositivo.
     - Permitir guardar formularios incompletos identificando campos pendientes y errores de validación sin enviar la solicitud formal.
  2. *Ciclo de vida y corrección de solicitudes:*
     - Estados diferenciados: `Borrador`, `Enviado`, `En_Revision`, `Observado`, `Aprobado`, `Rechazado` y `Cerrado`.
     - Permitir subsanar una solicitud observada corrigiendo los campos señalados sin generar un nuevo trámite duplicado.
     - Mantener los archivos adjuntos cargados vinculados al borrador de forma segura.
  3. *Control de concurrencia y expiración:*
     - Controlar conflictos de edición simultánea si el formulario se accede desde múltiples sesiones.
     - Políticas configurables de expiración y purga de borradores abandonados (`DIAS_EXPIRACION_BORRADORES`).
     - Protección contra envíos dobles mediante tokens de transacción (idempotencia).
- **Criterios de Aceptación:**
  - [ ] Un formulario incompleto se guarda en borrador y se recupera intacto tras cerrar la sesión o perder conexión.
  - [ ] El envío definitivo no se duplica ante doble pulsación del botón o reintentos de red.
  - [ ] Una solicitud observada puede ser editada y reenviada conservando su número de trámite original.
  - [ ] Los borradores no son accesibles por usuarios externos no autorizados y caducan según la política configurada.
- **Estado:** [ ] Pendiente

---
---
### [TASK-291] [F31-T10] [P1] Sistema de Estilos Institucionales y Componentes Documentales Reutilizables
- **Orden de Ejecución:** 10
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`saveCorporateStyleLibrary`, `getCorporateStyleLibrary`, `applyCorporateStyleToTemplate`)
  - `js/ui-common.js`
  - Hoja: `EstilosCorporativosDocumentales`, `ComponentesDocumentalesReutilizables`
- **Subcapacidades Relacionadas:** F31-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-03) y Backlog de Implementación F31-T10.
- **Problema o Carencia:**
  Las plantillas configuran formatos y estilos de forma aislada, originando inconsistencias visuales en el uso de membretes, sellos, paletas de colores corporativos y tipografías entre departamentos que deberían compartir una identidad visual uniforme.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Perfiles de diseño e identidad institucional:*
     - Configurar perfiles corporativos con logotipos oficiales en alta resolución, encabezados, pies de página, sellos digitales y datos de contacto.
     - Paletas de colores aprobadas y tipografías autorizadas con tamaños jerárquicos.
     - Estilos reutilizables para títulos, subtítulos, texto normal, tablas y notas legales al pie.
  2. *Bloques y componentes institucionales reutilizables:*
     - Bloques predefinidos: bloques de firmas mancomunadas, declaraciones juradas, advertencias legales y cajas de contacto.
     - Diseños diferenciados por departamento o categoría documental.
     - Encabezados y pies de página distintos para la primera página y para páginas pares/impares (impresión dúplex).
     - Configuración de la ubicación del CUV, código QR, folio correlativo y fecha de emisión.
  3. *Gobernanza y resolución de conflictos:*
     - Las nuevas plantillas heredan automáticamente el perfil de diseño institucional asignado.
     - Permitir excepciones locales justificadas en plantillas particulares sin alterar el perfil global.
     - Los cambios en los perfiles globales de diseño aplican únicamente a nuevas emisiones, respetando la inmutabilidad de los documentos emitidos históricos.
- **Criterios de Aceptación:**
  - [ ] Se pueden crear y asignar perfiles de diseño institucional por departamento.
  - [ ] Las nuevas plantillas heredan los estilos y componentes corporativos de forma transparente.
  - [ ] Las modificaciones en la identidad visual no alteran retrospectivamente documentos ya emitidos.
  - [ ] Los encabezados y pies diferenciados (primera página y páginas pares/impares) se renderizan fielmente en el PDF.
- **Estado:** [ ] Pendiente

---
---
### [TASK-292] [F31-T11] [P1] Integración Automática de Documentos Emitidos con Expedientes y Procesos
- **Orden de Ejecución:** 11
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`linkIssuedDocumentToStudentFile`, `linkIssuedDocumentToEmployeeFile`)
  - `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`
  - Hoja: `DocumentosEscolaresEmitidos`, `DocumentosEstudiante`, `DocumentosEmpleado`, `ExpedientesEstudiantes`
- **Subcapacidades Relacionadas:** F31-16, F31-22.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-16, F31-22) y Backlog de Implementación F31-T11.
- **Problema o Carencia:**
  Existen vínculos parciales entre documentos emitidos, expedientes de estudiantes y trámites, pero se requiere consolidar la cobertura para asegurar que todo documento generado (constancias, certificaciones, contratos, amonestaciones) se archive automáticamente en el expediente correcto sin intervención manual.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Indexación automática transversal:*
     - Asociar documentos emitidos con expedientes de estudiantes, expedientes laborales de docentes/personal, responsables de familia y expedientes de trámites administrativos.
     - Registrar metadatos completos: tipo documental, CUV, número correlativo, destinatario, fecha, plantilla, versión y usuario emisor.
     - Diferenciar documentos generados automáticamente por el sistema de documentos externos escaneados y cargados al expediente.
  2. *Consulta y filtrado centralizado:*
     - Consultar y descargar documentos directamente desde la ficha del expediente en los dashboards respectivos (Secretaría, Dirección, Recursos Humanos, Contabilidad).
     - Filtros multicriterio: tipo de documento, fecha, estado, departamento y emisor.
     - Evitar asociaciones ambiguas cuando existan homónimos mediante validación de identificador único institucional.
     - Permitir corregir una asociación errónea mediante una operación auditada con justificación obligatoria.
     - Mantener la integridad de las referencias históricas aunque el expediente sea archivado o transferido.
- **Criterios de Aceptación:**
  - [ ] Los documentos emitidos se asocian de forma automática e inmediata al expediente correspondiente.
  - [ ] Los documentos de un estudiante o empleado no son visibles en expedientes ajenos.
  - [ ] Las referencias se conservan intactas tras cambios de estado, grado o baja del expediente.
  - [ ] Se registran en auditoría todas las correcciones o traslados de asociación documental.
  - [ ] El acceso respeta estrictamente los permisos del expediente y la confidencialidad del documento.
- **Estado:** [ ] Pendiente

---
---
### [TASK-293] [F31-T12] [P1] Ampliación del Catálogo Universal de Documentos y Trámites Departamentales
- **Orden de Ejecución:** 12
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`initializeDepartmentalDocumentCatalog`)
  - `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`
  - Hoja: `PlantillasEscolares`, `CatalogoTramitesInstitucionales`
- **Subcapacidades Relacionadas:** F31-22.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-22) y Backlog de Implementación F31-T12.
- **Problema o Carencia:**
  El catálogo actual contempla constancias escolares y recibos de pago, pero no cubre suficientemente los procesos documentales de todos los departamentos (RRHH, Dirección, Docencia, Operaciones), requiriendo unificar la creación de plantillas bajo el mismo motor universal.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Cobertura departamental estandarizada:*
     - Secretaría: Constancias de estudio, certificados de notas oficiales, historiales académicos, constancias de matrícula, autorizaciones, solicitudes de traslado y comunicaciones a familias.
     - Dirección y Administración: Circulares, memorandos, actas de asamblea, resoluciones, acuerdos directivos y comunicaciones oficiales.
     - Docencia y Coordinación: Informes bimestrales de rendimiento, reportes de evaluación por competencias, actas de reuniones de área, planificaciones y reportes de seguimiento conductual.
     - Contabilidad y Finanzas: Recibos oficiales, estados de cuenta, comprobantes de retención, notificaciones de cobro y actas de arqueo de caja.
     - Recursos Humanos: Contratos laborales y adendas, constancias de trabajo, solicitudes de permisos/vacaciones, actas de descargo y amonestaciones.
     - Operaciones: Formularios de despacho de inventario, actas de recepción de bienes, contratos de transporte y autorizaciones de retiro de alumnos.
  2. *Automatización de trámites de principio a fin:*
     - Iniciar el trámite desde una plantilla del catálogo departamental.
     - Recuperar datos del expediente, completar campos mediante formulario, someter a flujo de aprobación, emitir PDF final con CUV, indexar en el expediente y notificar a los interesados.
- **Criterios de Aceptación:**
  - [ ] Se pueden crear y administrar documentos de diferentes departamentos utilizando el mismo motor central.
  - [ ] Cada categoría documental dispone de sus propios campos, flujos de aprobación y permisos aislados.
  - [ ] Las plantillas de un departamento no son accesibles por perfiles sin autorización.
  - [ ] Se comprueba la ejecución completa de un trámite documental desde su solicitud hasta su archivo en expediente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-294] [F31-T13] [P1] Gestión Avanzada de Versiones y Ciclo de Vida Inmutable de Plantillas
- **Orden de Ejecución:** 13
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`createDocumentTemplateVersion`, `compareTemplateVersions`, `restoreTemplateVersion`)
  - Hoja: `PlantillasEscolares`, `HistorialVersionesPlantillas`
- **Subcapacidades Relacionadas:** F31-13.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-13) y Backlog de Implementación F31-T13.
- **Problema o Carencia:**
  La plataforma registra versiones numéricas y protege documentos emitidos, pero se necesita un ciclo de vida formal que distinga entre borradores, versiones en revisión, aprobadas, publicadas y archivadas, permitiendo comparar cambios y restaurar versiones previas de forma auditable.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Ciclo de vida formal de plantillas:*
     - Estados: `Borrador`, `En_Revision`, `Aprobada`, `Publicada`, `Archivada` y `Obsoleta`.
     - Versionado secuencial inmutable: cambios menores (`v1.1`, `v1.2`) y cambios mayores (`v2.0`).
     - Registrar autor, fecha y hora, motivo justificado y resumen detallado de los cambios realizados.
     - Programación de fechas de vigencia: fecha de entrada en vigor y fecha límite de validez.
  2. *Comparación y restauración segura:*
     - Herramienta visual de comparación (diff) entre dos versiones mostrando variaciones de texto, formato, campos y reglas.
     - Restaurar una versión anterior como una nueva versión activa, sin eliminar el historial intermedio.
     - Retirar o archivar una plantilla impidiendo su uso en nuevos trámites pero conservando el acceso a documentos históricos emitidos bajo dicha versión.
     - Detectar ediciones concurrentes para prevenir sobrescrituras silenciosas mediante control de versiones optimista.
- **Criterios de Aceptación:**
  - [ ] Se conserva el historial completo e inmutable de todas las versiones de cada plantilla.
  - [ ] El comparador identifica con precisión las diferencias de texto, campos y diseño entre dos versiones.
  - [ ] La restauración crea una nueva versión sin destruir versiones previas.
  - [ ] Los documentos emitidos conservan inalterada la referencia a la versión exacta con la que fueron generados.
  - [ ] Los trámites en curso mantienen la versión vigente al momento de su inicio.
- **Estado:** [ ] Pendiente

---
---
