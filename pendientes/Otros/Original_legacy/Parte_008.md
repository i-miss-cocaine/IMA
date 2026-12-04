- **Evidencia de cierre:** pendiente; la carga actual no calcula SHA-256 y no detecta duplicados con nombres diferentes.

---

<!-- ID: F39-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md -->
### [ ] [F39-TASK03] Mantener custodia protegida e inmutable de originales en Drive
- **Hallazgo de origen:** 3.10 y CAR-F39-10; necesidad de conservar evidencia fuente.
- **Severidad:** Crítica / P0. **Objetivo:** conservar el archivo original y su procedencia durante extracción, conversión y vinculación al expediente.
- **Acción ejecutable:** almacenar originales en estructura privada `Drive/DocumentosOriginales/` o repositorio equivalente con ID estable, hash, versión, ACL, fecha de recepción y relación al registro derivado; impedir reemplazo destructivo y conservar historial.
- **Archivos/módulos:** servicios Academic/User/Developer, Google Drive, `DocumentosEstudiante`, `DocumentosEscolaresEmitidos`, manifiesto documental.
- **Dependencias/riesgos:** F39-Task02, F29-Task11/15, F27-Task03 y TASK-151/TASK-152; riesgo de permisos públicos o de borrar originales tras extraer datos.
- **Alcance:** custodia de originales y metadatos; no asumir inmutabilidad solo por mover un archivo a una carpeta.
- **Criterios de aceptación:** original privado y versionado; hash ligado a versión; ACL mínima; cambios registrados; restauración comprobable; retención/expurgo documentados; pruebas de sustitución, borrado, acceso no autorizado y restauración.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existe almacenamiento Drive y versionado parcial, pero falta huella SHA-256 inmutable y trazabilidad de original.

---

<!-- ID: F39-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md -->
### [ ] [F39-TASK04] Validar archivos en varios niveles y detectar PDFs escaneados
- **Hallazgo de origen:** 3.3 y CAR-F39-03/CAR-F39-13; P06/P08 no aprobados.
- **Severidad:** Crítica / P0. **Objetivo:** identificar formato real, estructura y necesidad de OCR antes de extraer o convertir un documento.
- **Acción ejecutable:** validar magic bytes/MIME/tamaño; inspeccionar estructura DOCX/OpenXML; determinar si PDF contiene texto seleccionable o solo imágenes; clasificar como digital/escaneado/mixto y enrutar a parser u OCR asistido.
- **Archivos/módulos:** servicios Academic/Developer, `uploadStudentDocument`, `js/teacher.js`, parser DOCX/PDF, PDF.js y servicio OCR.
- **Dependencias/riesgos:** F31-Task03 (DOCX), F32-Task10 (OCR), F25-Task01 (integraciones); riesgo de archivos malformados, ZIP bombs y envío de PII a proveedores externos sin autorización.
- **Alcance:** validación y clasificación; OCR requiere revisión humana y no sustituye la validación de identidad.
- **Criterios de aceptación:** MIME/magic bytes coinciden; estructura DOCX inspeccionada sin macros; PDF clasificado por contenido; OCR se activa solo cuando corresponde; resultado y confianza visibles; pruebas de DOCX con tablas, PDF escaneado, PDF digital, archivo corrupto y protegido.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no existe parser DOCX nativo ni detección/OCR de PDF escaneado.

---

