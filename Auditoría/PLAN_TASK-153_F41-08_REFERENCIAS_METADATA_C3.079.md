# Plan — TASK-153 / F41-08 — Referencias documentales locales ACCOUNTING/ACADEMIC

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_F41-08_REFERENCIAS_METADATA_C3.079.md`  
**Rama:** `NG_beta_0.0.0.1_work`  
**HEAD auditado:** `7be9fcf0ce1139e96e37db1bfedca9ca63c28d59`

## Secuencia de implementación
1. Extender `authorizeAccountingDepartmentReferenceRead_` con contexto interno opcional de actor/scope y señal explícita de lock ya adquirido. Mantener el lock propio para llamadas independientes.
2. En `getEmployeeDocuments`, conservar la autenticación y permiso en el límite de entrada, retirar la invalidación/revalidación redundante posterior al lock y pasar actor/scope al helper local.
3. Evitar la segunda adquisición del ScriptLock cuando el caller ya mantiene la sección crítica; liberar únicamente locks adquiridos por el helper.
4. Evaluar una sola vez el permiso específico de lectura de referencia ACCOUNTING y reutilizar el resultado.
5. En ambos helpers locales, devolver el actor verificado solo como dato interno; en ACADEMIC reutilizarlo para RBAC documental en vez de volver a consultar identidad. No exponerlo en la respuesta pública.
6. Añadir contratos deterministas para lock heredado, ausencia de consultas repetidas y preservación de los casos negativos existentes.
7. Revisar diff completo, sintaxis, lógica, concurrencia, compatibilidad y no-regresión; ejecutar suite Node, `node --check`, `git diff --check` y CI.
8. Registrar evidencia real, limitaciones beta, checkpoint C3.079 e índice; cerrar con commit y continuar a la siguiente unidad elegible de TASK-153.

## Criterios de aceptación
- ACCOUNTING no intenta adquirir dos veces el ScriptLock de una misma operación.
- El helper libera su lock cuando lo adquiere y nunca libera el lock del caller.
- La identidad y scope del caller se reutilizan; no se invalida el contexto ni se revalida sesión dentro del lock.
- El permiso específico de lectura local se consulta una sola vez.
- ACADEMIC reutiliza el actor validado por el helper y no lo expone en el DTO.
- Se mantienen los límites de campos/documentos, ownership, tenant, política, concesiones y auditoría fail-closed.
- La suite completa y las comprobaciones de sintaxis/diff terminan PASS en el SHA del cambio.

## Límites
No modificar otros endpoints, permisos generales, reglas de negocio, esquema de datos ni flujos de documentos. Beta real Apps Script/Sheets/Drive se etiqueta BETA/NOT RUN según evidencia.

**Estado:** plan previo a implementación.
