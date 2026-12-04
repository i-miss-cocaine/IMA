<!-- Plan Maestro original; parte 027/071; offsets Unicode [429155,446040); contenido original contiguo. -->

- TASK-636 — PM-01/P0 — En ejecución. Code Review añade confirmación explícita al handler de recuperación del journal durable: claims Administrador/Desarrollador, confirmed=true y código RECOVER-TASK-SERVICE-RESTORE.
- Se amplía el contrato estático. Node, Apps Script, Sheets/Drive aislados e interrupciones forzadas siguen pendientes.
- closeAcademicYear permanece BACKUP_REQUIRED; AUD-NG-369 abierto.
- Checkpoint C1.314: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.314; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.314.


## 10.13 Seguimiento de ejecución del Plan Maestro — C1.315
- TASK-636 — PM-01/P0 — En ejecución. C1.315 serializa la recuperación del journal y persiste progreso/idMap en un archivo Drive para hacer idempotente la recreación de activos ante interrupciones.
- Se agregan marcadores deterministas, validación de hash/tamaño, nombre y carpeta padre, estados válidos del journal y conservación de RECOVERY_REQUIRED ante fallos.
- Contrato estático equivalente: 42/42 comprobaciones pasaron en runtime JavaScript de la sesión; no es ejecución Node. Apps Script/Sheets/Drive aislados e interrupciones forzadas pendientes.
- closeAcademicYear permanece BACKUP_REQUIRED; AUD-NG-369 abierto.
- Checkpoint C1.315: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.315; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.315.


## 10.14 Seguimiento de ejecución del Plan Maestro — C1.316
- TASK-636 — PM-01/P0 — En ejecución. El contrato estático Node ya se ejecuta automáticamente en GitHub Actions restringido a NG_beta_0.0.0.1_work.
- Runs 42659818881 y 42659961195: completed/success; run 42659961195 usa Node 24 y actions v7. El log confirma “Task-Service backup/restore static contract checks passed.”
- No existen appsscript.json, .clasp.json ni proyecto/fixture Apps Script/Sheets/Drive aislado en el repositorio. La certificación dinámica sigue pendiente y no se habilita closeAcademicYear.
- Checkpoint C1.316: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.316; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.316.



## 10.15 Seguimiento de ejecución del Plan Maestro — C1.317
- Se verifica HEAD de trabajo 31262d5ccbfc46a5f87a5d0fc9c363b177283d9a y rama base protegida 44d9891132332e692dbe2ba8602b41f50a508a59; la base permanece idéntica.
- Se mantiene TASK-636 — PM-01/P0 — En ejecución. No se repite la auditoría ni se crea informe paralelo; expediente principal AUDITORIA_TASK-636_C1.305.md y protocolo §19.6 aplicado.
- El contrato estático Node permanece aprobado en los runs 42659818881 y 42659961195. El segundo usa Node24/actions v7 y todos sus pasos concluyeron success.
- La integración real sigue bloqueada por ausencia de proyecto Apps Script/deployment autorizado y fixtures aislados de Spreadsheet/Drive. No se ejecutan restauraciones destructivas en producción.
- closeAcademicYear continúa BACKUP_REQUIRED; AUD-NG-369 abierto. Próximo paso: habilitar entorno aislado autorizado y ejecutar create/verify/restore con interrupciones controladas y comprobación de integridad.
- Checkpoint C1.317: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.317; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.317.


## 10.16 Seguimiento de ejecución del Plan Maestro — C1.318
- PM-00 cerrado; TASK-068 seleccionada en PM-01 por P0, orden local 1 y dependencia declarada ninguna. Requisito: pendientes/Dirección/Pendientes.md — TASK-068.
- TASK-636 sigue En ejecución por bloqueo externo; no es dependencia declarada de TASK-068 y no se modifica.
- Auditoría preimplementación concluida en expediente único Auditoría/AUDITORIA_TASK-068_C1.318.md.
- AUD-NG-377/378/379 pertenecen a TASK-068; no se crean tareas derivadas.
- TASK-068 pasa a En ejecución, no Completada. Implementación pendiente: fuente central, resolvers, revisión humana, bitácora append-only, importación idempotente y pruebas aisladas.


