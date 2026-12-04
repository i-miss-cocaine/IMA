- **Inventario legado:** InventarioDocumentalLegado añade HashSHA256 al final mediante migración aditiva; el hash se calcula en servidor desde fileData, nunca se acepta un hash arbitrario del cliente. Duplicados binarios en la misma institución se rechazan sin revelar IDs de otros departamentos.
- **Pruebas aisladas:** academic-student-document-private-storage PASS (incluye duplicado exacto, lote, enlace sin copia, inventario legado, alteración binaria y verificación); user-service-legacy-document-inventory PASS (hash, deduplicación, migración de esquema); parseo completo Academic/User PASS. Hash SHA-256 simulado consistentemente en harness V8; Node CLI nativo no ejecutado.
- **Actualización C1.775 (2026-11-15):** USER ahora limita el binario para hash SHA-256 del inventario legado a 10 MiB antes de decodificar Base64, valida padding/longitud y vuelve a comprobar bytes reales. Se añadieron pruebas para Base64 malformado y archivos excesivos. GitHub Actions Accounting Import Preflight Contract run 43772074993 SUCCESS ejecutó también los contratos USER legacy inventory y Academic private documents, además del envelope XLSX SHA-256 y los contratos de preflight.
- **Integración ACCOUNTING:** ya existe router versionado y preflight XLSX con SHA-256 ligado a previewHash; appendAccountingMigrationFileHashAudit_ registra HashSHA256 por ejecución cuando se habilite la escritura. No existe un repositorio físico propietario de documentos contables; no se inventa uno. importDataWithColumnMapping continúa bloqueado por TASK-133, así que el registro/auditoría de una importación real aún no está probado.
- **Pendiente para cierre:** beta real Apps Script/Drive/Sheets, validar política POLITICA_DUPLICADOS_DOCUMENTALES e integridad de bytes reales, y completar flujo contable si se identifica un repositorio documental propietario autorizado. Node CLI local no ejecutado por ausencia de checkout; CI Node 24 SUCCESS. BETA-FUNC-109 sigue pendiente. TASK-134 permanece En ejecución.

- **Avance C1.776 (2026-11-15):** se corrigió una condición de carrera en appendAccountingMigrationFileHashAudit_: la inicialización y validación de AuditoriaMigracionesArchivos ahora ocurren dentro de ScriptLock. Se añadió tests/security/accounting-import-file-audit.test.js y su ejecución en Accounting Import Preflight Contract. El contrato verificó HashSHA256 independiente del nombre, institución, previewHash, estado, correlación, encabezado único y timeout sin consultar/modificar la hoja.
- **Evidencia:** GitHub Actions Accounting Import Preflight Contract run 43772273147 SUCCESS en Node 24; Accounting migration file audit PASS. TASK-134 sigue parcial porque la persistencia real depende de habilitar el commit de importación tras TASK-133 y de beta Drive/Sheets.

- **Avance C1.779 (2026-11-16):** se cerró una ventana TOCTOU en uploadStudentDocument: después de adquirir ScriptLock se revalidan identidad/rol y ámbito del expediente con una nueva lectura de la hoja antes de revisar duplicados o escribir. El acceso revocado o la identidad cambiada entre la validación inicial y el lock no puede crear archivo ni fila. Se amplió academic-student-document-private-storage.test.js con ambos escenarios negativos.
- **Verificación C1.779:** GitHub Actions Accounting Import Preflight Contract run 43787956996 SUCCESS, 39/39 pasos, Node.js 24.22.2; incluye contrato SHA-256/deduplicación Academic y User. Department Scope run 43787956927 continúa FAIL por resolveEmployeeDepartmentId_ ausente en backend/accounting-service/Code.gs; no está relacionado con este cambio y no se ocultó. TASK-134 continúa En ejecución.
- **Cierre C3.024:** SHA-256 calculado sobre bytes originales antes de crear el archivo; HashSHA256 aditivo; detección de duplicados actuales e históricos; política institucional de rechazo o referencia al mismo DriveFileId; verificación fail-closed antes de entregar/restaurar y conciliación periódica. USER conserva hash en InventarioDocumentalLegado; ACCOUNTING conserva hash del XLSX ligado a previewHash y AuditoriaMigracionesArchivos, sin crear repositorio físico contable.
- **Corrección de revisión C3.024:** reconcileDocumentStorageIntegrity usa el DriveFileId real y verifica SHA-256; separa archivos ausentes, hashes discrepantes y documentos legados sin hash.
- **Verificación C3.024:** Developer Service Registry run 47142136515 SUCCESS — 1,167/1,167 pruebas Node PASS, 12/12 node --check y git diff --check PASS, Node.js 24.22.2. Critical Data Operations Contracts run 47141897181 SUCCESS — 49/49 contratos PASS. Node CLI local NOT RUN; ejecución remota CI.
- **Beta pendiente:** BETA-FUNC-163 para Apps Script/Drive/Sheets reales; no se declara prueba real ni despliegue beta.
- **HEAD funcional/CI:** 0a0de227ffcb4da7d8d173270a04f2560821cf38. Rama base NG_beta_0.0.0.1 verificada sin cambios.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5897-5928; clave TASK-135; asignación única: Secretaria -->

