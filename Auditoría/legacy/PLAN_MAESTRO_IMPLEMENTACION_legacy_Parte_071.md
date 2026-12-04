<!-- Plan Maestro original; parte 071/071; offsets Unicode [1146126,1162696); contenido original contiguo. -->

## Seguimiento operativo — C3.028
- **TASK-102 / F33-01/F33-03:** implementación y contratos de código/CI completados. Se conserva el bloque original en pendientes/Secretaria/Pendientes.md y sus criterios de aceptación de despliegue permanecen sin marcar hasta la prueba real.
- **Seguridad e integridad:** roles verificados, ownership antes de consultar, PDF vacío sin respuestas, versiones inmutables con SHA-256, acceso físico condicionado a modalidad, anexos privados, lock, idempotencia y rollback exacto.
- **CI:** Developer Service Registry 47233583103 SUCCESS (1,221/1,221 Node, 13/13 node --check, diff-check PASS); IMA Critical Data Operations 47233530412 SUCCESS (109/109 + 14/14 + 11/11, 13/13 node --check, diff-check PASS), Node 24.22.3.
- **Límite:** Node CLI local no ejecutado por DNS/checkout no disponible; los runners CI sí ejecutaron los comandos. BETA-FUNC-166 pendiente para Apps Script, Drive, Sheets, logo, PDF e impresión real.
- **Siguiente:** TASK-103 / F33-04, P0, orden 2; auditar el flujo LocalStorage existente y la hoja BorradoresTramites antes de implementar.

## Seguimiento operativo — C3.029
- **TASK-102:** revalidación bajo lock de publicación, versión, modalidad física y ownership del estudiante; los errores previos a persistencia revierten archivos y no crean evidencias/filas.
- **CI:** Developer Service Registry 47234161980 SUCCESS (1,223/1,223 Node, 13/13 node --check, diff-check PASS); IMA Critical Data Operations 47234162061 SUCCESS (109/109 + 14/14 + 11/11, 13/13 node --check, diff-check PASS), Node 24.22.3.
- **Límite:** BETA-FUNC-166 pendiente para Apps Script/Drive/Sheets, render PDF y papel real. Node CLI local NOT RUN por DNS/checkout; CI remoto sí ejecutó las pruebas.
- **Selección:** TASK-139 / PM-01 / P0 / orden 1 es la siguiente tarea. TASK-103 queda en orden 2. TASK-153 mantiene pendientes globales, pero la dependencia concreta de propiedad ya está satisfecha.


## Seguimiento operativo — C3.030
- **TASK-102 / F33-01/F33-03:** se completa la revisión de concurrencia: además de revalidar modalidad, publicación, versión y ownership bajo ScriptLock, se rechaza la eliminación/sustitución concurrente del estudiante asociado. Se conserva el vínculo explícito legítimo a una solicitud sin estudiante previo.
- **Developer Service Registry:** run 47234478107 SUCCESS en SHA bdf757aa3af75cccec6c2debeb308107200f8cd3; 1,224/1,224 pruebas Node PASS, 13/13 node --check PASS y git diff --check PASS; Node 24.22.3.
- **IMA Critical Data Operations:** run 47234457648 SUCCESS en SHA 921af821d1a01a43b4d2cb0b2ef5247c2659c7c0; 109/109 + 14/14 + 11/11 contratos PASS, 13/13 node --check PASS y git diff --check PASS.
- **Pruebas locales focalizadas:** Node 22.16.0 ejecutó 5/5 casos sobre el código fuente de registerPhysicalFormReception extraído del HEAD funcional; 19/19 contratos de modalidades también se ejecutaron en harness V8 aislado, identificado separadamente de Node.
- **Límite beta:** BETA-FUNC-166 permanece pendiente para despliegue USER, Sheets/Drive reales, PDF renderizado por Apps Script, logotipo real e impresión física A4/grises.
- **Siguiente tarea elegible:** TASK-139 / PM-01 / F40-21 / P0 / orden 1. Su dependencia concreta de propiedad departamental de TASK-153 está cubierta por ResourceOwnership/assertRecordOwnership en USER y consumidores ACADEMIC/ACCOUNTING; TASK-153 conserva pendientes globales. TASK-103 permanece en PM-01, orden 2.


