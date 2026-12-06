# Plan Maestro IMA — Ciclo 4, parte activa 068
**Tarea matriz:** C4-002 / TASK-153 · Criterios 3 y 6 (relaciones familiares y consultas internas) · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## TASK-153 — validación de claims firmados y permiso propio en getGuardianStudents

### Hallazgo confirmado
La primera corrección de claims derivaba actor desde el helper de sesión, pero conservaba los marcadores internos del payload al resolver la identidad. En un handler directamente invocable, los marcadores `_verified*` y `__identityVerified` deben tratarse como datos no confiables y no pueden sustituir la verificación de la sesión firmada. También faltaba exigir el permiso específico `getGuardianStudents` dentro del helper, que tiene varios consumidores internos además del endpoint público.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- Se clona el payload y se eliminan todos los marcadores internos de identidad, ruta y delegación antes de llamar a `getUserVerifiedRole`; la identidad se reconstruye desde la credencial firmada.
- Los valores `_verifiedUserId` y `_verifiedRole` suministrados en el payload original, si existen, deben coincidir con la identidad recién verificada.
- Se exige `validateRolePermission("getGuardianStudents", authRequest)` antes de consultar relaciones.
- Guardianes siguen limitados a su propio UID; el personal usa scope institucional/departamental y ownership por expediente.
- La unicidad de `RelacionID` se comprueba contra todas las filas, no solo las relaciones activas; una colisión histórica/inactiva invalida el vínculo ambiguo.
- Se revisaron los consumidores internos: resumen familiar, validación financiera de tutor, directorio autorizado de estudiantes y resolución de tutores para solicitudes de autorización. Todos reenvían token firmado, por lo que la identidad puede reconstruirse sin confiar en marcadores del cliente.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| No confiar en _verified* del cliente | Marcadores internos podían permanecer en payload | Limpieza de marcadores + reconstrucción desde token | Commit `d3773b10f882da006a73bbcc831de201bedbcdfa` |
| Permiso específico del listado | Helper compartido no exigía acción propia | validateRolePermission getGuardianStudents | Diff del commit |
| UID guardian propio | UID de objetivo venía de request | Se fuerza actor firmado | Diff del commit |
| Relaciones inequívocas | Duplicidad histórica podía pasar si una fila estaba inactiva | Conteo global de RelationID | Diff del commit |
| Compatibilidad interna | Múltiples consumidores usan token | Callsite audit y revalidación desde token | Inspección de referencias en Code.gs |

### Verificación y límites
- Revisión manual del diff y de todos los callsites de `getGuardianStudents`: realizada; no es PASS funcional.
- **BLOCKED:** prueba manual beta con guardianes, staff y flujos financieros/autorización no disponible.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- Casos manuales pendientes: token firmado válido; marcadores falsificados/discordantes; permiso getGuardianStudents ausente; UID de tutor alterno; duplicado histórico de RelationID; llamadas internas de finanzas y autorización.

### Estado
Criterios 3 y 6 siguen parcialmente abiertos. El helper ahora verifica token y permiso propio, preservando scope/ownership. TASK-153 no se cierra.