---

<!-- ID: TASK-135 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-006.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-135] [P0] Implementación de custodia protegida de originales y trazabilidad documental
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** H5 y H7.
- **Severidad/Prioridad:** CRÍTICO / P0.
- **Objetivo:** impedir que una carga fallida deje archivos huérfanos o destruya la referencia histórica.
- **Archivos/módulos:** backend/academic-service/Code.gs, uploadStudentDocument, HistorialVersionesDocumentos y DriveApp.
- **Dependencias:** TASK-134/TASK-144 para hashes; TASK-118 para IDs; operación compensatoria Drive/Sheets.
- **Alcance:** persistir y verificar el historial antes de sustituir la referencia vigente; compensar/eliminar o poner en cuarentena el archivo físico si falla la escritura tabular; registrar estado de operación y permitir reconciliación.
- **Criterios de aceptación:** fallo de Drive no crea fila; fallo de Sheets tras crear Drive no deja archivo huérfano sin registro de compensación; fallo al guardar versión histórica impide sobrescribir la vigente; cada versión conserva su propio ID, archivo, fecha, usuario y hash.
- **Estado:** Pendiente (ampliación de TASK-135).
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 4 (Custodia de evidencia original y trazabilidad forense)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`uploadStudentDocument`, `restoreDocumentVersion`)
  - `backend/accounting-service/Code.gs`
  - Google Drive institucional (`Drive/DocumentosOriginales/[Departamento]/[AnoLectivo]/`)
- **Subcapacidades Relacionadas:** 3.10, 3.12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.10) y Matriz CAR-F39-10.
- **Problema Detectado y Riesgos:**
  Los archivos originales se almacenan en Drive sin garantías criptográficas de inmutabilidad. Si una plantilla es editada o un documento es convertido a formulario, existe el riesgo de sobrescribir el archivo histórico que sirvió de base, privando a la institución de respaldo probatorio ante reclamos legales o auditorías.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Separación conceptual y estructura de custodia:*
     - Separar estrictamente: archivo original, copia de trabajo, documento procesado, registro estructurado extraído y plantilla/formulario derivado.
     - Conservar el archivo original sin alteraciones durante todos los procesos de extracción, OCR y conversión.
     - Almacenar los originales en carpetas institucionales protegidas con permisos de solo lectura para operadores.
  2. *Trazabilidad de metadatos y retención:*
     - Registrar por documento: identificador documental, hash SHA-256, nombre original, ruta de procedencia, fecha/hora ISO, usuario responsable, departamento, operación de importación y expedientes relacionados.
     - Registrar toda acción de consulta, descarga, modificación de metadatos o restauración.
     - Impedir la eliminación accidental de documentos originales custodiados por usuarios sin autorización directiva.
     - Alertar de inmediato si un archivo original desaparece o no coincide con su hash registrado.
- **Criterios de Aceptación:**
  - [ ] La conversión de un documento tradicional a formulario o plantilla no modifica el archivo original.
  - [ ] Restaurar una versión previa no altera el registro de procedencia ni la custodia del original.
  - [ ] Sustituir un archivo en Drive es detectado automáticamente mediante comprobación criptográfica.
  - [ ] Los usuarios sin permisos especiales no pueden eliminar archivos originales protegidos.
  - [ ] Es posible rastrear cualquier registro estructurado o formulario hasta su archivo original en Drive.
- **Dependencias:** F39-Task04.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5929-5960; clave TASK-136; asignación única: Secretaria -->

---

<!-- ID: TASK-136 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-136] [P0] Implementación de importación masiva de documentos mediante ZIP y carpetas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 5 (Procesamiento por lotes y colecciones documentales)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`processCompressedDocumentBatch`)
  - `js/teacher.js`, `js/secretary.js`
  - Google Drive institucional