## Seguimiento operativo — C3.030
- **TASK-102 / F33-01/F33-03:** revisión final de concurrencia completada. Se rechaza la eliminación/sustitución concurrente del estudiante que se había derivado de la fila inicial; se conserva la vinculación explícita válida a solicitudes sin estudiante previo.
- **Developer Service Registry:** run 47234478107 SUCCESS en SHA bdf757aa3af75cccec6c2debeb308107200f8cd3; 1,224/1,224 Node PASS, 13/13 node --check PASS y git diff --check PASS; Node 24.22.3.
- **IMA Critical Data Operations:** run 47234457648 SUCCESS en SHA 921af821d1a01a43b4d2cb0b2ef5247c2659c7c0; 109/109 + 14/14 + 11/11 contratos PASS, 13/13 node --check PASS y git diff --check PASS.
- **Node local:** Node 22.16.0, 5/5 pruebas focalizadas sobre el código fuente de recepción física; contrato adicional de modalidades 19/19 en harness V8 separado.
- **Beta:** BETA-FUNC-166 sigue pendiente para Apps Script/Drive/Sheets/PDF/impresión real.
- **Siguiente tarea elegible:** TASK-139 / PM-01 / F40-21 / P0 / orden 1. TASK-153 cubre la dependencia específica de propiedad departamental; sus límites globales siguen pendientes. TASK-103 queda en PM-01 / orden 2.

## Seguimiento operativo — C3.031
- **TASK-139 / F40-21:** cerrada en código/CI. Se completó la compatibilidad de ConfiguracionInstitucional con esquemas canónicos y legados sin reescribir encabezados ni datos existentes; el aislamiento institucional usa InstitutionID cuando existe y clave tenant-scoped cuando no existe.
- **Seguridad funcional:** 18 operaciones independientes; alcance por servicio, rol, usuario, categoría, sensibilidad, departamento, relación y documento; excepciones temporales; DENY prevalente; herencia estricta por defecto y explícita bajo política; auditoría de responsables; revocación conservando historial e invalidación inmediata; simulación UI con fuente/regla y guards backend USER/ACADEMIC/ACCOUNTING.
- **Corrección de regresión:** se reparó el rol indefinido actorRole en registerPhysicalFormReception y se ajustaron fixtures para incluir dependencias reales sin reducir cobertura.
- **Developer Service Registry:** run 47290256873 SUCCESS en SHA 6c369f6a14f09fab354842a8a3b1c2baf1f7319b; 1,254/1,254 Node PASS, 13/13 node --check PASS y git diff --check PASS.
- **IMA Critical Data Operations:** run 47289349088 SUCCESS en SHA 66bb14684463a5a08307712006529f69232df910; 109/109 + 14/14 + 11/11 contratos PASS, 13/13 node --check PASS y git diff --check PASS.
- **Node local:** NOT RUN por fallo DNS al resolver github.com; evidencia clasificada CI/REMOTO, Node.js 24.
- **Beta:** BETA-FUNC-167 Pendiente para Apps Script, Sheets, Drive, usuarios sintéticos, revocación y concurrencia reales. No se afirma validación productiva.
- **HEAD funcional/CI:** 6c369f6a14f09fab354842a8a3b1c2baf1f7319b. Rama base 44d9891132332e692dbe2ba8602b41f50a508a59 sin cambios.
- **Siguiente tarea elegible:** TASK-103 / F33-04 — persistencia de borradores en servidor y sincronización multidispositivo, PM-01, P0, orden 2. Se auditarán primero LocalStorage y BorradoresTramites; no se presupone esquema ni flujo de migración.

## Seguimiento operativo — C3.032
- **Revisión de roles:** se detectó y corrigió el montaje incorrecto de la matriz de gestión en la consola Desarrollador. La administración institucional ahora reside en dashboard-direccion.html y js/document-permission-admin.js, disponible solo con sesión válida de Director/Administrador. No se amplió el rol Desarrollador.
- **Separación de responsabilidades:** Developer conserva un diagnóstico de solo lectura; Director/Administrador administran reglas institucionales; USER, ACADEMIC y ACCOUNTING siguen aplicando la decisión en backend.
- **Evidencia:** Developer Service Registry run 47292483611 SUCCESS en SHA 40117543452f57cd7de00becb0ee0d3c8d34def5: 1,258/1,258 Node PASS; 14/14 node --check PASS; git diff --check PASS. IMA Critical Data Operations run 47289349088 SUCCESS en SHA 66bb14684463a5a08307712006529f69232df910: 134/134 contratos PASS y 13/13 node --check PASS; backend sin cambios posteriores.
- **Node local:** NOT RUN por fallo DNS al resolver github.com; evidencia remota Node.js 24.
- **Beta:** BETA-FUNC-167 pendiente para Apps Script/Sheets/Drive reales, usuarios sintéticos, concurrencia, revocación y consistencia UI/backend.
- **HEAD funcional/UI/contratos:** 40117543452f57cd7de00becb0ee0d3c8d34def5. Rama base 44d9891132332e692dbe2ba8602b41f50a508a59 sin cambios.
- **Siguiente tarea elegible:** TASK-103 / F33-04 — persistencia de borradores en servidor y sincronización multidispositivo, PM-01, P0, orden 2.


