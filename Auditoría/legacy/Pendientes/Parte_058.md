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

---
---
### [TASK-300] BLOQUE 2. HERRAMIENTAS DE EDICIÓN Y CAPACIDADES DE FORMULARIOS (P1)

---
### [TASK-301] [F32-Task04] [P1] Selección Múltiple, Edición Conjunta y Alineación Avanzada de Campos
- **Orden de Ejecución:** 4
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `js/teacher.js` (`initMultiFieldSelection`, `alignSelectedFields`, `distributeSelectedFields`, `groupSelectedFields`)
  - `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** F32-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (3, 5) y Backlog F32-Task04.
- **Problema Detectado y Riesgos:**
  La edición se realiza exclusivamente sobre campos individuales, dificultando el diseño de documentos con decenas de casillas repetitivas (fichas de calificaciones o tablas de asistencia).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Mecanismos de selección múltiple:*
     - Selección con combinación de teclas (`Clic + Shift`).
     - Selección elástica por arrastre de marco rectangular (marquee selection).
     - Selección desde la lista de campos del panel lateral o selección de todos los campos de la página activa.
  2. *Operaciones y alineación en bloque:*
     - Mover simultáneamente el conjunto de campos seleccionados conservando distancias relativas.
     - Alinear por: Izquierda, Centro horizontal, Derecha, Arriba, Centro vertical y Abajo.
     - Distribuir uniformemente espacios horizontales y verticales.
     - Igualar ancho y alto tomando como base el primer campo seleccionado.
     - Agrupar y desagrupar campos para moverlos como una sola unidad lógica.
     - Duplicar y copiar/pegar conjuntos de campos asignando identificadores únicos independientes.
     - Bloquear campos para evitar modificaciones accidentales.
     - Historial de deshacer/rehacer (Undo/Redo) para todas las operaciones en grupo.
- **Criterios de Aceptación:**
  - [ ] Permite seleccionar varios campos con Shift o marco rectangular y alinearlos con un solo clic.
  - [ ] Las distancias distribuidas de forma uniforme son geométricamente exactas.
  - [ ] Las operaciones en bloque conservan íntegras las propiedades individuales (fuente dinámica, validaciones) de cada campo.
  - [ ] Deshacer restaura el estado previo del grupo seleccionado de forma consistente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-302] [F32-Task05] [P1] Ampliación de Tipos de Campos y Controles de Captura Especializados
- **Orden de Ejecución:** 5
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `js/teacher.js` (`addOverlayField`, `renderOverlayFieldsForCurrentPage`)
  - `teacher-dashboard.html`
  - `backend/accounting-service/Code.gs`
- **Subcapacidades Relacionadas:** F32-04, F32-06.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (6) y Backlog F32-Task05.
- **Problema Detectado y Riesgos:**
  El editor dispone de texto corto, multilínea, fecha, checkbox y firma, careciendo de controles especializados para cálculos, monedas, listas desplegables o selecciones excluyentes requeridas en trámites institucionales y boletas de pago.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Controles numéricos y financieros:*
     - Campo numérico entero y decimal con validación de rangos (mínimo, máximo, decimales).
     - Campo monetario en Lempiras (`HNL`) formateado visualmente (`L. 0.00`) conservando el valor numérico en el modelo.
  2. *Controles de selección estructurada:*
     - Listas desplegables con opciones manuales o alimentadas por catálogos institucionales.
     - Grupos de botones de radio (Radio Group) mutuamente excluyentes vinculados a una misma variable.
     - Selección múltiple de casillas con límites mínimos y máximos de selección.
  3. *Campos calculados y gráficos:*
     - Campos calculados con fórmulas sencillas dependientes de otros campos con prevención de referencias circulares.
     - Controles de fecha y hora con restricciones de intervalos y valores predeterminados dinámicos.
     - Imágenes y fotografías adjuntas vinculadas al expediente institucional con ajuste de proporciones.
     - Código QR dinámico enlazado al portal de verificación CUV.
- **Criterios de Aceptación:**
  - [ ] Se pueden insertar y configurar controles numéricos, monetarios, desplegables, radios y calculados.
  - [ ] Los radios de un mismo grupo respetan la exclusión mutua tanto en web como en el PDF final.
  - [ ] Los campos calculados se actualizan en tiempo real al modificar los valores de origen.
  - [ ] Las opciones y propiedades de cada control se serializan y recuperan intactas en la plantilla.
- **Estado:** [ ] Pendiente

---
---
### [TASK-303] [F32-Task06] [P1] Generador de Formularios Web Dinámicos Vinculado a Plantillas PDF
- **Orden de Ejecución:** 6
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `js/ui-common.js` (`renderWebFormFromPdfOverlayTemplate`)
  - `backend/user-service/Code.gs`, `backend/accounting-service/Code.gs`
  - Hoja: `SolicitudesTramites`
- **Subcapacidades Relacionadas:** F32-07, F32-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección A (1), Sección B (7, 8) y Backlog F32-Task06.
- **Problema Detectado y Riesgos:**
  No se debe forzar a padres o alumnos a manipular un visor PDF complejo en pantallas de teléfonos móviles para rellenar trámites; debe existir un generador automático de formularios web limpios cuyas respuestas se mapeen exactamente a los campos del PDF oficial.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Generación automática de formulario web accesible:*
     - Generar formulario web responsivo a partir de los `overlayFields` y `camposJSON` de la plantilla publicada.
     - Mapeo bidireccional estricto entre el control HTML de captura y las coordenadas del campo en el PDF.
     - Organización en secciones lógicas con títulos e instrucciones de ayuda contextual.
     - Permitir reordenar la presentación de preguntas sin alterar la ubicación física de los campos en el PDF preimpreso.
  2. *Autocompletado con fuentes dinámicas institucionales:*
     - Precargar datos existentes del expediente del alumno: `{{estudiante.nombreCompleto}}`, `{{estudiante.identidad}}`, `{{estudiante.grado}}`, `{{estudiante.seccion}}`, `{{institucion.nombre}}`, `{{institucion.anoLectivo}}`.
     - Diferenciar campos editables por el usuario de campos institucionales bloqueados de solo lectura.
     - Validación en cliente y servidor con guardado de borradores recuperables.
     - Vista previa del PDF resultante antes del envío definitivo.
- **Criterios de Aceptación:**
  - [ ] El formulario web generado permite completar un trámite en móviles de forma limpia y accesible.
  - [ ] Los campos institucionales protegidos no pueden ser alterados por el solicitante.
  - [ ] Las respuestas capturadas se estampan con precisión exacta en las casillas correspondientes del PDF.
  - [ ] La previsualización refleja con exactitud la apariencia del documento final antes de confirmar.
- **Estado:** [ ] Pendiente

---
---
### [TASK-304] [F32-Task07] [P1] Captura Real de Firmas Manuscritas y Generación de Códigos QR de Verificación
- **Orden de Ejecución:** 7
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `js/teacher.js` (`openSignaturePadModal`, `injectSignatureInOverlayField`)
  - `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`
  - Hoja: `FirmasConformidades`, `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F32-04, F32-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (6, 8) y Backlog F32-Task07.
