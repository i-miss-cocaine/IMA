     - Rechazar: ejecutables renombrados como documentos (`.exe`, `.sh`, `.bat`), archivos con extensión y contenido incompatibles, archivos corruptos o incompletos, archivos vacíos (0 bytes), formatos no autorizados y archivos que excedan los límites establecidos configurables (ej. 10 MB).
     - Evitar que se acepten archivos con contenido activo o potencialmente peligroso cuando el formato o el contexto no lo requieran.
     - Incorporar análisis antimalware mediante un mecanismo o servicio compatible cuando esté disponible.
     - Registrar el resultado de la validación y el motivo específico de rechazo para orientar al usuario.
     - Ejecutar la validación en el servidor antes de guardar definitivamente el archivo en Google Drive; un archivo rechazado no debe generar registros documentales incompletos ni asociarse a expedientes.
     - Mantener el nombre original como metadato, sin utilizarlo como prueba del formato real.
- **Criterios de Aceptación:**
  - [ ] Un ejecutable renombrado como PDF es rechazado inmediatamente por discrepancia binaria.
  - [ ] Un archivo con MIME falso es identificado y catalogado por su contenido real.
  - [ ] Un PDF válido puede cargarse y abrirse correctamente en el visor.
  - [ ] Un PDF corrupto o truncado es rechazado con mensaje descriptivo.
  - [ ] Una imagen válida es aceptada únicamente si corresponde a un formato permitido.
  - [ ] Los archivos demasiado grandes son rechazados antes de su almacenamiento definitivo en Drive.
  - [ ] Los errores de validación no generan registros documentales incompletos en las hojas.
  - [ ] La validación se aplica a todos los módulos que permiten adjuntar documentos.
  - [ ] Se conserva la trazabilidad del archivo y del resultado de su validación.
- **Estado:** [ ] Pendiente

---
---
### [TASK-039] [X] [F22-Task02] Hash SHA-256 y vinculación criptográfica de las firmas con los documentos
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-15), Sección G (Defecto 2) y Plan de Trabajo TAREA 22-02
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Integridad documental matemática, valor probatorio inalterable y no repudio)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`generateSchoolDocument`, `verifySchoolDocumentByCUV`)
  - `backend/user-service/Code.gs` (`registerDocumentSignature`)
  - `DocumentosEscolaresEmitidos`
  - `FirmasConformidades`
- **Dependencias Expuestas:** Generación documental, almacenamiento de Drive, registros de firmas, control de versiones y certificados de finalización.
- **Descripción del Alcance:**
  El sistema registra una conformidad digital mediante un token, una fecha y una dirección IP, pero no demuestra criptográficamente que el archivo firmado sea exactamente el mismo que existía al momento de la aceptación.
  Requerimientos Funcionales Detallados:
  1. Huella criptográfica SHA-256 sobre bytes definitivos:
     - Calcular una huella criptográfica SHA-256 del documento definitivo que será aceptado o firmado:
       `hashSHA256 = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, documentBytes)`
       `hashHex = bytesToHex(hashSHA256)`
     - Calcular el hash sobre los bytes del archivo PDF definitivo, no únicamente sobre el HTML de la plantilla o los datos JSON utilizados para generarlo.
     - Asociar la huella al registro de firma y al documento correspondiente en `FirmasConformidades` y `DocumentosEscolaresEmitidos`.
  2. Metadatos de la vinculación criptográfica:
     - Registrar: identificador del documento, identificador de la solicitud de firma, hash SHA-256, versión del documento, identidad del firmante, rol del firmante, fecha y hora de aceptación, método de autenticación utilizado e identificador de la transacción.
     - Diferenciar entre: Hash del documento antes de la firma, Hash del documento final firmado y Hash de los anexos o evidencias (cuando corresponda).
  3. Verificación de inmutabilidad:
     - Impedir que una modificación posterior del documento se presente como parte de la misma firma.
     - Permitir verificar la integridad de un documento comparando su hash actual con el hash registrado al momento de la firma.
     - Si el documento cambia, generar una nueva versión y solicitar nuevamente las firmas que correspondan; una nueva versión nunca hereda las firmas anteriores.
     - Vincular cada firma con una versión concreta e inmutable del documento.
- **Criterios de Aceptación:**
  - [ ] Cada documento firmado tiene un hash SHA-256 asociado y persistido en la base de datos.
  - [ ] El hash corresponde al archivo PDF definitivo generado en Drive.
  - [ ] La verificación de un archivo sin modificaciones devuelve un resultado válido.
  - [ ] La modificación de un solo byte provoca que la verificación de integridad falle inmediatamente.
  - [ ] Una nueva versión del documento no hereda las firmas de una versión anterior.
  - [ ] Las firmas conservan su vínculo con el documento y versión originales.
  - [ ] El historial permite identificar cuándo se generó cada huella y a qué archivo corresponde.
- **Estado:** [ ] Pendiente

