# Plan Maestro IMA — Ciclo 4, parte 129

**Fecha:** 2026-12-14  
**Sesión:** IMA-RESTART-20261214-001  
**Tarea atómica:** TASK-153-ROLE-001  
**Criterio matriz:** TASK-153 / criterio 6 — roles y ámbitos globales  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**HEAD de entrada:** 76e14e0117669b3ddcad5a6edd883b397678bd89  
**Commit funcional:** 1d23755d62d87cc20a1ec07fa47453b295fa92d4  
**Commit contrato:** 4bcabae02ae5e8c4de2f827c0eb96c46c3ee091f

## 1. Objetivo

Evitar lecturas repetidas de la hoja Usuarios al consultar asignaciones internas vinculadas a cuentas de rol heredado sin MembershipID.

## 2. Hallazgo

En _getInternalRoleAssignmentsData_, cada asignación del esquema actual sin MembershipID volvía a ejecutar getSheetByName("Usuarios"), getDataRange y getValues, y filtraba toda la hoja por UserID. Con A asignaciones legacy y U usuarios, podía producir A lecturas completas y O(A×U) comparaciones.

## 3. Implementación

Archivo: backend/user-service/Code.gs

- Se agrega un índice local lazy legacyUserIndex, construido únicamente cuando aparece una asignación del esquema actual sin MembershipID.
- La hoja Usuarios se lee como máximo una vez por invocación que necesita compatibilidad legacy.
- Se cuentan todas las filas por UserID y se conserva la primera fila solo como dato asociado; para vigencia se exige count === 1 antes de consultar rol y estado.
- Las claves usan prefijo "$" y el mapa Object.create(null), evitando colisiones con propiedades heredadas.
- Se mantiene el comportamiento cuando Usuarios no existe, los IDs están vacíos o duplicados, el rol no coincide, la cuenta está inactiva o soloVigentes=false.
- No se consulta Usuarios en esquemas o registros que no requieren la ruta legacy.

Archivo de contrato: tests/contracts/user-internal-role-assignments-legacy-read.contract.test.js

- Exige construcción lazy, una sola expresión de lectura de Usuarios, conteo de duplicados y lookup por clave.
- Protege contra la reintroducción de filtrado por asignación.

## 4. Revisión estática

- Sintaxis visible: revisados bloques, índices y claves; no se ejecutó parser.
- Integridad: cambio acotado al bloque legacy de _getInternalRoleAssignmentsData_ y contrato nuevo.
- Equivalencia: el conteo del índice reproduce la longitud de las coincidencias anteriores; se exige exactamente una fila para soloVigentes, y el estado LEGACY_ROLE/LEGACY_USER_MISSING conserva el criterio anterior.
- Seguridad: no se concede membresía, permiso ni ámbito; solo se acelera la comprobación de cuenta heredada ya existente. IDs duplicados siguen rechazados para asignaciones vigentes.
- Concurrencia: índice local a la invocación; sin caché compartida ni estado global.
- Rendimiento: lecturas de Usuarios pasan de hasta A lecturas completas a una sola; el índice es O(U), lookups O(1).
- Regresión focalizada: revisados los filtros de asignación, institución, responsibility, membresía, vigencia, rol y estado de cuenta.

**Resultado:** STATIC_REVIEW_PASS para el cambio focalizado.  
**Runtime:** RUNTIME_NOT_RUN; no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions.  
**Beta:** PENDIENTE_BETA, separada y no bloqueante.

## 5. Cierre

**TASK-153-ROLE-001: COMPLETADA** en este ciclo conforme a NDASC 1.15. No queda abierta esperando ejecución, despliegue o verificación visual.

La prueba en Apps Script con múltiples asignaciones legacy, cuentas duplicadas y activas/inactivas queda en BETA-153-ROLE-001, en legacy/beta_test/Parte_012.txt. Beta no reabre ni bloquea la tarea de código.

El frente macro TASK-153 continúa por las demás brechas pendientes de criterios 3 y 6.

## 6. Continuidad

Continuar con el siguiente consumidor de membresías/roles globales y buscar lecturas repetidas de hojas sin debilitar controles de identidad, tenant o ámbito.