## 10.17 Seguimiento TASK-068 — C1.319
- Regla de respaldo Git histórico incorporada en metodología §3.14.1, FASE 3 y §19.4 A.3.
- Implementación parcial: tabla de correspondencias/bitácora, alta idempotente con lock, resolvers bidireccionales, revisión humana y RBAC estricto; Accounting-Service incorpora resolver y bloquea importación sin escritor destino.
- Requiere configurar IMA_INSTITUTION_ID en ambos proyectos Apps Script; no se acepta valor desde cliente.
- AUD-NG-377 y AUD-NG-379 parcialmente atendidos; AUD-NG-378 abierto por falta de escritor destino. TASK-068 permanece En ejecución.
- Test estático y workflow CI Node 24 añadidos; runtime Apps Script, Sheets aislado y dos fuentes siguen pendientes.


## Seguimiento TASK-068 — C1.320
- IndexedDB v5 añade identity_mapping_cache como caché no autoritativa, aislada por institución/origen/tipo/ID legado; únicamente admite correspondencias confirmadas por backend.
- js/api.js incorpora seis wrappers para las acciones de correspondencia del User-Service.
- Test estático amplía compilación de JS cliente y assertions del contrato. Runtime de navegador, integración UI, Apps Script/Sheets y persistencia destino continúan pendientes. TASK-068 En ejecución.


## Seguimiento TASK-068 — C1.321
- Las lecturas de correspondencias e historial dejan de crear hojas; las operaciones de escritura inicializan/verifican hojas bajo ScriptLock.
- Confirmación de destino fail-closed: solo tipos persona y usuario/user con IDs presentes en Personas.PersonaID o Usuarios.UserId. Otros tipos requieren validador específico.
- Bitácora sanitiza motivo/actor/ámbito; motivo limitado a 2.000 caracteres. hashRegistroOrigen se calcula en backend y se ignora el hash enviado por cliente.
- Sin pruebas runtime. Importador destino sigue bloqueado. TASK-068 En ejecución.


## Seguimiento TASK-068 — C1.322
- Validación de destinos ampliada a persona, usuario/cuenta, estudiante, responsable, asignatura, matrícula y documento, usando hojas/columnas observadas en USER/ACADEMIC y el mismo SPREADSHEET_ID versionado.
- Empleado, curso y otros tipos no tienen aún un esquema canónico probado; la confirmación se bloquea para ellos.
- La verificación es estática; runtime y writer de importación permanecen pendientes. TASK-068 En ejecución.


## Seguimiento TASK-068 — C1.323: escritores destino
- Se verificó que ACCOUNTING carece de UrlFetchApp.fetch operativo; los helpers HMAC no prueban transporte interservicio.
- Los handlers ACADEMIC de admisión y matrícula tienen precondiciones y efectos secundarios específicos, no son escritores genéricos intercambiables.
- No se habilita persistencia directa sin contrato de entidad, idempotencia, relaciones y compensación. Importación sigue fail-closed; AUD-NG-378 abierto.

## Seguimiento TASK-068 — C1.328 / continuidad y bloqueo de selección
- Sesión IMA-EXEC-20261109-1909Z-01; HEAD de partida 431fdff7c695f0507a96e533b391cb69ff9fdb62; rama base 44d9891132332e692dbe2ba8602b41f50a508a59 sin cambios; comparación: ahead 404, behind 0.
- C1.327 coincide con el HEAD actual. Workflow Identity mapping contract run 42672774951/job 129349656231: completed/success; AUD-NG-381 resuelto.
- TASK-068 pasa a Bloqueada por AUD-NG-378: faltan deployments USER/ACADEMIC de prueba, endpoint autenticado, secreto dedicado en Script Properties, IMA_INSTITUTION_ID aislado y Spreadsheet fixtures. No se habilita escritura cruzada ni se presume configuración remota.
- La selección PM-01 no puede cerrarse de forma segura: TASK-006 depende de F16-TASK01/02 pendientes; TASK-153 no acredita sus dependencias de usuarios/roles/propiedad; F17-TASK02 es una ampliación reconciliada de TASK-008, no una tarea independiente. El backlog Otros requerido por §9 no se pudo leer vía API; blobs y recuperación por git show quedan registrados en C1.328.
- No se selecciona tarea alternativa ni se salta de fase hasta recuperar y leer íntegramente los requisitos P0 de Otros y volver a aplicar §6.1. No se crean IDs duplicados.
- Sin cambios de código ni nuevas pruebas en esta iteración. Requisito TASK-068: pendientes/Dirección/Pendientes.md, líneas 301–345; fila correspondiente de §9.
- Siguiente acción: recuperar los archivos desde el HEAD C1.328, verificar sus blob SHA y reevaluar la cola PM-01; reanudar TASK-068 cuando se acrediten los prerequisitos externos seguros.


