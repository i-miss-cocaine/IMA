  - [ ] Los umbrales y objetivos de rendimiento se encuentran debidamente documentados.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11224-11252; clave TASK-298; asignación única: Otros -->

---

<!-- ID: TASK-298 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-298] [F31-T23] [P1] Banco de Pruebas Documentales y Validación de Fidelidad Multi-Formato
- **Orden de Ejecución:** 17
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs` (`runDocumentDesignerRegressionSuite`)
- **Subcapacidades Relacionadas:** F31-19, F31-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección E (DOC-01 a DOC-30) y Backlog de Implementación F31-T23.
- **Problema o Carencia:**
  La plataforma cuenta con 53 pruebas automáticas pasando, pero se necesita un banco de pruebas específico y exhaustivo para validar la fidelidad visual, importación DOCX/PDF, paginación, combinación de datos y generación masiva sin regresiones en actualizaciones futuras.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Banco de archivos de referencia y escenarios obligatorios:*
     - Archivos DOCX de prueba (Word 2013, 2016, 2017): documentos extensos, tablas complejas con celdas combinadas, imágenes ajustadas y encabezados diferenciados.
     - Archivos PDF de prueba: digitales con texto vectorial, escaneados (mapa de bits), páginas rotadas y formularios interactivos.
     - Formularios: validación de obligatoriedad, reglas condicionales AND/OR, campos calculados y recuperación de borradores.
     - Emisión: combinación con variables escalares, secciones repetibles (`{{#each}}`), generación masiva y reintentos ante fallos.
  2. *Automatización y comparación de fidelidad:*
     - Aserciones automatizadas en Node.js y Apps Script para validar contratos, hashes de integridad y consistencia relacional.
     - Verificación de ausencia de pérdidas de contenido, desbordamientos de márgenes y páginas en blanco inesperadas.
     - Registro de resultados vinculados a la versión evaluada.
- **Criterios de Aceptación:**
  - [ ] El banco de pruebas se ejecuta de forma automatizada y reproducible en el entorno de desarrollo y CI.
  - [ ] Cubre la totalidad de los 30 escenarios de la matriz de pruebas funcionales (DOC-01 a DOC-30).
  - [ ] Se detectan e informan regresiones de formato, pérdidas de texto o fallos de cálculo dinámico.
  - [ ] Las pruebas se ejecutan sobre datos sintéticos sin corromper la base de datos de producción.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11253-11280; clave TASK-299; asignación única: Otros -->

---

<!-- ID: TASK-299 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-299] [F31-T24] [P1] Optimización del Rendimiento y Resiliencia del Procesamiento Documental
- **Orden de Ejecución:** 18
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`optimizeDocumentProcessingMemory`, `monitorDocumentGenerationQuotas`)
  - `backend/developer-service/Code.gs`
- **Subcapacidades Relacionadas:** F31-19.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-19) y Backlog de Implementación F31-T24.
- **Problema o Carencia:**
  El procesamiento de documentos pesados con imágenes de alta resolución o la generación simultánea de múltiples certificados puede provocar saturación de memoria en Google Apps Script o exceder los límites de tiempo de ejecución (6 minutos).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Gestión eficiente de recursos y memoria:*
     - Optimización de carga evitando almacenar documentos completos no utilizados en variables globales de Apps Script.
     - Procesamiento por bloques dimensionados según el consumo real medido de CPU y cuota de Drive.
     - Optimización y compresión ligera de imágenes en cliente antes del envío para previsualización.
     - Limpieza sistemática de archivos temporales generados durante conversiones o empaquetamientos ZIP.
  2. *Resiliencia operativa:*
     - Manejo de reintentos exponenciales ante fallos transitorios de red con Google Drive.
     - Liberación garantizada de bloqueos de concurrencia (`LockService.releaseLock()`) en bloques `finally`.
     - Evitar que la ejecución de un proceso documental masivo bloquee consultas concurrentes de otros usuarios.
- **Criterios de Aceptación:**
  - [ ] Se demuestra la generación estable de documentos con imágenes pesadas sin agotar la memoria de Apps Script.
  - [ ] Las operaciones interrumpidas no dejan bloqueos activos en `LockService` ni archivos temporales huérfanos.
  - [ ] Se documentan las métricas reales de tiempo y consumo de cuota por operación.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11441-11468; clave TASK-306; asignación única: Otros -->

---

