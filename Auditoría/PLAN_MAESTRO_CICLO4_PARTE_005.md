<!-- Migración literal de Auditoría/legacy/tareas_auditoria_legacy_Parte_004.txt al Plan Maestro Ciclo 4. Contenido fuente preservado. -->

# Plan Maestro IMA — tareas migradas de hallazgos, parte 005

**Fuente:** Auditoría/legacy/tareas_auditoria_legacy_Parte_004.txt · **Estado:** histórico; tareas sujetas a revalidación Ciclo 4.

<!-- Registro tareas original; parte 004/007; offsets Unicode [48051,64517); contenido original contiguo. -->

===============================================================================
## Seguimiento de TASK-068 — C1.327 / AUD-NG-378
- **Evidencia de prueba:** workflow Identity mapping contract run 42672774951, job 129349656231, Node 24, completed/success. El contrato confirmó sintaxis, esquemas canónicos y casos aislados de validación de destinos. AUD-NG-381 queda resuelto.
- **Bloqueo pendiente:** no existe transporte interservicio operativo entre ACCOUNTING y USER/ACADEMIC. ACCOUNTING no usa UrlFetchApp.fetch ni USER_SERVICE_URL; USER doPost no acepta/verifica envelope; los helpers HMAC no son invocados por una ruta interservicio.
- **Requisito de seguridad:** no usar el fallback determinista de getAuthTokenSecret como secreto interservicio. Se requiere IMA_INTERSERVICE_HMAC_SECRET aleatorio en Script Properties de proyectos de prueba, además de USER_SERVICE_URL e IMA_INSTITUTION_ID.
- **Entorno:** no hay appsscript.json/.clasp.json ni Spreadsheet fixtures aislados en el repositorio; deployments/Script Properties remotas no son accesibles/verificables. No se escriben datos compartidos ni se simula éxito.
- **Criterios para desbloqueo:** endpoint autenticado con verificación de firma, destino, origen, timestamp, replay y actor; writer por entidad propiedad del servicio correspondiente; clave idempotente estable; validación de relaciones; journal/compensación; pruebas de dos fuentes y reimportación en fixture aislado.
- **Estado:** TASK-068 En ejecución; AUD-NG-378 abierto. No crear tarea duplicada ni cambiar el alcance original.
===============================================================================

===============================================================================
## Seguimiento de TASK-068 — C1.328 / AUD-NG-378
- HEAD 431fdff7c695f0507a96e533b391cb69ff9fdb62; rama base 44d9891132332e692dbe2ba8602b41f50a508a59; ahead 404 / behind 0. C1.327 coincide con el HEAD de partida.
- Workflow Identity mapping contract run 42672774951/job 129349656231 completed/success; AUD-NG-381 resuelto.
- AUD-NG-378 permanece abierto: no se acredita deployment USER/ACADEMIC de prueba, endpoint autenticado, Script Properties dedicadas ni fixture aislado. TASK-068 se actualiza a Bloqueada.
- El backlog P0 de Otros no es legible por GitHub Contents API (0 caracteres); se conserva recuperación exacta por Git desde el HEAD y sus blob SHA en C1.328. No se selecciona tarea alternativa con requisitos incompletos.
- No se crean IDs ni auditorías duplicadas; no hay cambios de código ni pruebas nuevas.
===============================================================================


