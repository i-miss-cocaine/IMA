# Plan Maestro IMA — Ciclo 4, parte 160

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-RETENTION-POLICY-READ-SCOPE-001  
**Criterio:** TASK-153 / criterio 6 — lectura institucional de políticas de retención  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** b78168e6af7e3473426c2962e22f1c61a6e273fd
**Commit funcional:** b6c50852e816118b9b588c418be17857a495b423

## Objetivo

Proteger la consulta de políticas de retención con permiso explícito y scope institucional, eliminar escrituras incidentales en lectura y separar la lectura interna usada por mantenimiento programado del handler público.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Authorization Cheat Sheet exige autorización por solicitud y denegación por defecto. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Google Apps Script Best Practices recomienda minimizar escrituras y llamadas a servicios; las consultas no deben inicializar datos como efecto lateral. https://developers.google.com/apps-script/guides/support/best-practices
- Decisión IMA: el getter público requiere permiso/scope institucional; el motor interno de mantenimiento usa helper privado y no depende de un permiso adicional del endpoint público.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `getRetentionPolicies`, `executeDataRetentionPolicyCheck`, `getRetentionPoliciesData_`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`.

Hallazgos:
1. `getRetentionPolicies` no validaba permiso ni scope dentro del handler.
2. Usaba `getOrCreateSheet` y agregaba encabezados/políticas predeterminadas durante una lectura.
3. `executeDataRetentionPolicyCheck` llamaba al getter público como helper interno; agregar autorización al getter sin separar responsabilidades podía introducir dependencia de permisos ajenos a la operación de mantenimiento.
4. La fecha de actualización inválida podía lanzar al convertirla con `toISOString`.

## Implementación inmediata

- Crear `getRetentionPoliciesData_(ss)` como lector interno sin autorización pública ni mutaciones.
- Devolver políticas por defecto en memoria si la hoja falta o no tiene datos.
- Validar fecha de actualización antes de serializar.
- Proteger `getRetentionPolicies` con permiso explícito y scope institucional antes de abrir Sheets.
- Cambiar `executeDataRetentionPolicyCheck` para consumir el helper interno con la misma instancia de Spreadsheet.

Suite fuente: `tests/e2e/user-retention-policy-read-scope.e2e.test.js`, vía `doPost`.

## Criterios de aceptación

1. Sin permiso no abre Sheets.
2. Scope departamental deniega antes de abrir.
3. Consulta institucional devuelve políticas existentes.
4. Hoja ausente/vacía devuelve defaults sin crear hoja ni escribir encabezados.
5. Mantenimiento interno no depende de permiso de `getRetentionPolicies`.
6. Fecha inválida no rompe lectura.

## Revisión estática

- Sintaxis visible: helper, wrapper, fechas, arrays y assertions inspeccionados.
- Integridad: cambios confinados a getter, nuevo helper y llamada interna del mantenimiento.
- Contratos: `status/data` y objetos de política preservados.
- Lógica: datos existentes, hoja ausente/vacía, permisos, scope y fechas inválidas.
- Concurrencia: lectura sin escrituras; no agrega locks innecesarios.
- Seguridad: scope/permiso antes de abrir recurso; helper interno solo llamado por mantenimiento verificado.
- Regresión: valores por defecto conservan las cinco categorías y acciones actuales.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar configuración real y ejecución del motor de mantenimiento.

## Cierre

**TASK-153-USER-RETENTION-POLICY-READ-SCOPE-001: COMPLETADA** por revisión estática.