- **Subcapacidades Relacionadas:** 3.2, 4.2.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.2), Matriz CAR-F39-02 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma permite importar archivos individuales y lotes tabulares, pero no dispone de un mecanismo completo para importar colecciones masivas de documentos tradicionales. Cargar cientos de expedientes uno por uno consume semanas de trabajo manual y propicia omisiones.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Descompresión y análisis de paquetes ZIP:*
     - Incorporar importación de archivos ZIP conteniendo múltiples documentos (PDF, DOCX, XLSX, imágenes), conservando la estructura de carpetas como metadatos de clasificación.
     - Identificar automáticamente nombre, extensión, tipo MIME real, tamaño, carpeta de procedencia y patrones de nombres con identificadores institucionales (ej. `[DNI]_[TipoDoc].pdf`).
  2. *Flujo controlado por etapas:*
     - Recepción del paquete -> Descompresión y enumeración -> Inspección preliminar -> Detección de duplicados SHA-256 -> Clasificación/asignación de destinos -> Validación estructural -> Confirmación con vista previa -> Almacenamiento en Drive -> Reporte final.
     - Permitir reglas de asignación automática por prefijo o carpeta y correcciones manuales antes de confirmar.
     - Procesar cada archivo de forma aislada: el fallo de un archivo no debe interrumpir el procesamiento de los demás.
     - Reanudación de lotes interrumpidos sin reprocesar documentos ya confirmados.
     - Límites configurables de tamaño y cantidad de archivos para no agotar la memoria ni los tiempos de ejecución de Google Apps Script.
- **Criterios de Aceptación:**
  - [ ] Importar un ZIP con múltiples formatos y preservar su estructura original de carpetas en metadatos.
  - [ ] Detección automática de códigos de estudiantes o empleados en el nombre de los archivos.
  - [ ] Rechazar archivos dañados o peligrosos sin detener el procesamiento del resto del lote.
  - [ ] Reanudar un lote interrumpido procesa únicamente los archivos pendientes sin duplicar los confirmados.
  - [ ] Generar un reporte consolidado con resultados individuales por archivo (exitoso, duplicado, rechazado, pendiente).
- **Dependencias:** F39-Task01, F39-Task03, F39-Task04, F39-Task05.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5994-6024; clave TASK-138; asignación única: Secretaria -->

---

<!-- ID: TASK-138 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-138] [P0] Implementación de vinculación asistida de documentos históricos con expedientes actuales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 7 (Reconciliación de expedientes históricos con identidades actuales)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`linkHistoricalDocumentToStudent`, `getUnassignedHistoricalDocuments`)
  - `js/secretary.js`
  - Hoja de Cálculo: `DocumentosHistoricosPendientes`
- **Subcapacidades Relacionadas:** 3.5, 3.4.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.5), Matriz CAR-F39-05 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Documentos históricos de periodos anteriores (actas viejas, constancias de egresados) carecen de identificadores institucionales actuales o presentan variaciones de nombres/apellidos por matrimonios o traslados. Sin una bandeja asistida, estos documentos quedan huérfanos o se asignan erróneamente a alumnos homónimos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Detección de candidatos y niveles de coincidencia:*
     - Analizar metadatos y texto extraído para detectar posibles referencias a estudiantes, docentes o expedientes.
     - Clasificar coincidencias en: exacta por ID, exacta por nombre completo y fecha, probable por similitud, ambigua entre varios candidatos y sin coincidencia identificable.
     - Prohibir terminantemente la asignación automática en coincidencias ambiguas o basadas únicamente en nombres.
  2. *Bandeja de resolución y confirmación auditada:*
     - Auto-crear la hoja `DocumentosHistoricosPendientes` para documentos no asignados.
     - Proveer interfaz para que el funcionario de Secretaría/Archivo visualice el documento, compare los expedientes candidatos propuestos y confirme o descarte manualmente la asociación.
     - Conservar la identidad histórica original del documento sin modificar sus nombres antiguos para forzar coincidencias.
     - Auditar en bitácora el usuario responsable, fecha, documento, expediente vinculado y candidatos descartados.
- **Criterios de Aceptación:**
  - [ ] Identifica y sugiere candidatos para documentos históricos con variaciones de nombres o sin código oficial.
  - [ ] Evita asignaciones automáticas dudosas requiriendo confirmación humana auditada.
  - [ ] Conserva los datos históricos originales en el documento digitalizado.
  - [ ] Permite corregir o revertir una asociación errónea sin eliminar el archivo original.
- **Dependencias:** F39-Task01, F39-Task03, F39-Task05.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6025-6065; clave TASK-139; asignación única: Secretaria -->

---

<!-- ID: TASK-139 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [x] [TASK-139] [P0] Completar el control granular de permisos por operación documental (F40-21)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 1 (Matriz base de autorización por operación)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`ROLE_PERMISSIONS`, `validateRolePermission`)
  - `backend/accounting-service/Code.gs` (`ROLE_PERMISSIONS`, `validateRolePermission`)
  - `backend/user-service/Code.gs` (`ROLE_PERMISSIONS`, `savePermissionMatrix`, `getPermissionMatrix`)
