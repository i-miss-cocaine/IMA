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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12872-12910; clave TASK-352; asignación única: Otros -->

---

<!-- ID: TASK-352 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-352] [P1] Normalización inteligente de encabezados y correspondencia de columnas
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 5 (Flexibilidad en la ingesta tabular y soporte multihoja)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `importDataWithColumnMapping`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `CatalogoSinonimosEncabezados`
- **Subcapacidades Relacionadas:** F41-01.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-01), E (E2E-41-01) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El importador depende de un diccionario simple y es sensible a posiciones o nombres fijos. Variaciones menores de acentos, mayúsculas, espacios o sinónimos comunes exigen mapeo manual repetitivo. Además, no se gestionan archivos con múltiples hojas ni encabezados desplazados tras filas introductorias.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Normalización ortográfica y sintáctica:*
     - Normalizar encabezados convirtiendo a minúsculas, eliminando tildes, espacios redundantes, guiones y signos de puntuación.
  2. *Diccionario institucional de equivalencias y similitud textual:*
     - Mantener catálogo de equivalencias (`CatalogoSinonimosEncabezados`) para vocabulario de Secretaría, Contabilidad y RRHH (`identidad` = `dni`, `identificacion`, `cedula`, `codigo_estudiante`).
     - Utilizar similitud difusa (Fuzzy Matching) para sugerir mapeos con grado de confianza visible.
     - Diferenciar coincidencias exactas, normalizadas y sugeridas; no asignar automáticamente columnas ambiguas ni asignar dos columnas al mismo campo destino.
  3. *Soporte multihoja y detección de filas de encabezado:*
     - Detectar todas las hojas del libro Excel y permitir seleccionar cuál importar con vista previa independiente.
     - Detectar la fila real de encabezados aunque existan títulos o filas introductorias vacías.
     - Permitir fijar manualmente la fila de encabezados si la detección automática es dudosa.
     - Identificar hojas vacías sin interrumpir el procesamiento de hojas válidas.
  4. *Plantillas de correspondencia reutilizables y previsualización:*
     - Guardar mapeos aprobados como plantillas de importación versionadas para reutilización futura.
     - Previsualización clara: columna original, campo destino, tipo de coincidencia, validación y muestra de datos.
     - Permitir transformaciones controladas antes de importar (normalización de fechas, limpieza de espacios, conversión numérica) sin modificar el archivo fuente.
- **Criterios de Aceptación:**
  - [ ] Encabezados con diferencias de acentos, mayúsculas o espacios se reconocen automáticamente.
  - [ ] Sinónimos institucionales aprobados se mapean sin intervención manual repetitiva.
  - [ ] Columnas desconocidas o ambiguas requieren confirmación y no sobreescriben campos destino.
  - [ ] Permite seleccionar e importar hojas específicas de libros Excel con múltiples hojas.
  - [ ] Archivos con filas introductorias antes de los encabezados se procesan correctamente.
  - [ ] La previsualización refleja exactamente los datos y transformaciones que se aplicarán.
- **Dependencias:** F41-Task02, validación de esquemas de importación.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12990-13031; clave TASK-355; asignación única: Otros -->

---

<!-- ID: TASK-355 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-355] [P1] Calibración del renderizado PDF e impresión multiformato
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

