     - Centralizar la entrega mediante streaming seguro validando: sesión activa, permisos sobre el documento específico, ámbito/expediente/departamento, ausencia de bloqueos o revocaciones, y registro previo de la operación.
     - Diferenciar permisos de consulta, vista previa y descarga; la consulta de metadatos no debe conceder acceso al binario.
     - Evitar que las respuestas devuelvan enlaces directos permanentes de Google Drive.
  3. *Tokens temporales efímeros:*
     - Generar tokens de corta duración vinculados a documento, versión, usuario y operación. Validación estricta en servidor.
     - Invalidar tokens al expirar, revocar permiso, cerrar acceso o cambiar el estado de seguridad del archivo.
     - Proteger contra rutas alternativas, miniaturas o enlaces en caché.
     - Mantener acceso público exclusivamente para documentos declarados formalmente como tales; la emisión de CUV no convierte automáticamente el archivo original en público.
- **Criterios de Aceptación:**
  - [ ] Subir un contrato laboral y un comprobante de pago: ambos quedan privados en Drive.
  - [ ] Abrir sus URLs directas desde una sesión anónima: el acceso es denegado.
  - [x] Intentar consultar el documento con un usuario sin permisos: la solicitud es denegada por contratos de autorización/ámbito.
  - [x] Intentar descargarlo con un usuario que solo tiene permiso de consulta de metadatos: la descarga es denegada por contrato.
  - [x] Revocar el permiso de un usuario y reutilizar su enlace/token: el acceso es denegado y el token queda consumido.
  - [x] Reutilizar un token vencido, revocado o asociado a otra versión: el servidor rechaza la solicitud.
  - [x] Ningún proceso de carga privado vuelve a establecer `ANYONE_WITH_LINK` (contratos de código; validación real en beta).
- **Dependencias:** F40-Task01, F40-Task03.
- **Estado:** Completada en código/CI; BETA-FUNC-165 pendiente.
- **Avance C1.780 (2026-11-16):** Academic ya separa PREVIEW y DOWNLOAD con permisos RBAC, tokens HMAC de un solo uso vinculados a operación/documento/versión/usuario y auditoría diferenciada; la UI muestra botones Ver y Descargar. Accounting getEmployeeDocuments deja de devolver archivoUrl y solo informa tieneArchivo, con verificación de privacidad Drive. No se localizaron uploadEmployeeDocument ni uploadPaymentVoucher ni un proxy binario Accounting en el servicio actual; no se inventó una ruta. La carga/entrega laboral autenticada y beta real permanecen pendientes.
- **Verificación C1.780:** Accounting Import Preflight run 43788968649 SUCCESS (Node 24.22.2); Department Reference Consumers run 43789068286 SUCCESS. Department Scope run 43789068303 conserva FAIL independiente porque falta resolveEmployeeDepartmentId_ en ACCOUNTING. BETA-FUNC-110 describe la validación aislada pendiente.



- **Avance C1.782 (2026-11-16):** Academic distingue PREVIEW y DOWNLOAD en el permiso RBAC, claims HMAC y consumo del proxy; un token PREVIEW no se puede usar para descargar, los tokens siguen siendo de un uso y la auditoría distingue vista previa/descarga. UI Secretaría ofrece Ver y Descargar por separado. Pruebas cubren denegación de PREVIEW, operación inválida, replay y escalamiento entre operaciones.
- **Verificación C1.782:** Accounting Import Preflight run 43791013454 SUCCESS con Node.js 24.22.2; Department Scope run 43791013489 FAIL por resolveEmployeeDepartmentId_ no definido en backend/accounting-service/Code.gs. El flujo binario laboral contable y las pruebas beta reales siguen pendientes; no se inventó un repositorio documental.
- **Cierre C3.026:** se registraron y despacharon las rutas createStudentDocumentAccessToken/getSecureDocumentStream; token HMAC de 60 s, una sola utilización, vinculación a sesión/rol/expediente/documento/versión/archivo/hash/operación, revalidación bajo ScriptLock y verificación SHA-256 previa al binario. getStudentDocumentFile directo responde SECURE_DOCUMENT_STREAM_REQUIRED. Se retiraron archivoUrl/driveFileId de la respuesta de carga laboral y las UIs Secretaría/Docentes usan el proxy.
- **Evidencia CI:** run 47219687848 SUCCESS (134/134 pruebas agrupadas, 13/13 node --check, diff-check PASS); run 47219687845 SUCCESS (1,205/1,205 Node, 12/12 node --check, diff-check PASS).
- **Pendiente beta real:** los dos primeros criterios (privacidad real en Drive y acceso anónimo a URLs directas) no se declaran ejecutados. BETA-FUNC-165 recoge esas pruebas, junto con revocación/expiración en deployments reales. El rol Auditor no se habilita por esta tarea.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6176-6207; clave TASK-143; asignación única: Secretaria -->

---