<!-- ID: TASK-306 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-306] [P1] Suite Automatizada de Pruebas de Fidelidad Geométrica, Compatibilidad y Regresión PDF
- **Orden de Ejecución:** 9
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs` (`runPdfOverlayFidelityRegressionSuite`)
- **Subcapacidades Relacionadas:** F32-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección F (PDF-01 a PDF-30), Sección G y Backlog F32-Task11.
- **Problema Detectado y Riesgos:**
  La fidelidad de posicionamiento e integridad del PDF no debe depender exclusivamente de revisiones visuales manuales. Se requiere una suite de regresión automatizada que certifique que las actualizaciones de código no introduzcan derivas en las coordenadas ni desalineaciones al generar documentos finales.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Aserciones geométricas y tipográficas automatizadas:*
     - Validar que las coordenadas deserializadas `(xRatio, yRatio, wRatio, hRatio)` mantengan precisión idéntica con tolerancia menor al 0.001%.
     - Validar que variaciones de zoom (0.5x, 1.0x, 2.5x) o de dimensiones de página conserven la posición matemática de los campos.
     - Validar el comportamiento del motor de auto-shrink tipográfico ante cadenas de prueba extensas.
     - Validar renderizado de caracteres españoles y acentos sin corrupción Unicode.
  2. *Verificación de los 30 escenarios obligatorios (PDF-01 a PDF-30):*
     - Carga de PDF válido, corrupto, multipágina, orientación horizontal/vertical, inserción, arrastre, eliminación, duplicación, alineación, autoguardado, obligatoriedad, formatos de fecha, multilínea, firmas, CUV, apertura en visores independientes y control de acceso.
  3. *Detección de regresiones visuales:*
     - Documentos de referencia para comparar coordenadas esperadas vs observadas con umbral de tolerancia estricto.
- **Criterios de Aceptación:**
  - [ ] La suite de pruebas se ejecuta de forma automatizada en Node.js y Apps Script pasando al 100%.
  - [ ] Detecta intencionalmente cualquier desplazamiento introducido en las coordenadas de prueba.
  - [ ] Certifica que los 30 escenarios funcionales de la auditoría se encuentran cubiertos.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11503-11540; clave TASK-309; asignación única: Otros -->

---

<!-- ID: TASK-309 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-309] [P1] Suite Automatizada de Pruebas del Ciclo de Vida de Trámites y Regresión
- **Orden de Ejecución:** 4
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs` (`runInstitutionalFormsLifecycleRegressionSuite`)
- **Subcapacidades Relacionadas:** F33-14, F33-16.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección F (F24-01 a F24-24) y Plan de Implementación F33-Task10.
- **Problema Detectado y Riesgos:**
  Las pruebas actuales no se encuentran consolidadas en una suite específica y automatizada que certifique de forma continua que las mejoras en borradores, subsanación granular, bandejas operativas y paquetes no provoquen regresiones en el ciclo de vida de los trámites.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Automatización integral de los 24 escenarios de la matriz F24-01 a F24-24:*
     - F24-01: Configuración de trámites y permisos.
     - F24-02/03: Inicio de trámites como estudiante y como apoderado legal.
     - F24-04: Persistencia y recuperación de borradores multi-dispositivo.
     - F24-05/06: Generación de formularios vacíos e imprimibles limpios.
     - F24-07: Carga y validación de adjuntos seguros.
     - F24-08: Envío oficial e identificador único atómico.
     - F24-09/10: Asignación a bandeja departamental y registro de observaciones internas/públicas.
     - F24-11/12: Subsanación dirigida y reenvío versionado.
     - F24-13/14: Aprobación/rechazo y firmas digitales por token.
     - F24-15: Emisión de PDF definitivo con CUV inmutable.
     - F24-16/17: Historial cronológico completo y archivo de expediente.
     - F24-18: Bloqueo de accesos no autorizados y manipulación de parámetros (IDOR).
     - F24-19/20: Resiliencia ante caídas de red y prevención de duplicados concurrentes.
     - F24-21/22: Modificación de plantillas y desactivación controlada sin alterar históricos.
     - F24-23/24: Consulta responsiva móvil y bandejas de filtrado operativo.
  2. *Pruebas negativas, de concurrencia y regresión:*
     - Validar rechazo ante usuarios sin permisos, tokens expirados, archivos corruptos y estados inválidos.
     - Ejecución sobre datos sintéticos aislados sin contaminar registros reales de producción.
- **Criterios de Aceptación:**
  - [ ] La suite se ejecuta de forma automatizada y reproducible pasando al 100% de aserciones.
  - [ ] Comprueba que los escenarios de inicio, revisión, corrección, aprobación y archivo operan de extremo a extremo.
  - [ ] Se detectan e informan regresiones en permisos RBAC o en la integridad del legajo documental.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11604-11633; clave TASK-312; asignación única: Otros -->

---

<!-- ID: TASK-312 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-312] [P1] Validaciones Cruzadas Institucionales y Detección Inteligente de Trámites Duplicados
- **Orden de Ejecución:** 7
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`validateCrossInstitutionalRequestRules`, `detectDuplicateActiveRequests`)
  - `backend/academic-service/Code.gs`
  - Hoja: `SolicitudesTramites`, `ExpedientesEstudiantes`
