     - Asignar a cada importación confirmada un identificador único de operación y una clave de idempotencia compuesta por: `departamento + entidad + operacionId + hashContenidoArchivo`.
     - Si se reintenta la misma operación con el mismo archivo, devolver el resultado previo sin repetir las escrituras.
     - Si se reutiliza la misma clave con contenido diferente, rechazar la operación por inconsistencia.
  2. *Registro persistente de estados y recuperación de parciales:*
     - Registrar en la hoja `RegistroOperacionesImportacion`: estado de la operación (`Preparada`, `Validada`, `En Ejecución`, `Completada`, `Completada Parcialmente`, `Fallida`, `Pendiente de Recuperación`).
     - Ante interrupciones de red o cuotas de tiempo, registrar con exactitud qué filas se guardaron y cuáles quedaron pendientes.
     - Permitir reanudar la importación completando únicamente los registros faltantes sin duplicar los ya confirmados.
     - Proteger secciones críticas con `LockService` delimitando con precisión la sección de escritura por lotes.
- **Criterios de Aceptación:**
  - [ ] Ejecutar dos veces una importación con la misma clave y contenido crea registros una sola vez.
  - [ ] Reutilizar una clave de importación con contenido modificado es rechazado.
  - [ ] Dos importaciones concurrentes del mismo archivo no generan duplicados.
  - [ ] Interrumpir la operación tras una escritura parcial deja el estado como "Pendiente de Recuperación".
  - [ ] Reintentar la operación interrumpida no duplica las filas confirmadas y completa el lote.
- **Dependencias:** F37-Task01, F37-Task02, F37-Task04.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5646-5683; clave TASK-128; asignación única: Otros -->

---

