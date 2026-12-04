### [TASK-143] [F40-Task05] [P0] Auditar y remediar los permisos públicos preexistentes en Google Drive (F40-22)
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
- **Dependencias:** F40-Task04.
- **Estado:** [ ] Pendiente

---
---
### [TASK-144] [F40-Task06] [P0] Implementar integridad criptográfica SHA-256 para archivos y versiones (F40-02)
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
- **Dependencias:** F40-Task04.
- **Estado:** [ ] Pendiente

---
---
### [TASK-145] [F40-Task07] [P0] Completar la procedencia documental y el registro de responsables (F40-13)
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
  - [ ] Nuevas versiones registran origen y responsable propios sin alterar los anteriores.
  - [ ] Consultar el documento expone la cadena completa diferenciando autor, cargador y aprobador.
- **Dependencias:** F40-Task06.
- **Estado:** [ ] Pendiente

---
---
### [TASK-146] [F40-Task08] [P0] Implementar bitácora forense de consultas, accesos y descargas (F40-05)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 8 (Auditoría forense y trazabilidad de eventos)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`getSecureDocumentStream`, `getStudentDocuments`)
  - `backend/accounting-service/Code.gs` (`getEmployeeDocuments`, `getIssuedSchoolDocuments`)
  - `backend/user-service/Code.gs` (`logStructuredEvent`)
  - Hoja de Cálculo: `LogsSistema`
- **Subcapacidades Relacionadas:** F40-05, F40-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-14), D (E2E-02) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El historial registra sustituciones pero carece de trazabilidad de consultas, vistas previas, descargas e intentos de acceso denegados. Las descargas directas quedan fuera del radar de seguridad institucional.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Esquema estructurado de eventos forenses:*
     - Campos obligatorios: ID de evento, Usuario y rol, Documento y versión, Tipo de operación, Fecha y hora ISO, Resultado (SUCCESS/FAILED), Motivo de denegación, Canal de acceso, IP del cliente, ID de sesión/correlación (sin almacenar credenciales ni tokens).
  2. *Catálogo de eventos estandarizados:*
     - Registrar: `DOCUMENT_VIEWED`, `DOCUMENT_DOWNLOADED`, `DOCUMENT_PREVIEWED`, `DOCUMENT_VERSION_RESTORED`, `DOCUMENT_ACCESS_DENIED`, `DOCUMENT_PERMISSION_CHANGED`, `DOCUMENT_SIGNATURE_REGISTERED`, `DOCUMENT_INTEGRITY_FAILED`.
     - Registrar intentos denegados, incluidos aquellos realizados mediante manipulación de IDs.
     - Permitir búsquedas por usuario, documento, categoría, operación, resultado y fecha.
     - Proteger la bitácora contra modificaciones desde perfiles operativos ordinarios.
     - Excluir contraseñas, secretos o contenido completo de archivos en los registros.
- **Criterios de Aceptación:**
  - [ ] Visualizar un documento genera el evento `DOCUMENT_VIEWED`.
  - [ ] Descargar un documento genera el evento `DOCUMENT_DOWNLOADED`.
  - [ ] Accesos denegados por falta de permisos o manipulación de IDs generan `DOCUMENT_ACCESS_DENIED` con severidad `WARN`.
  - [ ] Restaurar versiones registra usuario, versión de origen y resultado.
  - [ ] Los eventos son ordenados y filtrables sin exponer datos sensibles.
  - [ ] Usuarios operativos no pueden alterar ni borrar eventos de la bitácora.
- **Dependencias:** F40-Task04, F40-Task03, F40-Task07.
- **Estado:** [ ] Pendiente

---
---
### [TASK-147] [F40-Task09] [P0] Incorporar un rol independiente de auditoría de solo lectura (F40-03)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 9 (Segregación de funciones y fiscalización institucional)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`ROLE_PERMISSIONS`)
  - `backend/accounting-service/Code.gs` (`ROLE_PERMISSIONS`)
  - `backend/user-service/Code.gs` (`ROLE_PERMISSIONS`, `getAuditReport`)
  - `backend/developer-service/Code.gs` (`ROLE_PERMISSIONS`)
