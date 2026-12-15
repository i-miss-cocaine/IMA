# Plan Maestro IMA — Ciclo 4, parte 164

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-INACTIVE-ACCOUNT-ANONYMIZATION-PII-001  
**Criterio:** TASK-153 / criterio 6 — minimización y anonimización de cuentas inactivas  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** c34f9e3e4fc820f3b761b496604dc8f02bf06e2e
**Commits funcionales:** bb1b521de1d37520c691159addd79e7163616261; 36fa38eb484c2b3892c67a28a9d9877291acc3b5

## Objetivo

Corregir la anonimización de cuentas inactivas para eliminar los identificadores personales directos y el material de autenticación, conservando la clave técnica y el estado de cuenta para integridad referencial y auditoría.

## Investigación comparativa

Consulta: 2026-12-15.

- NIST Privacy Framework: reducir el tratamiento y la exposición de datos personales según el propósito de retención y riesgo. https://www.nist.gov/privacy-framework
- OWASP Password Storage Cheat Sheet: las credenciales almacenadas deben protegerse y no deben conservarse innecesariamente tras la baja de la cuenta. https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- OWASP Authorization Cheat Sheet: revalidar autorización/estado en el momento de la operación sensible. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Decisión IMA: preservar `UserId`, rol, estado y marcas temporales para relaciones/auditoría; eliminar nombre, contacto, hash de contraseña, grado, sección, número de lista y enlace `PersonaID`.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `executeDataRetentionPolicyCheck`, `Usuarios`, `getRetentionPoliciesData_`.

Esquema real de `Usuarios`:
0 UserId; 1 Nombre; 2 Grado; 3 Seccion; 4 Email; 5 PasswordHash; 6 Rol; 7 Telefono; 8 NumeroLista; 9 PersonaID; 10 EstadoCuenta; 11 FechaCreacion; 12 UltimoAcceso.

Hallazgos:
1. La rutina anterior solo cambiaba Nombre, Email y Telefono.
2. Conservaba PasswordHash, Grado, Seccion, NumeroLista y PersonaID, por lo que no eliminaba credenciales ni enlaces personales.
3. Usaba `@ngca.edu` como correo ficticio, que pertenece a un dominio real y no es un destino seguro de descarte.
4. Ya existía una relectura inmediata del registro y revalidación de estado antes de escribir; se conserva.

## Implementación inmediata

- Nombre => `Usuario Anonimizado`.
- Email => `anon_<UUID>@example.invalid` (dominio reservado no enrutable); UUID aleatorio evita derivarlo del identificador de cuenta.
- Limpiar Grado, Seccion, PasswordHash, Telefono, NumeroLista y PersonaID.
- Preservar UserId, Rol, EstadoCuenta, FechaCreacion y UltimoAcceso.
- Mantener la relectura del registro y la comprobación de que sigue inactivo antes de actualizar.
- Detectar registros ya anonimizados para que la operación sea idempotente y no rote el correo ficticio en cada ejecución.

Suite fuente: `tests/e2e/user-retention-inactive-user-anonymization-fields.e2e.test.js`.

## Criterios de aceptación

1. El hash de contraseña queda vacío.
2. No permanecen nombre, email real, teléfono, grado, sección, número de lista ni PersonaID.
3. El email utiliza `.invalid`.
4. UserId, rol, estado y timestamps se conservan.
5. Una cuenta reactivada entre lectura inicial y escritura no se anonimiza.
6. Una cuenta ya anonimizada no vuelve a escribirse ni genera otro UUID.
6. La operación permanece dentro del lock del mantenimiento.

## Revisión estática

- Sintaxis visible: índices de columnas, copia de fila, setters y assertions inspeccionados.
- Integridad: solo se cambian campos de la fila objetivo; no se altera schema ni referencias externas.
- Lógica: cuenta inactiva antigua se anonimiza; cuenta reactivada no se modifica.
- Seguridad: se elimina hash de contraseña y claves personales; no se escribe email en dominio real.
- Concurrencia: se conserva relectura y revalidación inmediatamente antes de escribir bajo ScriptLock.
- Regresión: UserId y estado permanecen para trazabilidad y relaciones técnicas.

**STATIC_REVIEW_PASS**: esquema, rutina y suite fuente inspeccionados.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar consumidores que usen PersonaID y la cuenta anonimizada.

## Cierre

**TASK-153-USER-INACTIVE-ACCOUNT-ANONYMIZATION-PII-001: COMPLETADA** por revisión estática.
