# Plan Maestro IMA — Ciclo 4, parte activa 018
**Migración íntegra de planes AUD-NG-393, EXAM y TASK-153, grupo 1/3.** Estados históricos C3 preservados; revalidación Ciclo 4 en partes 001/011/012.


---

<!-- Fuente: Auditoría/PLAN_AUD-NG-393_CIERRE_C3.076.md -->

# Plan — Cierre AUD-NG-393 — C3.076

1. Comparar la tabla vigente del Plan Maestro con los siete backlogs actuales y originales.
2. Confirmar los 671 IDs faltantes de Otros y mapear sus bloques originales.
3. Preservar los nueve IDs actuales no indexados con sus bloques completos.
4. Separar diez IDs legacy-only y documentar la reasignación de `TAREA-F4-P1-07` a Dirección.
5. Confirmar que Docente contiene los 129 IDs del Plan Maestro en ambos snapshots.
6. Explicar el conteo 1,346 (intersección original), 1,350 (conteo C1.964 no reproducible) y 1,351 (tabla vigente).
7. Actualizar los índices y cerrar AUD-NG-393.

**Aceptación:** PASS. Los 671 bloques están localizables; los nueve IDs actuales están preservados; los diez legacy-only no se promueven; la asignación cruzada y el conteo quedan documentados; el faltante Docente no se reproduce.


---

<!-- Fuente: Auditoría/PLAN_AUD-NG-393_RECONCILIACION_C3.075.md -->

# Plan — AUD-NG-393 / Conciliación global — C3.075

## Secuencia
1. Extraer las filas ID/departamento de la tabla vigente del Plan Maestro.
2. Extraer IDs de los siete snapshots actuales de backlog.
3. Calcular diferencias por departamento y verificar el faltante histórico Docente.
4. Comparar los 676 IDs de Otros del Plan Maestro contra el snapshot original C1.277.
5. Construir el mapa de 671 IDs a segmentos de fuente íntegra.
6. Conservar los nueve bloques actuales no indexados en una adenda literal.
7. Actualizar índices de Otros y Plan Maestro sin reescribir los snapshots originales.

## Criterios
- 671 IDs de Otros con bloque fuente identificable: PASS.
- 9 IDs actuales no indexados preservados con bloques completos: PASS.
- Docente sin IDs del Plan Maestro ausentes en el corte actual: PASS.
- 11 IDs históricos fuera del Plan Maestro preservados sin promover: PASS.
- Diferencia de conteo 1,346/1,350/1,351 explicada y documentada: PENDIENTE.

## Continuidad
Auditar las cinco filas de diferencia del inventario del Plan Maestro y recuperar el commit que cerró el faltante Docente histórico. No cerrar AUD-NG-393 hasta documentar ambas evidencias.


---

<!-- Fuente: Auditoría/PLAN_AUD-NG-393_RESTAURACION_OTROS_C3.074.md -->

# Plan — AUD-NG-393 / Restauración de fuente Otros — C3.074