- **Subcapacidades Relacionadas:** F33-05, F33-07.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-05, F33-07) y Plan de Implementación F33-Task06.
- **Problema Detectado y Riesgos:**
  Padres o estudiantes pueden enviar reiteradas veces la misma solicitud de constancia o excusa por desconocimiento del estado de su trámite anterior, saturando las colas con solicitudes idénticas activas o ingresando datos contradictorios con el expediente escolar.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Validación cruzada contra datos maestros institucionales:*
     - Contrastar respuestas contra `ExpedientesEstudiantes`, matrículas activas y parentesco registrado en `RelacionesFamiliares`.
     - Clasificar resultados: coincidencia, discrepancia informativa o inconsistencia bloqueante.
     - Comportamiento configurable por campo ante discrepancias (`BLOQUEAR_ENVIO`, `ADVERTIR_USUARIO`, `SOLICITAR_REVISION_ADMINISTRATIVA`).
  2. *Detección inteligente de trámites duplicados activos:*
     - Analizar titular, tipo de trámite, período académico y ventana temporal configurable.
     - Advertir al usuario si ya tiene una solicitud idéntica en estado `Enviada`, `En_Revision` o `Requiere_Informacion`, ofreciendo consultarla en vez de duplicarla.
     - Permitir al personal administrativo marcar un duplicado como legítimo, duplicado confirmado o cancelado con motivo justificado.
     - Concurrencia atómica para evitar que dos envíos simultáneos superen la validación por condición de carrera.
- **Criterios de Aceptación:**
  - [ ] Detecta inconsistencias con el expediente académico y aplica la regla configurada antes del envío.
  - [ ] Identifica solicitudes duplicadas activas y emite advertencia clara al usuario.
  - [ ] Dos envíos simultáneos no generan trámites duplicados no permitidos.
  - [ ] Las validaciones cruzadas no exponen datos privados de otros estudiantes en los mensajes de error.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11870-11899; clave TASK-319; asignación única: Otros -->

---

<!-- ID: TASK-319 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-319] [P1] Perfiles de mapeo reutilizables y configuraciones por origen de datos
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 10 (Eficiencia en cargas recurrentes de fuentes estándar)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`saveImportMappingProfile`, `getImportMappingProfiles`, `deleteImportMappingProfile`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `PerfilesMapeoImportacion`
- **Subcapacidades Relacionadas:** F35-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-14) y Matriz CAR-F35-14.
- **Problema Detectado y Riesgos:**
  No existe un mecanismo para guardar correspondencias y configuraciones. Los usuarios deben configurar repetitivamente las mismas columnas cada vez que reciben archivos periódicos de un banco, proveedor, departamento o fuente oficial (ej. SACE), aumentando la carga operativa y los errores por fatiga.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura persistente de perfiles de mapeo:*
     - Auto-crear la hoja `PerfilesMapeoImportacion` (`PerfilId`, `NombrePerfil`, `EntidadDestino`, `Modulo`, `MapeoColumnasJSON`, `ConfiguracionRegionalJSON`, `ReglasTransformacionJSON`, `Delimitador`, `Codificacion`, `CreadoPor`, `AmbitoUso`, `FechaModificacion`).
     - Permitir almacenar: nombre descriptivo, entidad, correspondencias confirmadas, tipos de datos, configuración regional, delimitador y reglas de duplicados.
  2. *Reutilización automática y detección de variaciones:*
     - Reconocer un perfil por la combinación de entidad, encabezados y estructura del archivo.
     - Aplicar automáticamente las correspondencias guardadas cuando el archivo entrante sea compatible.
     - Detectar cambios en columnas y solicitar confirmación únicamente para los campos modificados, sin invalidar todo el perfil.
     - Permitir perfiles personales y perfiles compartidos institucionalmente con control de permisos.
- **Criterios de Aceptación:**
  - [ ] Un usuario puede guardar un perfil de correspondencias confirmado.
  - [ ] Un archivo recurrente con estructura compatible recupera sus correspondencias automáticamente.
  - [ ] Los cambios en encabezados no provocan asignaciones erróneas y solicitan confirmación puntual.
  - [ ] Los permisos regulan quién puede crear, editar o eliminar perfiles compartidos.
- **Dependencias:** F35-Task02, F35-Task03.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11900-11929; clave TASK-320; asignación única: Otros -->

---

<!-- ID: TASK-320 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-320] [P1] Procesamiento por bloques, control de volumen y recuperación de ejecuciones
- **Prioridad:** P1 (Alta / Importante)
