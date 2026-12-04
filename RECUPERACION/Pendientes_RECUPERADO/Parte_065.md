  No existen funciones operativas de OCR en el backend. Los documentos PDF escaneados o fotografías de actas y certificados antiguos requieren transcripción manual obligatoria, limitando la digitalización masiva y generando cuellos de botella operativos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Ingesta y reconocimiento óptico:*
     - Admitir PDFs escaneados e imágenes compatibles (JPG, PNG, TIFF) de una o varias páginas.
     - Validar tamaño, formato y legibilidad; detectar páginas en blanco, rotadas o con resolución deficiente.
     - Reconocer texto impreso en español (tildes, eñes, números, fechas y caracteres especiales).
     - Extraer bloques, líneas, palabras y coordenadas espaciales cuando el motor lo permita.
  2. *Extracción estructurada de entidades:*
     - Definir campos a extraer según el tipo documental (nombre, identidad, fecha, número de acta, notas).
     - Diferenciar valores detectados de valores confirmados; señalar campos dudosos o no reconocidos.
  3. *Interfaz comparativa de revisión humana:*
     - Mostrar el documento original escaneado a la izquierda y los campos extraídos a la derecha.
     - Resaltar en la imagen la ubicación del campo seleccionado para verificación inmediata.
     - Permitir al usuario corregir el texto, confirmar valores, marcar campos ilegibles o descartar el resultado.
     - Prohibir terminantemente que datos dudosos de OCR se asienten en la base de datos sin confirmación humana explícita.
  4. *Trazabilidad y resiliencia:*
     - Registrar usuario responsable, motor utilizado, fecha, texto bruto original y valores corregidos.
     - Procesar documentos extensos por páginas o bloques permitiendo reanudar trabajos interrumpidos.
- **Criterios de Aceptación:**
  - [ ] Un PDF escaneado sin texto vectorial es procesado extrayendo su contenido textual visible.
  - [ ] Documentos de varias páginas se procesan manteniendo la correspondencia página por página.
  - [ ] La interfaz comparativa resalta campos dudosos y permite su corrección manual antes de guardar.
  - [ ] La confirmación de datos queda formalmente asociada al usuario responsable en la bitácora.
  - [ ] El archivo escaneado original permanece intacto en custodia protegida en Google Drive.
  - [ ] Documentos ilegibles generan mensajes claros de error sin inventar datos ficticios.
- **Dependencias:** F41-Task06, almacenamiento documental y controles de seguridad de Fase 40.
- **Estado:** [ ] Pendiente

---
---
### [TASK-354] [F41-Task06] [P1] Conversión de PDF y DOCX a formularios digitales
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 7 (Transformación de formatos tradicionales en formularios interactivos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`convertDocumentToInstitutionalForm`, `saveInstitutionalForm`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** F41-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-04), E (E2E-41-05) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma permite crear formularios dinámicos JSON manualmente mediante `saveInstitutionalForm`, pero carece de un conversor estructural para transformar documentos Word (DOCX) y PDF existentes en formularios web. Esto obliga a rediseñar desde cero trámites y solicitudes ya aprobados en papel.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Conversión estructural de DOCX:*
     - Interpretar párrafos, tablas, celdas y controles de contenido de Word.
     - Reconocer líneas de completar, casillas de verificación y tablas de datos.
     - Preservar encabezados, márgenes y saltos de página transformándolos en secciones de formulario digital.
  2. *Conversión de PDF (vectorial y escaneado):*
     - Identificar campos de formulario AcroForms existentes y texto seleccionable.
     - Permitir superponer campos editables sobre páginas PDF que sirvan como plantilla de fondo.
     - Derivar a OCR cuando el PDF sea una imagen escaneada pura.
  3. *Detección de campos y editor interactivo:*
     - Proponer tipos de campo: texto corto, texto largo, número, fecha, correo, DNI, selección única/múltiple, casilla, firma y adjunto.
     - La detección genera propuestas editables; el usuario puede agregar, mover, redimensionar o eliminar campos.
     - Definir validaciones, campos obligatorios y permisos de visualización/edición por rol.
  4. *Plantillas reutilizables y generación final:*
     - Guardar el formulario convertido como plantilla institucional versionada.
     - Permitir completar datos de prueba y exportar el documento final en PDF comprobando la fidelidad del diseño frente al original.
- **Criterios de Aceptación:**
  - [ ] Un archivo DOCX con tablas y controles de contenido se convierte en un formulario digital interactivo.
  - [ ] Un PDF digital se convierte en formulario conservando sus elementos visuales de referencia.
  - [ ] Los campos detectados automáticamente pueden editarse y reordenarse en el editor visual.
  - [ ] El formulario publicado valida campos obligatorios y genera un PDF final fiel al diseño original.
  - [ ] El documento original utilizado como base permanece inalterado en almacenamiento.