**Auditoría:** `Auditoría/AUDITORIA_AUD-NG-393_RESTAURACION_OTROS_C3.074.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el snapshot de Otros desde el commit histórico C1.277.
2. Extraer IDs de encabezados de tarea de fuente original y snapshot actual.
3. Calcular intersección, diferencias y duplicados sin normalizar requisitos.
4. Particionar la fuente histórica en segmentos contiguos de hasta 16,000 caracteres.
5. Verificar reconstrucción exacta.
6. Conservar el snapshot actual íntegro como variante de ciclo 3.
7. Publicar fuente, índices y checkpoint en un commit atómico.

## Criterios de aceptación de esta unidad
- Fuente original íntegra y reconstruible.
- Todos los archivos creados bajo 20,000 caracteres.
- Variantes actuales preservadas sin duplicarlas como tareas nuevas.
- La diferencia de 11 no se resuelve por suposición; queda explícitamente pendiente de comparación global.

## Continuidad
Siguiente: extraer el inventario de IDs del Plan Maestro y de los otros seis backlogs; determinar cuáles 682 candidatos corresponden exactamente a los 671 ausentes de C1.964 y documentar los 9 IDs actuales no indexados.


---

<!-- Fuente: Auditoría/PLAN_EXAM_SUBMIT_SINGLE_AUTH_C3.083.md -->

# Plan — EXAM submitExam — contexto de autorización único C3.083

**Auditoría:** `Auditoría/AUDITORIA_EXAM_SUBMIT_SINGLE_AUTH_C3.083.md`  
**Rama:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada:** `9a84c09d0c0d5ec33877420da7dce0565ff22c45`

## Implementación
1. Refactorizar `submitExam` para reutilizar `getCachedRequestAuthorization_("submitExam", payload)`; si no existe cache, ejecutar una única validación fallback.
2. Obtener `getVerifiedExamIdentity_` una vez y validar que el actor sea Estudiante/Alumno.
3. Adquirir ScriptLock y reutilizar el actor en `getExamReadContext_(payload, undefined, actor)`.
4. Mantener dentro del lock `submitExamUnlocked_`, `assertExamResourceOwnershipForScope_`, examen activo, asignación, límite de intentos y escritura.
5. Eliminar limpieza de contexto y revalidación de permiso/identidad dentro del lock.
6. Añadir E2E a `tests/e2e/task-exam-departmental-isolation.e2e.test.js`: EX-B (DEP-B) enviado por STU-A (DEP-A) debe denegar sin fila nueva; contar permiso, claims, lock y liberación.
7. Ejecutar Node contracts/E2E, `node --check` y `git diff --check` mediante Actions.

## Aceptación
- `validateRolePermission` efectivo una vez por request cuando se entra por doPost.
- `getVerifiedRequestSessionClaims_` una vez para resolver identidad.
- No se borra el cache ni se revalida sesión/permiso dentro del lock.
- Ownership/estado mutable se vuelve a leer bajo lock.
- El examen de otro departamento no produce entrega ni filtración.
- Todos los tests y checks aplicables pasan.

## Restricciones
No debilitar guards ni retirar el lock. No modificar otras operaciones EXAM no incluidas en la evidencia de esta unidad. No usar stubs para sustituir el ownership del examen.


## Resultado y evidencia
- Implementación productiva: `backend/exam-service/Code.gs::submitExam`.
- Prueba E2E integrada en `tests/e2e/task-exam-departmental-isolation.e2e.test.js`: examen de DEP-B denegado al actor de DEP-A sin escritura.
- Se mantiene la protección de concurrencia: lock y lecturas de ownership/estado mutable dentro del lock; solo se reutiliza identidad y permiso de entrada.
- Actions `47459633347` en SHA `9b896e84f812c5413f01144606c7b769463452a7`: SUCCESS; 1,461 PASS / 0 FAIL; sintaxis Node y diff-check PASS.
- C3.083 CERRADO. Apps Script real y CLI local NOT RUN.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_ACADEMIC_SECURE_STREAM_C3.085.md -->

# Plan de implementación — TASK-153 criterio 5 — ACADEMIC secure stream C3.085

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_ACADEMIC_SECURE_STREAM_C3.085.md`
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `a0607454a633c84ac77b8541790153694b1e4707`

## Objetivo

Completar el recorrido E2E del proxy documental ACADEMIC y eliminar la doble autenticación de `createStudentDocumentAccessToken` sin debilitar scope, ownership, integridad, privacidad ni single-use.

## Implementación

1. Añadir `tests/e2e/academic-secure-document-stream.e2e.test.js`.
2. Ejecutar el `doPost` real para `createStudentDocumentAccessToken` y `getSecureDocumentStream`, con payloads/request independientes y token de sesión de fixture.
3. Usar funciones productivas de identidad/claims, scope de expediente, ownership, token HMAC, cache single-use, lock, resolución del documento, verificación SHA-256 y lector privado de Drive.
4. Fijar solo `verifySessionToken`/frontera de identidad y servicios Apps Script. No stubear scope, ownership, token, consumo, integridad ni decisión de stream.
5. Comprobar emisión y consumo válido; segunda lectura/replay; token ligado a usuario/sesión/operación/documento/versión; permiso de preview vs download; cambios de ownership/version/FileID/hash; archivo público/en papelera; lock ocupado; no filtración de URLs/bytes en respuestas denegadas.
6. Refactorizar `createStudentDocumentAccessToken`: validar identidad, claims y permiso una sola vez antes del lock y reutilizar contexto bajo lock; conservar scope/ownership y lectura de metadatos mutables dentro del lock.
7. Añadir contadores E2E que demuestren una verificación de identidad/claims y un permiso efectivo por solicitud, y que lock siempre se libere.
8. Ejecutar Node contracts/E2E, sintaxis, diff-check y revisar que no se modificaron líneas ajenas. Validar por GitHub Actions.

## Aceptación

- La ruta pública completa atraviesa el router real.
- Token HMAC efímero ligado a documento, versión, usuario, sesión y operación.
- Token se consume una vez bajo lock; replay, vencimiento, binding mismatch o cambio de ownership/hash/version no entrega bytes.
- El binario solo se entrega tras scope/ownership y SHA-256 válidos, desde archivo privado y no eliminado.
- Una sola identidad/claims/permiso por acción; comprobaciones de ownership y estado mutable permanecen bajo lock.
- Respuestas de denegación no revelan bytes, URLs ni datos privados.
- Suite completa, sintaxis y diff-check PASS en Actions.
- Apps Script/Drive reales y CLI local quedan explícitamente NOT RUN si no se ejecutan.