## Seguimiento operativo — C3.033
- **Sesión:** IMA-ITER-20261203-027, continuidad del checkpoint C3.032.
- **Tarea cerrada en código/contratos CI:** TASK-103 / F33-04 — persistencia de borradores institucionales y sincronización multidispositivo.
- **Backend USER:** endpoints saveFormDraftSubmission, getFormDraftSubmission, discardFormDraft y resolveDraftConcurrencyConflict; autorización por rol, identidad autenticada, scope del estudiante, propiedad del borrador y revalidación bajo LockService.
- **Persistencia:** BorradoresTramites con esquema aditivo y campos de idempotencia/solicitud; versionEdicion compare-and-swap; expiración configurable en ConfiguracionInstitucional (DIAS_EXPIRACION_BORRADORES, default 30); estados Borrador/Enviando/Convertido/Descartado/Expirado.
- **Adjuntos:** archivos temporales privados en Drive con SHA-256, MIME y tamaño; revalidación binaria y alta de evidencia formal al convertir; limpieza de temporales al descartar, expirar o convertir.
- **Concurrencia/idempotencia:** replay idempotente; una sola fila activa por propietario/formulario/versión; saveFormDraftSubmission excluido del caché genérico; autoguardados UI serializados; selección de archivos y respuestas protegida frente a cambios durante una subida; conversión Enviando/Convertido con conciliación y compensación.
- **Frontend:** el flujo real de formularios en línea vive en js/institutional-forms.js; debounce, estados de sincronización, guardado manual, LocalStorage para respuestas offline, IndexedDB para anexos, recuperación remota y resolución KEEP_SERVER/KEEP_LOCAL. Se limpia el listener online y el debounce al cerrar el modal. js/student.js y js/ui-common.js fueron auditados y no se alteraron para evitar cambios ajenos al flujo.
- **Archivos modificados:** backend/user-service/Code.gs; js/institutional-forms.js; tests/contracts/user-form-draft-sync.contract.test.js; tests/contracts/user-form-draft-persistence.contract.test.js; tests/contracts/academic-backup-restore-dry-run.contract.test.js; .github/workflows/developer-service-registry.yml.
- **Pruebas específicas:** 22/22 contratos TASK-103 PASS en los dos archivos de prueba.
- **GitHub Actions:** Developer Service Registry run 47330860525: 1,277/1,277 Node PASS, 14/14 node --check PASS, git diff --check PASS. IMA Critical Data Operations run 47330860505: 134/134 contratos PASS, node --check y diff-check PASS. Se actualizó el fixture temporal de backup/restauración a fechas relativas a Date.now para eliminar vencimiento por calendario; no se cambió lógica productiva de esa tarea.
- **Node CLI local:** Node v22.16.0 disponible; la suite local no se ejecutó porque el entorno no pudo resolver GitHub al clonar. Las pruebas reproducibles se ejecutaron en Actions con Node.js 24.
- **Beta:** BETA-FUNC-168 pendiente para deployments USER Apps Script/Sheets/Drive reales; dos dispositivos/sesiones, limpieza de LocalStorage, desconexión/reconexión con anexos, concurrencia, cambio de versión y expiración.
- **Commits de implementación y endurecimiento:** f2216574bc9cc7d7e67c2b136f3378dc475d0ced; 91a987f619363383bc8b13b5d3499ccefa1dc139; 1c9bdc466931b19c1055b4ad06df0a4cc440e0ef; f607f4870774ea35597a2d574f02ca4ece172760; cd9c2103ecbb2e3665e3e4739740cd8547c03fce; 9dd0fc9e46597a5d973e539e91d0c2a2c3fb0a85; 8f96bb7f4028051e8b74e41201f9910a11497fe5.
- **HEAD funcional/CI:** 8f96bb7f4028051e8b74e41201f9910a11497fe5. Rama base NG_beta_0.0.0.1 verificada en 44d9891132332e692dbe2ba8602b41f50a508a59, sin cambios.
- **Siguiente tarea elegible:** TASK-104 / F33-10/F33-11 — subsanación granular y congelamiento de campos validados, P0, orden 3.


## Seguimiento operativo — C3.034
- TASK-104 / F33-10/F33-11 cerrada en código/CI. El backend conserva snapshots versionados y audita observaciones por campo/sección/documento/general; las revisiones solo pueden modificar elementos observados y bloquean aprobaciones mientras haya observaciones pendientes.
- La interfaz del estudiante congela campos no observados; Secretaría solicita correcciones y compara valores anteriores/nuevos, valida/rechaza individualmente. Los cambios menores no reinician etapas; los sustantivos reactivan solo las etapas seleccionadas.
- Contrato TASK-104 16/16 PASS; Developer Service Registry 47335555210 SUCCESS 1,293/1,293 Node, 16/16 node --check, diff-check PASS; IMA Critical Data Operations 47335555201 SUCCESS 109+14+11 contratos, 13/13 node --check, diff-check PASS.
- BETA-FUNC-169 pendiente para Apps Script/Sheets/Drive reales. Node CLI local NOT RUN; GitHub Actions ejecutó Node.js 24.
- TASK-105/F34-TASK01 reconciliadas como completadas en código/CI con evidencia C1.754; BETA-FUNC-103 y BETA-FUNC-100 pendientes. TASK-106 cerrada en C3.027; BETA-FUNC-104 pendiente.
- HEAD funcional/CI 4918677aae972e07f581710f1ba391876a69b284; rama base 44d9891132332e692dbe2ba8602b41f50a508a59 sin cambios.
- Siguiente: TASK-107 / F34-Task03 — consulta contextual de justificaciones para docentes mediante ABAC, PM-01/P0/orden 3. F34-TASK01 ya satisfecha en código/CI; validar asignaciones docentes y matrícula.


