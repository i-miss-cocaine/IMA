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