<!-- ID: TASK-143 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-143] [P0] Auditar y remediar los permisos públicos preexistentes en Google Drive (F40-22)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 5 (Saneamiento de almacenamiento histórico)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`remediateLegacyPublicDrivePermissions`)
  - Google Drive institucional (`DriveApp`)
  - Hoja de Cálculo: `ReporteRemediacionPermisosDrive`
- **Subcapacidades Relacionadas:** F40-13, F40-22.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-13), D (E2E-02) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Eliminar la asignación de enlaces públicos en nuevas cargas no resuelve la exposición de los archivos que ya fueron compartidos históricamente con `ANYONE_WITH_LINK`, los cuales permanecen accesibles en internet si se conoce el identificador.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Inventario exhaustivo de permisos en Drive:*
     - Barrer carpetas documentales institucionales e identificar permisos generales públicos y permisos heredados.
     - Identificar archivos compartidos con usuarios o grupos desvinculados de la institución.
     - Diferenciar documentos expresamente públicos de aquellos que deben ser privados.
  2. *Reporte de auditoría y revocación automática:*
     - Generar reporte en `ReporteRemediacionPermisosDrive`: Archivo, Categoría, Registro relacionado, Tipo de permiso, Origen del permiso, Fecha de detección, Nivel de riesgo.
     - Ejecutar revocación masiva de permisos públicos no autorizados, verificando el resultado real consultando nuevamente los permisos efectivos del archivo.
     - Detectar permisos heredados desde carpetas superiores y resolverlos en el nivel donde se originan.
     - Permitir revisión manual de casos ambiguos antes de modificar permisos.
- **Criterios de Aceptación:**
  - [ ] Inventaría y clasifica con precisión archivos de prueba públicos vs restringidos.
  - [ ] Identifica permisos públicos heredados desde carpetas padre señalando su origen.
  - [ ] Revoca el permiso público no autorizado y confirma que el archivo deja de ser accesible anónimamente.
  - [ ] Los archivos catalogados formalmente como públicos institucionales no se modifican.
  - [ ] Se conserva la evidencia documental completa de la detección y remediación.
- **Dependencias:** TASK-296, AUD-NG-158/TASK-502, AUD-NG-127, F31-Task09, F34-Task04 y F39-Task02 (prerrequisitos F40-Task01).
- **Estado:** [ ] Pendiente

- **Resolución C1.770:** se sustituyó la dependencia circular F40-Task04 por los prerrequisitos de F40-Task01 (TASK-296, AUD-NG-158/TASK-502, AUD-NG-127, F31-Task09, F34-Task04 y F39-Task02), según la auditoría Fase 40.
<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6208-6240; clave TASK-144; asignación única: Secretaria -->

---