---
---
### [TASK-040] [X] [F22-Task03] Certificado de finalización y expediente probatorio de cada firma
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-19), Sección D y Plan de Trabajo TAREA 22-03
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Pista de auditoría probatoria, evidencia legal de consentimiento y estándar Certificate of Completion)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`, nueva función `generateSignatureAuditCertificate`)
  - `backend/accounting-service/Code.gs`
  - `FirmasConformidades`
  - `DocumentosEscolaresEmitidos`
- **Dependencias Expuestas:** `F22-Task02`, gestión de firmas, almacenamiento documental y trazabilidad.
- **Descripción del Alcance:**
  La plataforma conserva información básica de las conformidades, pero no genera un documento consolidado que permita revisar y verificar las evidencias de una transacción de firma para su validez legal ante terceros.
  Requerimientos Funcionales Detallados:
  1. Generador de Certificado de Finalización (Audit Trail):
     - Generar automáticamente un certificado de finalización asociado a cada proceso de firma completado, conteniendo:
       * Identificador único de la transacción.
       * Identificador y tipo de documento.
       * Nombre o descripción del documento.
       * Versión firmada.
       * Hash SHA-256 del archivo.
       * Relación completa de firmantes.
       * Nombre e identidad de cada firmante (según los datos verificados disponibles).
       * Rol con el que participó cada firmante.
       * Método de autenticación utilizado.
       * Fecha y hora exacta de cada aceptación (en formato UTC y Hora Oficial de Honduras GMT-6).
       * Orden en el que se realizaron las firmas.
       * Dirección IP y demás evidencias técnicas proporcionadas.
       * Resultado final del proceso.
       * Token o código de verificación (CUV).
       * Identificador del proveedor de firma (cuando se utilice uno externo).
  2. Preservación del expediente probatorio:
     - El certificado debe permitir distinguir claramente entre una conformidad electrónica simple y una firma avanzada respaldada por un proveedor acreditado.
     - Vincular el certificado al documento y al expediente correspondiente.
     - Conservar el certificado como archivo independiente y relacionarlo con el PDF firmado (o como hoja anexa final del PDF).
     - Evitar que el certificado pueda editarse o regenerarse con datos diferentes a los registrados originalmente.
     - Incorporar verificación de integridad del certificado y del documento al que hace referencia.
- **Criterios de Aceptación:**
  - [ ] Una transacción completada genera su certificado automáticamente.
  - [ ] El certificado identifica a todos los firmantes y sus respectivas actuaciones.
  - [ ] Los datos coinciden con el historial real de la transacción.
  - [ ] El certificado identifica el hash del documento firmado.
  - [ ] El certificado puede descargarse y consultarse desde el expediente escolar.
  - [ ] Una modificación del documento no altera retroactivamente el certificado.
  - [ ] Las transacciones canceladas, rechazadas o vencidas no se presentan como firmas completadas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-041] [X] [F22-Task04] Integración con firma electrónica avanzada y proveedores de certificación (Decreto 149-2013)
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección C (7), Sección E (F22-16) y Plan de Trabajo TAREA 22-04
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Cumplimiento normativo hondureño, contratos de matrícula vinculantes y convenios laborales docentes)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - Hoja `ConfiguracionFirmaAvanzada`
- **Dependencias Expuestas:** `F22-Task02`, `F22-Task03`, gestión documental, control de versiones, proveedores de certificación y revisión jurídica.
- **Descripción del Alcance:**
  La plataforma dispone de mecanismos de aceptación electrónica simple, pero no de una integración con un Prestador de Servicios de Certificación (PSC) que permita gestionar los casos que requieran firma electrónica avanzada bajo el marco legal de Honduras.
  Requerimientos Funcionales Detallados:
  1. Arquitectura de integración con proveedores de certificación:
     - Diseñar una arquitectura de integración con proveedores de firma electrónica y certificación compatibles con el marco normativo hondureño (Decreto Legislativo No. 149-2013 y Acuerdo Ejecutivo No. 41-2014).
     - Incorporar una capa de integración desacoplada del proveedor específico que permita configurar credenciales, endpoints, certificados y parámetros de cada proveedor de forma segura.
     - Permitir seleccionar el mecanismo de firma según la naturaleza del documento:
       * Aceptación electrónica simple.
       * Firma electrónica mediante proveedor externo.
       * Firma electrónica avanzada (con certificado X.509 v3 y sellado de tiempo cualificado), cuando corresponda.
  2. Gestión transaccional y validación:
     - Soportar: creación de solicitudes de firma, identificación y autenticación de firmantes, entrega del documento, recepción del resultado, recuperación del documento firmado, recepción y validación de certificados y consulta del estado de la transacción.
     - Verificar la autenticidad del resultado recibido y la integridad del documento.
     - Registrar el identificador de transacción proporcionado por el proveedor.
     - Gestionar fallos de comunicación, solicitudes pendientes, vencimientos, cancelaciones y reintentos sin generar firmas duplicadas.
     - No considerar una firma completada hasta recibir y verificar la confirmación correspondiente del proveedor.
  3. Consideraciones normativas hondureñas:
     - La plataforma no debe afirmar que una firma dibujada, un nombre escrito, un token o una casilla constituyen automáticamente una firma electrónica avanzada.
     - Los contratos de matrícula y laborales deben someterse a revisión jurídica para definir el mecanismo obligatorio.
- **Criterios de Aceptación:**
  - [ ] Los tipos de documentos pueden configurarse según el mecanismo de firma requerido.
  - [ ] Una solicitud externa puede crearse y consultarse.
  - [ ] La plataforma identifica correctamente los estados pendientes, completados, rechazados, cancelados y vencidos.
  - [ ] Un documento no se marca como firmado si el proveedor no confirma el resultado.
  - [ ] Se verifica la integridad del documento recibido.
  - [ ] Se conserva la evidencia de la transacción.
  - [ ] Los fallos de conexión no generan firmas duplicadas ni documentos inconsistentes.
  - [ ] La solución permite sustituir o incorporar otro proveedor sin reconstruir todo el módulo.
  - [ ] No se presentan como avanzadas las firmas que no cumplen los requisitos correspondientes.
- **Estado:** [ ] Pendiente

---

## TAREAS DE ALTA PRIORIDAD (P1 - EXPLORADOR DOCUMENTAL, MÚLTIPLES FIRMANTES, IMPRIMIBLES, LOTES Y COMPATIBILIDAD SACE)

---
---
### [TASK-042] [X] [F22-Task13] Suite de pruebas automatizadas y regresión integral de la Fase 22
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección G (P0), Sección F y Plan de Trabajo TAREA 22-13
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Aseguramiento continuo de emisión CUV, correlativos seguros, firmas, compatibilidad SACE y no regresión)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Todas las tareas de la Fase 22 (`F22-Task01` a `F22-Task12`), suites de pruebas del ecosistema institucional.
- **Descripción del Alcance:**
  Implementar la suite integral automatizada `runPhase22DocumentManagementAndSACERegressionSuite` que valide de manera continua la generación documental con CUV, concurrencia, validación binaria, hash criptográfico de firmas, explorador documental, flujos de aprobación y procesamiento exacto de cuadros oficiales SACE sin regresión de las fases anteriores.
  Requerimientos Funcionales Detallados:
  1. Batería de pruebas automatizadas:
     - Documentos y almacenamiento: generación de documentos, correlativos anuales, CUV único, concurrencia con `LockService`, versionado de plantillas v1.0/v1.1, validación binaria de archivos (Magic Bytes) y recuperación documental.
     - Formularios y trámites: creación de formularios con definición JSON, envío de solicitudes, adjuntos en Drive, revisión y aprobación de trámites, rechazo justificado, vencimientos y trazabilidad.
     - Firmas: aceptación simple, cálculo de hash SHA-256, verificación de integridad, certificado de finalización de firma, múltiples firmantes secuenciales/paralelos y detección de documentos modificados.
     - Explorador documental: búsqueda por CUV/correlativo, filtros combinados, previsualización y aislamiento RBAC/ABAC entre expedientes.
     - Cuadros SACE: reconocimiento de plantillas oficiales en repositorio, validación de asignatura/grado/sección, correspondencia estricta de alumnos sin ceros automáticos, conservación absoluta de fórmulas, estilos y áreas de impresión, y descarga automática.
  2. No regresión del ecosistema:
     - Verificar que las nuevas implementaciones no alteren registros de producción ni deterioren las 53 pruebas de regresión previas de las Fases 9, 10, 11, 15, 16, 17, 18, 19, 20 y 21.
- **Criterios de Aceptación:**
  - [ ] Las pruebas de generación CUV y correlativos se ejecutan correctamente garantizando unicidad.
  - [ ] Las pruebas de integridad criptográfica detectan documentos alterados.
  - [ ] Las pruebas de permisos detectan y bloquean accesos no autorizados a expedientes.
  - [ ] Las pruebas de flujos verifican todos los estados y transiciones válidas.
  - [ ] Las pruebas SACE verifican las celdas y notas de cada alumno preservando el formato original del libro Excel.
  - [ ] Las funcionalidades previamente verificadas mantienen su comportamiento y las 53 pruebas previas se mantienen aprobadas al 100%.
- **Estado:** [ ] Pendiente

---

## FASE 23 — MOTOR INSTITUCIONAL DE FLUJOS DE TRABAJO Y ARQUITECTURA DISTRIBUIDA MULTICUENTA
---
### [TASK-043] P0 — PRIORIDAD CRÍTICA

---
### [TASK-044] [X] [F23-Task01] [P0] [Motor de Workflows - Integridad Transaccional, Candados Atómicos y Autorización de Decisiones]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `js/api.js`
- **Dependencias Expuestas:** `SolicitudesTramites`, `RevisionesDecisionesTramite`, `FlujosAprobacion`, `LockService`.
- **Capacidades Relacionadas:** F23-002, F23-013, F23-014.