- **Problema Detectado y Riesgos:**
  El tipo de campo de firma reserva un área visual en el diseñador, pero se requiere un capturador táctil fluido con trazo suavizado en Canvas y la capacidad de estampar la firma y el código QR de verificación CUV como elementos gráficos de alta resolución sin deformaciones.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Captura táctil e incrustación de firma:*
     - Modal de firma manuscrita para mouse, stylus o pantalla táctil con anti-aliasing y botón de borrado/limpieza.
     - Conversión a imagen PNG transparente con conservación de proporciones, adaptándola al área delimitada del PDF.
     - Vinculación formal de la firma con el usuario en sesión, fecha/hora y hash SHA-256 en `FirmasConformidades`.
     - Diferenciar claramente firma manuscrita digitalizada de firma electrónica criptográfica certificada.
  2. *Códigos QR dinámicos para verificación CUV:*
     - Control de código QR posicionable sobre cualquier página del PDF.
     - Generar el QR apuntando a la URL del portal de validación oficial: `https://[dominio]/verify?cuv=CUV-YYYY-XXXXXX`.
     - Resolución nítida garantizada para impresión física y escaneo con smartphone.
     - El portal de verificación muestra el estado del documento, emisor y fecha sin exponer datos PII sensibles.
- **Criterios de Aceptación:**
  - [ ] Permite capturar firmas en dispositivos táctiles con trazo fluido y fondo transparente.
  - [ ] La firma se incorpora al PDF final exactamente en el recuadro asignado sin deformaciones de escala.
  - [ ] El código QR se imprime nítidamente y al escanearse conduce al portal oficial de verificación del CUV.
  - [ ] Un documento o CUV alterado es detectado y rechazado por el validador público.