<!-- ID: TASK-128 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-128] [P0] Creación del catálogo central de metadatos de interfaz y descripciones
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 1 (Infraestructura central de contenidos y claves estables)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getUIMetadataCatalog`, `saveUIMetadataItem`, `ROLE_PERMISSIONS`)
  - `js/ui-common.js`, `js/config.js`
  - Hoja de Cálculo: `MetadatosInterfaz`
- **Subcapacidades Relacionadas:** F38-04, F38-05, F38-06, F38-07.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-04, F38-05, F38-06, F38-07), Matriz CAR-F38-04, CAR-F38-05 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe una estructura central que identifique los campos, controles, acciones y funciones mediante claves estables. Los textos explicativos y placeholders están cableados directamente en el HTML y código JavaScript, provocando duplicación de descripciones, diferencias entre formularios, instrucciones obsoletas y contradicciones en formatos o límites entre distintos módulos de la plataforma.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura persistente y claves estables:*
     - Crear un catálogo central de metadatos consumido por los componentes de interfaz mediante el servicio de usuarios, utilizando como referencia la capacidad de consulta de guías ya implementada (`getHelpGuidesCatalog`).
     - Auto-crear la hoja `MetadatosInterfaz` (`ClaveMetadato`, `Modulo`, `FormularioId`, `CampoControlId`, `TipoElemento`, `EtiquetaVisible`, `DescripcionBreve`, `ExplicacionAmpliada`, `EjemploValido`, `FormatoEsperado`, `EsObligatorio`, `LongitudMinMax`, `RangoValores`, `TiposArchivosTamano`, `RestriccionesReglas`, `ConsecuenciasAccion`, `NivelImportancia`, `AudienciaRolJSON`, `VersionContenido`, `EstadoActivo`).
     - Cada elemento debe disponer de una clave estable, independiente de: su etiqueta visible, texto traducido, posición en el formulario o nombre de variable temporal (ej. `academic.enrollment.student_id`, `accounting.payment.amount`, `gradebook.recovery.score`).
  2. *Diferenciación funcional de tipos de ayuda:*
     - Los metadatos deben diferenciar: ayuda contextual breve (tooltip), instrucción permanente junto al campo, consejo de primera visita (onboarding), explicación de acción sensible, advertencia informativa y referencia a documentación ampliada.
     - Permitir reutilizar descripciones compartidas en varios formularios sin duplicar contenido (ej. campo DNI/Identidad o fecha de nacimiento).
     - Identificar y alertar en la resolución: claves inexistentes (manejo controlado sin romper el formulario), claves duplicadas, referencias a elementos eliminados y descripciones vacías.
  3. *Caché cliente y seguridad de consulta:*
     - En `js/ui-common.js`, recuperar los metadatos de forma agrupada por módulo o formulario y almacenarlos en caché cliente (`sessionStorage`) para evitar llamadas RPC individuales por cada control.
     - Respetar el rol verificado (`getUserVerifiedRole`) impidiendo que un usuario sin privilegios acceda a instrucciones restringidas o datos de configuración interna mediante parámetros manipulados.
  4. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `MODO_CACHE_METADATOS` (`SESSION_STORAGE` vs. `MEMORIA_VOLATIL`) y `RESOLUCION_FALLBACK_CLAVE_INEXISTENTE` (`OCULTAR_SILENCIOSO` vs. `MOSTRAR_PLACEHOLDER_DEV`).
- **Criterios de Aceptación:**
  - [ ] Dos formularios diferentes utilizan el mismo metadato mediante una clave compartida sin duplicar textos.
  - [ ] Renombrar una etiqueta visible en HTML no rompe la asociación con su ayuda contextual.
  - [ ] Una clave inexistente genera un resultado controlado con registro en bitácora sin romper la interfaz.
  - [ ] Los metadatos se consultan por bloques sin realizar solicitudes individuales al servidor por cada celda o input.
  - [ ] Los componentes pueden diferenciar visualmente una ayuda breve de una instrucción permanente.
  - [ ] Las instrucciones de formato, obligatoriedad y límites coinciden exactamente con las validaciones del backend.
  - [ ] La estructura admite incorporar nuevos módulos y entidades sin alterar las definiciones previas.
- **Dependencias:** Infraestructura de backend en `user-service` y catálogo en Google Sheets.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5684-5722; clave TASK-129; asignación única: Otros -->

---

<!-- ID: TASK-129 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-14.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-129] [P0] Implementación del motor universal de tooltips contextuales accesibles y adaptativos
- Alinear tooltips y ayudas de formularios con los criterios globales de accesibilidad: asociación programática con el control, activación por teclado, foco/hover apropiados y contenido comprensible.
- Verificar que las ayudas no oculten información esencial ni sean la única vía para conocer errores, requisitos o estados.
- Estas tareas complementan la accesibilidad de ayudas; no sustituyen las pruebas WCAG 2.2 AA del panel completo exigidas por AUD-NG-169.

**Reconciliación y límites:** AUD-NG-169 cubre la bandeja docente, navegación y accesibilidad funcional de paneles/formularios. AUD-NG-126 conserva el orden de actividades; AUD-NG-158 conserva ABAC y filtros por asignación; TASK-065 conserva sincronización offline; TASK-129/130 conservan ayudas/tooltips. No se crea un ID duplicado ni se absorbe la implementación offline en AUD-NG-169.

**Evidencia requerida:** bandeja visible con tareas y exámenes; prioridad reproducible; navegación autorizada; pruebas de teclado/lector de pantalla/contraste/foco/ARIA/táctil; formularios por modalidad; caché con estado explícito; y pruebas offline que demuestren persistencia, reintento y resolución efectiva de conflictos. La auditoría actual es estática y no acredita esos resultados.
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 2 (Infraestructura de presentación contextual accesible)
- **Componentes Afectados:**
  - `js/ui-common.js` (`renderAccessibleTooltip`, `dismissTooltip`, `initContextualTooltips`)
  - Dashboards: `teacher-dashboard.html`, `student-dashboard.html`, `dashboard-direccion.html`, `dashboard-contabilidad.html`
- **Subcapacidades Relacionadas:** F38-01, F38-02, F38-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-01, F38-02, F38-03), Matriz CAR-F38-01, CAR-F38-02, CAR-F38-03 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma utiliza atributos HTML `title="..."` dispersos. Este mecanismo depende del navegador, no ofrece una experiencia consistente, no resuelve la interacción táctil en smartphones/tablets, no se activa mediante navegación por teclado (`Tab`), carece de asociación semántica para lectores de pantalla (`aria-describedby`) y se corta fuera de los bordes del viewport en resoluciones reducidas o paneles con scroll.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Activación y control multimodal:*
     - *Cursor:* Mostrar ayuda al colocar el cursor sobre el elemento con retardo configurable (300 ms) para evitar aperturas accidentales. Mantener visible la burbuja cuando el cursor se desplace desde el activador hacia ella (hoverable tooltip). Cerrar al abandonar ambos elementos.
     - *Teclado:* Mostrar la ayuda al recibir el foco (`focusin`), manteniendo el foco en el elemento activador. Cerrar con la tecla `Escape` o pérdida de foco (`focusout`) sin desviar el flujo de tabulación ni atrapar al usuario.
     - *Táctil:* En dispositivos táctiles, incorporar un mecanismo explícito mediante un icono informativo discreto (`fa-circle-info`) o control equivalente. Abrir y cerrar mediante toque sin activar la acción principal del botón o input. Cerrar al tocar fuera de la burbuja.
  2. *Posicionamiento adaptativo y prevención de colisiones:*
     - Calcular en tiempo real las coordenadas respecto al elemento activador y al viewport.
     - Posicionamiento inteligente: preferencia superior/inferior con giro automático a lateral si colisiona con los bordes de la pantalla, encabezados fijos o límites de modales (`overflow: auto`).
     - Recalcular posición automáticamente ante eventos de redimensionamiento de ventana o desplazamiento de scroll.
  3. *Accesibilidad universal WCAG 2.2 AA:*
     - Cumplir el criterio 1.4.13 (Contenido al recibir foco o puntero): descartable (Dismissible con Esc), persistente (Hoverable) y desplazable (Persistent).
     - Asociar semánticamente el activador con `aria-describedby="tooltip-[id]"` y asignar `role="tooltip"` al contenedor flotante.
     - Si una explicación requiere enlaces, botones, imágenes o interacción compleja, abrir un popover o panel accesible en lugar de forzar controles interactivos dentro de un tooltip no interactivo.
  4. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `TIEMPO_RETARDO_TOOLTIP_MS` (por defecto 300 ms) y `MODO_TOOLTIP_MOVIL` (Valores: `ICONO_INFO_TACTIL` vs. `PULSACION_LARGA`).
- **Criterios de Aceptación:**
  - [ ] Un campo con metadatos muestra la descripción correcta mediante cursor, teclado (`Tab`) y dispositivo táctil.
  - [ ] Presionar `Escape` cierra la ayuda sin perder el foco en el elemento activador.
  - [ ] El usuario puede mover el cursor hacia la burbuja sin que esta desaparezca accidentalmente.
  - [ ] La burbuja nunca se corta fuera de los bordes de la pantalla ni genera scrollbars accidentales.
  - [ ] La ayuda funciona dentro de modales, tablas, paneles desplazables y controles dinámicos.
  - [ ] Los lectores de pantalla anuncian la descripción asociada mediante `aria-describedby`.
  - [ ] Abrir la ayuda no altera valores ni ejecuta acciones secundarias.
  - [ ] Dos ayudas consecutivas no dejan burbujas superpuestas.
- **Dependencias:** F38-Task02 (catálogo de metadatos).
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5961-5993; clave TASK-137; asignación única: Otros -->

---

<!-- ID: TASK-137 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-137] [P0] Optimización del importador Excel y conversión a registros institucionales
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 6 (Conversión tabular de datos tradicionales con integridad relacional)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `validateImportPreview`)
  - `js/teacher.js`, `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** 3.6.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.6), Matriz CAR-F39-06 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La importación tabular actual selecciona automáticamente la primera hoja de los libros Excel, no maneja adecuadamente encabezados desplazados en filas intermedias y puede sobrescribir datos existentes con celdas vacías al actualizar registros.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Exploración completa del libro Excel:*
     - Mostrar todas las hojas disponibles y permitir seleccionar cuáles importar, con vista previa independiente por hoja.
     - Detectar automáticamente la fila de encabezados o permitir fijarla manualmente (ej. encabezados en fila 5 tras títulos institucionales).
     - Identificar hojas ocultas, celdas combinadas, filas vacías intermedias y fórmulas no calculadas.
  2. *Mapeo interactivo y políticas de celdas vacías:*
     - Interfaz visual de mapeo con coincidencia semántica, selectores manuales y advertencia de obligatorios ausentes.
     - Política explícita de tratamiento de celdas vacías: ignorar valor vacío conservando el dato existente en la base de datos (política predeterminada) vs. vaciar campo únicamente con autorización expresa.
  3. *Actualización segura y reversibilidad:*
     - Comparar valores anteriores y nuevos antes de confirmar actualizaciones.
     - Permitir revertir una importación si no cuenta con transacciones dependientes posteriores.
     - Registrar bitácora completa con archivo fuente, usuario, registros creados, actualizados y rechazados.
- **Criterios de Aceptación:**
  - [ ] Permite seleccionar hojas específicas de un libro Excel con múltiples hojas.
  - [ ] Procesa correctamente archivos con encabezados desplazados en filas posteriores.
  - [ ] Los campos vacíos en el archivo no borran información preexistente en el sistema al actualizar.
  - [ ] Muestra comparativa visual de valores actuales vs. propuestos antes de confirmar.
  - [ ] La reversión de prueba restaura el estado original sin afectar operaciones no relacionadas.
- **Dependencias:** F39-Task03, F39-Task04.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6552-6593; clave TASK-154; asignación única: Otros -->

---

<!-- ID: TASK-154 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-154] [P0] Reanudación idempotente y procesamiento por lotes de importaciones masivas
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 2 (Resiliencia operativa, checkpoints y prevención de duplicados)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `resumeFailedImportBatch`)
  - `backend/academic-service/Code.gs` (`generateInstitutionalId`, `SecuenciasIDs`)
  - Hojas de Cálculo: `AuditoriaMigraciones`, `DetalleRegistrosImportados`
- **Subcapacidades Relacionadas:** F41-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-09), E (E2E-41-10) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
