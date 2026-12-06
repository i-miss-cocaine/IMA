# Plan Maestro IMA — Ciclo 4, parte activa 066
**Tarea matriz:** C4-002 / TASK-153 · Criterio 3 — listado de estudiantes vinculados · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Reforzar `getGuardianStudents` para que el listado de estudiantes vinculados dependa de claims de sesión firmados, permiso de acción y ámbito/ownership vigente. Se conserva el comportamiento de tutores y personal autorizado, sin confiar en marcadores internos enviados por el cliente.

## Hallazgos confirmados
- El handler intentaba obtener claims mediante `getVerifiedRequestSessionClaims_`, helper no declarado en este servicio; si fallaba, aceptaba como identidad candidata `_verifiedUserId` y obtenía el rol mediante `getUserVerifiedRole`.
- `getUserVerifiedRole` reutiliza `__identityVerified` como optimización de contexto. En una llamada directa al handler, ese marcador y los campos `_verified*` no deben considerarse confiables si vienen del cliente.
- El handler no aplicaba por sí mismo `validateRolePermission("getGuardianStudents")`; el control de entrada por router no sustituye la protección del handler directamente invocable.
- La unicidad de `RelacionID` se calculaba solo entre relaciones activas del tutor consultado, sin detectar una colisión del mismo identificador en otra fila del registro principal.

## Implementación
Archivo: `backend/user-service/Code.gs`.
1. Clonar el payload y eliminar los marcadores internos de identidad, autorización y delegación antes de autenticar.
2. Resolver actor y rol llamando `getUserVerifiedRole` sobre la copia limpia; la identidad se deriva del token firmado. Si el payload incluía `_verifiedUserId` o `_verifiedRole`, exigir coincidencia con los valores derivados del token.
3. Exigir `validateRolePermission("getGuardianStudents", authRequest)` también dentro del handler.
4. Para tutores, forzar el identificador consultado al actor autenticado. Para personal, conservar la selección explícita del tutor, pero exigir scope institucional/departamental y ownership de cada expediente antes de mostrarlo.
5. Contar `RelacionID` sobre todo el registro `RelacionesFamiliares`; las colisiones se excluyen. La unicidad de expediente entre relaciones activas del mismo tutor se conserva.

## Revisión de regresión y lógica
- El payload autenticado por `doPost` conserva el token; el handler revalida sobre una copia limpia y compara los campos internos ya establecidos por el router.
- Las llamadas internas con token de sesión siguen pudiendo resolver la identidad sin depender de `_verifiedUserId` suministrado.
- Los tutores no pueden elegir otro `userIdResponsable`; el actor firmado sustituye ese selector.
- El personal no recibe una excepción de scope: el filtro de ownership departamental/institucional permanece antes de devolver filas.
- Las relaciones principales ambiguas fallan cerradas; el fallback legado solo se conserva cuando no existe ninguna fila principal para ese tutor.
- No se modifican productores, esquema de hojas, ni los consumidores de permisos familiares.

## Escenarios de verificación definidos
| Escenario | Resultado esperado |
|---|---|
| Tutor con token válido | Solo sus relaciones vigentes y no ambiguas |
| Sin token y con `__identityVerified=true`/IDs falsificados | Denegación |
| Token de A con `_verifiedUserId` o rol de B | Denegación |
| Rol sin permiso para `getGuardianStudents` | Denegación |
| Tutor intenta consultar otro tutor mediante `userIdResponsable` | Se ignora el selector y se limita al actor firmado |
| Personal departamental consulta expediente fuera de ownership | No aparece en la respuesta |
| RelacionID duplicado en cualquier fila principal | Relación ambigua excluida |
| Relación revocada, expirada o futura | No aparece |
| Tutor sin filas principales y con relación legacy válida | Se conserva el fallback con permisos de dominio en falso |

## Verificación y límites
- Revisión manual del diff y del flujo de identidad/scope: realizada; no equivale a prueba funcional.
- **BLOCKED:** ejecución manual beta con sesiones firmadas, cuentas de varios roles, relaciones cruzadas y ownership departamental no disponible en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- No se registra PASS funcional ni se afirma que el despliegue real haya sido probado.

## Archivos y commits
- Código: `backend/user-service/Code.gs`.
- Commit funcional: `d3773b10f882da006a73bbcc831de201bedbcdfa`.
- HEAD de entrada de esta unidad: `1c6eefec1577c2e7347ce46f3887e2f44f619095`.
- El índice operativo ya referencia esta parte como Parte 066.

## Estado
La protección del handler queda implementada; los escenarios beta siguen pendientes. C4-002 / TASK-153 permanece EN EJECUCIÓN y el criterio 3 no se cierra. Siguiente acción: continuar el cotejo de consumidores USER relacionados con vínculos familiares, empezando por `getGuardianApplicants` y `getFamilyConsolidatedSummary`, sin repetir los contratos ya revisados.
