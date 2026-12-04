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
- **Orden de Ejecución:** 11 (Ciclo de vida documental y retención WORM / Legal Hold)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`applyDocumentRetentionPolicies`, `setDocumentLegalHold`, `closeDocumentLifecycleStage`)
  - Hojas de Cálculo: `PoliticasRetencionDocumental`, `BloqueosLegalesDocumentos`, `DocumentosEstudiante`
- **Subcapacidades Relacionadas:** F40-11, F40-12, F40-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-11, F40-12) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existen reglas que definan cuánto tiempo debe conservarse cada categoría documental, cuándo debe pasar a archivo pasivo y qué documentos deben permanecer bloqueados ante investigaciones, arriesgando destrucción prematura de expedientes.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Políticas de retención configurables:*
     - Crear el modelo en `PoliticasRetencionDocumental`: Categoría y tipos de documentos afectados, Periodo de conservación en años/meses, Evento iniciador del cómputo (creación, cierre de expediente, egreso, fin de contrato), Fecha de inicio y vencimiento estimado, Destino final (conservación permanente, transferencia a archivo, revisión, disposición), Responsable y vigencia de la política.
  2. *Estados de ciclo de vida documental:*
     - Estados diferenciados: `Activo`, `Cerrado`, `En_Conservacion`, `En_Revision_Disposicion`, `Bloqueado_Legal`, `Elegible_Disposicion`, `Archivado_Permanente`, `Dispuesto`.
     - Cierre documental que impida modificaciones ordinarias cuando el documento pase a conservación.
  3. *Mecanismo de Legal Hold (Retención Legal):*
     - Asociar bloqueos a documentos o expedientes con motivo, responsable, fecha y autoridad ordenante.
     - Admitir múltiples bloqueos simultáneos; levantar uno no elimina los demás.
     - Impedir disposición mientras exista al menos un bloqueo activo.
     - Suspender el cómputo de conservación ante litigios o investigaciones.
     - Conservar metadatos de documentos dispuestos cuando la política lo exija.
     - Línea de tiempo completa de hitos de conservación. Plazos configurables por institución sin imposiciones arbitrarias.
- **Criterios de Aceptación:**
  - [ ] Políticas diferenciadas para documentos académicos, laborales, financieros e institucionales.
  - [ ] Cerrar un expediente inicia el cómputo de conservación según la política asociada.
  - [ ] Si se aplican dos bloqueos legales a un documento, retirar uno mantiene el bloqueo activo del otro.
  - [ ] Intentar disponer de un documento con retención legal activa es denegado terminantemente.
  - [ ] Vencer el plazo ordinario traslada el documento a estado de revisión sin destruirlo automáticamente.
  - [ ] Modificar una política conserva la versión histórica asociada a los documentos ya emitidos.
- **Dependencias:** F40-Task02, F40-Task07.
- **Estado:** [ ] Pendiente

---
---
### [TASK-150] [F40-Task12] [P0] Implementar doble autorización y disposición documental controlada (F40-07)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 12 (Flujo de cuatro ojos para eliminación y baja documental)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`requestDocumentDisposal`, `approveDocumentDisposal`, `executeDocumentDisposal`)
  - Hoja de Cálculo: `SolicitudesBajaDocumental`
- **Subcapacidades Relacionadas:** F40-12, F40-21.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-21) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existe doble aprobación para compras, pero no para la eliminación definitiva de documentos. Cambiar un estado lógico no constituye un flujo formal de autorización, exponiendo a la institución a destrucción de antecedentes por negligencia o acción unilateral.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Flujo de cuatro ojos para disposición:*
     - Separar etapas: Solicitud, Revisión, Doble Autorización y Ejecución.
     - Exigir dos autorizaciones independientes de roles autorizados (ej. Secretaría + Dirección).
     - Prohibir que el mismo usuario solicite y apruebe su propia petición.
  2. *Validaciones previas a la aceptación:*
     - Comprobar que el documento es elegible por política de retención, carece de bloqueos legales activos, no tiene investigaciones pendientes, no forma parte de expedientes obligatorios ni dependencias vigentes.
     - Exponer a los autorizadores: categoría, motivo, fechas, política, historial y dependencias.
     - Opciones: Aprobar, Rechazar o Devolver con observaciones.
     - Ejecución solo tras reunir todas las firmas requeridas.
     - Evidencia inmutable de disposición: ID, documento, versión, hash previo, fecha, responsables y resultado.
     - Diferenciar baja lógica, archivo pasivo, transferencia y destrucción física/digital.
     - Periodo de gracia configurable entre autorización final y ejecución física con opción de cancelación.
