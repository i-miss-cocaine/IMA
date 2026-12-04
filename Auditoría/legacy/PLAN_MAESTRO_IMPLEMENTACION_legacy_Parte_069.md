<!-- Plan Maestro original; parte 069/071; offsets Unicode [1113181,1130078); contenido original contiguo. -->

### Ejecución C1.748 — TASK-153 — restauración transaccional de versiones documentales (2026-12-02)
- Auditoría de `restoreDocumentVersion` encontró que el historial de la versión actual se anexaba antes de actualizar el documento, pero un error de Sheets podía dejar un historial falso o una restauración aplicada que el cliente recibía como fallida.
- Se conserva snapshot de la fila actual y se verifica la fila esperada después de cualquier error de escritura. Si la restauración quedó persistida, se reconcilia como éxito; si no, se restaura la fila anterior y se elimina el VersionID de historial creado por el intento. Lecturas ambiguas o fallos de compensación producen `DOCUMENT_RESTORE_COMMIT_STATE_UNCERTAIN` o `DOCUMENT_RESTORE_ROLLBACK_INCOMPLETE`, sin borrar evidencia.
- Contrato nuevo `academic-document-restore-rollback.contract.test.js`: 5 escenarios de fallo antes/después de setValues, append de historial con ACK perdido, fallo de limpieza y lock ocupado.
- CI: GitHub Actions run 46888249930, SHA exacto ad9369d0c19ceec8868d67005522659fb7aec196, SUCCESS: 845/845 pruebas Node.js PASS, 11/11 node --check PASS, git diff --check PASS y job contract SUCCESS.
- Node CLI local NOT RUN; evidencia CI remota. BETA-FUNC-065 Pendiente para Apps Script/Sheets/Drive real. TASK-153 permanece En ejecución; no se crea C3.018.


### Ejecución C1.749 — TASK-153 — evaluación local de referencias interdepartamentales (2026-12-02)
- Se eliminó la consulta interservicio a USER para decidir referencias en `authorizeAccountingDepartmentReferenceRead_` y `authorizeAcademicDepartmentReferenceRead_`, conforme a Normas_Desarollo.md §17.8. La identidad sigue usando los verificadores ya establecidos por cada servicio; la decisión de referencia ya no se delega a USER.
- Cada servicio resuelve localmente el propietario único activo en `ResourceOwnership`, la política en `ConfiguracionInstitucional` (default estricto), las concesiones locales en `DepartmentReferenceGrants`, los campos/documentos permitidos y la auditoría en `LogsSistema`. La evaluación falla cerrada ante propietario ausente/ambiguo, departamento activo no seleccionado, esquema inválido, concesión vencida/revocada o auditoría no persistida.
- Contratos nuevos `department-reference-local-authorization.contract.test.js` (16 escenarios combinados ACCOUNTING/ACADEMIC) y actualización de `department-reference-authorization.contract.test.js`: se sustituyeron las expectativas obsoletas de consulta remota por comprobaciones locales. No se eliminó cobertura.
- CI inicial 46890150635 falló por diff-check (líneas vacías finales); run 46890150635 también reveló dos pruebas heredadas que aún esperaban USER. Se corrigió formato y se actualizaron esos contratos. CI final 46890372737, SHA exacto 8ecd771520214f740d75a933b2e690cbf2c3ab37, SUCCESS: 861/861 pruebas Node.js PASS, 11/11 node --check PASS, git diff --check PASS y job contract SUCCESS.
- Node CLI local NOT RUN; evidencia CI remota. Las concesiones locales se leen, pero la administración local de creación/revocación y el ajuste de política aún debe completarse en C1.750; no se afirma funcionalidad completa de gestión hasta ese cambio. BETA-FUNC-066 queda Pendiente. TASK-153 permanece En ejecución; no C3.018.

### Continuidad C1.750-T153-26/27 — referencias locales y supervisión académica (2026-12-02)
- C1.750-T153-26: ACCOUNTING y ACADEMIC revalidan el permiso dinámico exacto de cada acción de política/concesiones después de adquirir ScriptLock; contratos prueban revocación del permiso antes de la lectura/escritura. CI run 47012299382: 996/996 Node PASS, 11/11 node --check y diff-check PASS.
- C1.750-T153-27: lecturas y escrituras de rúbricas de supervisión limitadas por ámbito de área; altas/actualizaciones serializadas, IDs únicos, reconciliación de ACK perdido y compensación de escritura. Contratos read-no-side-effects (5) y write-scope (12). CI run 47013032010: 1010/1010 Node PASS, 11/11 node --check y diff-check PASS.
- Node CLI local NOT RUN por la limitación DNS ya registrada en Normas_Desarollo.md §17.9; la evidencia es GitHub Actions remoto. La validación real de Apps Script/Sheets permanece en BETA-FUNC-066 y BETA-FUNC-157.
- TASK-153 continúa En ejecución. C3.017 sigue siendo el último checkpoint formal; no se declara cierre global ni se crea C3.018.
- Siguiente alcance elegible: auditar las mutaciones restantes del módulo de supervisión (observaciones, cambio de estado y planes de mejora) para verificar identidad, ámbito, permiso dinámico, lock, consistencia y compensación; después continuar el inventario transversal de búsquedas, importaciones y exportaciones.


