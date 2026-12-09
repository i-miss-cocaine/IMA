# Plan Maestro IMA — Ciclo 4, parte activa 120

**Tarea:** AUD-NG-230 · **Prioridad:** P2 · **Área:** Otros / Seguridad  
**Fecha:** 2026-12-08 · **Norma:** NDASC 1.12 · **Estado:** implementación backend en rama; instalación de trigger y beta pendientes. **Commit:** `31af2b0e77d7395cd4d22595889783a736c634c4`.

## Identidad y procedencia
- Definición canónica: `pendientes/Otros/Original_legacy/Parte_078.md`, C1.90 / TAREA-F4-P3-01. Parte 077 solo contenía el stub y queda fusionada en el mismo ID.
- Función existente corregida: `backend/user-service/Code.gs::generatePrivilegeAndAccountAuditReport`.
- Relaciones y límites: AUD-NG-160 (vigencia de roles), AUD-NG-161 (pruebas conductuales), AUD-NG-219 (ciclo de vida de delegaciones), AUD-NG-220 (fecha/anonimización de cuentas inactivas). No se duplican ni se convierten en dependencias bloqueantes.

## Investigación comparativa aplicada
- Apps Script installable/time-driven triggers: https://developers.google.com/apps-script/guides/triggers/installable — un activador temporal puede ejecutarse hasta mensualmente; se ejecuta con la autorización del usuario que lo creó y la hora se programa dentro de la franja de la hora seleccionada.
- Properties Service: https://developers.google.com/apps-script/guides/properties — Script Properties son pares clave/valor compartidos por los usuarios del mismo script; se usan para frecuencia, propietario y zona horaria.
- MailApp: https://developers.google.com/apps-script/reference/mail/mail-app — envío de correo y consulta de cuota restante antes de intentar entregar.
- Cuotas: https://developers.google.com/apps-script/guides/services/quotas — límites diarios de destinatarios y triggers; la entrega debe poder informar agotamiento de cuota.
- Decisión: periodicidad mensual, día 1, franja 08:00–09:00 en `America/Tegucigalpa`; el informe cubre el mes calendario anterior completo. El propietario debe ser una cuenta activa Administrador/Director y coincidir con el usuario efectivo que crea el trigger.

### Observaciones de usuarios y decisión de diseño
- Reddit r/okta (junio 2024, hilo con pocas respuestas): scripts + Jenkins se mencionan como alternativa de bajo costo para informes recurrentes; Okta Workflows simplifica operación pero puede implicar licencias/costos; Access Certifications añade revisores y decisiones formales. Evidencia anecdótica, no benchmark. https://www.reddit.com/r/okta/comments/1d7i63c
- Reddit r/entra (septiembre 2026, un hilo): un administrador reporta límites de remediación para grupos mail-enabled; no se debe asumir que toda clase de recurso admite revocación automática. https://www.reddit.com/r/entra/comments/1wcviof/access_reviews_in_microsoft_entra_id_governance/
- Reddit r/AZURE (diciembre 2024, un hilo): se recomienda segmentar revisiones por departamento y definir claramente quién certifica; muestra pequeña y no representativa. https://www.reddit.com/r/AZURE/comments/1hfavqd/how_to_plan_access_review_for_20K_users/
- Decisión: mantener un único propietario nominal, periodo mensual y evidencia histórica; no revocar automáticamente por inactividad; dejar decisiones y acciones correctivas a un revisor autorizado. El correo es notificación resumida; el detalle restringido queda en el servicio protegido.

## Hallazgos de la implementación previa
1. El reporte solo devolvía datos en memoria y emitía un log; no persistía periodo, política, métricas ni detalle.
2. El conteo de delegaciones podía fallar silenciosamente y devolver cero; no comprobaba estado del resultado ni vigencia temporal.
3. No había trigger, propietario, zona horaria, control de ejecuciones duplicadas, entrega ni seguimiento de recepción/revisión.
4. El reporte dependía de índices de columnas fijos y no validaba esquema/IDs duplicados de Usuarios.