- **Subcapacidades Relacionadas:** F40-01, F40-17.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-17), D (E2E-06) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe un rol de auditoría aislado. Consultar bitácoras exige roles con facultades administrativas, de edición o aprobación, violando la separación de funciones y permitiendo que quien audita pueda modificar los registros que examina.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Definición de rol formal en microservicios:*
     - Incorporar el rol `Auditor` en `ROLE_PERMISSIONS` de todos los microservicios.
     - Facultades autorizadas: Metadatos documentales, Historial de versiones, Historial de operaciones, Registros de accesos y descargas, Estado de integridad, Relaciones entre documentos, Políticas de conservación, Firmas y aprobaciones, Reportes de auditoría.
  2. *Separación estricta y prohibición de modificaciones:*
     - Separar consulta de metadatos de la descarga de binarios.
     - Denegar terminantemente: Subir o sustituir documentos, Editar metadatos, Aprobar o rechazar documentos, Firmar documentos, Eliminar o restaurar archivos, Cambiar permisos, Modificar políticas, Alterar registros de auditoría.
     - Alcance configurable: Institucional, Por departamento, Por expediente, Por periodo, Por categoría documental.
     - Registrar consultas y exportaciones de auditores. La revocación del rol no altera los registros históricos generados.
- **Criterios de Aceptación:**
  - [ ] El rol `Auditor` consulta registros y metadatos dentro de su departamento asignado.
  - [ ] Consultas fuera de su departamento son denegadas.
  - [ ] Intentar editar, aprobar, firmar, sustituir o eliminar documentos con rol `Auditor` devuelve denegación de acceso.
  - [ ] Intentar cambiar permisos o invocar mutaciones backend resulta en rechazo inmediato.
  - [ ] El rol `Auditor` no hereda facultades de Administrador o Director.
  - [ ] Las exportaciones realizadas quedan registradas en la bitácora.
- **Dependencias:** F40-Task01, F40-Task08.
- **Estado:** [ ] Pendiente

---
---
### [TASK-148] [F40-Task10] [P0] Vincular criptográficamente firmas, aprobaciones y documentos finales (F40-04)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 10 (No repudio y validación de versiones aprobadas)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`)
  - `backend/accounting-service/Code.gs` (`generateSchoolDocument`)
  - Hoja de Cálculo: `FirmasConformidades`
- **Subcapacidades Relacionadas:** F40-07, F40-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-08), D (E2E-03) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El registro de firmas usa un token pseudoaleatorio `VERIF-` (`Math.random()`) desconectado del contenido binario del documento. Alterar el archivo con posterioridad a la aprobación no invalida la firma, vulnerando el no repudio.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Sellado criptográfico y HMAC:*
     - Vincular la firma a: ID de documento, ID de versión, SHA-256 del binario exacto, Identidad del firmante, Fecha/hora ISO, Tipo de aceptación, Contexto de aprobación, Estado de validez.
     - Sustituir el token aleatorio por un identificador seguro HMAC-SHA256 (`Utilities.computeHmacSha256Signature`).
     - Separar conceptualmente: Aceptación interna del usuario, Firma electrónica institucional, Firma electrónica avanzada/certificada externa.
  2. *Bloqueo de versión y versiones correctivas:*
     - Si el documento se modifica tras ser firmado, conservar la versión firmada intacta y registrar la nueva como documento correctivo derivado.
     - Permitir verificar la firma contra el hash del documento y el historial de eventos.
     - Mantener el CUV ampliándolo para verificar la integridad del archivo emitido.
- **Criterios de Aceptación:**
  - [ ] Registrar firma almacena el hash SHA-256 de la versión exacta firmada.
  - [ ] Verificar documento original confirma la validez de la firma.
  - [ ] Alterar el binario provoca que la verificación de firma falle de inmediato.
  - [ ] Sustituir directamente el archivo firmado mediante operaciones ordinarias queda bloqueado.
  - [ ] Crear versiones correctivas preserva la versión firmada original y registra la nueva relación.
  - [ ] El sistema no atribuye validez de firma avanzada certificada si solo representa conformidad interna.
- **Dependencias:** F40-Task06, F40-Task08.
- **Estado:** [ ] Pendiente

---
---
### [TASK-149] [F40-Task11] [P0] Implementar el motor de conservación, archivo y bloqueo legal (F40-06)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
