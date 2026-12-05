# Plan de implementación — TASK-153 — Ciclo E2E de referencias compartidas

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_REFERENCIAS_E2E_C3.081.md`  
**Rama exclusiva:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada C3.081:** `a8fe449d2e403dad37070713fba83449afd03326`

## Objetivo

Demostrar dentro de ACADEMIC y ACCOUNTING el ciclo grant → lectura de metadata permitida → revocación → lectura posterior denegada, respetando ownership, departamento propietario, departamento destino, allowlists, permisos estándar y auditoría. No usar USER como autoridad interservicio.

## Implementación

1. No reparar ni invocar el endpoint USER heredado de autorización interservicio; documentar su aislamiento conforme a NDASC 1.8 §17.8.
2. Construir fixtures ACADEMIC/ACCOUNTING de dos departamentos y ownership único por institución, sin datos externos ni llamadas de red.
3. Ejecutar setPolicy/createGrant/revokeGrant mediante doPost real en cada servicio.
4. Ejecutar los consumidores reales getStudentDocuments/getEmployeeDocuments y comprobar metadata allowlisted, sin títulos, URLs ni bytes privados.
5. Repetir lectura después de revocar; debe denegar sin revelar existencia ni metadata.
6. Añadir negativos de ID ajeno, documento fuera de allowlist, campo no permitido, grant expirado/revocado y ownership ambiguo donde corresponda.
7. Mantener la suite en el workflow existente `tests/e2e/*.test.js`; no duplicar el smoke de dispatch.
8. Revisar diff, ejecutar Node tests, node --check y git diff --check en GitHub Actions; corregir fallos antes del checkpoint.

## Aceptación

- La secuencia completa se ejecuta en ACADEMIC y ACCOUNTING con lógica productiva.
- Antes de revocar, solo se exponen IDs/documentos/campos autorizados.
- Después de revocar, el mismo acceso deja de autorizarse inmediatamente.
- Los fallos no revelan si existe un recurso ajeno ni devuelven bytes/URLs privados.
- Se comprueba la ausencia de efectos laterales en denegaciones.
- La suite pasa en Node.js y GitHub Actions.
- Se registra evidencia por servicio y se mantiene separada la validación beta real de Apps Script/Sheets/Drive.

## Restricciones de alcance

No cambiar los esquemas de grants, ownership, roles o permisos ni debilitar guards para facilitar los tests. USER no se usa como autoridad interservicio; cualquier retiro del endpoint heredado requiere una tarea separada. No usar stubs para reemplazar la decisión de ownership o autorización que se pretende verificar. Si una parte no puede atravesar un endpoint público por diseño, documentar el límite y ejecutar el consumidor real con el contexto verificado del router.


## Resultado

**CERRADO C3.081.** E2E local terminado para ACADEMIC y ACCOUNTING, incluidos negativos de política estricta, campo/documento fuera de allowlist y revocación. GitHub Actions `47458455608`: 1,446 PASS / 0 FAIL; `node --check` y `git diff --check` PASS. Ejecución local y beta real: NOT RUN. Siguiente tarea elegible: TASK-153 criterio 2, aislamiento de IDs cruzados de estudiante/departamento en TASK y EXAM mediante `doPost` y funciones reales de lectura/mutación.