### Continuidad C1.750-T153-28 — resolver de asignaciones para planificación y supervisión (2026-12-02)
- Se restauró `isAcademicPlanningAssignmentInScope_`, que era invocado por las lecturas de supervisión y planificación pedagógica y por las escrituras de planificación, pero no existía en el servicio. El helper resuelve asignaciones activas del docente, oferta única, materia, grado, sección, periodo cuando se proporciona y pertenencia al ámbito departamental; usa caché por docente y falla cerrado ante catálogo/identidad/asignación ausente o resultados ambiguos.
- Se corrigió el fixture de lectura `academic-pedagogical-planning-read-scope.contract.test.js`: sus encabezados eran de un esquema anterior y no coincidían con el contrato canónico de `savePedagogicalPlanning` / `getPedagogicalPlannings`. Solo se alinearon nombres de encabezados; se conservaron escenarios y aserciones.
- Commits: `3ccf2bf13fa4e3194871c09bb6d6ad7a35fd779c` (helper) y `62eb12c3b4ec97ccd0e662c0cfdc53512a6d1f74` (fixture).
- Diagnóstico CI: run 47016432773 falló porque el helper faltaba; run 47038046064, tras restaurarlo, expuso tres fallos de fixture por esquema legado. Sin retirar pruebas ni relajar aserciones, se alineó el fixture.
- CI final: GitHub Actions run 47038197717, SHA exacto `62eb12c3b4ec97ccd0e662c0cfdc53512a6d1f74`, SUCCESS: 1064/1064 Node PASS, 0 FAIL; 11/11 `node --check` PASS y `git diff --check HEAD^ HEAD` PASS.
- Node CLI local NOT RUN: el checkout volvió a fallar por DNS (`Could not resolve host: github.com`). Evidencia CI/REMOTO, no local. Apps Script/Sheets real y pruebas beta permanecen Pendiente beta (BETA-FUNC-156/157).
- TASK-153 continúa En ejecución; C3.017 sigue como último checkpoint formal. No se crea C3.018 ni se modifica la rama base.
- Siguiente alcance elegible: auditar y completar las mutaciones de observaciones, cambio de estado y planes de mejora de supervisión (identidad, ámbito, permiso dinámico, lock, unicidad, compensación y ACK perdido); después continuar búsquedas, importaciones y exportaciones restantes.


### Continuidad C1.750-T153-29 — integridad de observaciones y esquema de supervisión (2026-12-02)
- `saveSupervisionObservation`: una actualización parcial de supervisor ya no sustituye las respuestas de rúbrica por `{}` cuando el campo no fue enviado; conserva los datos existentes y mantiene la posibilidad de enviar un valor vacío explícito.
- La actualización rechaza `ObservacionID` vacío o duplicado aunque la duplicidad esté asociada a otra supervisión; no modifica una fila arbitraria. `getAcademicSupervisionReadContext_` ahora valida el encabezado canónico de `SupervisionesDocentes` y falla cerrado ante esquema incompatible o lectura no disponible; una hoja ausente sigue siendo una lectura vacía sin efectos secundarios.
- Contratos añadidos: conservación de respuestas en actualización parcial; rechazo de IDs de observación duplicados; rechazo de esquema de supervisión incompatible. Se mantienen los escenarios previos de ownership, ámbito, lock, compensación, ACK perdido y auditoría.
- Commits funcionales: `5654b2460db455d330077f794a19438451a643ab`, `36c25b406eb36d1ad13771fd3af3ac80171ebd08`, `7dc82e69bdfa537eef75376036781ff77caaa9cb`. Commits de contratos: `79beff09fbe79c68055fc936c094023df71cafb3`, `8ec93cb2a6447c1df1b9d3514b4e31630dc15290`, `eea3a9c69a23f5c06c811400b2b43e529d2ded84`.
- CI final: GitHub Actions run 47038918018, SHA exacto `eea3a9c69a23f5c06c811400b2b43e529d2ded84`, SUCCESS: 1067/1067 Node PASS, 0 FAIL; 11/11 `node --check` PASS y `git diff --check HEAD^ HEAD` PASS. Run 47038621880 falló por escape incorrecto en el fixture nuevo; se corrigió el fixture y la ejecución final quedó verde.
- Node CLI local NOT RUN por DNS al clonar el repositorio; evidencia CI/REMOTO. Apps Script/Sheets real continúa Pendiente beta (BETA-FUNC-157). TASK-153 sigue En ejecución; C3.017 continúa como último checkpoint formal.
- Siguiente alcance elegible: continuar el inventario transversal de búsquedas, exportaciones e importaciones restantes de USER, ACADEMIC, ACCOUNTING, TASK y EXAM; revisar las dependencias de autorización/ownership y sus pruebas sin duplicar superficies ya cerradas.