<!-- ID: F40-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK01] Blindar almacenamiento y erradicar enlaces públicos
- **Hallazgo de origen:** F40-01/F40-02/F40-03/F40-13; E2E-02/E2E-04.
- **Severidad:** Crítica / P0. **Objetivo:** impedir acceso anónimo y limitar lectura/descarga según sensibilidad, expediente, departamento y operación.
- **Acción ejecutable:** retirar `ANYONE_WITH_LINK` de documentos laborales/financieros; establecer ACL privadas; implementar `getSecureDocumentStream` con token efímero vinculado a usuario/documento/versión/operación; aplicar ABAC en backend y taxonomía `NivelSensibilidad` (médico, disciplinario, financiero, académico, laboral).
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`, `uploadEmployeeDocument`, `uploadPaymentVoucher`, `getStudentDocuments`, `ROLE_PERMISSIONS`, `DocumentosEstudiante`.
- **Dependencias/riesgos:** TASK-296 (ACL/enlaces Drive seguros), AUD-NG-158/TASK-502 (ABAC), AUD-NG-127 (HMAC), F31-Task09/F34-Task04/F39-Task02; riesgo de enlaces filtrados y acceso fuera de ámbito.
- **Alcance:** almacenamiento privado y entrega autenticada; no confiar en URL directa de Drive ni en ID enviado por cliente.
- **Criterios de aceptación:** ningún archivo sensible con ANYONE_WITH_LINK; token aleatorio firmado y de vida corta; usuario/ámbito/documento/versión/operación validados server-side; categorías de sensibilidad con permisos mínimos; revocación efectiva; pruebas anónimas, IDOR, enlace filtrado, cambio de rol y revocación.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; E2E-02/E2E-04 fallan por URLs públicas en contratos laborales y comprobantes.

---

<!-- ID: F40-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK02] Implementar integridad criptográfica SHA-256 en binarios
- **Hallazgo de origen:** F40-09; E2E-01/E2E-05.
- **Severidad:** Crítica / P0. **Objetivo:** detectar alteraciones o sustituciones de archivos en Drive y respaldos.
- **Acción ejecutable:** calcular SHA-256 sobre bytes al subir/generar; persistir hash por versión; verificar antes de entregar/restaurar; sustituir `computeSimpleHash` (DJB2) por SHA-256 criptográfico.
- **Archivos/módulos:** `uploadStudentDocument`, `uploadEmployeeDocument`, `uploadPaymentVoucher`, `generateSchoolDocument`, `createSystemBackup`, `restoreSystemBackup`, `HistorialVersionesDocumentos`.
- **Dependencias/riesgos:** F34-Task04, F39-Task02, F29-Task11/15, F27-Task03; riesgo de calcular hash de URL/metadatos o de no asociarlo a la versión exacta.
- **Alcance:** hash de contenido binario; no afirmar autenticidad de autor ni firma legal por usar SHA-256.
- **Criterios de aceptación:** hash de bytes original/final; registro por versión; verificación antes de entrega y restauración; discrepancia bloquea operación y genera incidente; pruebas de sustitución, corrupción, archivo ausente y re-subida.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se calcula SHA-256 en upload y backup usa DJB2 simple.

---

<!-- ID: F40-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK03] Crear rol segregado de Auditor de solo lectura
- **Hallazgo de origen:** F40-17; E2E-06.
- **Severidad:** Crítica / P0. **Objetivo:** permitir fiscalización independiente sin facultades de crear, editar, aprobar, borrar o administrar.
- **Acción ejecutable:** registrar rol `Auditor` en ROLE_PERMISSIONS de todos los servicios; permitir consultas explícitas de metadatos/logs y visualización protegida vía stream; negar por defecto cualquier mutación y limitar ámbitos/documentos.
- **Archivos/módulos:** `ROLE_PERMISSIONS` en servicios User/Academic/Accounting/Developer, `getAuditReport`, `getStudentDocuments`, panel de auditoría.
- **Dependencias/riesgos:** TASK-502/AUD-NG-222 (RBAC/ABAC), AUD-NG-158, F37-Task02; riesgo de rol nominal que herede permisos administrativos por fallback.
- **Alcance:** rol read-only segregado; no crear un perfil que herede permisos de Director/Admin.
- **Criterios de aceptación:** matriz explícita de permisos por operación; mutaciones denegadas en backend; acceso por ámbito; lectura/descarga auditada; pruebas negativas CRUD, aprobación, configuración, eliminación y acceso cruzado.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; E2E-06 falla porque no existe rol Auditor aislado.

---

<!-- ID: F40-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK04] Vincular firmas y aprobaciones al hash del documento final
- **Hallazgo de origen:** F40-08; E2E-03.
- **Severidad:** Crítica / P0. **Objetivo:** impedir que un documento aprobado o firmado sea sustituido sin detección.
- **Acción ejecutable:** refactorizar `registerDocumentSignature` para registrar SHA-256 del binario final, identidad verificada, versión, timestamp de servidor y evidencia de consentimiento; bloquear reemplazo de versión aprobada y exigir nueva versión/flujo de rectificación.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `registerDocumentSignature`, `FirmasConformidades`, `DocumentosEscolaresEmitidos`, Drive y `getSecureDocumentStream`.
- **Dependencias/riesgos:** F40-Task01/02, F33-Task07, F34-Task07, F31-Task07/13; riesgo de presentar token pseudoaleatorio como firma electrónica avanzada.
- **Alcance:** integridad y evidencia de conformidad; no declarar firma avanzada PKI/certificada sin proveedor y análisis legal.
- **Criterios de aceptación:** firma vinculada a hash/versión exacta; identidad y consentimiento trazables; sustitución bloqueada; cambio produce nueva versión y requiere nueva aprobación; verificación detecta alteración; pruebas de modificación directa, replay y firma sobre versión anterior.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el token actual usa `Math.random()` y no está ligado al contenido binario.

---

<!-- ID: F40-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK05] Implementar auditoría forense de consultas, vistas y descargas
- **Hallazgo de origen:** F40-04/F40-05/F40-14; brecha de procedencia y eventos de lectura.
- **Severidad:** Crítica / P0. **Objetivo:** reconstruir quién consultó/descargó qué documento, en qué versión, desde qué canal y con qué resultado.
- **Acción ejecutable:** instrumentar `getSecureDocumentStream` y consultas documentales con actor, rol, documentoId, versión, operación, canal de origen, timestamp, IP cuando sea legalmente procedente, resultado y correlationId; sanitizar payloads.
- **Archivos/módulos:** servicios User/Academic/Accounting, `LogsSistema`, `RegistroEventos`, `getAuditReport`, `getSecureDocumentStream`.
- **Dependencias/riesgos:** AUD-NG-145 (bitácora), AUD-NG-083 (correlación interservicio), F30-Task06; riesgo de registrar PII excesiva o permitir que el actor altere los logs.
- **Alcance:** trazabilidad de operaciones documentales; no guardar tokens, contenido sensible ni datos innecesarios.
- **Criterios de aceptación:** eventos de lectura/descarga/denegación; actor derivado de sesión; origen/canal y correlationId; logs append-only y protegidos; consulta por Auditor; pruebas de descarga directa bloqueada, stream autorizado, acceso denegado y logs sanitizados.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se registran consultas ni descargas y las URLs directas evitan el backend.

---

<!-- ID: F40-TASK30 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK30] Automatizar los seis escenarios E2E de seguridad y conservación documental
- **Hallazgo de origen:** E2E-01..E2E-06; cobertura de verificación 22/26 y tres escenarios fallidos.
- **Severidad:** Crítica / P0 para bloqueos de producción. **Objetivo:** convertir las pruebas integrales en regresiones reproducibles que impidan liberar una versión con enlaces públicos, firma desvinculada o falta de rol Auditor.
- **Acción ejecutable:** ampliar AUD-NG-161 con fixtures de documento sensible, usuario anónimo, auditor, firma, revocación, backup binario y alteración; probar flujo completo desde creación hasta retención/restauración.
- **Archivos/módulos:** `tests/regression/academic-grading-suite.js`, servicios User/Academic/Accounting/Developer, entorno aislado y harness E2E.
- **Dependencias/riesgos:** F40-Task01..Task29 y AUD-NG-161; riesgo de probar solo presencia de funciones o de tocar Drive productivo.
- **Alcance:** pruebas E2E aisladas; no enviar documentos reales ni compartir enlaces públicos durante pruebas.
- **Criterios de aceptación:** seis escenarios automatizados; E2E-02/03/04/06 bloquean release hasta pasar; E2E-01/05 validan hash/backup binario; fixtures sintéticos; limpieza/rollback; evidencia ligada a commit/deployment.
- **Prioridad:** P0 para gates de seguridad. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz reporta tres escenarios fallidos y dos aprobados con observaciones.

---

<!-- ID: F41-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md -->
### [ ] [F41-TASK01] Motor de reversión segura de importaciones masivas
- **Hallazgo de origen:** F41-10; CAR-F41-03; E2E-41-11.
- **Severidad:** Crítica. **Objetivo:** revertir un lote defectuoso sin borrar ni sobrescribir cambios posteriores o registros dependientes.
- **Acción ejecutable:** implementar `revertDataImportBatch`; recuperar snapshots de `DetalleRegistrosImportados`; comprobar transacciones hijas y modificaciones posteriores; preparar un plan de reversión; aplicar cambios con bloqueo y control transaccional; registrar conflictos por fila.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `AuditoriaMigraciones`, `DetalleRegistrosImportados` y funciones de importación/persistencia.
- **Dependencias/riesgos:** snapshots íntegros; coordinación con F41-Task02; riesgo de pérdida de cambios posteriores, reversión parcial y concurrencia.
- **Alcance:** reversión de lotes con restauración de valores previos; prohibidos los borrados masivos ciegos.
- **Criterios de aceptación:** reversión completa en lote de prueba; protección y reporte de registros dependientes o modificados después; operación atómica o estado recuperable explícito; auditoría de actor, lote, filas y resultado; pruebas de rollback total, parcial, concurrencia y conflicto.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe indica que no existe función de reversión y E2E-41-11 falló.

---

<!-- ID: F41-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md -->
### [ ] [F41-TASK02] Reanudación idempotente de importaciones interrumpidas
- **Hallazgo de origen:** F41-09; CAR-F41-08; E2E-41-10.
- **Severidad:** Crítica. **Objetivo:** reanudar desde la última fila confirmada sin duplicar registros consolidados.
- **Acción ejecutable:** generar `idempotencyKey` estable por fila; persistir `batchCheckpoint` y estado durable por fila; consultar el estado antes de escribir; separar filas pendientes, confirmadas y fallidas; permitir reanudación tras timeout o reinicio.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `validateImportPreview`, `importDataWithColumnMapping` y tablas de lotes/detalle/auditoría.
- **Dependencias/riesgos:** coordinar con F41-Task01 y mecanismos de idempotencia/concurrencia; riesgo de claves inestables y confirmaciones prematuras.
- **Alcance:** importaciones masivas por lote y fila, con trazabilidad de cada intento.
- **Criterios de aceptación:** una carga interrumpida de 500 filas se reanuda sin duplicar filas confirmadas; checkpoint sobrevive reinicios; reintentos concurrentes no duplican escrituras; errores por fila pueden reintentarse aisladamente; pruebas de caída antes/después de escritura y confirmación.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe describe duplicación al reintentar y E2E-41-10 falló.

---

<!-- ID: F41-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md -->
### [ ] [F41-TASK03] Blindaje del aislamiento departamental en endpoints
- **Hallazgo de origen:** F41-08; CAR-F41-04; E2E-41-09.
- **Severidad:** Crítica. **Objetivo:** impedir consultas o modificaciones de expedientes ajenos aunque se manipule el identificador.