## Restricciones

No desactivar lock, no quitar consumo single-use, no relajar binding del token, no stubear ownership ni integridad, no cambiar roles o esquemas, no exponer endpoint binario heredado.


## Resultado y evidencia
- Código productivo: `backend/academic-service/Code.gs::createStudentDocumentAccessToken`; identidad/claims/permiso se resuelven una vez antes de ScriptLock y se reutilizan. El estado mutable y ownership siguen bajo lock.
- Suite E2E: `tests/e2e/academic-secure-document-stream.e2e.test.js`; doPost, scope y ownership reales, token HMAC y single-use reales, integridad SHA-256 y Drive privado.
- Actions Developer Service Registry `47460768629`: SUCCESS; 1,469 PASS / 0 FAIL; sintaxis y diff-check PASS.
- Actions IMA Critical Data Operations `47460583077`: FAIL por whitespace histórico de archivos legacy ajenos detectado contra el checkpoint C3.020; no se modificaron esos archivos.
- C3.085 CERRADO. Siguiente: ACCOUNTING employee documents/payroll receipt E2E, después USER attachments/signature E2E. Apps Script real y CLI local NOT RUN.


---

<!-- Fuente: Auditoría/PLAN_TASK-153_ACCOUNTING_SECURE_DOWNLOADS_C3.086.md -->

# Plan de implementación — TASK-153 criterio 5 — ACCOUNTING secure downloads C3.086

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_ACCOUNTING_SECURE_DOWNLOADS_C3.086.md`
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `6e9c40de4f06dc946f74a6d74b21de48aeba8319`

## Objetivo

Completar la cobertura E2E de descargas laborales y boletas ACCOUNTING, corrigiendo la doble autenticación de ambos handlers conforme a NDASC §4 sin mover las comprobaciones de estado mutable fuera del lock.

## Implementación

1. Añadir `tests/e2e/accounting-secure-document-downloads.e2e.test.js` con el `doPost` real.
2. Ejecutar handlers reales `getEmployeeDocumentFile` y `getPayrollReceiptPDFFile`, helpers reales de expediente/ownership, lectura privada, integridad y validación PDF; fijar solo actor y frontera de permiso.
3. Refactorizar ambos handlers para una identidad y permiso por solicitud antes del lock; no llamar a `revalidateAccountingIdentityAfterLock_` ni volver a `validateRolePermission` dentro del lock.
4. Mantener bajo lock scope/ownership, selección única, metadatos, hash, privacidad y bytes.
5. Actualizar contratos directos para que `permissionSequence:[true,false]` no provoque una segunda evaluación; exigir una llamada y resultado permitido, identidad única y lock liberado.
6. E2E: empleado descarga su documento; actor departamental accede solo a DEP-A; boleta self autorizada; boleta de otro empleado/DEP-B denegada; documento duplicado, hash incorrecto, archivo público/no privado, PDF inválido, lock ocupado y no filtración de bytes.
7. Ejecutar Node contracts/E2E, syntax checks, diff-check y revisar diff por líneas fuera del alcance. Ejecutar Actions.
8. Registrar Apps Script/Drive reales y CLI local como NOT RUN si no están disponibles.

## Aceptación

- `doPost` enruta las dos operaciones reales.
- Una sola verificación de identidad y permiso por solicitud.
- Ownership y scope se evalúan bajo lock y no se aceptan IDs/departamentos del cliente como autoridad.
- Archivos privados e íntegros se entregan solo al actor autorizado.
- Denegaciones no leen bytes ni devuelven fileData.
- Contratos actualizados, suite E2E, sintaxis y diff-check PASS.
- Sin cambios en generación de planillas/boletas, roles o esquemas.

## Restricciones

No eliminar ScriptLock, no mover ownership fuera de la sección crítica, no conceder permisos Drive, no alterar la política de archivo privado, no tocar rutas no relacionadas con descarga.


## Resultado y evidencia
- Implementación productiva: `backend/accounting-service/Code.gs`, handlers `getEmployeeDocumentFile` y `getPayrollReceiptPDFFile`.
- Ambos reutilizan una sola identidad y permiso por solicitud; se conserva ScriptLock para scope, ownership, unicidad, integridad y lectura de bytes.
- Suite E2E por `doPost` real y contratos actualizados: 1,476 PASS / 0 FAIL en Actions `47461206122`.
- Developer Service Registry: SUCCESS; Node syntax y diff-check PASS.
- IMA Critical Data Operations: FAIL por whitespace histórico detectado desde baseline C3.020 en archivos legacy ajenos; no se tocaron.
- C3.086 CERRADO. Siguiente: USER adjuntos administrativos y firma avanzada por doPost. Apps Script real y CLI local NOT RUN.
