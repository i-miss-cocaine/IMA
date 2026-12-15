# Plan Maestro IMA — Ciclo 4, parte 153

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-PRIVILEGE-AUDIT-QUOTA-RETRY-CONSISTENCY-001  
**Criterio:** TASK-153 / criterio 6 — entrega/reintento seguro de informes de privilegios  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 26d0c87fff363cc33e6d1f896321a85cebd25709
**Commit funcional:** bf1573e756c8958d4a368d71f0e34171331c1675

## Objetivo

Alinear las reglas de elegibilidad de reintento entre `retryPrivilegeAuditReportDelivery` y `dispatchPrivilegeAuditReportEmail_`, sin permitir reenvíos cuyo resultado previo sea desconocido.

## Investigación comparativa

Consulta: 2026-12-15.

- Google Apps Script MailApp documenta que `getRemainingDailyQuota()` puede fallar o variar por ejecución y que `sendEmail()` es una operación separada de comprobación de cuota. https://developers.google.com/apps-script/reference/mail/mail-app
- Google Apps Script Quotas documenta límites diarios y excepciones por cuotas agotadas; el uso de MailApp consume cuota por destinatario. https://developers.google.com/apps-script/guides/services/quotas
- OWASP Authorization Cheat Sheet recomienda manejar fallos de forma segura y no convertir errores en permisos o acciones no justificadas. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Decisión IMA: un fallo de lectura de cuota ocurre antes de invocar `sendEmail`, por lo que es reintentable; los estados `SENDING` y `UNKNOWN` permanecen no reintentables para evitar duplicados.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `retryPrivilegeAuditReportDelivery`, `dispatchPrivilegeAuditReportEmail_`, `getVerifiedUserActionContext_`, `getVerifiedInstitutionWideAuditContext_`.

Hallazgo comprobado:
- El endpoint de reintento permitía `EMAIL_QUOTA_EXHAUSTED` y `EMAIL_QUOTA_CHECK_FAILED`.
- El dispatcher solo permitía `EMAIL_QUOTA_EXHAUSTED`.
- `EMAIL_QUOTA_CHECK_FAILED` se registra antes de llamar a `MailApp.sendEmail`; por tanto, bloquearlo en el dispatcher contradice la política del endpoint y deja el reporte sin una ruta de recuperación segura.
- El dispatcher revalida el estado bajo ScriptLock antes de iniciar envío; se conserva esa protección.

## Implementación inmediata

Se alinea el gate del dispatcher para permitir los dos errores previos al envío:
- `EMAIL_QUOTA_EXHAUSTED`
- `EMAIL_QUOTA_CHECK_FAILED`

No se habilitan reintentos para otros errores, `SENDING`, `UNKNOWN` ni estados inesperados. Se mantienen los locks, el contador de intentos, la comprobación de cuota y la finalización SENT.

Suite fuente: `tests/e2e/user-privilege-audit-quota-retry.e2e.test.js`, vía `doPost`.

## Criterios de aceptación

1. `EMAIL_QUOTA_CHECK_FAILED` puede reintentarse y vuelve a consultar cuota antes del envío.
2. `EMAIL_QUOTA_EXHAUSTED` conserva su reintento seguro.
3. Otros errores no permiten envío.
4. `SENDING` no puede reintentarse.
5. Sin permiso explícito, no se abre el reporte ni se envía correo.
6. El dispatcher conserva la revalidación de estado bajo lock y el registro de intento.

## Revisión estática

- Sintaxis visible: condición de allowlist, arrays, llamadas MailApp y assertions inspeccionadas.
- Integridad: una condición de elegibilidad modificada; no se cambian destinatarios, contenido ni estado de envío.
- Contratos: códigos y estructura de respuesta existentes preservados.
- Lógica: cuota disponible, cuota agotada, error de lectura de cuota, error desconocido y envío en curso.
- Concurrencia: dispatcher vuelve a leer estado bajo lock; estados SENDING/UNKNOWN siguen cerrados; locks se liberan en finally.
- Seguridad: permiso y scope institucional siguen exigidos; no se añade capacidad de envío a otros roles.
- Regresión: reintento de cuota agotada preservado.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: comprobar cuota MailApp y entrega real en Apps Script.

## Cierre

**TASK-153-USER-PRIVILEGE-AUDIT-QUOTA-RETRY-CONSISTENCY-001: COMPLETADA** por revisión estática.