- **Dependencias:** F41-Task05, F41-Task07, F41-Task08.
- **Estado:** [ ] Pendiente

---
---
### [TASK-355] [F41-Task08] [P1] Calibración del renderizado PDF e impresión multiformato
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 8 (Fidelidad visual, precisión de coordenadas y soporte multiformato)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`previewSchoolDocument`, `generateSchoolDocument`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Motor de generación PDF en Google Apps Script
- **Subcapacidades Relacionadas:** F41-06.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-06), E (E2E-41-07) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El editor visual utiliza coordenadas porcentuales (`xRatio`, `yRatio`), pero la impresión final y la descarga presentan desalineaciones tipográficas y desplazamientos al utilizar formatos de página distintos a Carta, especialmente en formato A4 u Oficio, o al variar la escala de zoom en el navegador.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Sistema de coordenadas normalizado e independiente de zoom:*
     - Definir sistema de coordenadas absoluto basado en las dimensiones reales de página del PDF de fondo (puntos tipográficos estándar).
     - Garantizar conversión biunívoca exacta entre el editor visual en navegador, la vista previa y el motor de generación PDF.
     - Evitar que variaciones de resolución de pantalla o zoom del usuario alteren las coordenadas guardadas.
  2. *Soporte integral multiformato de página:*
     - Soportar con fidelidad: `Carta (Letter)`, `A4`, `Oficio (Legal)`, tanto en orientación vertical como horizontal.
     - Márgenes configurables e identificación automática del tamaño de página del documento base.
  3. *Control tipográfico y desbordamiento:*
     - Conservar fuente, tamaño, peso, interlineado y alineación. Incrustar fuentes tipográficas seguras para evitar sustituciones arbitrarias.
     - Detectar textos que excedan el área asignada; aplicar auto-ajuste de tamaño de letra o alertar antes de generar el documento.
     - Evitar que campos queden divididos o cortados entre saltos de página.
  4. *Verificación de paridad:*
     - Garantizar que la previsualización en pantalla, el PDF descargado y la impresión física representen exactamente la misma disposición gráfica.
- **Criterios de Aceptación:**
  - [ ] Plantillas en formato Carta, A4 y Oficio conservan la posición exacta de los campos superpuestos.
  - [ ] Cambios de zoom en el navegador no alteran las coordenadas guardadas en la base de datos.
  - [ ] Textos largos no se cortan ni desbordan silenciosamente en los certificados oficiales emitidos.
  - [ ] El PDF descargado coincide visualmente al 100% con la vista previa aprobada por el usuario.
- **Dependencias:** F41-Task06, motor de generación PDF.
- **Estado:** [ ] Pendiente

---
---

# BLOQUE P2: TAREAS DE PRIORIDAD MEDIA, PANELES, INDICADORES Y REPORTES
*Prioridad:* P2 (Media prioridad / Cobertura y gobernanza)
*Total de tareas en este bloque:* 106 tareas.
*Alcance del Bloque:* Dashboards directivos, simulación de impacto de importaciones, reportes verificables con HMAC/SHA-256, centro de diagnóstico y catálogo de plantillas.

---
### [TASK-356] [ ] [F11-Task16] Ampliar los reportes contables, balance de comprobación y estado de resultados
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área IV (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Informes financieros)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** LibroMayor, ReportesFinancieros
- **Descripción del Alcance:**
  Generar estados financieros consolidados (Balance General, Estado de Resultados, Libro Diario, Libro Mayor) filtrados por período y ejercicio fiscal.
- **Criterios de Aceptación:**
  - Los reportes financieros concuerdan exactamente con las sumas de los asientos contables registrados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-357] [ ] [F11-Task17] Ampliar los indicadores de calidad educativa y cumplimiento pedagógico
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área III (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Métricas institucionales)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** IndicadoresCalidad
- **Descripción del Alcance:**
  Consolidar métricas agregadas de cumplimiento de planificaciones, cobertura de contenidos por asignatura y avance del calendario académico.
- **Criterios de Aceptación:**
  - Los indicadores muestran estadísticas globales por nivel/departamento sin exponer datos confidenciales individuales.
- **Estado:** [ ] Pendiente

---
---
### [TASK-358] [ ] [F11-Task18] Desarrollar la suite de pruebas de regresión e integración de la Fase 11
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Fase 11 (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Aseguramiento de calidad)
- **Archivos Involucrados:**
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Suites de pruebas del desarrollador
- **Descripción del Alcance:**
  Incorporar `runPhase11CommunicationWelfareSupervisionAndFinanceRegressionSuite` para verificar automáticamente los contratos y reglas de las 4 áreas de la Fase 11.
