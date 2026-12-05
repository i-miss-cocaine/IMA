<!-- Migración literal de Auditoría/legacy/tareas_auditoria_legacy_Parte_003.txt al Plan Maestro Ciclo 4. Contenido fuente preservado. -->

# Plan Maestro IMA — tareas migradas de hallazgos, parte 004

**Fuente:** Auditoría/legacy/tareas_auditoria_legacy_Parte_003.txt · **Estado:** histórico; tareas sujetas a revalidación Ciclo 4.

<!-- Registro tareas original; parte 003/007; offsets Unicode [32549,48051); contenido original contiguo. -->

===============================================================================
## Ampliación C1.301 — cierre documental TASK-638 y reconciliación de contratos
- TASK-638: completada como tarea de inventario/documentación; evidencia principal: Auditoría/MapaDependencias.md, sección C1.301, más C1.289–C1.299 vigentes. No se modificó código ni se certificaron deployments.
- Reconciliación: 262 callsites fetchApi literales en 24 archivos JS (USER 70, ACADEMIC 120, TASK 23, EXAM 19, ACCOUNTING 30) y 25 inline en dashboard-recursos-humanos.html; total 287. Dispatchers: TASK 44, EXAM 38, ACADEMIC 241, USER 182, ACCOUNTING 240.
- AUD-NG-358 / TASK-687 (ampliación, mismo ID): se incorporan createSpreadsheetBackup (ruta dinámica USER/ACADEMIC), createOrUpdateStudyGuide, getStudyGuides, toggleStudyGuideStatus y recordStudentAttendance (ACADEMIC). exportSchoolYearArchive conserva caller activo. Distinguir wrappers activos de los que no tienen consumidor localizado.
- AUD-NG-359 / TASK-688 (ampliación, mismo ID): USER carece de handlers locales para purgeSecurityCaches, dispatchSecurityEvent, processSecurityEventQueue y getSecurityEventsQueue; ACADEMIC para generateInstitutionalReport; TASK para generateAcademicArchiveZip. Los endpoints chunked de USER se delegan a TASK y no se clasifican como handlers faltantes.
- No se crean IDs nuevos. No se implementan correcciones PM-01/PM-02 dentro de TASK-638.
- TASK-639 queda como siguiente tarea elegible tras verificación de TASK-637 y cierre documental TASK-638.
===============================================================================


===============================================================================
TAREAS DERIVADAS DE TASK-639 — C1.302
===============================================================================

TASK-691 — Consolidar redefiniciones globales en microservicios
- Origen: AUD-NG-374 (MEDIO/P2).
- Fase: PM-02.
- Requisitos: pendientes/Dirección/Pendientes.md — TASK-691.
- Dependencias: controles PM-01 relacionados con TASK-636/TASK-685; preservar las validaciones de las últimas versiones.
- Estado: Pendiente.

TASK-692 — Establecer propiedad única de handlers globales en dashboards
- Origen: AUD-NG-375 (MEDIO/P2).
- Fase: PM-02.
- Requisitos: pendientes/Dirección/Pendientes.md — TASK-692.
- Dependencias: contratos y modularización de UI; no cambiar el orden de carga como workaround.
- Estado: Pendiente.

TASK-693 — Formalizar contratos de helpers compartidos y guardas estáticas
- Origen: AUD-NG-376 (MEDIO/P2).
- Fase: PM-02.
- Requisitos: pendientes/Dirección/Pendientes.md — TASK-693.
- Dependencias: TASK-691 y TASK-692; contratos de identidad/sesión PM-01.
- Estado: Pendiente.


===============================================================================
TASK-636 — ESTADO DE EJECUCIÓN Y TAREAS DERIVADAS / C1.305
===============================================================================
- Estado operativo: En ejecución; no Completada.
- Informe principal: Auditoría/AUDITORIA_TASK-636_C1.305.md.
- Iteración C1.305: token en js/auth.js/js/api.js; identidad/propiedad de tickets; guardia de getAutomationRules; filtros verificados de noticias/comunicados.
- Pendiente: Task-Service PUBLIC_ACTIONS, claims/propiedad de tareas/proyectos/archivos/aulas/posts/materiales, preview, respaldo restaurable para closeAcademicYear, excepciones públicas ACADEMIC y pruebas por rol.