===============================================================================
## C1.363 — Cierre TASK-068
- Estado: Completada en implementación local; ocho criterios de aceptación verificados.
- Evidencia: Auditoría/AUDITORIA_TASK-068_C1.363.md; CI final run 42717289902 completed/success.
- AUD-NG-378/BETA-FUNC-008: Pendiente beta (deployment/HTTP/servicios vivos), no bloqueante por §21.5.
- Próxima continuidad: TASK-636, auditoría local de AUD-NG-001/002/306/368/370/371.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.366 / AUD-NG-369
- Se detecta que la recuperación compensatoria reutilizaba el idMap del intento objetivo, lo que podía impedir restaurar un archivo cuyo contenido original difiere del objetivo.
- Se introduce progreso independiente de rollback persistido en el journal y reanudable tras interrupción; el selector rechaza estado faltante sin fallback.
- Se agrega fixture Node local de independencia de restoreId/fileId y rechazo fail-closed.
- CI pendiente de ejecución; runtime Apps Script/Sheets/Drive e interrupciones reales pasan a BETA-FUNC-010, Pendiente beta y no bloqueante.
- TASK-636 En ejecución; AUD-NG-369 abierto. No se habilita closeAcademicYear.
- Baseline válido C1.316; checkpoints posteriores preservados pero invalidados como evidencia. C1.366: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0003.txt; índice fila C1.366.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.367 / AUD-NG-370
- Se amplía el control de deleteFile: compara referencias FileID y ArchivoUrl de EntregasVersiones; la referencia URL-only queda protegida.
- Si falla la persistencia del estado de metadatos después de setTrashed(true), se intenta restaurar el archivo; fallo de compensación se informa explícitamente.
- Se añaden fixtures Node para URL-only, FileID-only, borrado válido y rollback.
- CI C1.366 runs 42723140739/42723140736: success. CI C1.367 pendiente.
- BETA-FUNC-011 Pendiente beta, no bloqueante para implementación local.
- AUD-NG-370 en revalidación; TASK-636 En ejecución.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.368 / AUD-NG-365 / AUD-NG-002
- Se detecta discrepancia entre el informe anterior y el código actual: getNews confiaba en grado/sección/includeInactive; getInstitutionalAnnouncements confiaba en rol/audiencia y filtraba solo Retirado.
- Se reabren hallazgos existentes y se corrige derivación de claims/perfil, filtros de audiencia, estado y fecha, y minimización de respuesta anónima.
- Fixtures Node cubren spoofing de parámetros, contenido general/por grado/rol, borradores, inactivos y publicaciones futuras.
- CI C1.368 pendiente; BETA-FUNC-012 Pendiente beta y no bloqueante.
- TASK-636 En ejecución; no se crea informe de auditoría paralelo.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.369 / AUD-NG-002
- Se corrige el filtro de borradores de getPosts para reconocer boolean true y string "true".
- Estudiantes no pueden ampliar permisos con authRole/includeDrafts; los docentes solo ven borradores con solicitud explícita y en aula autorizada.
- Fixtures Node cubren tipo boolean/string, rol falsificado, aula ajena y fecha futura.
- CI C1.368 security run 42724379224 e identity run 42724379276: success; C1.367 backup/restore run 42723635060: success.
- CI C1.369 pendiente; BETA-FUNC-013 Pendiente beta y no bloqueante.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.370 / Code Review getPosts
- Ajustadas las expectativas del fixture para conservar el acceso docente a publicaciones programadas futuras de su aula.
- Estudiante sigue sin acceso a borradores ni publicaciones futuras; el rol de cliente no interviene.
- Sin cambios de código productivo. CI C1.370 pendiente.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.371 / AUD-NG-002
- deleteProject ya no permite matching accidental por fileId vacío; si ambos identificadores se envían, ambos deben corresponder al mismo registro propio.
- Se mueve el archivo a papelera antes de eliminar la fila; los fallos de Drive/Sheets se propagan y se compensa la operación cruzada.
- Fixtures Node cubren acceso propio/ajeno, coincidencias e integridad.
- CI C1.370 security run 42724840584: success; C1.369 backup run 42724684967: success; C1.371 pendiente.
- BETA-FUNC-014 Pendiente beta, no bloqueante.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.372 / AUD-NG-371
- Las consultas docentes ahora comparten el control de oferta/aula activa; la propiedad por creador ya no basta si la asignación expiró o se desactivó.
- getStudentTasks/getAllTasks/getTeacherActivity y preview aplican ámbito de aula/oferta derivado de AsignacionesDocentes.
- Fixtures locales cubren asignaciones vencidas/inactivas y aulas desactivadas.
- CI C1.371 runs 42725331670/42725331631 pendientes; CI C1.372 pendiente.
- BETA-FUNC-015 Pendiente beta, no bloqueante.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.373 / AUD-NG-002
- getStudyMaterials ahora oculta materiales con FechaPublicacion futura a estudiantes/familia y exige estado Activo/Publicado explícito.
- getPosts/getStudyMaterials excluyen estados Eliminado sin importar capitalización.
- Fixtures Node cubren fechas futuras, borradores, eliminados y ámbito de aula.
- CI C1.371 y C1.372: security/backup workflows success; C1.373 pendiente.
- BETA-FUNC-016 Pendiente beta, no bloqueante.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.374 / fixture getPosts
- Se inyecta normalizeString real en el contexto VM del test getPosts.
- Sin cambios productivos; CI C1.374 pendiente.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.375 / fixture getStudyMaterials
- Se ordena el array esperado de materiales de personal para coincidir con .sort() del resultado.
- Sin cambios productivos. CI C1.375 pendiente.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.376 / AUD-NG-001/002
- USER, ACADEMIC y TASK ahora rechazan tokens firmados sin identidad, rol, sessionId, iat o exp; se limita TTL a 24h.
- Se conservan revocación de sesión/usuario y consulta de estado de cuenta.
- Fixtures VM añadidos para claims válidos, campos faltantes, expiración, emisión futura y TTL excesivo.
- CI C1.376 pendiente; BETA-FUNC-017 Pendiente beta.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.377 / AUD-NG-001/002
- Se elimina el fallback HMAC derivado del ID público en USER, ACADEMIC, TASK, ACCOUNTING, EXAM y DEVELOPER.
- Los seis servicios requieren AUTH_TOKEN_SECRET privado de al menos 32 caracteres; despliegues nuevos deben provisionar el mismo secreto compartido.
- Pruebas locales para propiedad configurada/ausente/débil; CI C1.377 pendiente.
- BETA-FUNC-018 Pendiente beta; no se inspeccionó Script Properties.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.378 / AUD-NG-002/306/369
- Contrato público ACADEMIC: solo ping y admisión mediante tokens opacos; estado público mínimo y borradores almacenan hash.
- Métricas globales Drive exigen rol admin verificado.
- closeAcademicYear continúa BACKUP_REQUIRED sin efectos destructivos.
- CI C1.378 pendiente; BETA-FUNC-019 Pendiente beta.
===============================================================================


