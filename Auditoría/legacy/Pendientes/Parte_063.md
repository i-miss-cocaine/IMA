  - [ ] Actualizar la redacción de una ayuda no reinicia las preferencias de lectura del usuario.
  - [ ] Un cambio sustancial en una función permite presentar una orientación nueva específica de esa versión.
- **Dependencias:** F38-Task02.
- **Estado:** [ ] Pendiente

---
---
### [TASK-330] [F38-Task06] [P1] Orientación automática de primera visita y aprendizaje progresivo por función
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Onboarding contextual y adopción progresiva)
- **Componentes Afectados:**
  - `js/ui-common.js` (`startInteractiveGuide`, `checkAndTriggerOnboardingGuide`)
  - Dashboards: `teacher-dashboard.html`, `student-dashboard.html`, `dashboard-direccion.html`
- **Subcapacidades Relacionadas:** F38-08, F38-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-08, F38-11) y Matriz CAR-F38-08, CAR-F38-11.
- **Problema Detectado y Riesgos:**
  Las guías interactivas actuales solo se inician si el usuario abre manualmente el modal de soporte y presiona "Iniciar Guía Paso a Paso". Nuevos docentes o estudiantes que ingresan por primera vez no son orientados de forma proactiva, derivando en desorientación y consultas repetitivas a soporte.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Detección y presentación progresiva no invasiva:*
     - Al cargar un módulo o panel por primera vez, consultar el estado de aprendizaje en el servidor; si la guía está en estado `Pendiente`, desplegar el tour paso a paso de forma discreta en la esquina inferior.
     - Mostrar la orientación solo tras cargar completamente la vista, sin bloquear el dashboard ni cubrir campos que requieran interacción inmediata.
     - Permitir cerrar o descartar la guía en cualquier momento con un solo clic.
     - No iniciar varios tours simultáneamente ni acumular secuencias molestas al iniciar sesión.
  2. *Conservación de guías existentes y segmentación por rol:*
     - Conservar plenamente las guías existentes (`studentSubmission`, `teacherReview` y diseñador de plantillas).
     - Las instrucciones presentadas deben corresponder a los permisos reales verificados del rol activo.
- **Criterios de Aceptación:**
  - [ ] Un usuario nuevo recibe la orientación correspondiente al acceder por primera vez a una función.
  - [ ] Cerrar o descartar la guía permite continuar trabajando de inmediato sin bloqueos.
  - [ ] Los usuarios recurrentes no vuelven a recibir el tour automáticamente en visitas posteriores.
  - [ ] No aparecen múltiples tours simultáneos en pantalla.
  - [ ] Las guías existentes continúan disponibles desde el modal de asistencia interactiva.
- **Dependencias:** F38-Task02, F38-Task05.
- **Estado:** [ ] Pendiente

---
---
### [TASK-331] [F38-Task07] [P1] Administración de preferencias, reconsulta y restablecimiento de guías
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 7 (Gobernanza de preferencias y recuperación de tutoriales)
- **Componentes Afectados:**
  - `js/ui-common.js`, `js/config.js`
  - Modal de opciones de usuario (`#modal-user-settings`)
  - `backend/user-service/Code.gs` (`resetUserHelpPreferences`)
- **Subcapacidades Relacionadas:** F38-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-10) y Matriz CAR-F38-10.
- **Problema Detectado y Riesgos:**
  Si un usuario descartó una guía por prisa y posteriormente desea volver a consultarla o reactivar las orientaciones para aprender un módulo complejo, no dispone de un botón para reiniciar los tutoriales en sus opciones personales sin tener que limpiar la caché completa del navegador.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Consola de aprendizaje en perfil de usuario:*
     - Incorporar en el modal de configuración de usuario una sección "Ayuda y Aprendizaje".
     - Listar las guías disponibles según sus permisos con su estado (`No Consultada`, `Completada`, `Descartada`).
     - Permitir abrir cualquier guía bajo demanda con el botón "Volver a Consultar".
  2. *Restablecimiento granular o general:*
     - Permitir restablecer los consejos de una función específica o restablecer todas las guías institucionales.
     - Exigir confirmación informando claramente el alcance de la acción antes de ejecutarla.
     - Actualizar atómicamente el estado en el servidor y sincronizarlo con otros dispositivos.
     - Garantizar que el restablecimiento no altere configuraciones académicas, datos personales ni confirmaciones obligatorias de seguridad.
- **Criterios de Aceptación:**
  - [ ] El usuario puede volver a consultar una guía descartada desde su panel de preferencias.
  - [ ] Restablecer una guía individual no afecta el estado de las demás.
  - [ ] Confirmar el restablecimiento actualiza el servidor y vuelve a habilitar los disparadores de primera visita.
  - [ ] Cancelar la confirmación conserva inalteradas las preferencias de usuario.
  - [ ] Las confirmaciones críticas continúan funcionando independientemente de estas preferencias.