### Tareas derivadas de los hallazgos de la auditoría
- No se crean IDs nuevos: se conservan TASK-636, TASK-496, TASK-501, TASK-502 y TASK-685 según su ámbito.
- TASK-496 / AUD-NG-217: validación contextual y ámbito docente.
- TASK-501 / AUD-NG-221: matriz dinámica de permisos.
- TASK-502 / AUD-NG-222: RBAC/ABAC y denegación cerrada.
- TASK-685 / AUD-NG-373: EXAM, fuera de TASK-636.
===============================================================================


===============================================================================
TASK-636 — ITERACIÓN C1.306 / TASK-SERVICE
===============================================================================
- Estado operativo: En ejecución; no Completada.
- PUBLIC_ACTIONS vacío; consultas y recursos TASK ligados a claims, perfil real, propiedad y contexto de aulas.
- Preview valida token/propiedad; deleteFile restringido a entregas propias; métricas Drive solo para Administrador/Desarrollador.
- closeAcademicYear bloqueado hasta contar con respaldo restaurable verificado (AUD-NG-369 sigue abierto).

### Tareas derivadas de los hallazgos de la auditoría
- Sin IDs nuevos: mantener TASK-496/AUD-NG-217, TASK-501/AUD-NG-221, TASK-502/AUD-NG-222 y TASK-685/AUD-NG-373 en sus ámbitos existentes.
- Pendiente dentro de TASK-636: mutaciones de tareas/aulas/posts/materiales, archivos temporales, respaldo/restauración, excepciones públicas ACADEMIC y pruebas por rol.
===============================================================================


===============================================================================
TASK-636 — ITERACIÓN C1.307 / MUTACIONES TASK-SERVICE
===============================================================================
- Estado: En ejecución; no Completada.
- Mutaciones de tareas/aulas/posts/materiales protegidas por claims, propietario y asignación docente activa en AsignacionesDocentes.
- Verificaciones estáticas ejecutadas; pruebas runtime y por rol pendientes.
- Pendiente: archivos no entregados/sesiones de carga, excepciones públicas ACADEMIC y backup/restore para cierre académico.

### Tareas derivadas de los hallazgos de la auditoría
- No crear IDs duplicados. Continuar AUD-NG-002/AUD-NG-306 y AUD-NG-368..371 dentro de TASK-636.
- AUD-NG-369 permanece abierto hasta demostrar backup/restore; AUD-NG-370 hasta cerrar archivos temporales/no entregados.
- AUD-NG-373 continúa en TASK-685.
===============================================================================


===============================================================================
TASK-636 — ITERACIÓN C1.308 / ARCHIVOS Y SESIONES DE CARGA
===============================================================================
- Estado: En ejecución; no Completada.
- uploadFile, submitAssignment y saveSubmissionDraft derivados de claims; archivos enlazados a propietario y tarea por MetadatosArchivos. Se elimina el acceso Drive ANYONE_WITH_LINK.
- deleteFile puede eliminar archivos propios aún no entregados cuando existe metadato de propiedad; deleteSubmission exige docente propietario o administración.
- Sesiones reanudables protegidas por actor y tarea; SessionKey UUID, FileID real y MIME persistidos; frontend pasa TareaID y conserva identificador Drive real. Flujo legacy uploadId/finishChunkedUpload deshabilitado.
- Verificación estática; runtime/Drive/Sheets/HTTP/E2E/pruebas por rol pendientes.

### Tareas derivadas de los hallazgos de la auditoría
- AUD-NG-370 continúa abierto parcialmente: migrar/reconciliar metadatos históricos sin inferir propietarios y completar pruebas dinámicas.
- AUD-NG-369 continúa abierto: backup/restore verificable pendiente; closeAcademicYear sigue bloqueado.
- Excepciones públicas ACADEMIC pendientes dentro de TASK-636. No crear IDs duplicados; mantener TASK-496/AUD-NG-217, TASK-501/AUD-NG-221, TASK-502/AUD-NG-222 y TASK-685/AUD-NG-373 en sus ámbitos.
===============================================================================