## 10.18 Corrección de rumbo — C1.331 / continuidad desde C1.316
- Baseline lógico válido: C1.316, commit 31262d5ccbfc46a5f87a5d0fc9c363b177283d9a. Los registros C1.317–C1.330 no gobiernan estados, selección ni evidencia; se preservan commits y código sin reset ni revert.
- La nueva normativa §21.5 aplica: pruebas locales ejecutables deben completarse; deployment, Apps Script/Sheets/Drive reales y HTTP/E2E vivos se difieren a beta_test.txt y no bloquean por sí solos el cierre de implementación.
- TASK-636 permanece En ejecución; AUD-NG-369 tiene su integración remota diferida a BETA-FUNC-007. Continúan pendientes de revalidación local los alcances AUD-NG-001/002/306/368/370/371; no se declara la tarea completada.
- Siguiente tarea PM-01 seleccionada: TASK-068, P0, orden local 1, dependencia declarada ninguna; se ejecutará en el commit siguiente tras auditoría/revalidación independiente.


## 10.19 Corrección focalizada — C1.332 / harness TASK-636
- Se corrige el extractor de funciones y separadores VM del contrato Node local para usar String.fromCharCode(10); no se modifica código de producto.
- CI debe ejecutarse tras publicar y su resultado se registra antes de continuar con la siguiente tarea.


## 10.20 Corrección del harness — C1.333
- El run 42708635543 falló en el extractor de helpers del contrato Node, antes de ejecutar pruebas locales. Se reemplaza por conteo balanceado de llaves, sin cambios de producto.
- No iniciar la tarea siguiente hasta observar resultado CI del contrato corregido.


## 10.21 Corrección de fixture local — C1.334
- El contrato Node superó extracción y parseo, pero el fixture Date externo no era instanceof Date dentro del VM. Se crea el Date en el contexto aislado; sin cambios de producto. Esperar CI nuevo.


## 10.22 Corrección del fixture Date — C1.335
- CI 42708904660 detectó que el fixture Date se creó en un contexto VM distinto al helper. Se corrige usando snapshotContext explícitamente; producción sin cambios. Esperar CI nuevo.



## 10.23 TASK-068 — C1.336 / clasificación local de candidatos
- Se revalida TASK-068 desde el requisito original. La importación sigue sin writer y no persiste entidades; AUD-NG-378 es brecha de implementación, no beta.
- Se implementa clasificación conservadora con identificación/código institucional, email, fecha de nacimiento, responsable e historial de matrícula. No hay fusión automática y la revisión queda restringida a Secretaría/Administrador con sesión verificada.
- Pruebas locales Node añadidas; esperar CI. TASK-068 En ejecución; siguiente bloque: contrato de writer por entidad propietaria y transporte interservicio autenticado.



## 10.24 Verificación C1.337
- TASK-636: run 42709000536 completed/success en contrato local Node, SHA-256 y snapshots. La certificación de integración queda Pendiente beta; closeAcademicYear permanece BACKUP_REQUIRED.
- TASK-068: run 42709559046 falló por aserción de formato heredada sobre fusionAutomaticaPermitida; se normaliza el literal y se requiere nuevo CI. No se cambia la regla de no fusión automática.



## 10.25 Resultados C1.338 — continuidad y estado de tareas
- TASK-636: run 42709000536 completed/success para parseo Node, contrato, SHA-256 y snapshots locales. BETA-FUNC-007 sigue Pendiente beta; closeAcademicYear continúa BACKUP_REQUIRED.
- TASK-068: run 42709680737 completed/success para contrato de identidad y transporte; la clasificación conservadora pasa sus pruebas locales.
- TASK-068 no se completa: el importador todavía devuelve DESTINATION_WRITER_NOT_CONFIGURED y no persiste entidades ni reimportaciones idempotentes. AUD-NG-378 permanece como brecha de implementación.
- Próxima iteración: writer explícito por entidad/servicio propietario, con pruebas locales de idempotencia y compensación antes de diferir la llamada HTTP real a beta.


## 10.23 TASK-068 — iteración C1.339: writers por owner service
- USER: persona. ACADEMIC: estudiante, responsable, asignatura, matrícula y documento.
- Writers internos con allowlist/esquema, upsert por ID interno, journal durable, idempotencia y compensación con precondición de estado.
- Pruebas locales Node agregadas; CI pendiente de observar. Sin servicios vivos ni beta.
- TASK-068 permanece En ejecución; siguiente iteración implementará transporte autenticado ACCOUNTING→USER/ACADEMIC y orquestación de importación.