- **Criterios de Aceptación:**
  - [ ] Solicitar disposición crea una solicitud pendiente en la bandeja de trabajo.
  - [ ] La cuenta solicitante no puede aprobar su propia solicitud.
  - [ ] La primera aprobación mantiene la solicitud en estado de espera del segundo autorizador independiente.
  - [ ] Intentar disponer documentos con Legal Hold o plazo no vencido es denegado.
  - [ ] Rechazar una solicitud archiva el motivo sin ejecutar ninguna destrucción.
  - [ ] La ejecución final registra la evidencia completa sin borrar metadatos requeridos por ley.
- **Dependencias:** F40-Task11, F40-Task01.
- **Estado:** [ ] Pendiente

---
---
### [TASK-151] [F40-Task13] [P0] Ampliar los respaldos para incluir archivos binarios y relaciones documentales (F40-09)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 13 (Respaldo integral con manifiesto de archivos binarios)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`createSystemBackup`, `computeSimpleHash`)
  - Google Drive institucional (`DriveApp`)
  - Archivos JSON de Respaldo Institucional
- **Subcapacidades Relacionadas:** F40-15, F40-16.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-15) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  `createSystemBackup` respalda hojas de cálculo en JSON pero omite los archivos binarios de Drive. Restaurar una copia recupera los metadatos pero no los documentos a los que hacen referencia, dejando los expedientes vacíos ante pérdida de archivos en Drive.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Manifiesto de inventario binario y relaciones:*
     - Incluir por cada archivo respaldado: ID documental, ID de versión, ID físico de origen en Drive, Nombre y tipo MIME, Tamaño en bytes, Hash SHA-256 del binario, Fechas de creación/modificación, Categoría y departamento, Relaciones con expedientes, plantillas, formularios, firmas y documentos emitidos.
  2. *Copia independiente y consistencia integral:*
     - Respaldar el contenido binario o una réplica independiente con controles equivalentes de acceso y retención.
     - Garantizar consistencia entre datos tabulares, archivos físicos, versiones, firmas y conservación.
     - Calcular SHA-256 para cada archivo y para el manifiesto completo del respaldo, reemplazando totalmente DJB2.
     - Identificador único de respaldo, fecha, alcance, estado y resultado.
     - Permitir respaldos completos e incrementales; las copias incrementales deben validar la disponibilidad del respaldo base.
     - Protección contra modificaciones y reintentos ante fallos parciales sin duplicación de archivos.
- **Criterios de Aceptación:**
  - [ ] Respaldos completos incluyen inventario y copia recuperable de documentos de Drive.
  - [ ] El manifiesto contiene todos los archivos dentro del alcance con sus huellas SHA-256 exactas.
  - [ ] Eliminar un archivo en el entorno operativo permite verificar que existe copia íntegra en el respaldo.
  - [ ] Interrupciones de respaldo se reanudan sin duplicar archivos.
  - [ ] Alterar un archivo respaldado es detectado por la verificación de integridad del manifiesto.
- **Dependencias:** F40-Task06, F40-Task07.
- **Estado:** [ ] Pendiente

---
---
### [TASK-152] [F40-Task14] [P0] Implementar restauración integral y validación posterior a la recuperación (F40-10)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 14 (Recuperación integral y verificación de consistencia)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`restoreSystemBackup`, `previewBackupRestoreImpact`)
  - Google Drive institucional (`DriveApp`)
