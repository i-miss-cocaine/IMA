<!-- Plan Maestro original; parte 070/071; offsets Unicode [1130078,1146126); contenido original contiguo. -->

## C3.019 — cierre de TASK-154 y selección de TASK-155 (2026-12-03)
- TASK-154 / F41-Task02 queda completada en código/CI: ejecución por lotes con tamaño validado, ejecución persistente, clave idempotente por fila, ledger durable, reintentos limitados, reanudación selectiva, exportación de errores y progreso UI reconciliado con estados confirmados.
- Se revisó el bypass interno de generateInstitutionalId: las llamadas con lockAlreadyHeld=true ocurren dentro de secciones críticas con ScriptLock; skipLock/isInternalCall suministrados por el cliente no habilitan el bypass.
- Evidencia específica: GitHub Actions run 47087644648 — 14/14 pruebas PASS, sintaxis de ACCOUNTING/UI y diff check PASS. Evidencia transversal: run 47087644865 — 1100/1100 contratos Node PASS, 11/11 node --check PASS y git diff --check PASS, Node.js 24.22.3.
- No se ejecutó CLI en máquina local ni despliegues reales. La integración Apps Script/Sheets, el escenario real de interrupción 249/500, la persistencia y el estado visual quedan Pendiente beta en BETA-FUNC-158; no bloquean la implementación.
- Rama de trabajo al iniciar el cierre: 2da2d39860fe339037e41b0217c9bc513655d24b; rama base 44d9891132332e692dbe2ba8602b41f50a508a59 sin cambios.
- Siguiente tarea elegible: TASK-155 / F41-Task01 (PM-04, P0, orden 3), reversión selectiva con snapshots, detección de dependencias y conflictos, previsualización y auditoría. La dependencia TASK-154 queda satisfecha; no existe implementación de las tres funciones de rollback en ACCOUNTING.


## C3.020 — cierre de TASK-155 y selección de TASK-087 (2026-12-03)
- TASK-155 / F41-Task01 queda completada en alcance de código/CI: snapshots por fila, reversión INSERT/UPDATE selectiva, detección de dependencias y escrituras posteriores, previsualización, autorización Admin/Director, motivo/confirmación y auditoría de reversión sin borrar el evento original.
- Correcciones de revisión: compensador USER con previewOnly no destructivo; rechazo de identificadores de destino duplicados en USER/ACADEMIC/ACCOUNTING; escaneo de dependencias fail-closed ante JSON candidato malformado; acceso institucional de Admin/Director sin alterar la propiedad normal de reanudación.
- Evidencia CI: GitHub Actions run 47099831691, SHA 76e6fced340462eb185beabd1d0159213994b75e — SUCCESS; 32/32 pruebas Node PASS, 4/4 node --check PASS y git diff --check PASS (Node.js 24).
- Node CLI local NOT RUN: el checkout local falló por DNS (Could not resolve host: github.com); la misma suite y sintaxis se ejecutaron en el runner remoto, sin atribuir ese resultado a ejecución local.
- Beta real Apps Script/Sheets/Drive pendiente en BETA-FUNC-159; no bloquea el cierre de código/CI.
- HEAD de reanudación: 2da2d39860fe339037e41b0217c9bc513655d24b. HEAD funcional/CI: 76e6fced340462eb185beabd1d0159213994b75e. Rama base: 44d9891132332e692dbe2ba8602b41f50a508a59, sin cambios.
- Siguiente tarea elegible: TASK-087 / F30-Task05 (P0, orden 5). No declara dependencias; existe una previsualización parcial por conteo de filas, pero faltan comparación granular, simulación persistida y restauración selectiva con integridad.