### Continuidad C1.750-T153-30 — búsqueda de duplicados con identidades ambiguas (2026-12-02)
- `findDuplicateStudents` ahora excluye expedientes cuyo UserID resuelve a más de una fila de `Usuarios`, evitando seleccionar datos personales de una identidad ambigua. También excluye solicitudes de admisión cuyo SolicitudID aparece más de una vez, en vez de devolver coincidencias duplicadas o arbitrarias.
- Los contadores de IDs de expediente, solicitud y usuario usan mapas sin prototipo (`Object.create(null)`) para evitar colisiones con propiedades heredadas.
- Contratos nuevos: UserID duplicado y SolicitudID duplicado; se conserva la búsqueda por ownership departamental, la exclusión de otros departamentos y la ausencia de efectos secundarios de lectura.
- Commits: código `e0b54395256ce5d6f1fbfdf8c844d614f11192ef`; pruebas `d19de8e4c396e0c6e9d37640f5fa44d4d3c9c219`.
- CI final: GitHub Actions run 47039303416, SHA exacto `d19de8e4c396e0c6e9d37640f5fa44d4d3c9c219`, SUCCESS: 1069/1069 Node PASS, 0 FAIL; 11/11 `node --check` PASS y `git diff --check HEAD^ HEAD` PASS.
- Node CLI local NOT RUN por DNS al clonar github.com; evidencia CI/REMOTO. TASK-153 sigue En ejecución; C3.017 continúa como último checkpoint formal.
- Siguiente alcance elegible: auditoría de `searchGlobalOmnibox` y de las importaciones/exportaciones de ACADEMIC y ACCOUNTING; confirmar autorización, filtrado de ámbito, unicidad, integridad de esquemas y límites de datos sin reactivar exportaciones heredadas ya bloqueadas.


### Continuidad C1.750-T153-31 — búsqueda global sin selección arbitraria de registros (2026-12-02)
- `searchGlobalOmnibox` ahora excluye expedientes con `ExpedienteID` duplicado y usuarios con `UserID` duplicado, tanto en resultados de expedientes como en el directorio institucional.
- Las matrículas de un estudiante se resuelven solo cuando existe una única fila para el año solicitado. Si hay varias matrículas y no se especifica un año único, se usa el contexto del expediente en vez de seleccionar arbitrariamente la primera fila.
- Contrato nuevo `user-global-omnibox-search-scope.contract.test.js`: expediente duplicado, UserID duplicado, selección de matrícula única por año y fallback seguro cuando hay múltiples años.
- Commits: código `efaf7006b2bf8d23cfef4051630b143411fe9072`; contrato `f95e6429ba61fcf3eb2df7626487db26274c3e91`.
- CI final: GitHub Actions run 47039687089, SHA exacto `f95e6429ba61fcf3eb2df7626487db26274c3e91`, SUCCESS: 1073/1073 Node PASS, 0 FAIL; 11/11 `node --check` PASS y `git diff --check HEAD^ HEAD` PASS.
- Node CLI local NOT RUN por DNS al clonar github.com; evidencia CI/REMOTO. TASK-153 continúa En ejecución; C3.017 sigue como último checkpoint formal.
- Siguiente alcance elegible: revisar las importaciones/exportaciones de ACADEMIC y ACCOUNTING con contratos existentes, empezando por preflight/confirmación de importaciones y filtrado departamental de exportaciones.


### Continuidad C1.750-T153-32 — revalidación de escritor de migraciones bajo lock (2026-12-02)
- `applyTrustedAccountingMigrationWrite_` ya no se basa únicamente en la identidad y permiso verificados antes del candado. Tras adquirir `ScriptLock`, invalida la caché de identidad de la solicitud, vuelve a verificar sesión/usuario/rol/institución/membresía, compara el actor original y revalida el permiso dinámico antes de abrir hojas o escribir.
- Contrato nuevo `accounting-migration-writer-lock-permission.contract.test.js`: revocación de permiso bajo lock, cambio de identidad bajo lock y denegación inicial antes del lock; verifica liberación del candado y ausencia de acceso a Sheets cuando la autorización falla.
- Commits: código `3b17622d14a8fe2555cb126c3846a093f2199d21`; pruebas `4fc8eb1ef20cc9f05da694e6fbae7c304723ab11`.
- CI final: GitHub Actions run 47040108904, SHA exacto `4fc8eb1ef20cc9f05da694e6fbae7c304723ab11`, SUCCESS: 1076/1076 Node PASS, 0 FAIL; 11/11 `node --check` PASS y `git diff --check HEAD^ HEAD` PASS.
- Node CLI local NOT RUN por DNS al clonar github.com; evidencia CI/REMOTO. TASK-153 continúa En ejecución; C3.017 sigue como último checkpoint formal.
- Siguiente alcance elegible: auditar el orquestador `importDataWithColumnMapping` (previsualización confirmada, idempotencia, compensación parcial y auditoría) y sus writers remotos; después revisar exportaciones contables y reportes con alcance departamental.


