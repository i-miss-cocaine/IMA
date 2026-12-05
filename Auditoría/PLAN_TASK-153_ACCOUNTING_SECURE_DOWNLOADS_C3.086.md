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
