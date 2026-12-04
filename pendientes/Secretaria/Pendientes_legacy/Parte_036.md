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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11161-11192; clave TASK-296; asignación única: Secretaria -->

---

<!-- ID: TASK-296 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-18.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-19.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-296] [F31-T15] [P1] Seguridad Avanzada y Validación Criptográfica de Archivos Documentales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- Escapar los valores del catálogo al insertarlos en HTML, incluyendo título, descripción, autor, área, categoría y cualquier otro campo persistido; preferir APIs DOM seguras frente a concatenación de HTML.
- Validar URLs por esquema y destino permitido antes de mostrarlas o abrirlas; bloquear esquemas ejecutables, destinos no autorizados y redirecciones inseguras.
- Aplicar sanitización contextual tanto al guardar como al renderizar, sin tratar la sanitización de entrada como sustituto del escape de salida.
- Aplicar las reglas de acceso/ACL a enlaces de Drive o archivos privados; no exponer URLs públicas como sustituto de autorización.
- Añadir pruebas de XSS almacenado con payloads en todos los campos visibles y pruebas de enlaces malformados/no permitidos.

**Reconciliación y límites:** AUD-NG-171 concentra catálogo, deduplicación, versionado inmutable, relaciones Proyecto-Recurso-Versión, contexto temporal e integración UI. AUD-NG-164 conserva el catálogo curricular canónico; AUD-NG-158 conserva ABAC y actor verificado; TASK-296 conserva sanitización/XSS/enlaces/ACL de salida. No se crean IDs adicionales ni se absorben los controles transversales.

**Evidencia requerida:** CRUD con actualización real; deduplicación; historial de versiones no modificable; proyecto con recursos de varias áreas y versiones fijas; filtros efectivos; permisos positivos/negativos por rol y propietario; interfaz operativa; pruebas de XSS almacenado y URLs inseguras; y referencias curriculares válidas/inválidas. La auditoría actual es estática y no acredita estos comportamientos.
- Escapar en contexto todos los datos de asignaturas, equivalencias, observaciones, errores y resultados antes de insertarlos en la interfaz.
- Evitar concatenación de HTML con valores provenientes del catálogo o del proceso de migración; usar APIs DOM seguras.
- Validar URLs/enlaces asociados a documentos o evidencias y respetar las ACL correspondientes.
- Incorporar pruebas de XSS almacenado/reflejado en el panel de equivalencias como parte de la interfaz de administración.

**Reconciliación y límites:** AUD-NG-172 es propietario del flujo específico de migración curricular (equivalencias, prevalidación, snapshot, ejecución, comparación y rollback selectivo). AUD-NG-164 conserva el catálogo y las relaciones de planes; AUD-NG-167 la integridad de calificaciones/boletines; TASK-078 el rollback operativo general; AUD-NG-158 la autorización y actor; TASK-296 el renderizado seguro. El backup general no reemplaza el rollback específico. No se crean IDs adicionales.

**Evidencia requerida:** equivalencias reales y casos ambiguos; prevalidación con duplicados/huérfanos; snapshot recuperable; plan determinista; ejecución idempotente; fallo inducido a mitad de lote; rollback selectivo que preserve cambios posteriores; comparación antes/después de notas, matrículas, códigos y boletines; autorización por rol/ámbito; y pruebas de interfaz. La auditoría actual es estática y no acredita ninguno de estos resultados.
- **Orden de Ejecución:** 15
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`validateBinaryAttachmentSecurity`, `sanitizeUploadedDocumentContent`)
  - `backend/user-service/Code.gs`
- **Subcapacidades Relacionadas:** F31-15, F31-17.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-15, F31-17) y Backlog de Implementación F31-T15.
- **Problema o Carencia:**
  La plataforma valida extensiones y tamaños de adjuntos, pero se requiere endurecimiento contra archivos con contenidos maliciosos encubiertos (ejecutables renombrados, macros embebidas o ataques de inyección) para proteger la información institucional y personal almacenada en Google Drive.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Validación binaria de archivos (Magic Numbers):*
     - Validar la firma binaria real del archivo contrastándola con el tipo MIME declarado (PDF, PNG, JPG, DOCX).
     - Rechazar archivos ejecutables (.exe, .bat, .cmd, .sh, .vbs, .js) y archivos con doble extensión.
     - Deshabilitar o neutralizar macros VBA, scripts y acciones ejecutables embebidas en documentos importados.
  2. *Sanitización y mitigación de inyecciones:*
     - Sanitizar contenidos HTML importados para prevenir cross-site scripting (XSS).
     - Prevenir inyecciones de fórmulas (CSV/Excel Formula Injection) cuando datos de formularios se exporten a hojas de cálculo.
     - Validar archivos comprimidos ZIP previniendo ataques de bomba de descompresión (zip bombs) o rutas relativas maliciosas.
  3. *Privacidad y control de enlaces:*
     - Garantizar que los archivos en Google Drive permanezcan en carpetas privadas con permisos controlados.
     - Acceso mediante enlaces temporales firmados criptográficamente (HMAC-SHA256) con expiración configurable.
     - Auditoría estricta de descargas, accesos rechazados y expiraciones sin exponer datos PII.
- **Criterios de Aceptación:**
  - [ ] Un archivo ejecutable con extensión `.pdf` renombrada es bloqueado y rechazado por el servidor.
  - [ ] Los scripts o macros dentro de archivos importados son desarmados sin interrumpir el sistema.
  - [ ] Los documentos privados no se pueden descargar mediante enlaces públicos ni manipulación de identificadores.
  - [ ] Todos los accesos a documentos sensibles quedan registrados en la bitácora de seguridad.