===============================================================================
TASK-636 — ITERACIÓN C1.309 / ACADEMIC PÚBLICO Y PROTECCIÓN DE ENTREGAS
===============================================================================
- Estado: En ejecución; no Completada.
- Auditoría focalizada C1.308: AUD-NG-370 ampliado porque deleteFile no comprobaba referencias a Entregas/EntregasVersiones; ahora bloquea el borrado.
- AUD-NG-357 ampliado: borradores/seguimiento requieren capacidades opacas; getPublicAdmissionStatus no acepta DNI/ID secuencial; createAdmissionRequest no confía en skipLock; health diagnostics no es público.
- Academic-Service: PublicAccessTokenHash y AccessTokenHash append-only; tokens aleatorios de dos UUID y hash SHA-256; respuesta pública mínima; borradores por draftAccessToken; lock obligatorio; diagnóstico restringido a claims verificados.
- Frontend almacena la capacidad emitida; el panel de seguimiento por token no invoca ni muestra estado financiero.
- Task-Service deleteFile rechaza archivos referenciados por Entregas o EntregasVersiones.
- Solo verificación estática. No se ejecutaron runtime Apps Script, Sheets/Drive, HTTP, navegador, E2E, concurrencia ni pruebas por rol.
- Registros históricos sin hash no se migran por inferencia de correo/DNI; acceso público fail-closed hasta reconciliación.
- AUD-NG-357/AUD-NG-370 parcialmente abiertos; AUD-NG-369 abierto y closeAcademicYear bloqueado con BACKUP_REQUIRED.

### Tareas derivadas de los hallazgos de la auditoría
- No se crean IDs nuevos: AUD-NG-357/AUD-NG-370 permanecen en TASK-636.
- AUD-NG-369 permanece en TASK-636; TASK-496/AUD-NG-217, TASK-501/AUD-NG-221, TASK-502/AUD-NG-222 y TASK-685/AUD-NG-373 conservan sus ámbitos.
===============================================================================

===============================================================================
TASK-636 — ITERACIÓN C1.310 / INTEGRACIÓN DEL FORMULARIO PÚBLICO DE ADMISIÓN
===============================================================================
- Estado: En ejecución; no Completada.
- Revisión posterior a C1.309 detectó que admision.html seguía enviando draftKey/email como credencial, no conservaba el token devuelto por saveAdmissionDraft y el tracking UI aún esperaba DNI/nombres/expediente.
- Corrección: autosave persiste/reutiliza draftAccessToken; el envío formal adjunta la capacidad para consumir el borrador; la confirmación muestra/copia la credencial privada y la almacena localmente.
- El seguimiento solicita token privado y presenta solo código interno, estado, grado/año y fecha; no muestra nombres/expediente ni estado financiero por la ruta pública.
- Se conserva el respaldo local del formulario; no existe consumidor frontend de getAdmissionDraft, por lo que la recuperación en nube queda pendiente de integración explícita si el requisito funcional la exige.
- Verificación estática del contrato y consumidores. No se ejecutaron navegador, Apps Script runtime, HTTP ni E2E.
- AUD-NG-357 permanece parcialmente abierto por migración de registros históricos sin hash y pruebas dinámicas; TASK-636 continúa En ejecución.

### Tareas derivadas de los hallazgos de la auditoría
- No se crean IDs nuevos. Se mantiene AUD-NG-357 dentro de TASK-636.
- AUD-NG-370 permanece parcialmente abierto; AUD-NG-369/backup-restore sigue pendiente y closeAcademicYear continúa bloqueado con BACKUP_REQUIRED.
===============================================================================