## C3.021 — cierre de TASK-087 y selección de TASK-132 (2026-12-03)
- TASK-087 / F30-Task05 queda completada en alcance de código/CI. La simulación compara datasets configurados por ID y contenido; calcula filas idénticas, solo en backup, solo en vivo, modificadas, duplicadas, faltantes y compatibilidad de esquema; expone grupos lógicos y hojas no soportadas.
- La integridad del backup valida JSON/metadata, spreadsheet de origen y SHA-256. Los checksums legacy se pueden inspeccionar pero no restaurar. La simulación queda persistida con el impacto completo, checksum y hash de simulación en \`SimulacionesRestauracion\`; las hojas operativas permanecen sin cambios durante el preview.
- La restauración es selectiva, con confirmación reforzada, \`ScriptLock\`, revalidación del impacto antes y después del pre-backup, verificación SHA-256 del pre-backup antes de escribir, control de dependencias salientes y entrantes, preservación configurable de calificaciones, suite posterior, rollback desde el pre-backup e idempotencia.
- Revisión de seguridad/regresión: referencias entrantes desde datasets no seleccionados bloquean la eliminación de IDs todavía usados; claves de referencia ambiguas, esquema incompatible, IDs duplicados, checksum inválido, simulación vencida o impacto obsoleto fallan cerrados. El fallo posterior restaura el snapshot previo y queda auditado.
- Contratos: \`tests/contracts/academic-backup-restore-dry-run.contract.test.js\`, incluyendo checksum/tampering, backup de otra institución, diff, referencias entrantes/salientes, grupos opcionales, hojas vacías, preview no destructivo, protección histórica, stale preview, cambio concurrente durante pre-backup, pre-backup inválido, rollback e idempotencia.
- GitHub Actions run 47104866832, SHA exacto \`0b07a1bc04ce4da596f2b8a3c6b91837fc1fd801\`: SUCCESS; 49/49 pruebas Node PASS, 4/4 \`node --check\` PASS, \`git diff --check HEAD^ HEAD\` PASS y diff de TASK-087 desde el HEAD de entrada C3.020 PASS. Runner Node.js 24.
- Una comprobación global base→rama detectó whitespace histórico en archivos de tareas anteriores; no se alteraron líneas ajenas. El workflow quedó configurado para revisar el diff acotado a la tarea desde el HEAD de entrada C3.020.
- Node CLI local NOT RUN: no se dispone de checkout/runtime local; las pruebas de Node y sintaxis se ejecutaron en el runner remoto de GitHub Actions. Apps Script/Sheets/Drive real queda Pendiente beta en BETA-FUNC-160; no bloquea el cierre de código/CI.
- HEAD de entrada: \`3579be5157743a27101bbb214dc543f22040d764\` (cierre documental C3.020). HEAD funcional/CI: \`0b07a1bc04ce4da596f2b8a3c6b91837fc1fd801\`. Rama base \`NG_beta_0.0.0.1\` verificada en \`44d9891132332e692dbe2ba8602b41f50a508a59\`, sin cambios.
- Siguiente tarea elegible: TASK-132 / F39-Task01 (PM-04, P0, orden 1), inventario documental legado. Se verificó que \`CatalogoDepartamentos\`, \`getInstitutionalDepartmentScope_\`, \`requireInstitutionalDepartmentScope_\`, \`getInstitutionalDepartmentRecord_\` y el control de rol/ámbito ya existen. El backend de inventario está implementado parcialmente; la interfaz para alta, edición, filtros y exportación sigue pendiente. TASK-093/094 permanecen detrás de F31-Task01/02; TASK-132 es la siguiente tarea topológica elegible.


## C3.022 — cierre de TASK-132 y selección de TASK-133 (2026-12-03)
- TASK-132 / F39-Task01 queda completada en alcance de código/CI. Se conserva el backend USER existente y se completa la interfaz de registro/edición, filtros, paginación y exportación CSV; no se creó un endpoint ACCOUNTING duplicado.
- La consulta incorpora catálogo de departamentos activos filtrado por ámbito; Dirección obtiene el inventario consolidado únicamente con rol y scope institucional verificados. La interfaz está enlazada desde Dirección, Secretaría, Contabilidad, Recursos Humanos y Coordinación.
- Seguridad y regresión: ID documental estable; clave de origen duplicada rechazada aunque cambie el nombre; departamento propietario inmutable; historial con actor/fecha/valores anterior y nuevo; revalidación de ámbito bajo ScriptLock; rollback de la fila si falla el historial; respuestas de consulta obsoletas ignoradas por secuencia de solicitud.
- Contrato: `tests/contracts/user-legacy-document-inventory.contract.test.js`, con escenarios de catálogo ambiguo, alcance departamental, vista institucional, alta/edición, deduplicación, revocación bajo lock y compensación de fallos.
- CI final: GitHub Actions run 47109311934, SHA exacto `04403a3ab29a0e281c97292f253f515d194f9c7a`: SUCCESS; 1142/1142 Node PASS, 12/12 `node --check` PASS y `git diff --check HEAD^ HEAD` PASS, runner Node.js 24.
- Node CLI local NOT RUN: Node 22.16.0 disponible, pero checkout local falló por DNS de github.com. La evidencia de ejecución es CI/REMOTO, no local. La beta Apps Script/Sheets real queda Pendiente beta en BETA-FUNC-161 y no bloquea el cierre de código.
- Commits funcionales y de pruebas: `7570a022fdc56d572b8e510ff190bbb1f88b9cc9`, `3835038ded3e341acb579a250f3c1dcbf19d5c1c`, `e05ed4779b9706a1853e29c4189a76b40387faea`, `2961b7d8580c3cc6f0cd6593fbf710ec214dcc8d`, `8febf55f7a9b3c5abdcfeef313ffb9d4c75f4a46`, `d313ba8a749c1c32156372aa111d64bb05d73ea7`, `e6c30e774b7fbf5d4240192998740126cd4f9a17`, `04403a3ab29a0e281c97292f253f515d194f9c7a`.
- HEAD de entrada: `02983d857819e024cd7f60877d44ca447138868c`. HEAD funcional/CI: `04403a3ab29a0e281c97292f253f515d194f9c7a`. Rama base `NG_beta_0.0.0.1` permanece en `44d9891132332e692dbe2ba8602b41f50a508a59`, sin cambios.
- Siguiente tarea elegible: TASK-133 / F39-Task03 (PM-04, P0, orden 2). Su dependencia F39-Task01 queda satisfecha. Continuar con validación física, estructural y semántica previa a la incorporación de archivos; no confundir su trabajo con la integración beta pendiente de TASK-132.


===============================================================================
C3.023 — IMA-ITER-20261203-020
===============================================================================
- Implementación registrada: TASK-133 / F39-Task03 — motor de validación multinivel de archivos y documentos; cierre formal pendiente de su prerrequisito F39-Task02 / TASK-134.
- Rama exclusiva: NG_beta_0.0.0.1_work. Rama base de solo lectura: NG_beta_0.0.0.1.
- HEAD de entrada: 04403a3ab29a0e281c97292f253f515d194f9c7a.
- Implementación y revisión: validación binaria con Magic Bytes, MIME/extensión, tamaño, Base64, truncamiento, contenido activo y límites ZIP; validación XML/estructura DOCX/XLSX; conteo de párrafos, tablas, controles y campos DOCX; clasificación PDF por página (vectorial, escaneada, mixta, vacía o no analizada); análisis Excel de hojas, encabezados, fórmulas, celdas combinadas y tipos; preflight semántico/relacional con snapshots tenant-scoped, detección de referencias huérfanas/sobrescrituras, hash invalidable y vista previa sin persistencia.
- Correcciones: inicialización de errores/advertencias/bloqueos antes de ejecutar validadores; la UI PDF distingue páginas vectoriales de páginas vacías; los tres servicios propietarios rechazan DOCX/XLSX cuando la verificación XML no está disponible o no devuelve estructura verificada.
- Integridad: la importación parcial requiere confirmación booleana explícita; solo conserva filas elegibles; errores aislados no descartan filas válidas; los destinos remotos sin snapshot verificable permanecen bloqueados. No se declara escritura real ni persistencia de negocio durante preflight.
- Archivos funcionales revisados: `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`, `js/teacher.js`, `teacher-dashboard.html`, `tests/contracts/accounting-import-multilevel-validation.contract.test.js`, workflows de contratos.
- Pruebas: GitHub Actions run 47137972312 SUCCESS — 49/49 contratos complementarios y 14/14 pruebas TASK-133; cinco pasos `node --check`, `git diff --check` y revisión del alcance PASS. Run 47137972182 SUCCESS — suite Node.js 24 completa 1,156/1,156 PASS, 12/12 `node --check` y `git diff --check` PASS.
- Node CLI local NOT RUN; la ejecución reproducible fue realizada por los runners Node.js 24 de GitHub Actions.
- Beta: BETA-FUNC-162 Pendiente para deployments Apps Script, Drive/Sheets reales, OCR/Drive Advanced Service v2, documentos anonimizados y accesibilidad manual. Esta validación institucional no se declara realizada ni bloquea el cierre de código/CI.
- HEAD funcional/CI antes del registro: a982d1c0f8e8ab93ee8408df8416cd4ba7657bed. Rama base verificada en 44d9891132332e692dbe2ba8602b41f50a508a59, sin modificaciones.
- Siguiente tarea elegible: TASK-134 / F39-Task02 (PM-04, P0, orden 3), deduplicación criptográfica SHA-256. Dependencia declarada F39-Task01 satisfecha; al completarla quedará satisfecha la dependencia de TASK-133/F39-Task03. Beta TASK-132 permanece como actividad separada.
===============================================================================


===============================================================================
C3.024 — IMA-ITER-20261203-021
===============================================================================
- Objetivo cerrado: TASK-134 / F39-Task02 — deduplicación criptográfica SHA-256. Al satisfacerse F39-Task02 queda satisfecha la dependencia de TASK-133 / F39-Task03; ambos quedan cerrados en código/CI.
- Rama exclusiva: NG_beta_0.0.0.1_work. Rama base de solo lectura: NG_beta_0.0.0.1.
- HEAD funcional/CI antes del registro: 0a0de227ffcb4da7d8d173270a04f2560821cf38.
- Implementación: Academic calcula SHA-256 de bytes originales antes de crear archivos, persiste HashSHA256 y metadatos de versión, serializa duplicados bajo ScriptLock, revalida identidad/rol/scope, clasifica duplicados actuales e históricos y permite referencias que reutilizan DriveFileId según política institucional. La consulta/descarga y restauración verifican hash; una discrepancia bloquea la entrega. La conciliación periódica usa DriveFileId y reporta hashes correctos, discrepantes y registros legados sin hash.
- Integraciones propietarias existentes revisadas: USER calcula HashSHA256 del binario recibido en InventarioDocumentalLegado y rechaza duplicados dentro de la institución; ACCOUNTING calcula hash del XLSX, lo liga a previewHash y registra AuditoriaMigracionesArchivos por ejecución. No se crea repositorio físico contable.
- Corrección de revisión: reconcileDocumentStorageIntegrity utiliza el índice DriveFileId correcto y verifica el contenido binario; se añadieron contratos para discrepancia y ausencia histórica de hash.
- Archivos funcionales y contratos: backend/academic-service/Code.gs; tests/contracts/academic-student-document-sha256-dedup.contract.test.js; academic-document-audit-scope.contract.test.js; academic-document-restore-rollback.contract.test.js; academic-document-restore-scope.contract.test.js; academic-student-document-upload-rollback.contract.test.js; .github/workflows/accounting-import-batch-resume.yml.
- Pruebas: Developer Service Registry run 47142136515 SUCCESS — 1,167/1,167 pruebas Node PASS, 12/12 node --check y git diff --check PASS, Node.js 24.22.2. Critical Data Operations Contracts run 47141897181 SUCCESS — 49/49 contratos PASS.
- Node CLI local NOT RUN; ejecución Node remota en GitHub Actions. No se declara runtime local.
- Beta: BETA-FUNC-163 Pendiente para Apps Script/Drive/Sheets reales. TASK-133 conserva BETA-FUNC-162 Pendiente para OCR/OpenXML real y accesibilidad.
- Dependencias/siguiente trabajo: F34-Task04 y F39-Task02 satisfechas. F29-Task11/15 (TASK-265/TASK-267) condicionan migración masiva/bitácora; F27-Task03 (TASK-151/152) condiciona manifiesto y restauración de backups. Conforme a Plan §6.1 se aísla el subflujo de documentos laborales/escolares en TASK-144/F40-02; no se declara completa la integración de backups ni migraciones. TASK-135 permanece bloqueada por TASK-144 y la dependencia de IDs.
- Rama base verificada en 44d9891132332e692dbe2ba8602b41f50a508a59, sin modificaciones.
===============================================================================

## Registro de ejecución C3.025 — TASK-144 / F40-02
- Cierre de implementación/código/CI para SHA-256 en documentos laborales y escolares: persistencia por binario/versión, metadatos técnicos, verificación fail-closed en consulta/descarga y migración histórica explícita.
- Se corrigió la revalidación de identidad bajo ScriptLock en generación y verificación CUV; se añadieron contratos para revalidación, bloqueo ocupado y liberación del lock.
- GitHub Actions final: run 47214154678 (80/80, 14/14 y 11/11; sintaxis y diff-check PASS) y run 47214154703 (1,185/1,185 Node PASS; 16/16 node --check; diff-check PASS), Node 24.22.3.
- BETA-FUNC-164 registra las pruebas pendientes con deployments reales; no se declara validación productiva.
- Próximo subflujo: TASK-142 / F40-01, aislar el proxy autenticado de los permisos de Auditor que pertenecen a TASK-147.

