     - Proteger secciones críticas con `LockService` delimitando con precisión la sección de escritura por lotes.
- **Criterios de Aceptación:**
  - [ ] Ejecutar dos veces una importación con la misma clave y contenido crea registros una sola vez.
  - [ ] Reutilizar una clave de importación con contenido modificado es rechazado.
  - [ ] Dos importaciones concurrentes del mismo archivo no generan duplicados.
  - [ ] Interrumpir la operación tras una escritura parcial deja el estado como "Pendiente de Recuperación".
  - [ ] Reintentar la operación interrumpida no duplica las filas confirmadas y completa el lote.
- **Dependencias:** F37-Task01, F37-Task02, F37-Task04.
- **Estado:** [ ] Pendiente

---
---
### [TASK-128] [F38-Task02] [P0] Creación del catálogo central de metadatos de interfaz y descripciones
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

---
---
### [TASK-129] [F38-Task01] [P0] Implementación del motor universal de tooltips contextuales accesibles y adaptativos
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

---
---
### [TASK-130] [F38-Task04] [P0] Integración de ayudas permanentes y descripciones completas en formularios
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 3 (Instrucciones visibles y confirmaciones independientes)
- **Componentes Afectados:**
  - Formularios de matrícula, cobros, calificaciones y trámites en dashboards
  - `js/ui-common.js`
- **Subcapacidades Relacionadas:** F38-04, F38-11, F38-13.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-04, F38-13), Matriz CAR-F38-04, CAR-F38-13 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los formularios de matrícula, calificaciones, importaciones y operaciones administrativas carecen de explicaciones contextuales suficientes. Se ocultan requisitos indispensables de formato (ej. DNI hondureño de 13 dígitos, importes monetarios o tipos de archivo) en placeholders o modales de soporte, provocando envíos fallidos y frustración del usuario por validaciones tardías.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Instrucciones visibles permanentes junto al campo:*
     - Incorporar micro-instrucciones permanentes (`help-text` visible bajo el control) para campos complejos o con restricciones legales/institucionales.
     - Sustituir los placeholders utilizados como única explicación por etiquetas claras y ayudas independientes.
     - Mostrar ejemplos reales aceptados por el backend (ej. `Formato: 0801-1990-12345 o 13 dígitos continuos`).
     - Diferenciar visualmente campos obligatorios (asterisco rojo y atributo `required`) de opcionales.
     - Aclarar formatos numéricos, rangos permitidos, fechas y restricciones temporales del ciclo lectivo.
  2. *Información en archivos e importaciones:*
     - En campos de subida de archivos, indicar formatos admitidos (PDF, PNG, JPG, XLSX), tamaño máximo real y advertir sobre condiciones de legibilidad.
  3. *Independencia absoluta de advertencias críticas:*
     - Las confirmaciones de operaciones sensibles (eliminar horarios, anular pagos, cerrar actas de calificaciones) deben presentarse mediante diálogos modales obligatorios que jamás puedan ser suprimidos por haber descartado tutoriales o guías previas.
     - Explicar las consecuencias exactas de la acción antes de ejecutarla (si es irreversible, si afecta a un registro o a un período completo).
- **Criterios de Aceptación:**
  - [ ] Las restricciones y formatos críticos son visibles permanentemente sin depender de abrir burbujas flotantes.
  - [ ] Descartar guías interactivas o tutoriales no suprime las advertencias o confirmaciones obligatorias de seguridad.
  - [ ] Los ejemplos de formato mostrados son validados exitosamente por el backend sin contradicciones.
  - [ ] Los mensajes de error de validación aparecen junto al campo correspondiente y no sustituyen la ayuda descriptiva.
  - [ ] Una operación crítica cancelada por el usuario no altera ningún dato en la plataforma.
- **Dependencias:** F38-Task01, F38-Task02.
- **Estado:** [ ] Pendiente

---
---
### [TASK-131] [F38-Task05] [P0] Persistencia server-side de preferencias y progreso de aprendizaje por usuario
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 4 (Sincronización multi-dispositivo y aislamiento de usuario)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getUserHelpPreferences`, `saveUserHelpPreference`, `resetUserHelpPreferences`)
  - `js/ui-common.js`
  - Hoja de Cálculo: `PreferenciasUsuario`, `PreferenciasAyudaUsuario`
- **Subcapacidades Relacionadas:** F38-08, F38-09, F38-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-09), Matriz CAR-F38-09 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El progreso de las guías se guarda exclusivamente mediante `localStorage` (`guide_progress_` + tourKey). Si el usuario cambia de computadora, ingresa desde un teléfono o limpia la caché, los tours se reinician indiscriminadamente, mientras que dos cuentas que compartan un mismo navegador heredan o sobreescriben indebidamente sus estados de aprendizaje.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Persistencia server-side asociada a la cuenta:*
     - Incorporar persistencia de preferencias en el backend del servicio de usuarios, utilizando la hoja `PreferenciasUsuario` (o `PreferenciasAyudaUsuario`).
     - Almacenar por registro: `UserId`, `ModuloOFuncionId`, `TourOConsejoId`, `EstadoVisualizacion`, `PasoAlcanzado`, `VersionContenidoConsultada`, `FechaUltimaActualizacion`, `FechaSincronizacion`.
     - Distinguir los estados: `Pendiente`, `Presentado`, `EnCurso`, `Finalizado`, `Descartado`, `Restablecido`.
     - Vincular estrictamente cada registro al `_verifiedUserId` autenticado en la sesión activa.
  2. *Sincronización resiliente con soporte offline y migración:*
     - Al iniciar sesión, recuperar las preferencias del servidor y mantener caché local para una respuesta ágil.
     - Al descartar o completar una guía, actualizar el servidor de forma asíncrona e idempotente; si la red falla, encolar el cambio para la siguiente reconexión sin bloquear al usuario.
     - Migración segura: recuperar los estados de `localStorage` cuando el usuario autenticado pueda asociarse inequívocamente con ellos, evitando mezclar cuentas en equipos compartidos.
- **Criterios de Aceptación:**
  - [ ] Descartar un consejo o tour en un dispositivo se refleja de inmediato en otro dispositivo al iniciar sesión con la misma cuenta.
  - [ ] Limpiar los datos locales o caché del navegador no reinicia los tours ya completados en el servidor.
  - [ ] Dos cuentas distintas que inicien sesión en el mismo equipo mantienen estados de ayuda totalmente independientes.
  - [ ] Un usuario no puede consultar ni modificar preferencias de ayuda de otra cuenta.
  - [ ] Una interrupción de conexión conserva los cambios pendientes de forma recuperable.
- **Dependencias:** Sistema de autenticación en `user-service`.
- **Estado:** [ ] Pendiente

---
---
### [TASK-132] [F39-Task01] [P0] Implementación del inventario documental institucional y clasificación de archivos legados
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 1 (Inventario inicial y clasificación documental institucional)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`registerLegacyDocumentInventory`, `getLegacyDocumentInventory`)
  - `backend/user-service/Code.gs`
  - Hoja de Cálculo: `InventarioDocumentalLegado`
- **Subcapacidades Relacionadas:** 3.1, 3.9, 3.12.