<!-- ID: TASK-429 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-07.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-15.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-18.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-27.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-429] [F28-T09] [P2] Optimización Avanzada de Tablas, Listados Masivos y Generación Eficiente de Reportes
- **Hallazgo de origen:** FASE2-07, sección 2; ampliación de TASK-429.
- **Severidad:** Alto.
- **Objetivo:** evitar lecturas completas y garantizar paginación estable en tablas institucionales.
- **Acción ejecutable:** integrar renderPaginatedTable con endpoints remotos reales; validar page/pageSize con límites máximos; implementar cursor u orden estable con clave secundaria; reducir lecturas del backend mediante consultas/rangos eficientes; mostrar carga/error y gestionar cambios concurrentes.
- **Archivos/módulos afectados:** js/ui-common.js, backend/academic-service/Code.gs, backend/accounting-service/Code.gs y consumidores de tablas.
- **Dependencias y riesgos:** mantener TASK-064 para métricas/cuotas y AUD-NG-007 para timeout; no duplicar tareas de telemetría.
- **Alcance:** paginación y filtros en tablas; no incluye migración general de almacenamiento.
- **Criterios de aceptación:** tamaño de página acotado; orden determinista sin duplicados/omisiones al navegar; backend no procesa toda la hoja para cada página; consumidores conectados; pruebas con conjunto vacío, pequeño, grande y modificado durante navegación.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas funcionales y mediciones comparativas de lecturas/latencia.
- **Hallazgos de origen:** AUD-NG-201 (Alto/P1) y AUD-NG-202 (Medio/P2); ampliación de TASK-429.
- **Objetivo:** integrar filtros, orden, paginación y vistas guardadas como un solo estado coherente y aislado por identidad.
- **Acción ejecutable:** aplicar allowlist y tipos de datos en filtros; conservar 0/false; implementar ordenamiento y chips de filtros activos; sincronizar filtros con paginación local/remota; limitar lecturas y ordenar de forma estable; guardar vistas por usuario/rol/ámbito con modo personal/compartido y gestión de permisos.
- **Archivos/módulos afectados:** js/ui-common.js, js/teacher.js, js/student.js, js/accounting.js, js/secretary.js y endpoints remotos de tablas.
- **Dependencias y riesgos:** TASK-486 para restauración de estado de vistas; TASK-249 para visor de reportes (mantener separado); TASK-453 para bandejas documentales (mantener su alcance).
- **Alcance:** ampliación de TASK-429 para tablas operativas genéricas.
- **Criterios de aceptación:** filtros por tipo respetan valores 0/false; ordenamiento y filtros activos reflejan el conjunto visible; paginación remota aplica los mismos criterios; vistas guardadas se aíslan por usuario/rol/ámbito; compartición exige permiso; la UI consume el componente en vistas objetivo.
- **Prioridad:** P1 para motor de filtros; P2 para vistas guardadas.
- **Evidencia de cierre:** pruebas funcionales de filtros, paginación, aislamiento y compartición.
- **Hallazgo de origen:** AUD-NG-207 (MEDIO/P2).
- **Severidad:** Media. **Objetivo:** proporcionar tablas consistentes con estados de consulta y acciones por registro verificables en los consumidores.
- **Acción ejecutable:** ampliar `renderPaginatedTable` con estados de carga, vacío, error, reintento y respuesta inválida; definir contrato de acciones que transporte el ID estable del registro; integrar filtros/orden/paginación remota y conectar consumidores reales; evitar concatenar datos no confiables en HTML sin escape.
- **Archivos/módulos:** `js/ui-common.js` (`renderPaginatedTable`, `setupAdvancedTableFilters`); `css/style.css`; dashboards y módulos consumidores; callbacks de consulta remota.
- **Dependencias/riesgos:** coordinar con TASK-486 para restauración de contexto y TASK-453 para bandejas documentales; riesgo de acciones sobre índice visual en vez de ID persistente y estados que quedan obsoletos.
- **Alcance:** motor de tablas compartido e integración; no duplicar filtros, paginación ni navegación de detalle existentes.
- **Criterios de aceptación:** cada consulta muestra loading/success/empty/error y permite retry; filtros y orden se reflejan en consulta remota; cada acción opera sobre ID correcto; consumidores usan el helper; errores y contenido de fila se renderizan de forma segura; pruebas de paginación, cambio de página, error, vacío y callbacks.
- **Prioridad:** P2 (hallazgo AUD-NG-207). **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; el helper solo cubre renderizado/paginación básica y vacío, sin ciclo de estados ni consumidores localizados.
- **Tipo:** tarea existente ampliada.
- **Hallazgo:** renderUIProgressSkeleton no tiene consumidores; faltan estados carga/error/vacío integrados y deduplicación general de lecturas equivalentes.
- **Objetivo/acción:** integrar skeleton al ciclo de petición; diferenciar carga/error/vacío; deduplicar solo lecturas concurrentes idénticas; nunca fusionar mutaciones ni peticiones con identidad/payload distintos.
- **Archivos:** js/ui-common.js, js/api.js, tablas/listados y consumidores fetch.
- **Dependencias:** TASK-252 (telemetría), AUD-NG-007 (timeout/abort).
- **Alcance:** feedback de carga y optimización segura de lecturas.
- **Criterios:** skeleton ligado a petición; error/vacío diferenciados; solo lecturas idénticas comparten resultado; mutaciones no se fusionan; timeout/cancelación probados; pruebas de carga/éxito/error/concurrencia.
- **Prioridad/estado:** conservar TASK-429.
- **Evidencia:** pendiente.
- **Tipo:** Optimización Técnica y Escalabilidad.
- **Componentes Afectados:**
  - `js/ui-common.js` (componente reutilizable de tabla de datos y paginación)
  - `dashboards/` y vistas de gestión con grandes volúmenes de datos
  - Módulos de exportación (PDF, Excel, CSV)
- **Subcapacidades Relacionadas:** R01, R02, M03, M04.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias:** Componentes de tablas existentes, modal de reportes (`displayReportModal`), backend services.
- **Problema Detectado y Riesgos:**
  Al consultar matrículas institucionales completas, nóminas de miles de alumnos o historiales contables anuales, renderizar cientos de filas en el DOM bloquea el hilo principal de JavaScript en computadoras modestas o teléfonos móviles, generando congelamiento de interfaz (*UI freeze*) y desplazamientos toscos (*jank*).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Paginación Dinámica y Tamaño de Página Configurable:*
     - Paginación estandarizada con selector de registros por página: 10, 25, 50, 100 registros.
     - Mostrar indicador de estado claro: "Mostrando 1-25 de 480 registros".
     - Conservar la página activa y el estado de paginación al navegar a un detalle y regresar a la lista.
  2. *Filtrado y Búsqueda en Memoria / Servidor:*
     - Búsqueda en tiempo real con *debounce* (300ms) para evitar recalcular con cada pulsación de tecla.
     - Filtros combinados por grado, sección, estado y fecha.
     - Ordenamiento por columnas en orden ascendente y descendente con indicadores accesibles (`aria-sort`).
  3. *Modo Tarjetas Adaptable en Dispositivos Móviles:*