### Continuidad C1.750-T153-33 — revalidación del ámbito de importación bajo lock (2026-12-02)
- `applyTrustedAccountingMigrationWrite_` vuelve a consultar el ámbito departamental después de adquirir `ScriptLock` para cada expediente laboral. En usuarios departamentales exige que el departamento de la fila siga siendo el departamento activo y permanezca asignado; para roles institucionales exige que la fila continúe cubierta por el snapshot verificado de `AsignacionesImportacionDepartamental` (lote, snapshot, RowID, institución, dominio, departamento y estado).
- `importDataWithColumnMapping` transmite al writer el contexto de ámbito derivado por el preflight: `activeDepartmentId`, `importBatchId`, `departmentId`, `departmentSnapshotId` y `departmentSnapshotRowId`. El writer falla cerrado antes de abrir la hoja destino si el ámbito cambió o el snapshot ya no coincide.
- Contratos nuevos: departamento revocado/cambiado bajo lock; snapshot institucional con departamento distinto; fila autorizada dentro del ámbito vigente. Los tests verifican release del lock y no acceso a writer cuando la validación falla.
- Commits: writer `feda8acd9cb459b113ba9d37f7c9c2ecfc5b5ec1`; payload `0aa628b856c129588723211b02a27c9e94ece70e`; contratos `0b84eb0c7164d369c092fa09a1ceb12c49b7603d` (falló por fixture sin `SPREADSHEET_ID`), corregido en `f366c348966c3433585763c8e8d0f124dd3309c4`.
- CI final: GitHub Actions run 47041430611, SHA exacto `f366c348966c3433585763c8e8d0f124dd3309c4`, SUCCESS: 1079/1079 Node PASS, 0 FAIL; 11/11 `node --check` PASS y `git diff --check HEAD^ HEAD` PASS.
- Node CLI local NOT RUN por DNS al clonar github.com; evidencia CI/REMOTO. TASK-153 continúa En ejecución; C3.017 sigue como último checkpoint formal.
- Siguiente alcance elegible: completar el inventario de acciones/recursos y lecturas/exportaciones restantes de TASK y EXAM, además de revisar la interfaz de importación/exportación y la conciliación de ownership. TASK-154 (reanudación idempotente por lotes) permanece dependiente del cierre de TASK-153.


## C3.018 — cierre de TASK-153 y selección de TASK-154 (2026-12-02)
- TASK-153 / F41-Task03 queda completada en código/CI. Los seis criterios de aceptación quedan respaldados por contratos de aislamiento por tenant/departamento, ownership, referencias compartidas, consultas/búsquedas, importaciones, descargas, firmas y exportaciones; la política estricta tiene bloqueo total como valor predeterminado.
- Evidencia final: GitHub Actions run 47041430611 sobre SHA funcional/de contratos `f366c348966c3433585763c8e8d0f124dd3309c4`: 1079/1079 Node PASS, 11/11 node --check PASS y git diff --check PASS. HEAD documental anterior al checkpoint `d9b42b40e0b34a7afdcad99cf1db46fcf896d85d`; commits posteriores solo actualizaron registros. Rama base `44d9891132332e692dbe2ba8602b41f50a508a59`, sin cambios.
- La ejecución local Node CLI no fue posible por DNS de github.com; no se afirma ejecución local. Integración real Apps Script/Sheets/Drive y navegador sigue Pendiente beta, no bloqueante para el cierre de código/CI.
- Checkpoint formal C3.018 registrado en `Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt` e índice actualizado conservando los diez más recientes. Estado TASK-153 actualizado en `Auditoría/legacy/Pendientes.md`.
- Siguiente tarea elegible: TASK-154 / F41-Task02 (P0, orden 2), reanudación idempotente y procesamiento por lotes de importaciones masivas. Dependencia TASK-153 cerrada; `LockService` y `SecuenciasIDs` existen. Primera revisión requerida: el bypass `skipLock` de `generateInstitutionalId` y su exposición por `doPost`, antes de diseñar el registro persistente de lotes y checkpoints por fila.


