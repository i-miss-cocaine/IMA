# Auditoría — TASK-153 criterio 5 — ACCOUNTING secure downloads C3.086

**Sesión:** IMA-ITER-20261205-006
**Fecha:** 2026-12-05
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `6e9c40de4f06dc946f74a6d74b21de48aeba8319`
**Checkpoint previo:** C3.085 — ACADEMIC secure stream.

## Requisito original

La matriz `Auditoría/MATRIZ_ACEPTACION_TASK-153_C3.080.md`, criterio 5, incluye `accounting-employee-document-download` y `accounting-payroll-receipt-download`. Se requiere que la descarga de documentos laborales y boletas respete identidad, permiso, ownership departamental, privacidad e integridad, sin entregar bytes ante denegación.

## Evidencia inspeccionada

- `tests/contracts/accounting-employee-document-download.contract.test.js` prueba ownership, límite de tamaño, lock, hash, metadatos, archivo privado y permiso. No atraviesa `doPost`; además, espera que el permiso sea evaluado otra vez después del lock.
- `tests/contracts/accounting-payroll-receipt-download.contract.test.js` prueba boleta, planilla, expediente, lock, PDF privado y scope. No atraviesa `doPost`; además, espera una segunda identidad y permiso después del lock.
- ACCOUNTING `doPost` enruta `getEmployeeDocumentFile` y `getPayrollReceiptPDFFile` directamente a sus handlers.
- `getEmployeeDocumentFile` valida identidad y permiso antes del lock, y vuelve a ejecutar `revalidateAccountingIdentityAfterLock_` y `validateRolePermission` dentro del lock. La lectura de expediente, scope, ownership, documento, hash y bytes ocurre después.
- `getPayrollReceiptPDFFile` valida identidad y permiso antes del lock, invalida el contexto y vuelve a ejecutar identidad y permiso bajo el lock; luego llama a `getPayrollReceiptPDFFileLocked_`, que valida expediente/planilla/boleta, ownership, archivo privado, firma PDF y tamaño.
- NDASC §4 exige una única verificación de identidad y autorización por solicitud. El lock debe proteger estado mutable, scope/ownership y lectura/escritura, no provocar una segunda autenticación del mismo request.
- El helper `getPayrollReceiptPDFFileLocked_` ya recibe el actor y no requiere una nueva identidad. El permiso de descarga debe permanecer evaluado antes del lock.

## Hallazgo

Los dos handlers repiten autenticación y permiso dentro de la misma solicitud. Los contratos actuales codifican esa repetición y contradicen la normativa única vigente. La suite debe actualizarse para exigir una validación efectiva por operación, no para perpetuar la revalidación.

## Decisión

1. En `getEmployeeDocumentFile`, conservar una identidad y un permiso antes del lock; eliminar la revalidación de identidad/permisos posterior.
2. En `getPayrollReceiptPDFFile`, conservar una identidad y un permiso antes del lock; eliminar borrado de contexto y segunda identidad/permiso.
3. Mantener dentro del lock: resolución de documento/boleta, expediente, scope/ownership, unicidad, esquema, integridad SHA-256, tamaño/MIME, privacidad Drive, firma PDF y lectura de bytes.
4. Actualizar los contratos que esperan revalidación para comprobar una sola identidad/permiso y liberación del lock.
5. Añadir E2E por `doPost` real para ambas rutas, con éxito self/institution-wide autorizado, denegación cross-department, archivo público/alterado, IDs ambiguos y sin lectura de Drive/bytes ante denegación.
6. Mantener fuera de esta unidad la generación interna `generatePayrollReceiptPDF`; su revisión separada deberá preservar las dos capacidades distintas (generar y descargar) sin duplicar identidad dentro de una misma acción.

## Límites

El actor autenticado y permisos dinámicos se fijan en la frontera del test; ownership, scope de expediente, privacidad, hash y handlers se ejecutan con funciones productivas. Apps Script, Sheets y Drive reales quedan NOT RUN.


## Resultado de ejecución C3.086
- Suite nueva: `tests/e2e/accounting-secure-document-downloads.e2e.test.js`; atraviesa `doPost` real para `getEmployeeDocumentFile` y `getPayrollReceiptPDFFile`.
- Ejecuta helpers productivos de expediente/ownership, lectura privada, verificación SHA-256, metadatos y validación de PDF; solo actor, permiso dinámico y scope de departamento se fijan como fronteras del test.
- Casos E2E: documento laboral propio íntegro/privado; documento de DEP-B denegado a DEP-A antes de Drive; archivo público y hash alterado denegados; boleta propia PDF privada; boleta DEP-B denegada a administrador DEP-A antes de Drive; PDF público/ inválido sin bytes; permiso denegado y lock ocupado sin lecturas.
- Producción: `getEmployeeDocumentFile` y `getPayrollReceiptPDFFile` verifican identidad y permiso una vez antes del lock. Se eliminó revalidación redundante; scope/ownership, unicidad, integridad, privacidad y bytes permanecen dentro del lock.
- Contratos directos actualizados: ya no exigen una segunda autenticación/permiso para estas dos descargas; exigen una llamada y liberación del lock.
- GitHub Actions Developer Service Registry run `47461206122`, SHA `46b1a4e69e4f0d2c46b16326e84b028d02b880c1`: SUCCESS; 1,476 PASS / 0 FAIL; Node syntax checks y `git diff --check HEAD^ HEAD`: PASS.
- GitHub Actions IMA Critical Data Operations Contracts run `47461206131`, SHA `46b1a4e69e4f0d2c46b16326e84b028d02b880c1`: FAIL en `Check task-scoped diff from C3.020 entry HEAD` por trailing whitespace/blank lines históricos en archivos legacy/pending no modificados por C3.086. No se limpiaron archivos ajenos.
- Apps Script/Sheets/Drive reales, CLI local y navegador: NOT RUN.
- C3.086 CERRADO para las dos descargas ACCOUNTING; TASK-153 criterio 5 permanece PARCIAL hasta USER.