- **Estado:** [ ] Pendiente

---
---
### [TASK-305] [F32-Task08] [P1] Autoguardado, Recuperación de Borradores y Control de Concurrencia del Editor
- **Orden de Ejecución:** 8
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `js/teacher.js` (`initPdfTemplateAutoSave`, `checkTemplateLockStatus`)
  - `backend/accounting-service/Code.gs`
  - Hoja: `PlantillasEscolares`, `BorradoresPlantillas`
- **Subcapacidades Relacionadas:** F32-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (9) y Backlog F32-Task08.
- **Problema Detectado y Riesgos:**
  Una desconexión transitoria de red o cierre accidental de pestaña durante el diseño de un formulario complejo puede ocasionar la pérdida total de horas de trabajo de posicionamiento. Asimismo, la edición simultánea por dos operadores puede provocar sobrescrituras accidentales.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Autoguardado periódico y recuperación de sesión:*
     - Guardado automático local en IndexedDB/LocalStorage cada 30 segundos y tras cambios estructurales.
     - Al reabrir el editor, detectar borradores no sincronizados y ofrecer restaurarlos con un solo clic.
     - Indicador visual del estado de guardado en la barra superior: `Guardando...`, `Guardado`, `Cambios pendientes` o `Error de conexión`.
  2. *Control de concurrencia y prevención de sobrescrituras:*
     - Bloqueo optimista registrando el usuario que está editando la plantilla y su marca de tiempo.
     - Advertir al segundo usuario si la plantilla está siendo editada en otra sesión y permitir abrir en modo solo lectura.
     - Separación estricta entre borradores de trabajo y versiones oficiales publicadas.
- **Criterios de Aceptación:**
  - [ ] El diseño de campos se recupera íntegro tras una desconexión intencional o recarga forzada de la pestaña.
  - [ ] El estado del guardado se comunica en tiempo real de forma clara en la interfaz.
  - [ ] Se detectan ediciones simultáneas y se impide la sobrescritura silenciosa de plantillas.
  - [ ] La recuperación de un borrador no afecta las versiones publicadas activas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-306] [F32-Task11] [P1] Suite Automatizada de Pruebas de Fidelidad Geométrica, Compatibilidad y Regresión PDF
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

---
---
### [TASK-307] [F32-Task13] [P1] Motor Unificado de Reglas de Validación y Restricciones de Formularios
- **Orden de Ejecución:** 10
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateTemplateFieldRules`, `validateDocumentEmissionPayload`)
  - `backend/user-service/Code.gs`
  - Hoja: `PlantillasEscolares`, `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** F32-07, F32-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (7) y Backlog F32-Task13.
- **Problema Detectado y Riesgos:**
  Existe riesgo de que el editor visual, el formulario web de captura y el generador final de PDF manejen reglas de validación discrepantes, permitiendo que datos inválidos o incompletos burlen las comprobaciones si una petición se envía directamente al backend.