- **Criterios de Aceptación:**
  - La suite valida los 18 componentes funcionales de la Fase 11 con 100% de éxito.
- **Estado:** [ ] Pendiente

---

## TAREAS DE ALTA PRIORIDAD (P1 - MEJORAS OPERATIVAS, ASISTENCIA, DISCIPLINA, ROLES ESPECIALIZADOS Y REGRESION)

---
---
### [TASK-359] [ ] [F15-Task16] Fortalecimiento de idempotencia, concurrencia y consistencia de operaciones financieras
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección H (H.2, H.3) y Sección J (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media-alta (Integridad financiera, prevención de condiciones de carrera y persistencia de idempotencia)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `PagosAbonos`
  - `ComprobantesPago`
  - `FacturasFiscales`
  - `MovimientosCajaBancos`
  - `BancosConciliaciones`
- **Dependencias Expuestas:** `CacheService`, `LockService`, `checkAndRegisterIdempotencyKey`
- **Descripción del Alcance:**
  La plataforma cuenta con mecanismos de idempotencia en memoria de 300 segundos (`CacheService`) y candados de script, pero requiere controles persistentes adicionales para evitar aprobaciones duplicadas ante concurrencia extrema o inconsistencias entre hojas relacionadas.
  Requerimientos Funcionales Detallados:
  1. Aprobación única en `reviewPaymentVoucher`: si el comprobante ya está `Aprobado`, rechazar explícitamente con mensaje amigable; si está `Rechazado`, exigir reapertura formal; si está siendo procesado por otro usuario, bloquear la concurrencia.
  2. Idempotencia persistente: complementar el caché de 300s registrando las claves de idempotencia financieras en una estructura persistente para operaciones críticas.
  3. Protección atómica integral: proteger con candado la asignación de números de recibo CUV, correlativos de facturación SAR, saldos de billetera y liquidación de cargos multihijo.
  4. Verificador de consistencia referencial: escáner para detectar pagos sin cargo asociado, cargos pagados con saldo pendiente o movimientos de caja desalineados.
  5. Registro estructurado de intentos duplicados y conflictos de concurrencia en `EventosSistema`.
- **Criterios de Aceptación:**
  - Una solicitud de aprobación enviada simultáneamente por dos contadores se procesa exactamente una sola vez.
  - La reutilización de una clave de idempotencia con parámetros distintos es rechazada inmediatamente.
  - Una caída de conexión durante una liquidación compuesta recupera el estado consistente sin duplicar abonos.
  - Las consultas administrativas permiten detectar cualquier inconsistencia en la correspondencia de saldos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-360] [ ] [F15-Task17] Correcciones fiscales, notas de corrección y trazabilidad documental
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección B (B.6) y Sección J (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Trazabilidad fiscal, cumplimiento SAR y corrección de documentos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `FacturasFiscales`
  - `NotasCreditoFiscales`
  - `ComprobantesPago`
  - `dashboard-contabilidad.html`
- **Dependencias Expuestas:** `FacturasFiscales`, `NotasCreditoFiscales`, `createFiscalInvoice`
- **Descripción del Alcance:**
  La plataforma genera facturas y recibos, pero no dispone de un flujo completo de corrección documental que permita enmendar errores sin alterar los documentos fiscales originales.
  Requerimientos Funcionales Detallados:
  1. Flujo de corrección documental: diferenciar correcciones administrativas (dirección, teléfono, nombre comercial) de correcciones fiscales (RTN, montos, conceptos exentos/gravados).
  2. Impedir modificaciones directas o silenciosas sobre facturas ya emitidas en `FacturasFiscales`.
  3. Solicitudes de corrección: registrar documento original, motivo, descripción del error, datos enmendados, solicitante y autorizador.
  4. Generación de documentos vinculados: emitir la correspondiente Nota de Crédito o documento de sustitución fiscal de acuerdo con las normativas del SAR.
  5. Historial documental y auditoría accesible desde el dashboard de contabilidad.
- **Criterios de Aceptación:**
  - Ninguna factura emitida puede editarse directamente en la base de datos sin un expediente de corrección.
  - Todo cambio documental conserva la versión original del comprobante.
  - Se vincula formalmente el documento rectificativo con la factura original.
- **Estado:** [ ] Pendiente

---
---
### [TASK-361] [ ] [F15-Task18] Exportación avanzada de estados de cuenta, recibos y reportes financieros
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección B (B.4) y Sección J (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Presentación institucional, descarga documental y reportería)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `js/accounting.js`
  - `js/student.js`
  - `js/ui-common.js`
  - Google Drive
