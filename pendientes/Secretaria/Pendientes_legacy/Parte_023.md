- **Estado:** Completada en código/CI en C3.024; dependencia F39-Task02 / TASK-134 satisfecha; validación beta real pendiente (BETA-FUNC-162).

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5864-5896; clave TASK-134; asignación única: Secretaria -->

- **Avance C1.763 (2026-11-15):** se endureció validateFileBinaryIntegrity en Academic, Accounting y User: límites de ZIP, rutas seguras, entradas duplicadas, cifrado, tamaños/ratios y verificación de cabeceras; descompresión y validación XML en Apps Script. DOCX cuenta párrafos, tablas, controles de contenido y campos; XLSX verifica workbook/worksheets.
- **PDF:** el clasificador por página diferencia texto digital, escaneo raster, mixto y páginas vacías/vectoriales; errores de análisis quedan como NO_ANALIZADA.
- **Excel:** teacher-dashboard incluye revisión de solo lectura con selector explícito de hoja/fila de encabezados, detección de hojas ocultas, fórmulas sin caché, encabezados duplicados/repetidos, celdas combinadas, filas vacías, tipos inconsistentes y tabla de muestra con números originales.
- **Preflight semántico:** valida fechas, identificadores, notas 0–100, referencias de estudiantes/personas, tenant y departamento; advierte sobrescrituras en destinos ACCOUNTING locales y advierte cuando el destino remoto no puede verificarse. El hash incorpora el estado de destino para rechazar previsualizaciones obsoletas.
- **Importación parcial:** solo con confirmación explícita allowPartialImport; filas estructuralmente bloqueadas no se importan; errores de escritura compensan el lote; hallazgos se registran en AuditoriaMigraciones.
- **Verificación:** Node 24 y GitHub Actions Department Scope Contract SUCCESS en e9013de331cd0b49e7d5b9e9372be4a3d8548b19 para OpenXML, preflight semántico, PDF y Excel. Se añadió después detección de sobrescritura y persistencia de advertencias; la ejecución CI de esos últimos cambios está en curso.
- **Dependencia F39-Task01:** backend de inventario legado revisado en C1.762; suficiente para continuar validación tenant/departamento. F39-Task01 sigue parcial por UI y beta.
- **Pendiente para cierre:** conectar la UI de Secretaría/Contabilidad al endpoint de preflight con mapeo y confirmación; verificación de existencia en USER/ACADEMIC; OCR operativo; validación beta real con Apps Script/Drive/Sheets; pruebas de accesibilidad y de errores en datos reales anonimizados. No se declara completada.
- **Avance C1.772 (2026-11-15):** se conectó el importador Excel a ACCOUNTING/validateImportPreview mediante fetchApi, con mapeo explícito para cursos, estudiantes y expedientes laborales; validación de campos obligatorios; selección de departamento activo; presentación de errores/advertencias y confirmación de revisión solo lectura. Se agregaron pruebas de contrato UI y pasos Node 24 al workflow. La UI bloquea confirmación si el destino no tiene snapshot verificado y descarta respuestas obsoletas por secuencia de solicitud. No habilita escrituras.
- **Verificación:** harness Node aislado del constructor de payload PASS (casos válidos y límites). El test completo del repositorio y node --check js/teacher.js quedan pendientes de ejecución en CI; no se reportaron status checks/runs visibles al consultar el HEAD. No se declara Actions PASS.
- **Pendiente para cierre:** los snapshots tenant-scoped USER/ACADEMIC ya están implementados; falta comprobar sus URLs/secretos en despliegue real. OCR cuenta con clasificador conservador y conversión temporal opcional, pero requiere habilitar/verificar Drive Advanced Service v2 y probar PDFs reales. Las páginas NO_ANALIZADA mantienen el lote incompleto. También faltan beta Apps Script/Drive/Sheets, accesibilidad con teclado/lector de pantalla y pruebas con datos anonimizados. TASK-133 continúa En ejecución.
- **Avance C1.773 (2026-11-15):** ACCOUNTING consulta snapshots firmados en USER/ACADEMIC; USER verifica Personas.PersonaID y ACADEMIC verifica ExpedientesEstudiantes.ExpedienteID con hash de fila. El preflight comprueba PersonaID/PersonaId y excluye referencias huérfanas de las filas elegibles para importación parcial. Se amplió el mapeo de campos de estudiante.
- **PDF/OCR C1.773:** clasificador conservador por página (VECTORIAL/ESCANEADA/MIXTA/VACIA/NO_ANALIZADA); OCR temporal mediante Drive Advanced Service v2 con limpieza y texto opcional. Las páginas comprimidas/no resueltas quedan NO_ANALIZADA; no se declara validación completa. El servicio avanzado v2 y OCR real no están verificados en el despliegue.
- **Verificación C1.773:** compilación sintáctica V8 PASS; harnesses aislados PASS para snapshots remotos, preflight semántico, UI, OCR y clasificador PDF. No sustituye Node CLI/CI. GitHub Actions no reportó runs/status visibles para HEAD; no se declara PASS de CI.
- **Corrección de trazabilidad:** la referencia histórica C1.763 en esta tarea no acredita el clasificador PDF; el índice asigna C1.763 a otra actividad. La implementación y evidencia del clasificador comienzan en C1.773.