- **Dependencias:** F38-Task05, F38-Task06.
- **Estado:** [ ] Pendiente

---
---
### [TASK-332] [F38-Task08] [P1] Guía interactiva especializada para conciliación bancaria
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 8 (Orientación guiada en procesos contables de alta complejidad)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getHelpGuidesCatalog`)
  - `js/ui-common.js`, `js/accounting.js`
  - Dashboard: `dashboard-contabilidad.html`
- **Subcapacidades Relacionadas:** F38-12, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-12), Matriz CAR-F38-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La conciliación bancaria asistida es una operación crítica que requiere comprender la correspondencia entre extractos bancarios externos y asientos contables internos (`MovimientosCajaBancos`). La falta de una guía paso a paso incrementa el riesgo de conciliaciones erróneas, duplicación de movimientos o cuadres forzados.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura secuencial de la guía (`GUIDE-ACCOUNTING-RECONCILIATION`):*
     - *Paso 1: Preparación:* Selección de cuenta bancaria, período, identificación de saldos iniciales/finales y fecha de corte.
     - *Paso 2: Comprensión de Movimientos:* Diferenciar cargos, abonos, referencias, fechas e importes.
     - *Paso 3: Coincidencias:* Explicar coincidencia exacta vs sugerida por referencia y monto (dentro de tolerancia 0.01).
     - *Paso 4: Movimientos sin Coincidencia:* Procedimiento ante comisiones bancarias o transferencias no registradas en libros.
     - *Paso 5: Duplicados y Diferencias:* Identificación del saldo pendiente de conciliar y advertencias ante discrepancias no resueltas.
     - *Paso 6: Finalización y Consecuencias:* Explicar el impacto de cerrar la conciliación en el libro banco y advertir que modificar movimientos conciliados afecta saldos históricos.
  2. *Integración con el catálogo y permisos:*
     - Registrar la guía en `getHelpGuidesCatalog` restringida a los roles `Contador`, `Subdirector` y `Director`.
- **Criterios de Aceptación:**
  - [ ] La guía de conciliación está disponible directamente desde el módulo bancario de Contabilidad.
  - [ ] Cada paso corresponde a los controles reales del panel financiero.
  - [ ] El usuario distingue con claridad entre asociar un movimiento y crear un asiento de ajuste.
  - [ ] Se advierten las consecuencias contables antes de cerrar una conciliación oficial.
  - [ ] La guía no permite ejecutar operaciones fuera de los permisos del rol activo.
- **Dependencias:** F38-Task02, F38-Task06.
- **Estado:** [ ] Pendiente

---
---
### [TASK-333] [F38-Task09] [P1] Guía especializada para importaciones masivas de Excel y CSV
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 9 (Orientación paso a paso en ingesta de archivos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getHelpGuidesCatalog`)
  - `js/ui-common.js`, `js/teacher.js`
  - Modal: `#modal-excel-importer`
- **Subcapacidades Relacionadas:** F38-12, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-12), Matriz CAR-F38-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El importador masivo puede introducir registros duplicados, desfasar columnas o truncar identificadores si el usuario no comprende las reglas de formato, la asignación de columnas o el significado de la previsualización.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura secuencial de la guía (`GUIDE-EXCEL-IMPORTER`):*
     - *Paso 1: Preparación del Archivo:* Explicar formatos admitidos (XLSX, CSV), límites de tamaño/filas, estructura de encabezados y preservación de ceros a la izquierda.
     - *Paso 2: Carga y Detección:* Selección de hoja, delimitadores y advertencias ante archivos corruptos o protegidos.
     - *Paso 3: Asignación de Columnas:* Correspondencia semántica, identificación de obligatorios y exclusión de columnas irrelevantes.
     - *Paso 4: Validación y Simulación:* Diferenciar registros nuevos (`Crear`), modificados (`Actualizar`), omitidos y errores bloqueantes.
     - *Paso 5: Confirmación y Resultados:* Explicar la irreversibilidad de la inserción, el tratamiento ante interrupciones de red y la descarga del reporte de errores CSV.
- **Criterios de Aceptación:**
  - [ ] La guía está disponible de forma accesible dentro del modal del importador inteligente.
  - [ ] Los formatos y límites descritos coinciden con las validaciones reales del motor de ingesta.
  - [ ] El usuario aprende a distinguir errores bloqueantes de advertencias no críticas.
  - [ ] Se explica el procedimiento de reanudación y corrección ante importaciones interrumpidas.
- **Dependencias:** F38-Task02, F38-Task06.
- **Estado:** [ ] Pendiente

