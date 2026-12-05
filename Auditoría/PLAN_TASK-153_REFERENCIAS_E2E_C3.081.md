# Plan de implementación — TASK-153 — Ciclo E2E de referencias compartidas

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_REFERENCIAS_E2E_C3.081.md`  
**Rama exclusiva:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada:** `b2eea4f176ddc824baeecda09cf965f3e5390efe`

## Objetivo

Demostrar para USER, ACADEMIC y ACCOUNTING el ciclo grant → lectura de metadata permitida → revocación → lectura posterior denegada, respetando ownership, departamento propietario, departamento destino, allowlists, permisos estándar y auditoría.

## Implementación

1. Definir en USER `RESOURCE_OWNERSHIP_HEADERS_` con el esquema canónico ya utilizado por `registerResourceOwnership`; añadir regresión para lectura/alta de ownership y gestión de grants. No migrar ni reescribir filas.
2. Construir fixtures de dos departamentos y ownership único por institución, sin datos externos ni llamadas de red.
3. Ejecutar las acciones públicas de gestión mediante doPost en USER, ACADEMIC y ACCOUNTING, conservando la autenticación/permiso del servicio.
4. Ejecutar los consumidores reales de lectura documental (USER: autorización de referencia; ACADEMIC: getStudentDocuments; ACCOUNTING: getEmployeeDocuments) y comprobar que solo devuelven los campos y documentos autorizados.
5. Revocar la concesión por la API pública correspondiente y repetir la lectura; la respuesta debe ser no reveladora y no contener metadata.
6. Añadir casos negativos para ID ajeno, documento fuera de allowlist, campo no permitido, grant expirado/revocado y duplicidad/ownership ambiguo donde el fixture permita comprobarlo.
7. Integrar la suite en el workflow existente, evitando duplicar la suite de dispatch.
8. Revisar el diff, ejecutar Node tests, node --check y git diff --check en GitHub Actions; corregir fallos antes del checkpoint.

## Aceptación

- La secuencia completa se ejecuta para los tres servicios con lógica productiva.
- Antes de revocar, solo se exponen IDs/documentos/campos autorizados.
- Después de revocar, el mismo acceso deja de autorizarse inmediatamente.
- Los fallos no revelan si existe un recurso ajeno ni devuelven bytes/URLs privados.
- Se comprueba la ausencia de efectos laterales en denegaciones.
- La suite pasa en Node.js y GitHub Actions.
- Se registra evidencia por servicio y se mantiene separada la validación beta real de Apps Script/Sheets/Drive.

## Restricciones de alcance

No cambiar los esquemas de grants, ownership, roles o permisos ni debilitar guards para facilitar los tests. No usar stubs para reemplazar la decisión de ownership o autorización que se pretende verificar. Si una parte no puede atravesar un endpoint público por diseño, documentar el límite y ejecutar el consumidor real con el contexto verificado del router.