===============================================================================
## Seguimiento CI TASK-030 — C1.379
- Se reemplazan fechas de fixture dependientes del reloj por rangos deterministas 2020/2099.
- Solo cambia tests/security/transport-access-scope.test.js; código productivo intacto.
- CI pendiente tras commit.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.380 / AUD-NG-001/002
- Se extienden claims estrictos a ACCOUNTING/EXAM/DEVELOPER.
- USER/ACADEMIC/TASK/ACCOUNTING/EXAM comparan rol actual y estado de cuenta en Usuarios; rol obsoleto es denegado.
- Contratos VM cubren seis verificadores y cambio de rol en cinco.
- CI C1.380 pendiente; BETA-FUNC-020 Pendiente beta.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.381
- Se agrega MacAlgorithm.HMAC_SHA_256 al stub VM para DEVELOPER.
- No se modifica el verificador productivo.
- CI security pendiente tras commit.
===============================================================================


===============================================================================
## Seguimiento TASK-636 — C1.382 / AUD-NG-001/002
- invalidateUserRoleCache ahora elimina user_role_, acct_state_ y acct_role_.
- manageAccountState y registerUser(forceUpdate) invalidan tras mutar cuenta/rol.
- Fixture VM cubre las claves y ambos caminos; CI pendiente.
===============================================================================


### IMA-EXEC-20261110-0042Z-01 — continuidad y TASK-068
- C1.316: iteración CI de TASK-636 auditada; workflow y ejecución registrados exitosos. TASK-636 global continúa En ejecución; integración remota pendiente no bloqueante por §21.5.
- TASK-068 / PM-01: revalidación en curso desde baseline C1.316.
- Seguimiento AUD-NG-377: resolvers USER/ACCOUNTING rechazan correspondencias CONFIRMADA incompletas; pruebas deterministas directas añadidas.
- Clasificación COINCIDENCIA_INSUFICIENTE añadida a búsqueda y UI.
- CI C1.383: 42732686635 y 42732686509 concluyeron success; TASK-068 Completada localmente. BETA-FUNC-008 pendiente no bloqueante por §21.5.


### Selección siguiente tarea — C1.384 — IMA-EXEC-20261110-0042Z-01
- PM-00: triage de la fila sintética TASK-682 resuelto como no-tarea; no existe bloque original en `pendientes/Otros/Pendientes.md` en C1.316 (archivo vacío) ni en el blob histórico recuperado `ef47d232db3ed46317dc14f22b1cdf8f938e8405` (1.443.391 bytes); la búsqueda completa no contiene TASK-682 ni el título de la fila.
- TASK-153: seleccionada como siguiente P0 PM-01, orden local 1. Base de usuarios, departamentos, roles y propiedad ya presente parcialmente; los elementos documentales ausentes son parte del alcance original.
- TASK-153 requisitos: `pendientes/Dirección/Pendientes.md`, bloque TASK-153; fuente histórica `RECUPERACION/Pendientes_RECUPERADO.md`, líneas 6506–6548; auditoría existente `Auditoría/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md`, F41-08 y E2E-41-09.
- F17-TASK02 se mantiene en cola; su matriz legal de recargos 25/50/75 requiere triage de política antes de fijar reglas monetarias.


### IMA-EXEC-20261110-0042Z-01 — TASK-153 / C1.385
- Auditoría focal realizada sobre F41-08 y E2E-41-09 del informe FASE 41 existente.
- Hallazgos: validación de ámbito basada en payload no verificado; bypass global para roles internos; helper de propiedad no comprueba departamento; endpoints de documentos sin filtro perimetral común.
- Corrección parcial en USER: getUserContextScope basado en sesión firmada; asignaciones activas por rol y fechas; alcance institucional explícito; validateRoleScopeAccess verificado; assignRoleScope requiere actor verificado.
- Prueba dedicada añadida: tests/security/department-scope-contract.test.js; workflow .github/workflows/department-scope-contract.yml.
- CI C1.385 pendiente; TASK-153 sigue En ejecución. No marcar criterios globales como completados.

### TASK-153 — seguimiento C1.386–C1.388
- C1.386 introdujo controles Academic/Accounting y suites locales; su primera CI falló por duplicación de actor en getStudentTimeline.
- C1.387 corrigió la colisión; Task-Service security local contracts run 42737665503 success.
- C1.388 ajustó la expectativa de listado para incluir todos los documentos del mismo departamento; identity mapping run 42737873813 y Department Scope run 42737873883 success.
- Brechas abiertas: propiedad departamental ausente en expedientes/documentos estudiantiles; estructuras institucionales y de firma no encontradas; permisos de archivos laborales preexistentes; uploadPaymentVoucher aún público; referencias compartidas y operaciones granulares pendientes.
- No se cierra TASK-153 ni se crea un nuevo ID F41-08/E2E-41-09.