## 10.24 Corrección de fixture TASK-068 — C1.340
- El run 42712140456 falló porque el mock insertSheet incluía un encabezado antes de que el helper lo inicializara; el writer no fue el origen del fallo.
- El mock ahora representa una hoja nueva vacía. Producción sin cambios; nuevo CI pendiente.


## 10.25 TASK-068 — iteración C1.341: transporte autenticado y orquestación
- ACCOUNTING enruta por entidad al owner USER/ACADEMIC mediante URLs HTTPS configuradas; secreto IMA_MIGRATION_HMAC_SECRET obligatorio (>=32 caracteres), sin fallback.
- Sobre HMAC-SHA256 con target/source binding, timestamp 5 min y anti-replay; dispatch interno privado de write/compensate.
- importDataWithColumnMapping resuelve correspondencia confirmada, mapea campos destino→origen, idempotencia por contenido y compensación inversa del lote.
- Pruebas Node locales de firma, alteración, origen, destino y replay. CI pendiente; no HTTP real/deployment/beta.
- TASK-068 continúa En ejecución; BETA-FUNC-008 Pendiente beta. Siguiente: tests locales integrales del orquestador con UrlFetchApp/SpreadsheetApp mocks.


## 10.26 Corrección de contrato heredado — C1.342
- El run 42712755670 falló antes de los nuevos casos HMAC por una aserción que todavía exigía DESTINATION_WRITER_NOT_CONFIGURED.
- Se reemplaza por verificaciones de ausencia del bloqueo antiguo, configuración obligatoria del transporte y rollback de lote. Código de producción sin cambios; CI nuevo pendiente.


## 10.27 Ajuste de aserciones HMAC — C1.343
- El run 42712911846 superó los casos funcionales locales de writer y HMAC, pero falló en aserciones que esperaban getProperty(URL) literal.
- Se verifican los valores urlProperty del registro de rutas, que es la forma real de acceso en la implementación. Sin cambios de producción; CI nuevo pendiente.


## 10.28 TASK-068 — integridad de snapshots y pruebas de writer real C1.344
- CI 42713049025: success en contrato de identidad/HMAC y TASK-030 transport scope.
- Los snapshots de compensación ahora codifican Date con marcador tipado y los reconstruyen como Date; evita degradar celdas de fecha a strings en rollback.
- El harness Node extrae los helpers reales de USER/ACADEMIC; cubre insert, retry idempotente, conflicto, compensación insert y UPDATE con restauración de Date.
- Nuevo CI pendiente; no servicios vivos ni beta.


## 10.29 Corrección del harness real — C1.345
- Se elimina el uso de copias duplicadas de helpers en runMigrationWriterFixture y se pasan los fuentes reales USER/ACADEMIC para extraer constantes y funciones writer.
- Los fixtures cubren insert, retry, conflicto, compensación insert, update y restauración de Date tipado. Código de producción sin cambios; CI pendiente.


## 10.30 Corrección de snapshots Date — C1.346
- El run 42713422124 detectó que los helpers de serialización tipada no existían porque la inserción buscaba otra firma de migrationSafeCell_. Se incorporan ambos helpers en USER/ACADEMIC; CI pendiente.


## 10.31 Ajuste del fixture writer real — C1.347
- El run 42713587990 detectó referencia target no inicializada en el mock. Se obtiene la hoja tras la primera escritura del writer real; producción sin cambios. CI pendiente.


## 10.32 TASK-068 — orquestación local de importación C1.348
- CI 42713722818: success (identity mapping + TASK-030 transport scope).
- Se agregan fixtures Node con fuentes LEGACY_A/LEGACY_B que resuelven al mismo ID interno, reintento, idempotencia, rollback inverso, compensación fallida y validación de destino/correspondencia pendiente.
- Se extrae y ejecuta código real del orquestador ACCOUNTING; sin UrlFetchApp ni servicios vivos. CI del nuevo contrato pendiente; BETA-FUNC-008 sigue Pendiente beta.


## 10.33 TASK-068 — C1.349: separación conservadora de homónimos
- Se detectó que el clasificador no vetaba coincidencias si identificación nacional, código institucional o fecha de nacimiento estaban presentes en ambos registros y diferían.
- Se añade veto de evidencia fuerte contradictoria y pruebas locales de homónimos; no se permite fusión automática.
- TASK-068 permanece En ejecución; pendiente cobertura local de cache IndexedDB, múltiples referencias confirmadas y relaciones. BETA-FUNC-008 continúa Pendiente beta.