- **Estado:** Pendiente.
- **Avance C1.783 (2026-11-16):** se corrigió XSS almacenado en el panel de migración curricular: equivalencias, mensajes y resultados ahora se insertan con textContent mediante helper DOM; se amplió reusable-resource-xss-url-contract.test.js con payloads hostiles ejecutados como texto inerte. Accounting Import Preflight run 43791459608 SUCCESS (40/40, Node 24.22.2).
- **Avance C1.784 (2026-11-16):** todos los campos de texto que manageReusableResource guarda en RecursosEducativosReutilizables y ProyectosInterdisciplinarios pasan por sanitizeReusableResourceSheetCell_, que neutraliza prefijos de fórmula (=, +, @, -). El contrato prueba HYPERLINK/SUM y campos de texto adversariales; Accounting Import Preflight run 43791680550 SUCCESS (40/40, Node 24.22.2).
- **Límites:** no se declara antivirus ni cuarentena real; F31-Task09 continúa pendiente y la validación de ACL/Drive heredadas requiere pruebas beta.

- El catálogo docente inserta titulo, area, asignatura, tema, version y urlDrive directamente en innerHTML; manageReusableResource acepta esos valores desde payload. Aplicar escape de salida por contexto y sanitización de contenido.
- Validar urlDrive con allowlist de dominios/esquemas HTTPS y comprobar ID/ACL del archivo Drive; rechazar javascript:, data:, URLs externas no permitidas y enlaces sin permiso.
- Añadir rel="noopener noreferrer" a enlaces target=_blank y pruebas de XSS almacenado usando título/tema/URL maliciosos.

Nota de secuencia: TAREA-15 registró que no debía crearse AUD-NG-170 porque sus brechas ya estaban cubiertas por tareas previas. Ese ID permanece sin asignar. AUD-NG-171 corresponde a un hallazgo nuevo y distinto de TAREA-18.

Progreso de auditoría: 24/183 identificadores únicos; 159 pendientes. Siguiente tarea: TAREA-19.
================================================================

HALLAZGO TAREA-19 - MIGRACIÓN CURRICULAR SIN PÉRDIDA DE DATOS (2026-11-05)
- Escapar nombre/código de asignatura al renderizar equivalencias en el panel y validar los datos mostrados para evitar inyección HTML almacenada desde el catálogo curricular.

Hallazgo nuevo: AUD-NG-172. Progreso de auditoría: 25/183 identificadores únicos; 158 pendientes. Siguiente tarea: TAREA-20.

AMPLIACIÓN DE TAREAS EXISTENTES DERIVADA DE TAREA-20 (2026-11-05)

No se crea AUD-NG nuevo. Se amplían tareas pendientes existentes, sin borrar ni reescribir sus registros originales.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11193-11223; clave TASK-297; asignación única: Secretaria -->

---

<!-- ID: TASK-297 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-297] [F31-T16] [P1] Fortalecimiento de Firmas, Conformidades y Evidencias de Aprobación
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 16
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`, `verifyDocumentSignatureIntegrity`)
  - Hoja: `FirmasConformidades`, `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F31-11, F31-15.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-11) y Backlog de Implementación F31-T16.
- **Problema o Carencia:**
  El registro de firmas con token y hash aporta trazabilidad, pero se requiere diferenciar con rigor técnico y legal entre aceptación electrónica simple, conformidad registrada, firma manuscrita digitalizada y firma electrónica avanzada bajo el marco normativo aplicable (Decreto 149-2013).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Diferenciación de modalidades de firma:*
     - Aceptación simple (checkbox de consentimiento con marca de tiempo e IP).
     - Firma manuscrita digitalizada (trazo capturado en Canvas incrustado visualmente).
     - Firma electrónica institucional (asociada a la identidad del usuario con hash SHA-256 del documento y token de verificación).
  2. *Metadatos y sellado de integridad:*
     - Identidad del firmante (`userId`, DNI, rol), contexto de la operación, fecha/hora exacta.
     - Hash criptográfico SHA-256 del documento al momento de la firma para verificar que el contenido no ha cambiado posteriormente.
     - Soporte para flujos de múltiples firmantes con orden secuencial de intervención obligatorio.
     - Imposibilidad de reutilizar una evidencia de firma en otro documento o versión distinta.
  3. *Certificado de evidencia de firma:*
     - Generar hoja de evidencias o resumen de firmas anexable al documento PDF con código de verificación.
- **Criterios de Aceptación:**
  - [ ] Cada firma queda indisolublemente vinculada al hash de la versión exacta del documento firmado.
  - [ ] Cualquier alteración posterior del archivo se detecta al recalcular el hash criptográfico.
  - [ ] La interfaz comunica con total claridad el alcance y tipo de firma registrado sin atribuir falsas equivalencias legales.
  - [ ] Se respeta el orden estricto de intervención en flujos de firmas mancomunadas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11284-11316; clave TASK-301; asignación única: Secretaria -->

---

<!-- ID: TASK-301 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-301] [P1] Selección Múltiple, Edición Conjunta y Alineación Avanzada de Campos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11317-11349; clave TASK-302; asignación única: Secretaria -->

---

<!-- ID: TASK-302 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-302] [P1] Ampliación de Tipos de Campos y Controles de Captura Especializados