- **Avance C1.774 (2026-11-15):** el escritor ACCOUNTING de cursos/expedientes laborales se consolidó con autorización institucional, allowlist, journal aislado, ScriptLock, idempotencia, snapshots before/after y compensación. La escritura compara presencia/hash del destino bajo lock para rechazar cambios posteriores al preflight. El dispatch interno separa propietarios ACCOUNTING/ACADEMIC/USER; el endpoint HTTP sigue sin exponer importDataWithColumnMapping.
- **Seguridad del destino ACADEMIC:** el escritor de expedientes estudiantiles ahora rechaza cualquier inserción o actualización si el snapshot de destino no fue verificado; se añadió prueba negativa para inserción sin snapshot.
- **Accesibilidad UI:** diálogo Excel con foco inicial, retorno al invocador, Tab/Shift+Tab atrapados, Escape, aria-describedby y pruebas de contrato.
- **Verificación:** GitHub Actions Accounting Import Preflight Contract run 43771840519 SUCCESS (Node 24.22.2); sintaxis de servicios y controladores PASS y contratos de autenticación, escritores, snapshots, OCR/PDF, OpenXML, preflight, ámbito departamental, API, HMAC y UI PASS. UI Accessibility and Metadata Contract run 43771708165 SUCCESS.
- **Pendientes:** PDF comprimido/no analizado, OCR real y Drive Advanced Service v2 en despliegue, beta Apps Script/Drive/Sheets, prueba con datos anonimizados y accesibilidad real con teclado/lector. Node CLI local no ejecutado por ausencia de checkout local; no se declara TASK-133 completada.
- **Avance C1.778 (2026-11-16):** se corrigió importDataWithColumnMapping para exigir previewConfirmed === true; valores truthy no booleanos ("false", "true", 1, {} y []) se rechazan antes de escribir. Se añadieron pruebas negativas y se actualizó el contrato estático de RBAC para exigir la condición estricta.
- **Verificación C1.778:** GitHub Actions Accounting Import Preflight Contract run 43786954331 SUCCESS, 39/39 pasos, Node.js 24.22.2. El test semántico confirma que valores no booleanos no generan escrituras. TASK-133 continúa En ejecución; no se declara cierre.





