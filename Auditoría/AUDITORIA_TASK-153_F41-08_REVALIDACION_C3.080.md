# Auditoría — TASK-153 / revalidación local redundante — C3.080

**Fecha:** 2026-12-04
**Rama:** `NG_beta_0.0.0.1_work`
**Checkpoint de entrada:** C3.079
**HEAD de entrada:** `d6cd8e955066978dd8768fe38ce9fdd9775cda27`
**Normativa única:** `Normas_Desarollo.md` v1.8, Anexo 3 §17.8.

## 1. Evidencia
- En ACADEMIC y ACCOUNTING, `setDepartmentReferencePolicy`, `getDepartmentReferenceGrants`, `createDepartmentReferenceGrant` y `revokeDepartmentReferenceGrant` adquieren ScriptLock antes de llamar a `requireLocalDepartmentReferenceAdmin_`.
- Ese helper ya valida identidad, scope institucional y permiso dinámico. A continuación, las cuatro operaciones llaman a `revalidateLocalDepartmentReferenceAdmin_`, que vuelve a limpiar/revalidar identidad, scope y permiso sin liberar el mismo lock ni ejecutar una operación intermedia.
- ACADEMIC además llama a `clearRequestAuthorizationContext_` dentro del helper, invalidando el contexto que el router ya verificó. ACCOUNTING elimina `__imaVerifiedAccountingIdentity` antes de la primera validación local.
- Los contratos de `department-reference-local-management` codificaban el segundo chequeo con secuencias `[true,false]` e identidad distinta en la segunda lectura.

## 2. Hallazgo normativo
Anexo 3 §17.8 de `Normas_Desarollo.md` prohíbe revalidar sesión, identidad o permisos dentro de una misma operación/subfunción. En estas cuatro operaciones la segunda comprobación ocurre inmediatamente después de la primera, ambas dentro de la misma sección crítica. No existe una ventana concurrente entre ambas: el lock ya fue adquirido antes de la primera. Por tanto, la segunda comprobación no aporta una protección TOCTOU adicional y contradice la normativa vigente.

## 3. Decisión
- Mantener una única validación de identidad/scope/permiso en `requireLocalDepartmentReferenceAdmin_`, ejecutada después de adquirir el lock en operaciones mutables.
- Eliminar `revalidateLocalDepartmentReferenceAdmin_` y reemplazar su resultado secundario por el contexto `admin` ya validado.
- ACADEMIC no debe borrar el contexto de autorización del router; si existe una autorización cacheada para la acción, reutilizarla. Si la función se invoca sin ese contexto, efectuar una sola comprobación dinámica.
- ACCOUNTING no debe borrar `__imaVerifiedAccountingIdentity`; verificar una vez si no existe contexto previo.
- Actualizar pruebas para comprobar una única verificación y rechazo cuando la primera verificación falla.

## 4. Alcance preservado
No se relajan roles, grants, allowlists, expiración, revocación, ownership, auditoría ni política estricta. No se modifica el camino de lectura metadata-only ni se añaden llamadas interservicio.

## 5. Estado
Auditoría completada. Implementación pendiente. TASK-153 global permanece abierta.