## Seguimiento operativo — C3.035
- TASK-107 / F34-Task03 cerrada en código/CI: consulta contextual ABAC docente, privacidad del DTO/evidencias, historial acotado por fechas efectivas, constancias idempotentes y auditoría de accesos denegados.
- Developer Service Registry run 47338373069 SUCCESS: 1,316/1,316 Node PASS; 16/16 node --check; git diff --check PASS. IMA Critical Data Operations run 47337942878 SUCCESS: 109/109 + 14/14 + 11/11 contratos PASS; 13/13 node --check; git diff --check PASS. Node.js 24.
- Node CLI local NOT RUN; la ejecución Node/CLI y sintaxis se realizó en GitHub Actions. No se desplegó Apps Script ni se realizaron escrituras reales en Sheets/Drive.
- BETA-FUNC-170 pendiente para pruebas reales con docentes sintéticos, deployments ACADEMIC/USER, Sheets/Drive privados, política de evidencias, concurrencia y auditoría.
- HEAD funcional/CI: e109467091219ad8e287d91710fe2da45d89c4a2. Rama base NG_beta_0.0.0.1 verificada en 44d9891132332e692dbe2ba8602b41f50a508a59, sin modificaciones.
- Siguiente tarea elegible: TASK-141 / F40-12, PM-01/P0/orden 3; dependencias F40-Task01/TASK-142 y F40-Task02/TASK-144 satisfechas.

## Seguimiento operativo — C3.037
- TASK-153 / F41-08: subalcances de comunicados institucionales, compatibilidad de notificaciones unificadas y aislamiento de búsqueda global verificados en código/CI. La búsqueda exacta de un expediente DEP-B desde actor DEP-A no devuelve el expediente ajeno.
- Developer Service Registry run 47430972783 SUCCESS: 1,360/1,360 Node; 17/17 node --check; git diff --check PASS. IMA Critical Data Operations run 47430621991 SUCCESS: 134/134 contratos; 13/13 node --check; git diff --check PASS. Node.js 24.
- Node CLI local NOT RUN; no hubo checkout local verificable. Apps Script/Sheets/Drive reales no desplegados ni modificados; BETA-FUNC-172 pendiente.
- TASK-153 permanece En ejecución. Siguiente subalcance: corregir y probar audiencia de getNews, unicidad de getIdempotencyPayloadSignature y revalidación bajo lock del flujo de justificaciones de ausencia.
- HEAD funcional/CI: 4fccf27774e7a04a4176579783c816132e9c7774; HEAD de rama antes del checkpoint documental: 58e47c2d74eb81cf1c5a50f87c373dfcde754536. Rama base 44d9891132332e692dbe2ba8602b41f50a508a59 sin cambios.


## Seguimiento operativo — C3.038
- **Sesión:** IMA-ITER-20261204-031
- **Checkpoint:** C3.038 (avance; TASK-153 permanece En ejecución).
- **HEAD:** ba9170020ad385913505d8406251b362b2ee8a2d.
- Se cerró el subalcance de getNews, firma de idempotencia, justificaciones de ausencia y sus helpers duplicados; además se integraron permisos granulares de firma avanzada, auditoría DEVELOPER honesta y consolidación de controles de actividades extracurriculares.
- CI final verificado: 1402/1402 Node.js; 17/17 node --check; git diff --check PASS; IMA Critical Data Operations PASS.
- TASK/EXAM y las rutas de importación contable/académica ya cuentan con controles de ownership/alcance cubiertos por contratos existentes. No se repitieron cambios.
- Hallazgo pendiente: inventario contable no modela DepartamentoID en ubicaciones; no inferir departamento desde SedeCod. Revisar ownership de ubicación y reportes antes de cambiar filtros.
- La prueba real de Apps Script, Sheets/Drive y proveedor de firma queda para beta.
- **Siguiente:** auditoría de alcance/ownership de ubicaciones, kardex, reportes de valoración, conteos físicos y reposición; continuar luego con recursos institucionales restantes de TASK-153.