- **Implementación C3.023 (2026-12-03):** se completó el alcance de código/CI del preflight multinivel con validación binaria y estructural OpenXML, clasificación PDF por página, análisis Excel, validación semántica/relacional tenant-scoped, vista previa sin escritura y modo parcial explícito. Se corrigió la inicialización de colecciones de diagnóstico, la clasificación UI de páginas PDF vectoriales frente a vacías y el rechazo fail-closed de DOCX/XLSX cuando no puede verificarse la estructura XML en cualquiera de los tres servicios propietarios.
- **Pruebas de implementación:** contrato específico 14/14 PASS; suite Node.js 24 completa 1,156/1,156 PASS; 12/12 verificaciones `node --check`; `git diff --check` y control de alcance PASS. GitHub Actions: run 47137972312 (49/49 contratos complementarios + 14/14 TASK-133) y run 47137972182 (1,156/1,156 contratos globales), ambos SUCCESS.
- **Alcance no declarado como verificado:** Node CLI local no ejecutado; Apps Script/Drive/Sheets reales, OCR con Drive Advanced Service v2, pruebas con documentos institucionales anonimizados y accesibilidad manual quedan en BETA-FUNC-162.

---

- **Cierre C3.024:** F39-Task02 / TASK-134 quedó verificada en código/CI; los criterios locales de TASK-133 están satisfechos. La validación real de Apps Script/Drive/Sheets, OCR y accesibilidad permanece en BETA-FUNC-162.

<!-- ID: TASK-134 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
- **Avance C1.764 (2026-11-15):** se creó en ACCOUNTING el preflight semántico con snapshot tenant-scoped de CorrespondenciaIdentificadores, resolución de IDs confirmados, validación de relaciones Estudiante-Persona, fechas y calificaciones 0–100, detección de duplicados y sobrescrituras, hash invalidable por cambios del destino y modo parcial explícito. El destino ACCOUNTING local se verifica contra Sheets; USER/ACADEMIC queda marcado como no verificado cuando no existe snapshot remoto.
- **Control departamental:** se añadieron validación de membresía/responsabilidad, departamento activo, snapshots persistidos por fila para importación institucional, rechazo de asignaciones manipuladas, registro de ownership de expedientes en USER y compensación de escrituras. Se añadió lectura referencial de documentos laborales interdepartamentales mediante HMAC y lista permitida de campos/documentos, sin exponer URL ni observaciones privadas.
- **Pruebas de contrato en harness V8 aislado:** PASS para accounting-import-semantic-preflight, accounting-departmental-import-scope (40 escenarios), accounting-department-reference-consumer (29 escenarios) y academic-multilevel-file-validation; PASS para teacher-excel-workbook-preflight. El hash/HMAC de esos harnesses fue simulado consistentemente; no equivale a ejecución Node CLI nativa.
- **CI/Node:** el HEAD anterior registró ima/department-reference-consumers SUCCESS y ima/department-scope-contract FAILURE. El fallo transversal de scope incluye accounting-departmental-resource-access.test.js, que exige numerosas APIs de RR. HH./nómina/recibos aún ausentes del servicio ACCOUNTING (el archivo estaba vacío en la línea base); no se oculta ni se atribuye al preflight de TASK-133. El nuevo HEAD todavía no tiene estado final de Actions confirmado. Node CLI local no disponible.
- **Pendiente para cierre:** UI de mapeo/confirmación en Secretaría/Contabilidad; snapshot remoto de existencia para USER/ACADEMIC; OCR operativo; validación Node 24 y Actions verde en el HEAD actual; beta real en Apps Script/Drive/Sheets/Mail; pruebas de teclado/lector de pantalla. TASK-133 permanece abierto.

- **Avance C1.765 (2026-11-15):** el contrato accounting-import-semantic-preflight ahora repite una importación parcial válida y comprueba que el idempotencyKey de cada fila permanece estable entre reintentos. Harness V8 aislado PASS. No hay workflow run reportado para el HEAD de prueba; no se declara Node CLI ni Actions SUCCESS.
- **Hallazgo C1.766 (2026-11-15):** el servicio ACCOUNTING no tiene doPost/textResponse ni un router que exponga validateImportPreview/importDataWithColumnMapping; tampoco define localmente verifySessionToken, createInterServiceEnvelope o assertEmployeeExpedienteScopeAccess_. fetchApi requiere ese endpoint y contrato. Por tanto, los helpers y contratos de preflight permanecen aislados/fail-closed y no se conecta una UI que aparentaría persistir sin backend autenticado. La restauración del router y sus adaptadores es requisito técnico previo a UI.