===============================================================================
## Seguimiento de TASK-636 — C1.315 / AUD-NG-369
- **ID conservado:** TASK-636; no se crea tarea duplicada.
- **Hallazgo focalizado:** la recuperación del journal no serializaba dos invocaciones concurrentes y no conservaba en forma durable el mapa de activos Drive recreados; una interrupción/reintento podía generar copias duplicadas.
- **Corrección:** ScriptLock exclusivo durante lectura/actualización del journal y recuperación; estado de progreso separado en archivo Drive dentro del respaldo compensatorio; marcadores deterministas por operación/activo; validación de ID, hash, tamaño, nombre y carpeta padre antes de reutilizar; errores de recuperación conservan RECOVERY_REQUIRED.
- **Archivos:** backend/task-service/Code.gs y tests/security/task-service-backup-restore-contract.test.js.
- **Criterios pendientes:** Node y pruebas reales Apps Script/Sheets/Drive aisladas, interrupción forzada en fases de creación/mapeo/restauración y verificación de que no aparecen duplicados ni referencias rotas. closeAcademicYear permanece BACKUP_REQUIRED.
- **Estado:** TASK-636 En ejecución; AUD-NG-369 abierto. No marcar Completada.
- **Checkpoint:** C1.315; sesión IMA-EXEC-20261109-1650Z-01; Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.315; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.315.
===============================================================================


===============================================================================
## Seguimiento de TASK-636 — C1.316 / AUD-NG-369
- **ID conservado:** TASK-636; no se crea tarea derivada.
- **CI Node:** workflow .github/workflows/task-service-backup-restore-contract.yml, limitado a la rama NG_beta_0.0.0.1_work. Runs 42659818881 y 42659961195 terminaron completed/success; el segundo usa Node 24 y acciones v7 y no presenta la advertencia de runtime obsoleto observada en el primer run.
- **Resultado:** contrato estático Node ejecutado en GitHub Actions; log de ambos runs confirma “Task-Service backup/restore static contract checks passed.”
- **Bloqueo dinámico:** el repositorio no contiene appsscript.json, .clasp.json ni proyecto/fixture de Apps Script, Sheets o Drive aislado. No ejecutar pruebas destructivas contra datos reales; se requiere un proyecto aislado autorizado.
- **Estado:** TASK-636 En ejecución; AUD-NG-369 abierto; closeAcademicYear BACKUP_REQUIRED.
- **Checkpoint:** C1.316; sesión IMA-EXEC-20261109-1650Z-01; Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.316; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.316.
===============================================================================


===============================================================================
## Ampliación de TASK-068 — AUD-NG-381 (C1.325)
- **ID conservado:** TASK-068; no crear tarea duplicada.
- **Origen:** `Auditoría/AUDITORIA_TASK-068_C1.318.md`, seguimiento C1.325; hallazgo AUD-NG-381 MEDIO/P2.
- **Objetivo/acción:** reparar los escapes de la regex de extracción de `IDENTITY_TARGET_SCHEMAS_` y del separador de línea usado por el test VM, sin alterar código de producción.
- **Archivo afectado:** `tests/security/identity-mapping-contract.test.js`.
- **Dependencias/riesgos:** depende del contrato de validación implementado en C1.324; no añade dependencias de producto.
- **Criterios:** extracción del bloque de esquemas exitosa; VM recibe el fragmento con salto de línea real; todos los casos aislados se ejecutan; CI del commit termina completed/success.
- **Estado:** harness corregido en C1.325; CI pendiente. TASK-068 continúa En ejecución por AUD-NG-378 y requisitos restantes.
===============================================================================


===============================================================================
## Seguimiento de TASK-068 — AUD-NG-381 / C1.326
- Se documentan los fallos de los runs 42672140762 y 42672511038: SyntaxError en el harness de pruebas por escapes de regex, antes de ejecutar los casos aislados.
- Causa raíz: extractor regex innecesariamente complejo. Acción C1.326: reemplazarlo por localización de inicio/fin con indexOf/slice y usar String.fromCharCode(10) para el fragmento VM.
- No se modifica código de producción. Criterio de cierre pendiente: workflow del commit C1.326 completed/success y ejecución de todos los casos de esquema.
- TASK-068 sigue En ejecución; AUD-NG-378 continúa abierto y el importador permanece fail-closed.
===============================================================================


