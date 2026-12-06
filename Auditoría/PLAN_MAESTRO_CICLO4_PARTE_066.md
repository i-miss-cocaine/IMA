# Plan Maestro IMA — Ciclo 4, parte activa 066
**Tarea matriz:** C4-002 / TASK-153 · Criterios 3 y 6 (listado de estudiantes vinculados) · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## TASK-153 — identidad derivada de claims en getGuardianStudents y alcance de consumidores internos

### Hallazgo confirmado
`getGuardianStudents` exigía `payload._verifiedUserId` aunque varios consumidores internos solo reenviaban `sessionToken` y un `userId`/ `userIdResponsable` objetivo. El helper podía rechazar una sesión válida en esos flujos internos. La identidad del actor tampoco se contrastaba con los claims firmados cuando ambos valores estaban presentes. Además, la selección de UID para guardianes dependía de `_verifiedUserId` y podía quedar vacía en llamadas internas reducidas.

### Revisión de consumidores
Se inspeccionaron las llamadas a `getGuardianStudents` en `getFamilyConsolidatedSummary`, `assertGuardianFinancialDistributionScope_` y los flujos de verificación de relaciones financieras. La función se usa tanto en endpoints guardianes como en validaciones internas de operaciones financieras. Por ello no se añadió un gate dinámico aislado que rompiera operaciones internas; se reforzó la identidad y el scope en el helper y se mantiene el permiso dinámico en el límite doPost/acción pública y en cada operación consumidora.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- Se obtienen claims mediante `getVerifiedRequestSessionClaims_`; si existen, su userId/role son la fuente de identidad.
- Si el payload también contiene `_verifiedUserId`, debe coincidir exactamente con el userId firmado; de lo contrario se devuelve `VERIFIED_IDENTITY_REQUIRED`.
- Para llamadas internas con claims válidos, se reconstruye un `authRequest` con identidad verificada y se utiliza en `getUserContextScope` y `assertRecordOwnership`.
- Los guardianes continúan forzados al UID autenticado; no pueden seleccionar otra cuenta responsable.
- El personal continúa sujeto a ámbito institucional/departamental y ownership por expediente.
- Esto permite a `assertGuardianFinancialDistributionScope_` reenviar el token de sesión y el tutor objetivo sin perder la identidad verificada del actor.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Identidad del actor autenticada | Se requería solo campo derivado _verifiedUserId | Claims firmados como fuente y comparación anti-spoofing | Commit `b8acab137a9ee656c9bdf955f391a08a0ecd24dd` |
| Guardian no cambia de cuenta | UID podía quedar vacío en payload interno reducido | UID guardian forzado al actor derivado de claims | Diff del commit |
| Personal limitado por scope | Scope/ownership usaban payload parcial | authRequest verificado para scope y ownership | Diff del commit |
| Consumidores internos no pierden sesión | Finance helper reenviaba token sin _verifiedUserId | Claims reconstruidos desde sessionToken | Inspección de callsites y diff |

### Verificación y límites
- Revisión manual del diff y callsites: realizada; no equivale a PASS funcional.
- **BLOCKED:** prueba manual beta de guardian, personal departamental y flujo financiero interno no disponible en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- Escenarios manuales pendientes: token válido sin _verifiedUserId; _verifiedUserId discordante; guardian cambia userIdResponsable; personal de dos departamentos; distribución financiera con tutor y permiso financiero.

### Estado
Criterio 3 continúa parcialmente abierto. Se conserva el permiso dinámico del endpoint y el scope de los consumidores; TASK-153 no se cierra.