<!-- ID: TASK-144 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [x] [TASK-144] [P0] Implementar integridad criptográfica SHA-256 para archivos y versiones (F40-02)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 6 (Integridad criptográfica y detección de alteraciones)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`uploadStudentDocument`, `verifyDocumentIntegritySha256`)
  - `backend/accounting-service/Code.gs` (`uploadEmployeeDocument`, `generateSchoolDocument`)
  - Hojas de Cálculo: `DocumentosEstudiante`, `DocumentosLaborales`, `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F40-09, F40-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-09) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los archivos subidos carecen de una huella SHA-256 persistida y verificable. El mecanismo `computeSimpleHash` usado en respaldos emplea DJB2, vulnerable a colisiones e inadecuado para probar inalterabilidad. Sustituciones directas en Drive pasan desapercibidas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Cálculo y persistencia de hash SHA-256:*
     - Calcular SHA-256 del contenido binario real al incorporar cualquier documento (`Utilities.computeDigest`).
     - Registrar el hash junto con: ID de documento, ID de versión, ID de archivo físico en Drive, tamaño en bytes, tipo MIME validado, fecha de incorporación, usuario o proceso responsable.
     - Calcular una huella independiente para cada versión; una versión nueva nunca debe sobrescribir la huella histórica.
  2. *Verificación obligatoria en puntos de control:*
     - Verificar hash: antes de entregar por streaming, al restaurar versiones, al verificar firmas/aprobaciones, al comprobar respaldos y en conciliaciones periódicas.
     - Si el hash no coincide, bloquear la entrega y generar evento de integridad comprometida.
     - Permitir consulta de integridad sin facultades para alterar el hash. La edición de metadatos ordinarios no debe reemplazar el hash.
     - Para históricos sin hash, permitir migración controlada identificando el hash como calculado retrospectivamente.
- **Criterios de Aceptación:**
  - [ ] Subir un archivo de prueba genera y almacena su huella SHA-256.
  - [ ] Descargarlo mediante streaming verifica y confirma la coincidencia del hash.
  - [ ] Modificar una copia en Drive sin actualizar el hash registrado hace fallar la verificación y bloquea la entrega.
  - [ ] Subir una nueva versión genera una huella nueva preservando la huella histórica previa.
  - [ ] Restaurar una versión comprueba su hash antes de declararla vigente.
  - [ ] Se descarta totalmente DJB2 para fines de integridad criptográfica.
- **Dependencias:** F34-Task04, F39-Task02, F29-Task11/15 y F27-Task03 (prerrequisitos F40-Task02).
- **Estado:** [x] Completada en código/CI; integración real Apps Script/Drive/Sheets pendiente beta.

- **Resolución C1.770:** se sustituyó la dependencia circular F40-Task04 por los prerrequisitos de F40-Task02 (F34-Task04, F39-Task02, F29-Task11/15 y F27-Task03), según la auditoría Fase 40.
- **Triage C3.024:** F34-Task04 y F39-Task02 satisfechas. F29-Task11/15 son condicionales para migración masiva/bitácora de incidencias; F27-Task03 (TASK-151/152) es condicional para manifiesto binario y restauración de respaldos. Se inicia el subflujo independiente de documentos laborales/escolares (carga, hash, consulta/streaming y verificación), sin declarar terminada la integración de backups ni migraciones.

- **Cierre C3.025:** carga laboral y emisión escolar almacenan SHA-256 independiente por versión y sus metadatos técnicos; descarga laboral y verificación/descarga CUV comprueban los bytes reales y bloquean hash ausente, discrepancia, archivo público o alteración. La identidad se revalida bajo ScriptLock en emisión y verificación CUV. La restauración académica existente ya verifica el hash antes de cambiar la versión vigente.
- **Evidencia CI:** run 47214154678 SUCCESS (80/80 + 14/14 + 11/11 contratos, sintaxis y diff-check PASS); run 47214154703 SUCCESS (1,185/1,185 Node PASS, 16/16 node --check, diff-check PASS), Node.js 24.22.3.
- **Límites:** BETA-FUNC-164 pendiente para Apps Script/Drive/Sheets reales. No se cierra backup/restauración binaria (TASK-151/152), migración masiva/bitácora (F29-Task11/15) ni firma criptográfica (TASK-148).

- **Ajuste de cierre posterior a C3.025 (2026-12-03):** se incorporó el despacho real de los endpoints escolares y laborales; se completó el catálogo central con configureSchoolDocumentTemplate, generateSchoolDocument, getSchoolDocumentFile, migrateLegacyAccountingDocumentHash y verifySchoolDocumentByCUV; cada operación escolar exige su permiso específico y revalida identidad/permisos bajo ScriptLock. Los fixtures de alcance reflejan el autorizador y conservan las pruebas de denegación/timeout.
- **Evidencia CI consolidada:** run 47217862386 SUCCESS (109/109 contratos, 10/10 node --check y diff-check PASS); run 47217862379 SUCCESS (1,189/1,189 Node, 12/12 node --check y diff-check PASS). HEAD funcional/CI: 11e33219ea600b28576b800c09272f39e5c94905.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6241-6272; clave TASK-145; asignación única: Secretaria -->

---

<!-- ID: TASK-145 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-145] [P0] Completar la procedencia documental y el registro de responsables (F40-13)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 7 (Cadena de custodia y metadatos de origen)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`uploadStudentDocument`, `restoreDocumentVersion`)
  - `backend/accounting-service/Code.gs` (`uploadEmployeeDocument`, `generateSchoolDocument`)
  - Hojas de Cálculo: `DocumentosEstudiante`, `DocumentosLaborales`, `RegistroProcedenciaDocumental`
- **Subcapacidades Relacionadas:** F40-04, F40-13.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-04) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los registros identifican al usuario y fecha de subida, pero no conservan de forma uniforme el canal de origen ni suficiente metadata técnica para reconstruir la cadena de custodia de cómo llegó el documento a la institución.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Registro estructurado de canales de procedencia:*
     - Canales reconocidos: Carga manual, Formulario institucional, Portal del estudiante/tutor, Importación masiva, Generación automática, Integración externa, Migración de archivos históricos.
     - Registrar usuario responsable o identidad de proceso automático, fecha/hora ISO, servicio de origen y referencia de operación.
     - Asociar con expediente, solicitud o trámite institucional.
  2. *Segregación de roles de intervención:*
     - Diferenciar: Autor/emisor original, Persona que realizó la carga, Persona que revisó el documento, Persona que aprobó o rechazó, Responsable de su custodia física o digital.
     - Mantener procedencia independiente por versión al reemplazar o restaurar.
     - En documentos migrados, registrar la fuente original conocida sin presentar la fecha de migración como fecha de creación original.
     - Permitir consultar la cadena de procedencia desde el detalle del documento y del expediente.
- **Criterios de Aceptación:**
  - [ ] Cargas manuales registran canal y usuario de carga específico.
  - [ ] Documentos generados identifican el proceso automático y plantilla empleada.
  - [ ] Documentos migrados se marcan como históricos conservando su procedencia original.
