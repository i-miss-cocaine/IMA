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
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Reglas de validación unificadas por campo:*
     - Obligatoriedad (requerido/opcional), longitud mínima y máxima de texto.
     - Límites numéricos (mínimo, máximo, cantidad fija de decimales).
     - Máscaras de entrada y patrones regex para DNI/identidad, teléfonos y correos.
     - Restricciones de fechas (ej. fecha de fin posterior a fecha de inicio, prohibir fechas futuras).
     - Cantidad mínima y máxima de selecciones en casillas y listas.
  2. *Validación cruzada institucional y de backend:*
     - Validar que códigos de matrícula o IDs de estudiantes existan legítimamente en el sistema institucional.
     - Las mismas reglas configuradas en la plantilla se aplican en: editor, formulario web de captura, guardado de borradores y generación definitiva del PDF.
     - El backend valida obligatoriamente la carga útil antes de permitir la emisión oficial con CUV.
     - Mensajes de error contextuales que señalan con precisión el campo defectuoso y cómo corregirlo, conservando los datos válidos previamente ingresados.
- **Criterios de Aceptación:**
  - [ ] Se impide la emisión de cualquier documento si existen campos obligatorios vacíos o formatos inválidos.
  - [ ] Las solicitudes directas a la API que contengan datos no conformes son rechazadas por el backend.
  - [ ] Los mensajes de error identifican claramente el campo con problemas y no borran los datos válidos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-308] BLOQUE 2. BANDEJAS OPERATIVAS, ASIGNACIÓN Y CONTROL DE TIEMPOS (P1)

---
### [TASK-309] [F33-Task10] [P1] Suite Automatizada de Pruebas del Ciclo de Vida de Trámites y Regresión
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

---
---
### [TASK-310] [F33-Task04] [P1] Consola Unificada de Gestión de Trámites y Bandejas Operativas por SLA
- **Orden de Ejecución:** 5
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `dashboards/dashboard-secretaria.html`, `dashboards/dashboard-direccion.html`
  - `backend/user-service/Code.gs` (`getDepartmentalRequestsQueue`, `updateRequestOperationalPriority`)
  - Hoja: `SolicitudesTramites`
- **Subcapacidades Relacionadas:** F33-16.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-16) y Plan de Implementación F33-Task04.
- **Problema Detectado y Riesgos:**