### [x] [TASK-134] [P0] Implementación de detección criptográfica de duplicados mediante SHA-256
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 3 (Deduplicación criptográfica exacta en repositorio)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`uploadStudentDocument`, `verifyDocumentIntegritySha256`)
  - `backend/accounting-service/Code.gs`
  - Hoja de Cálculo: `DocumentosEstudiantes`, `InventarioDocumentalLegado`
- **Subcapacidades Relacionadas:** 3.4, 3.10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.4, 3.10) y Matriz CAR-F39-02, CAR-F39-04.
- **Problema Detectado y Riesgos:**
  La plataforma no calcula hashes criptográficos de los archivos importados. Por tanto, un mismo documento escaneado puede almacenarse múltiples veces en Google Drive con nombres diferentes, saturando el almacenamiento y generando expedientes contradictorios.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Cálculo y registro de huella digital SHA-256:*
     - Calcular obligatoriamente el hash SHA-256 del contenido binario original de cada archivo antes de su incorporación definitiva.
     - Almacenar el hash en columna dedicada `HashSHA256` en `DocumentosEstudiantes` e `InventarioDocumentalLegado`.
  2. *Deduplicación inteligente y respuesta diferenciada:*
     - Comparar el hash con los documentos previamente registrados en la plataforma.
     - Diferenciar: archivo completamente nuevo, duplicado exacto dentro del mismo lote, duplicado existente en el repositorio y documento idéntico vinculado a otro expediente.
     - Si es un duplicado exacto, permitir asociar la referencia a múltiples expedientes legítimos sin duplicar el archivo físico en Google Drive.
  3. *Auditoría activa de integridad:*
     - Verificar periódicamente la integridad al descargar o consultar un documento comprobando que el binario actual en Drive coincida con el hash SHA-256 registrado al inicio.
  4. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `POLITICA_DUPLICADOS_DOCUMENTALES`: Valores `RECHAZAR_DUPLICADO_EXACTO` (por defecto) vs. `CREAR_ENLACE_REFERENCIA_SIN_DUPLICAR_ARCHIVO`.
- **Criterios de Aceptación:**
  - [x] Dos archivos binariamente idénticos con nombres diferentes producen el mismo hash y son reconocidos como duplicados exactos.
  - [x] Se evita almacenar nuevamente el mismo binario en Google Drive cuando ya existe registrado.
  - [x] Un archivo modificado produce un hash diferente y se clasifica como nueva versión o documento independiente.
  - [x] La verificación de integridad detecta si un archivo en Drive fue alterado o sustituido con posterioridad.
- **Dependencias:** F39-Task01 (inventario documental institucional); TASK-134 implementa F39-Task02 y es prerrequisito de F39-Task03.
- **Estado:** Completada en código/CI en C3.024; validación beta real pendiente (BETA-FUNC-163).

- **Resolución C1.768:** se corrigió el Plan Maestro: TASK-134 depende del inventario F39-Task01, implementa F39-Task02 (SHA-256) y habilita F39-Task03 (custodia protegida). Se conserva F39-Task03 como dependiente de F39-Task02; el ciclo queda eliminado.

- **Avance C1.769 (2026-11-15):** DocumentosEstudiantes amplía el esquema de forma aditiva con HashSHA256, ImportBatchID y DocumentoReferenciaID, conservando SHA256 legado. uploadStudentDocument calcula el hash antes de crear el archivo, serializa la detección con ScriptLock, distingue mismo lote/repositorio/mismo documento y evita crear un archivo físico duplicado. La política POLITICA_DUPLICADOS_DOCUMENTALES usa RECHAZAR_DUPLICADO_EXACTO por defecto o CREAR_ENLACE_REFERENCIA_SIN_DUPLICAR_ARCHIVO para crear una referencia al mismo DriveFileId.
- **Integridad:** verifyDocumentIntegritySha256 se expone por el dispatcher Academic y usa el mismo verificador privado; getStudentDocuments/getStudentDocumentFile comprueban el hash al consultar/descargar. Restauración de versiones conserva HashSHA256.