---
---
### [TASK-334] [F38-Task10] [P1] Guía especializada para emisión y gestión de documentos oficiales con CUV
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 10 (Orientación en emisión documental y validez jurídica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getHelpGuidesCatalog`)
  - `js/ui-common.js`, `js/teacher.js`
  - Dashboard: `teacher-dashboard.html`, `dashboard-direccion.html`
- **Subcapacidades Relacionadas:** F38-12, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-12), Matriz CAR-F38-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La emisión de constancias, certificados y reportes oficiales con Código Único de Verificación (CUV) genera documentos legales con validez pública. Si el usuario no comprende los requisitos previos o intenta modificar un documento ya emitido, se generan inconsistencias documentales y riesgos de anulación.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura secuencial de la guía (`GUIDE-DOCUMENT-CUV`):*
     - *Paso 1: Preparación:* Selección de plantilla oficial, datos del estudiante, período y validación de solvencia o requisitos académicos.
     - *Paso 2: Previsualización:* Revisión del borrador en pantalla antes del estampado definitivo.
     - *Paso 3: Emisión Oficial con CUV:* Explicar qué representa el CUV, la generación del correlativo anual y la inmutabilidad del registro en `DocumentosEscolaresEmitidos`.
     - *Paso 4: Verificación Pública y Descarga:* Explicar cómo terceros pueden consultar la autenticidad del documento mediante el portal de verificación CUV con código QR o identificador.
     - *Paso 5: Correcciones y Reemisiones:* Aclarar que un documento oficial emitido no se edita directamente; se debe anular con motivo registrado y emitir un nuevo correlativo.
- **Criterios de Aceptación:**
  - [ ] La guía acompaña el proceso de emisión documental explicando las condiciones indispensables para emitir.
  - [ ] Se advierte claramente sobre la inmutabilidad del CUV y el procedimiento de reemisión.
  - [ ] Solo los roles autorizados (Secretaría, Dirección) tienen acceso a visualizar esta guía.
- **Dependencias:** F38-Task02, F38-Task06.
- **Estado:** [ ] Pendiente

---
---
### [TASK-335] [F39-Task08] [P1] Implementación de procesamiento OCR para documentos escaneados
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 8 (Extracción de texto e indexación en imágenes/PDF raster)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`processDocumentOCR`, `extractDocumentMetadataFromOCR`)
  - `js/teacher.js`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** 4.1.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección 4 (4.1), Matriz CAR-F39-13 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los documentos PDF escaneados e imágenes de actas históricas no contienen texto seleccionable, impidiendo la búsqueda por contenido, la indexación documental y la extracción automática de datos hacia los expedientes.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Detección y servicio OCR en español:*
     - Identificar automáticamente PDFs escaneados y páginas con imágenes rasterizadas que requieran OCR.
     - Implementar servicio de reconocimiento óptico de caracteres para español que procese múltiples páginas, detecte bloques de texto, párrafos y tablas.
     - Mantener la relación biunívoca entre el texto extraído y su página de origen, aplicando correcciones de orientación y rotación.
  2. *Extracción de campos y revisión humana:*
     - Detectar entidades clave: nombres, identidades, fechas, números de acta y notas.
     - Mostrar el texto extraído junto a la imagen original resaltando niveles de confianza (baja confianza en ámbar).
     - No convertir datos de OCR en registros oficiales sin validación humana.
     - Indexar el texto reconocido para habilitar búsquedas documentales por contenido respetando permisos.
- **Criterios de Aceptación:**
  - [ ] Procesa PDFs escaneados reconociendo texto impreso en español sin alterar la imagen original.
  - [ ] Muestra el texto extraído en paralelo al documento original permitiendo correcciones manuales.
  - [ ] La información extraída por OCR no genera registros oficiales sin validación y aprobación humana.
  - [ ] El texto reconocido queda indexado permitiendo localizar el documento mediante búsquedas por contenido.
- **Dependencias:** F39-Task03, F39-Task05, F39-Task07.
- **Estado:** [ ] Pendiente

---
---
### [TASK-336] [F39-Task09] [P1] Implementación de conversión estructural de documentos Word a plantillas institucionales
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 9 (Conversión de formatos DOCX a plantillas reutilizables)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`convertWordDocumentToTemplate`, `configureSchoolDocumentTemplate`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `PlantillasEscolares`
- **Subcapacidades Relacionadas:** 3.7.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.7) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma dispone de un editor visual para PDFs, pero no puede procesar documentos Word (.docx) tradicionales para extraer su estructura de tablas y campos variables, obligando al personal a rediseñar formatos desde cero.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Análisis estructural de archivos DOCX:*
     - Analizar la estructura interna de archivos Word: párrafos, tablas, celdas, bordes, encabezados, controles de contenido e imágenes incrustadas.
     - Detectar posibles campos variables (nombre del estudiante, identidad, grado, fecha, firma) diferenciándolos del texto fijo.
