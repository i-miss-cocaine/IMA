# Plan Maestro IMA — Ciclo 4, parte activa 019
**Migración íntegra de planes TASK-153, grupo 2/3.** Estados históricos C3 preservados; requisitos se consolidan en TASK-153.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_F41-08_C3.077.md -->

# Plan de implementación — TASK-153 / F41-08 — C3.077

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_F41-08_C3.077.md`
**Rama exclusiva:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `83a45c4ff63783351bb849d1fd40179ffeabf81e`

## Objetivo
Cerrar el subalcance verificable de continuidad sin reabrir comunicados, notificaciones unificadas, búsqueda interdepartamental ni inventario ya cerrados.

## Secuencia
1. Mantener `getNews` sin cambios y conservar su contrato existente; solo corregir si las pruebas revelan un defecto reproducible.
2. Alinear la firma ACADEMIC con v2: normalización recursiva, exclusión de credenciales no confiables, identidad verificada incluida, rechazo de arrays como payload y compatibilidad con firmas legacy.
3. Actualizar lectura/escritura de caché ACADEMIC para reconocer firmas legacy compatibles y almacenar nuevas firmas con `signatureVersion: 2`, conservando la clave actual.
4. Añadir al helper canónico de justificaciones una búsqueda bajo lock por estudiante, fechas normalizadas exactas y período. Reutilizar coincidencias idénticas; rechazar contenido diferente y duplicados ambiguos; permitir nuevas solicitudes después de Rechazada/Cancelada.
5. Restringir la entrada directa ACADEMIC a Estudiante/Alumno sobre sí mismos y roles familiares con estudiante explícito; la validación contextual debe comprobar el vínculo familiar. Rechazar personal no presentador, incluidos docentes.
6. Añadir contratos para canonicalización, compatibilidad legacy, deduplicación, conflicto, ambigüedad, estados terminales y ámbito de actor.
7. Revisar diff completo, sintaxis, concurrencia/lock y ejecutar `node --test tests/contracts/*.test.js`, `node --check` del workflow y `git diff --check` mediante GitHub Actions.
8. Registrar resultados reales, limitaciones beta, checkpoint y commit. TASK-153 global permanece abierta.

## Criterios de aceptación de esta unidad
- Firmas ACADEMIC/USER compatibles en el esquema v2 para el mismo payload lógico.
- Cambios de identidad verificada o de datos funcionales producen firmas distintas.
- Reintentos con credenciales rotatorias no producen conflicto falso; caché legacy compatible se conserva.
- No se crea una segunda justificación activa para el mismo estudiante, fechas y período.
- Contenido distinto para una combinación ya activa devuelve conflicto; registros múltiples existentes devuelven ambigüedad.
- Rechazadas/Canceladas no bloquean una nueva solicitud.
- Los flujos USER existentes, permisos, evidencia privada, sincronización y contratos de noticias no sufren regresión.
- No se declara PASS sin ejecución verificable.

## Siguiente
Tras cerrar esta unidad, reevaluar el Plan Maestro y los criterios restantes de TASK-153; no declarar cerrada la tarea global por este subalcance.


## Resultado ejecutado — C3.077
- PASS: firma ACADEMIC v2, compatibilidad legacy y guardado con `signatureVersion: 2`.
- PASS: deduplicación canónica bajo lock; conflicto, ambigüedad y estados terminales.
- PASS: restricciones de rol para la entrada directa ACADEMIC.
- PASS: GitHub Actions `47454360525`: 1,430/1,430 contratos; sintaxis Node y `git diff --check HEAD^ HEAD`.
- PASS: 18 verificaciones focalizadas V8.
- Advertencia separada: workflow `47454360523` falla en la comparación acumulada desde C3.020 por whitespace heredado en archivos legacy; el diff del commit actual pasa.
- NOT RUN: beta real Apps Script/Sheets/Drive.
- TASK-153 global continúa abierta. Siguiente: revisar reserva atómica del motor idempotente ACADEMIC y los criterios restantes del backlog.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_F41-08_REFERENCIAS_METADATA_C3.079.md -->

# Plan — TASK-153 / F41-08 — Reutilización de contexto de referencias documentales

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_F41-08_REFERENCIAS_METADATA_C3.079.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Mantener el lock heredado ACCOUNTING y el actor/scope validados en el límite.
2. Pasar `spreadsheet:ss` a ambos helpers; evitar aperturas duplicadas.
3. Pasar actor/scope cacheados ACADEMIC desde el mismo request.
4. Calcular el permiso dinámico ACADEMIC una sola vez.
5. Devolver `departmentId` desde ownership local y actor solo como dato interno.
6. Añadir contratos de reutilización y conservar todos los casos negativos.
7. Ejecutar suite completa, sintaxis y diff-check mediante GitHub Actions.

## Resultado
- PASS: helpers reutilizan el Spreadsheet ya abierto.
- PASS: ACADEMIC recibe actor/scope cacheados y consulta permiso una sola vez.
- PASS: ACCOUNTING conserva lock heredado, actor/scope y permiso único.
- PASS: departmentId proviene del ownership local.
- PASS: GitHub Actions 47456130183, 1,438/1,438 contratos; 16 node --check y diff-check.
- PASS: 8 comprobaciones V8 focalizadas.
- NOT RUN: beta real Apps Script/Sheets/Drive.

## Continuidad
C3.079 CERRADO. TASK-153 permanece ABIERTA. Siguiente: construir matriz de aceptación de los seis criterios y pruebas E2E integradas de aislamiento por servicio/flujo.


## Advertencia adicional de CI
- **PASS focalizado:** IMA Critical Data Operations, run `47455975622`: 109 + 14 + 11 = 134 contratos PASS; todos los pasos `node --check` y `git diff --check HEAD^ HEAD` PASS.
- **ADVERTENCIA CI:** el workflow Critical termina FAILURE únicamente en la comprobación de diff acumulado desde C3.020 por whitespace histórico en documentos legacy de unidades anteriores. El diff del commit de esta unidad pasa; no se alteraron esos archivos.
- **NOT RUN local:** clone/checkout local no disponible por fallo DNS; el árbol no contiene `package.json` ni entrypoint `cli/bin`. Node.js 24 y `node --test` se ejecutaron en Actions.

El fallo agregado no corresponde a pruebas funcionales ni a `git diff --check HEAD^ HEAD` del cambio actual. No se limpiaron documentos legacy ajenos a la tarea.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_F41-08_RESERVA_IDEMPOTENCIA_C3.078.md -->

# Plan — TASK-153 / F41-08 — Reserva idempotente ACADEMIC

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_F41-08_RESERVA_IDEMPOTENCIA_C3.078.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia
1. Conservar la consulta de caché previa al lock como fast path.
2. Agregar una segunda consulta idempotente inmediatamente después de adquirir ScriptLock en `createAdmissionRequest`.
3. Retornar el resultado cacheado bajo lock cuando otra ejecución haya terminado durante la espera.
4. Mantener creación, persistencia y `saveIdempotentResult` dentro de la misma sección crítica.
5. Crear contrato de concurrencia simulada que compruebe orden de llamadas, no acceso a Sheets al encontrar resultado y liberación del lock.
6. Ejecutar el contrato, la suite completa, `node --check` y `git diff --check` mediante GitHub Actions.
7. Registrar resultado, checkpoint y continuidad. TASK-153 global permanece abierta.

## Criterios de aceptación
- Dos llamadas secuenciales con la misma clave no crean dos solicitudes: la segunda recupera el resultado cacheado.
- En la simulación de carrera, el segundo check ocurre con el lock adquirido.
- El resultado cacheado retorna antes de abrir SpreadsheetApp.
- El lock se libera incluso al retornar desde el segundo check.
- La persistencia de la respuesta idempotente continúa antes de `releaseLock`.
- Sin cambios en claves, TTL, esquema o lógica de negocio.

## Siguiente
Después de cerrar esta unidad, reevaluar los criterios restantes de TASK-153 según Plan Maestro y backlog.


## Resultado ejecutado — C3.078
- PASS: fast path conserva respuesta cacheada sin tomar lock.
- PASS: recheck autoritativo dentro del ScriptLock detecta resultado creado mientras la segunda llamada esperaba.
- PASS: si no hay resultado tras el recheck, la operación continúa dentro de la sección crítica.
- PASS: `saveIdempotentResult` se mantiene antes de liberar el lock.
- PASS: GitHub Actions 47454973120; suite Node `tests/contracts/*.test.js`, syntax checks y diff-check SUCCESS.
- PASS: 4 verificaciones focalizadas V8.
- NOT RUN: beta real Apps Script/Sheets.
- TASK-153 global permanece abierta; siguiente revisión: autorización local de referencias metadata entre ACCOUNTING/ACADEMIC conforme NDASC 1.6 §17.8 y criterios restantes.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_F41-08_REVALIDACION_C3.080.md -->

# Plan de implementación — TASK-153 / revalidación local redundante — C3.080

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_F41-08_REVALIDACION_C3.080.md`
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `d6cd8e955066978dd8768fe38ce9fdd9775cda27`

## Objetivo
Eliminar las revalidaciones redundantes de identidad/scope/permiso en la administración de referencias locales ACADEMIC/ACCOUNTING conforme a `Normas_Desarollo.md` v1.8, Anexo 3 §17.8.

## Pasos
1. Mantener `requireLocalDepartmentReferenceAdmin_` después de adquirir ScriptLock.
2. Eliminar la limpieza forzada de contexto en ACADEMIC y la eliminación forzada de identidad cacheada en ACCOUNTING.
3. En ACADEMIC, reutilizar `getCachedRequestAuthorization_` para la acción ya validada por el router; si no hay contexto cacheado, ejecutar un solo chequeo dinámico.
4. Eliminar `revalidateLocalDepartmentReferenceAdmin_` y sustituir sus cuatro llamadas por el contexto `admin` devuelto por la primera validación.
5. Actualizar contratos de gestión para verificar una sola identidad y un solo permiso, incluyendo el camino de denegación inicial.
6. Ejecutar toda la suite Node, node --check, diff-check y GitHub Actions.

## Aceptación
- Cada operación mutante ejecuta una sola validación de identidad/scope/permiso dentro de su sección crítica.
- La denegación inicial detiene la operación sin mutaciones.
- No quedan llamadas ni definiciones de `revalidateLocalDepartmentReferenceAdmin_`.
- Los grants y la política siguen protegidos por el mismo lock; los cambios no relajan el acceso.
- Las pruebas no codifican una revalidación contraria a §17.8.

## Resultado
Pendiente de implementación y pruebas. TASK-153 global permanece abierta.


## Resultado ejecutado — C3.080
- PASS: no quedan definiciones ni llamadas a `revalidateLocalDepartmentReferenceAdmin_`.
- PASS: las cuatro operaciones de administración de referencias usan el mismo contexto `admin` dentro del lock, sin revalidación redundante.
- PASS: ACADEMIC reutiliza autorización cacheada del router y mantiene fallback dinámico cuando no existe contexto.
- PASS: ACCOUNTING conserva identidad cacheada; los contratos prueban una sola verificación.
- PASS: Developer Service Registry 47457318298; Node contracts + E2E, 1,444/1,444 PASS, 16 node --check y diff-check SUCCESS.
- PASS focalizado: Critical Data Operations 47455975622, 134/134 contratos; warning separado por whitespace histórico acumulado desde C3.020.
- NOT RUN: beta real Apps Script/Sheets/Drive.

C3.080 CERRADO. Siguiente: C3.081 — matriz de seis criterios y E2E de entrada pública para USER, ACADEMIC, ACCOUNTING, TASK y EXAM.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_INVENTARIO_C3.039.md -->

# Plan de implementación — TASK-153 / F41-08 — Inventario institucional

**Registro:** C3.039 · 2026-12-04
**Auditoría:** `Auditoría/AUDITORIA_TASK-153_INVENTARIO_C3.039.md`
**Rama exclusiva:** `NG_beta_0.0.0.1_work`
**Estado:** Subalcance cerrado en código/CI; TASK-153 global continúa abierta.

## Objetivo

Cerrar el subalcance de inventario conforme al modelo institucional existente, sin inventar ownership departamental, manteniendo autorización por acción, lecturas no mutantes y locks únicamente donde la mutación requiere serialización.

## Ejecución y resultado

1. **Modelo y alcance — completado.** Se verificó que `AlmacenesUbicaciones` no contiene `DepartamentoID` ni ownership departamental canónico. Se conserva ámbito institucional verificado; no se deriva desde `SedeCod` ni desde el cliente.
2. **Ubicaciones, Kardex y conteos — completado.** Las rutas aplicables validan permiso y ámbito institucional; las lecturas conservan filas legacy y no crean/migran hojas.
3. **Movimientos, transferencias y recepción — completado.** Se mantiene el lock de las mutaciones; la autorización y el ámbito se comprueban en el límite, sin repetir actor/permiso dentro del lock.
4. **Reposición — completado.** La consulta es una lectura institucional sin lock; la política de reposición es una mutación con lock y permiso específico.
5. **Valorización y exportaciones — completado.** `withInventoryValuationReadAccess_` pasa el mismo Spreadsheet validado a `getValuatedInventoryReportLocked_` y a los exportadores CSV/PDF. Contrato de una sola apertura. La privacidad PDF sigue siendo obligatoria.
6. **Lecturas operativas relacionadas — completado.** Las consultas de depreciación de activos y tarifas no adquieren lock ni crean hojas durante la lectura.
7. **Contratos — completado.** Se alinearon los contratos de ámbito institucional, transferencias, permisos de escritura, valoración, lecturas operativas y depreciación.
8. **Verificación — PASS en código/Node.** Developer Service Registry `47438815736`: `1421/1421` contratos Node PASS, `node --check` PASS y `git diff --check` PASS. La ejecución IMA Critical anterior ejecutó `109/109` contratos PASS, pero falló únicamente en el chequeo final de whitespace de estos documentos; el re-run después de su limpieza debe confirmar el cierre crítico.
9. **Registro — completado.** Auditoría, plan e índice de checkpoints actualizados. No se declara completada TASK-153 global.

## Archivos principales

- `backend/accounting-service/Code.gs`
- `tests/contracts/accounting-inventory-institution-scope.contract.test.js`
- `tests/contracts/accounting-inventory-transfer-scope.contract.test.js`
- `tests/contracts/accounting-inventory-write-permissions.contract.test.js`
- `tests/contracts/accounting-inventory-valuation-access.contract.test.js`
- `tests/contracts/accounting-operational-read-scope.contract.test.js`
- `tests/contracts/accounting-asset-depreciation-scope-permissions.contract.test.js`

## Siguiente tarea elegible

Continuar TASK-153 / F41-08 con `getNews`, `getIdempotencyPayloadSignature` y la prevención de duplicados del flujo de justificaciones de ausencia. No reabrir los subalcances cerrados en C3.037 y C3.039.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_MATRIZ_E2E_C3.080.md -->

# Plan — TASK-153 — Matriz de aceptación y primera capa E2E

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_MATRIZ_E2E_C3.080.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia
1. Crear matriz de aceptación con los seis criterios originales y sus contratos actuales.
2. Añadir `tests/e2e/direct-endpoint-authorization.e2e.test.js`.
3. Ejecutar los `doPost` reales de USER, ACADEMIC, ACCOUNTING, TASK y EXAM con requests JSON.
4. En USER/ACADEMIC/TASK/EXAM, simular rechazo del gate de rol y comprobar que el handler no se ejecuta ni se abren recursos.
5. En ACCOUNTING, verificar que el router propaga la denegación de scope del handler documental y no ejecuta operaciones adicionales.
6. Modificar `.github/workflows/developer-service-registry.yml` para ejecutar `tests/e2e/*.test.js` junto con los contratos.
7. Ejecutar Node, sintaxis y GitHub Actions; actualizar matriz, checkpoint e índices.

## Criterios de aceptación
- Cinco servicios con una prueba de entrada pública.
- JSON real de `postData.contents` hasta la respuesta del `doPost`.
- Los cuatro gates rechazan antes de invocar handlers; ACCOUNTING conserva la denegación del handler.
- No hay acceso a Sheets/Drive/locks en caminos denegados.
- El workflow Node incluye el nuevo directorio E2E.
- La matriz distingue cobertura contractual, E2E de endpoint y pruebas beta reales.

## Límites
Esta primera capa no simula UI ni despliegue real de Apps Script. No sustituye los contratos de ownership ni afirma E2E de red entre proyectos. Los siguientes ciclos ampliarán la prueba de dominio hasta cubrir recursos reales de cada servicio.
