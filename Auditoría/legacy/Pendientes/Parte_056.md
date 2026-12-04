     - Pagos vs Cargos Estudiantiles, Comprobantes Fiscales y Asientos de Caja/Bancos.
     - Anulaciones de Pago vs Contrasientos y Saldos en Estado de Cuenta.
     - Compras vs Órdenes, Recepciones, Kardex de Inventario y Cuentas por Pagar.
     - Planillas Salariales vs Marcajes de Asistencia, Deducciones Laborales y Pólizas Contables.
     - Calificaciones Publicadas vs Actas de Notas Cerradas y Boletines Oficiales.
     - Multas/Consumos de Servicios Complementarios vs Cargos Financieros Efectivos.
  2. *Clasificación de discrepancias y resolución asistida:*
     - Detectar: efectos no generados, efectos duplicados, importes divergentes, estados contradictorios o ausencia de documentos de respaldo.
     - Clasificar entre: discrepancia en tránsito normal vs error confirmado de inconsistencia.
     - Asignar discrepancias a responsables departamentales para corrección controlada a través de las interfaces oficiales.
     - Prohibir modificaciones destructivas automáticas sobre datos históricos cuya causa no haya sido certificada.
- **Criterios de Aceptación:**
  - [ ] El motor de conciliación detecta operaciones incompletas o asientos duplicados entre módulos.
  - [ ] Se emite informe de discrepancias con punteros directos a los registros involucrados.
  - [ ] Las acciones correctivas quedan debidamente auditadas y verificadas en la siguiente pasada del motor.
  - [ ] Se generan indicadores cuantitativos de operaciones conciliadas vs discrepantes.
- **Estado:** [ ] Pendiente

---
---
### [TASK-287] BLOQUE 2. FORMULARIOS DIGITALES Y AUTOMATIZACIÓN — PRIORIDAD P1

---
### [TASK-288] [F31-T07] [P1] Constructor Visual Universal de Formularios Digitales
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

---
---
### [TASK-289] [F31-T08] [P1] Motor Centralizado de Reglas Condicionales y Formularios Dinámicos
- **Orden de Ejecución:** 8
- **Prioridad:** P1 (Alta)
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