- **Subcapacidades Relacionadas:** F40-16.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-16) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  `restoreSystemBackup` recupera tablas pero no valida ni recupera los archivos binarios de Drive. Restaurar registros no garantiza que los documentos estén disponibles, íntegros o correctamente vinculados.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Restauración holística de datos y binarios:*
     - Restaurar: Registros institucionales, Archivos binarios en Drive, Versiones anteriores, Relaciones documentales, Metadatos de integridad, Firmas y aprobaciones, Estados de conservación, Historial de operaciones respaldado.
  2. *Vista previa de impacto y comprobación de conflictos:*
     - Mostrar previo a restaurar: Registros a crear/reemplazar, Archivos a recuperar, Conflictos con archivos actuales, Versiones a recuperar y relaciones afectadas.
     - Permitir restauración completa o selectiva (categoría, departamento, expediente).
     - Verificar SHA-256 antes y después de restaurar cada binario.
     - No sobreescribir silenciosamente archivos actuales más recientes que la fecha del respaldo.
     - Reporte final de elementos recuperados, omitidos, fallidos y pendientes.
     - Validación post-recuperación de disponibilidad, hash, vínculos, historial y permisos.
     - Evitar restaurar permisos públicos o inseguros presentes en respaldos antiguos.
- **Criterios de Aceptación:**
  - [ ] Restaurar un respaldo completo recupera archivos binarios y tablas con éxito.
  - [ ] Restaurar documentos individuales restablece sus relaciones correctas con el expediente.
  - [ ] Se verifica el hash SHA-256 de los archivos restaurados.
  - [ ] Archivos con hash discrepante respecto al manifiesto son bloqueados o marcados como fallidos.
  - [ ] Respaldos antiguos frente a archivos actuales más recientes disparan advertencia de conflicto.
  - [ ] Los permisos restaurados son privados y respetan las políticas actuales de seguridad.
- **Dependencias:** F40-Task13.
- **Estado:** [ ] Pendiente

---
---
### [TASK-153] [F41-Task03] [P0] Aislamiento departamental estricto y autorización por ámbito institucional
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 1 (Aislamiento perimetral y autorización basada en atributos - ABAC)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`validateAcademicResponsibilityAndScopeAccess`)
  - `backend/accounting-service/Code.gs` (`validateRolePermission`)
  - `backend/user-service/Code.gs` (`assignRoleScope`, `getUserContextScope`)
  - `ROLE_PERMISSIONS` en todos los servicios backend
  - Estructuras: `ExpedientesInstitucionales`, `DocumentosEstudiante`, `DocumentosLaborales`, `SolicitudesFirmas`
- **Subcapacidades Relacionadas:** F41-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-08), E (E2E-41-09) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los servicios aplican permisos generales mediante `ROLE_PERMISSIONS`, pero no siempre comprueban que el documento o expediente solicitado pertenezca al departamento autorizado para el usuario. Modificar el identificador enviado en una petición directa puede permitir obtener datos generales de otro ámbito o expediente ajeno.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Validación perimetral del ámbito del usuario:*
     - Obtener el departamento y los ámbitos autorizados a partir de la identidad autenticada (`payload._verifiedUserId` / `claims`).
     - No confiar en el departamento ni en el identificador de expediente enviado por el cliente.
     - Comprobar que el usuario mantiene una relación activa con el departamento asignado.
     - Considerar los permisos especiales de Dirección, Administración y otros roles con alcance institucional transversal formalmente autorizados.
  2. *Validación de propiedad del recurso:*
     - Determinar el departamento propietario del documento, expediente o registro antes de devolver datos o aplicar mutaciones.
     - Verificar que el recurso pertenece al ámbito autorizado del solicitante.
     - Repetir la comprobación en operaciones de consulta, modificación, eliminación, descarga, firma y restauración.
  3. *Control granular por operación:*
     - Separar estrictamente permisos para: Consultar metadatos, Consultar contenido, Descargar, Crear, Editar, Eliminar, Aprobar, Firmar, Compartir, Revocar acceso, Exportar y Consultar historial.
  4. *Referencias compartidas autorizadas:*
     - Permitir compartir referencias específicas entre departamentos bajo autorización explícita sin exponer el expediente completo.
     - Definir qué campos y documentos quedan disponibles, registrar quién autorizó el acceso, establecer alcance/vigencia y permitir revocarlo.