## Implementación realizada
- **Corte y política:** `PRIVILEGE_REVIEW_V1`; periodo mensual anterior calculado con zona horaria explícita y límites locales convertidos a ISO.
- **Propietario:** resolver UserId, email, rol y EstadoCuenta desde Usuarios; exige cuenta activa, rol Administrador/Director y email válido. La instalación compara `Session.getEffectiveUser().getEmail()` con el email del propietario.
- **Trigger:** `configurePrivilegeAuditSchedule` instala un activador mensual día 1 a las 08:00 en zona horaria configurada (por defecto Honduras); elimina duplicados del mismo handler. La instalación es idempotente si ya existe un trigger único con la misma configuración.
- **Ejecución programada:** `runScheduledPrivilegeAndAccountAuditReview_` valida propiedades, propietario activo y usuario efectivo antes de crear informe. ReportId determinístico `PRIV-AUDIT-YYYY-MM` y ScriptLock en persistencia evitan informes duplicados para el mismo periodo.
- **Fuente Usuarios:** resolver columnas por encabezado único; validar UserId único; incluir cuentas privilegiadas, inactivas, sin login y sin acceso en más de 90 días. El detalle persistido evita nombres y correos; conserva UserId, rol, estado, último acceso y motivo.
- **Delegaciones:** lector interno `getSecurityDelegationsForPrivilegeAudit_` exige contexto institucional verificado (solicitud firmada o propietario de trigger validado), requiere esquema y filtra `Estado === "Activa"` junto con fechas vigentes al corte. Filas con fechas inválidas producen informe parcial, no conteo exitoso silencioso.
- **Persistencia:** hoja `ReportesRevisionPrivilegios` con ReportId, ExecutionId, PeriodKey, límites del periodo, GeneratedAt, PolicyVersion, Owner, Status, MetricsJSON, DetailsJSON, DeliveryStatus, DeliveredAt, ReceivedAt/By, ReviewedAt/By, Decision, CorrectiveActions, LastError y AttemptCount. Esquema existente inválido se rechaza; no se sobrescribe.
- **Entrega:** MailApp envía al propietario autorizado solo el resumen y ReportId; el detalle permanece en el endpoint protegido. Se consulta cuota antes del envío. Estado SENDING se persiste antes de llamar MailApp; éxito marca SENT; excepción/resultado incierto marca UNKNOWN y nunca se reenvía automáticamente.
- **Reintentos seguros:** solo se puede reintentar cuando la comprobación previa de cuota falla (EMAIL_QUOTA_EXHAUSTED / EMAIL_QUOTA_CHECK_FAILED), porque el correo no se intentó. UNKNOWN/SENDING quedan bloqueados para evitar duplicados.
- **Recepción y revisión:** `getPrivilegeAuditReports` permite consulta institucional protegida; `recordPrivilegeAuditReportReview` registra ACKNOWLEDGE o REVIEW con actor, fecha, decisión y acciones correctivas.
- **Compatibilidad:** se conserva `generatePrivilegeAndAccountAuditReport` como acción manual; se enrutan y autorizan las nuevas acciones en ROLE_PERMISSIONS/dispatcher.

## Mapa requisito → implementación → evidencia
| Requisito original | Implementación | Evidencia |
|---|---|---|
| Frecuencia, propietario, zona y trigger | configure + ScriptApp + Script Properties | Inspección estática; trigger real pendiente |
| Evitar duplicados | ReportId mensual determinístico + lock | Inspección estática |
| Persistir informe | ReportesRevisionPrivilegios y esquema versionado | Inspección estática |
| Entrega autorizada | MailApp al propietario activo | Inspección estática; correo real pendiente |
| Recepción/revisión/decisiones/acciones | endpoint ACKNOWLEDGE/REVIEW | Inspección estática |
| Delegaciones Activa y vigentes | contexto verificado + fechas | Inspección estática |
| Fallos parciales/reintentos | PARTIAL, SENDING/SENT/UNKNOWN/FAILED | Inspección estática |

## Archivos modificados
- `backend/user-service/Code.gs`
- `tests/contracts/privilege-account-audit.contract.test.js`

## Verificación y límites
- PASS (inspección estática): funciones nuevas, dispatcher, ROLE_PERMISSIONS Director, persistencia y estados de entrega presentes.
- PASS (inspección estática): idempotencia por periodo, validación de propietario y contexto institucional, filtros Activa/fechas y registro de revisión presentes.
- PASS (inspección estática): el reintento solo permite fallos previos al envío por cuota; SENDING/UNKNOWN no se reenvían.
- NOT RUN: pruebas Node.js/CLI y GitHub Actions; NDASC 1.12 §2.3.
- BLOCKED: instalación real del trigger, autorización de ScriptApp/MailApp, entrega de correo y revisión de registros en Sheets; el repositorio no contiene el proyecto Apps Script desplegado ni un manifiesto appsscript.json.
- Se añadió contrato fuente estático de siete grupos de aceptación; no se ejecutó y no se declara prueba funcional.
- La tarea permanece EN CURSO hasta instalar el trigger desde el proyecto Apps Script con la cuenta propietaria y ejecutar beta.

## Siguiente paso
Tras el despliegue, un Director/Administrador activo cuyo email coincida con el usuario efectivo debe invocar `configurePrivilegeAuditSchedule` una vez. Continuar inmediatamente con la siguiente tarea P1/P2 independiente sin esperar esta beta.
