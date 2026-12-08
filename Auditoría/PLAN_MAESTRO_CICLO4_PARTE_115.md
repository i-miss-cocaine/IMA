# Plan Maestro IMA — Ciclo 4, parte activa 115
**Tarea:** TASK-690 · **Tarea matriz:** C4-003 (reconciliación de tareas) · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Identidad y procedencia
- **ID canónico:** TASK-690 (sin alias adicional confirmado).
- **Área/módulo:** Dirección / USER / autenticación y recuperación de cuenta.
- **Fuente original:** \`Auditoría/AUD-NG-393_ADENDA_9_IDS_C3.075.md\`, bloque TASK-690, derivado de AUD-NG-361 / AUDITORIA_TASK-638_C1.293.md.
- **Estado al ingreso:** Pendiente; hallazgo P0 condicionado a la ausencia de Script Property.
- **Objetivo original:** impedir la falsificación de tokens de recuperación.

## Requisitos originales preservados
1. Eliminar \`IMA-PORTAL-DEVELOPMENT-KEY-UNSECURE\` como fallback.
2. Requerir secreto aleatorio externo al repositorio y fallar cerrado si falta.
3. Rotar la clave e invalidar tokens previos.
4. Introducir JTI, uso único y revocación.
5. Sin secreto no se emiten ni aceptan tokens.
6. Token alterado, falsificado, expirado o reutilizado se rechaza.
7. Un token válido solo cambia la contraseña una vez.
8. No filtrar secretos en logs ni frontend.

## Investigación comparativa aplicada
Fecha de consulta: 2026-12-07.
- OWASP Forgot Password Cheat Sheet: tokens aleatorios, suficientemente largos, almacenados de forma segura, de un solo uso y con expiración; respuesta uniforme para evitar enumeración. https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
- Google Apps Script Properties Service: Script Properties es un almacén de configuración compartido por usuarios de la aplicación, separado del código y de User/Document Properties. https://developers.google.com/apps-script/guides/properties
- Google Apps Script LockService: ScriptLock serializa secciones críticas entre ejecuciones del mismo script; la exclusión solo se adquiere tras tryLock/waitLock. https://developers.google.com/apps-script/reference/lock/lock-service
- Decisión IMA: secreto específico \`PASSWORD_RESET_HMAC_SECRET\` configurado externamente; registro durable de JTI en Sheets; emisión, revocación y consumo serializados con ScriptLock; efecto MailApp fuera del lock; respuesta genérica preservada.

## Auditoría integrada y hallazgos
- El código definía un fallback HMAC predecible en la constante global \`SECRET_KEY\`.
- El token usaba \`nonce\` y CacheService como único registro de estado; la evicción/expiración de caché podía eliminar la evidencia de consumo y debilitar la garantía de un solo uso.
- No existía revocación durable de tokens previos del mismo usuario.
- El flujo de recuperación y el de restablecimiento eran los únicos consumidores de la constante en \`backend/user-service/Code.gs\`; se confirmó que no se requiere conservarla para otro handler de ese archivo.

## Implementación realizada
Archivo: \`backend/user-service/Code.gs\`.
- Eliminado el fallback y la constante global \`SECRET_KEY\`; la clave se obtiene bajo demanda de Script Properties mediante \`PASSWORD_RESET_HMAC_SECRET\`.
- Se falla cerrado si la propiedad no existe o tiene menos de 64 caracteres; no se incluye ningún valor alternativo en el repositorio.
- Tokens versión 2 con JTI UUID, expiración de una hora y firma HMAC-SHA-256.
- Añadido registro durable \`PasswordResetTokens\` con esquema validado: JTI, UserId, ExpiresAt, State, CreatedAt, UsedAt y RevokedAt.
- Una nueva emisión revoca tokens ISSUED anteriores del mismo usuario antes de registrar el nuevo.
- El consumo valida unicidad del JTI, usuario, expiración y estado ISSUED; cambia a USED y hace flush dentro del mismo ScriptLock que protege la modificación de contraseña.
- Un fallo de MailApp intenta revocar el JTI; MailApp permanece fuera del lock.
- Comparación de firma en tiempo constante y rechazo de tokens legacy sin versión/JTI.
- Se conserva la respuesta genérica de solicitud para cuentas existentes/no existentes y el hash de contraseña existente, sin ampliar este alcance.

## Mapa requisito → cambio → evidencia
| Requisito | Cambio | Evidencia disponible |
|---|---|---|
| Sin fallback | Constante predecible retirada; propiedad externa obligatoria | Revisión estática del diff |
| Rotación/invalidez legacy | Nueva clave dedicada y payload v2 | Tokens anteriores carecen de v2/JTI y se rechazan |
| JTI durable | Hoja PasswordResetTokens y unicidad de JTI | Revisión estática de esquema y lectores |
| Uso único y revocación | Estado USED/REVOKED bajo ScriptLock | Revisión estática de transiciones |
| No filtrar secreto | Secreto no se serializa ni registra | Revisión estática de logs y payload |
| Evitar enumeración | Respuesta genérica conservada | Revisión estática del handler |

## Verificación y límites
- PASS: compilación sintáctica del archivo completo mediante parser V8 (new Function); no ejecuta servicios de Apps Script.
- PASS estático: no quedan referencias a la constante \`SECRET_KEY\` ni al fallback predecible en el handler.
- PASS estático: emisión, revocación y consumo del JTI usan ScriptLock; MailApp queda fuera del lock.
- NOT RUN: Node.js CLI, suites de contratos/E2E y GitHub Actions, conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual en Apps Script/Sheets/MailApp; propiedad externa \`PASSWORD_RESET_HMAC_SECRET\` no puede configurarse desde GitHub; rotación real, envío, expiración, doble consumo concurrente y revocación requieren entorno desplegado.
- La implementación no se declara aceptada funcionalmente hasta ejecutar los escenarios beta. C4-003 continúa EN EJECUCIÓN.

## Escenarios beta pendientes
1. Sin propiedad o con secreto corto: solicitud genérica, no se emite token; reset rechaza.
2. Secreto aleatorio de 64+ caracteres configurado: solicitud válida emite enlace v2.
3. Token legacy o firmado con clave anterior: rechazo.
4. Token alterado/falsificado/expirado: rechazo.
5. Token emitido y consumido una vez: contraseña cambia y estado queda USED.
6. Dos consumos simultáneos del mismo JTI: exactamente uno puede avanzar.
7. Nueva solicitud para el mismo usuario: JTI anterior pasa a REVOKED y solo el nuevo permanece ISSUED.
8. Error de MailApp: el JTI queda REVOKED si el registro sigue disponible.
9. Esquema de hoja inesperado o duplicidad de JTI: fallo cerrado sin cambio de contraseña.

## Continuidad
- TASK-690: implementación en rama; aceptación beta pendiente.
- C4-003: continúa pendiente la conciliación semántica del resto de IDs y fuentes.
- Siguiente unidad elegible: continuar el crosswalk C4-003 con el siguiente bloque P0/P1 ya documentado y no reconciliado, sin borrar fuentes.
