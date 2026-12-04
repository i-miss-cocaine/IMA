<!-- Plan Maestro original; parte 065/071; offsets Unicode [1046822,1063775); contenido original contiguo. -->

### Continuidad C1.962 — F11-TASK01 / AUD-NG-383
- F11-TASK01 completada en código/CI en la rama autorizada. Se reutiliza la identidad firmada y el rol verificado; las lecturas/escrituras confidenciales requieren ámbito académico validado para el estudiante. ResponsableID no concede acceso por sí solo. Las citas de personal requieren coincidencia de OrientadorUserId y ámbito; estudiantes/tutores requieren relación académica verificada y solo reciben resúmenes propios con notasConfidenciales redactadas.
- Los handlers fail-closed validan acciones JSON; las mutaciones usan ScriptLock y UUID; los rechazos se registran sin notas privadas; los reportes no devuelven conteos de casos excluidos; los lectores masivos reutilizan un snapshot de CasosSeguimiento.
- Reconciliación de esquema: RegistrosOrientacion no existe en el backend; las fuentes reales son CasosSeguimiento y CitasOrientacion. No se creó una tabla/hoja duplicada.
- Node.js 24: 26/26 pruebas específicas PASS y suite completa del repositorio 26/26 PASS; sintaxis Apps Script/JS, guardia de archivos modificados y git diff --check PASS. Department Scope run 45297719510, Exam-Service security run 45297719507, Academic Wellbeing run 45297719527 y los workflows SACE, Task-Service, Academic-Service auth, Hierarchical Configuration, Department Reference Consumers y Accounting Import Preflight SUCCESS en HEAD 0aa33574d9112acb0757c18b4f78ca8595d84aeb.
- Los fallos intermedios de contratos se corrigieron antes del cierre; no se trasladan como evidencia PASS. No hubo despliegue ni pruebas contra Apps Script/Sheets reales.
- BETA-FUNC-133 registra los casos reales pendientes y no bloquea el cierre de código/CI.
- Siguiente P0 a evaluar: TASK-030 (aislamiento de datos de transporte), sujeto a revisar su evidencia y dependencias antes de modificar código.


### Continuidad C1.963 — TASK-030 / F21-Task02
- TASK-030/F21-Task02 se reconcilió con el código existente y se revalidó en la rama autorizada; no se duplicó la implementación. getTransportAssignments/getTransportRoutes usan identidad de sesión verificada, ROLE_PERMISSIONS y scope ABAC. Padres/tutores quedan limitados por RelacionesFamiliares vigentes y ExpedientesEstudiantes; estudiantes por titularidad; conductores/monitores por ruta/viaje y expediente laboral; dirección/administración por ámbito de gestión. Las denegaciones usan transportAuditDenied_.
- No existe getTransportTripLiveLocation ni un endpoint público GPS en el backend revisado; no se introdujo uno.
- Se amplió el workflow ACCOUNTING Transport Local Contracts para activarse también ante cambios de identidad/relación académica y ejecutar el contrato familiar guardian ABAC. Run 45298723761 SUCCESS: sintaxis de accounting-service y contratos PASS; 12 scripts de contrato ejecutados sin fallos, incluyendo TASK-030 transport access scope y 24 aserciones del contrato familiar ABAC.
- La cifra histórica 207/207 de Fase 21 no se reejecutó; no se presenta como evidencia actual. No hubo despliegue ni pruebas contra Sheets/Drive reales. BETA-FUNC-134 queda pendiente.
- TASK-030 cerrada en código/CI. Siguiente P0 a revisar: TASK-032/F21-Task04 (personas autorizadas de recogida), previa comprobación de su dependencia F21-Task03 y de la cobertura real de pruebas.


## 10.85 Reinicio de ciclo 2 y requisitos transversales — C1.964

- Sesión: IMA-EXEC-20261123-CYCLE2-RESET-01.
- HEAD inicial: 429abcbdd15027e73ed7e60f8704a0e15b795bad; rama autorizada NG_beta_0.0.0.1_work; rama base NG_beta_0.0.0.1 en 44d9891132332e692dbe2ba8602b41f50a508a59.
- Requisito transversal: IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01, definido en §1.1 y referenciado desde cada bloque de tarea vigente en los siete backlogs.
- Reapertura: se retiraron las marcas de completado de los bloques existentes; los estados operativos anteriormente Completada pasan a Pendiente. Los valores previos y sus evidencias se conservan como antecedentes.
- Reorganización: PM-00A para base del portal y servicios por rol; PM-00 pasa a PM-00T. Primera tarea recomendada: TASK-047, seguida por TASK-004; F16-TASK01 es trazabilidad, no implementación duplicada.
- Integridad: tabla del Plan Maestro con 1.350 IDs únicos; backlogs con 687 IDs únicos; 672 IDs sin bloque vigente (671 Otros, 1 Docente); nueve IDs de backlog no indexados. AUD-NG-393 registra la recuperación sin inventar requisitos.
- Conservación: no se borraron auditorías, legacy, checkpoints anteriores ni archivos de pruebas.
- Compatibilidad pendiente: comunicación Apps Script entre cuentas distintas, despliegues no públicos, ausencia de prompts y ausencia de secretos; no se publicaron endpoints ni se introdujeron secretos.
- No se modificó código ni se ejecutaron pruebas Node.js/CLI/Actions en esta actualización documental.
- Siguiente acción: iniciar TASK-047, auditar developer-dashboard.html/js/developer.js, backend/developer-service/Code.gs y contratos; implementar UI de registro por rol y separar Desarrollador de Administrador.


## 10.86 Corrección de guardia CI documental y confirmación de C1.964 — C1.965

- C1.964 fue publicado en la rama autorizada con commit `ceb7a730cb02c2aa991266c3d58903243b8dd8ab`; HEAD de la rama base permaneció en `44d9891132332e692dbe2ba8602b41f50a508a59`.
- Academic Wellbeing Confidentiality Contract run `45317208341` detectó dos líneas nuevas con espacios finales en el encabezado del Plan Maestro; la comprobación `git diff --check` falló antes de ejecutar Node.js.
- La guardia de archivos del workflow también necesitaba reconocer los archivos de los siete backlogs y el nuevo checkpoint que forman parte del reinicio documental C1.964.
- Se corrigieron los espacios finales y se amplió la lista explícita de archivos permitidos/observados para este cambio documental. No se debilitaron las aserciones del contrato ni se modificó su código de prueba.
- Estado de pruebas del run `45317208341`: diff guard FAIL; Node.js y contrato NOT RUN (omitidos por el fallo inicial). Se requiere nueva ejecución tras esta corrección.
- No se declara aún PASS para Node.js ni para el contrato académico.


## 10.87 Verificación CI del reinicio documental — C1.966

- HEAD de entrada: 17e4015e726440c802479f6f0d051acbf670d04e; rama autorizada `NG_beta_0.0.0.1_work`; rama base sin cambios.
- El primer run Academic Wellbeing Confidentiality Contract `45317208341` falló en `git diff --check` por espacios finales y dejó Node.js/contrato NOT RUN. La causa y corrección se conservan en C1.965.
- La ejecución posterior `45317426906` terminó **SUCCESS**.
- Pasos confirmados SUCCESS: guardia de integridad del diff; configuración Node.js 24; `node --check` de `backend/academic-service/Code.gs`; `node --check` de `tests/security/academic-wellbeing-confidentiality.test.js`; ejecución de `node tests/security/academic-wellbeing-confidentiality.test.js`.
- No se modificó código productivo académico; el run valida que los cambios documentales no rompen el contrato y que la guardia acepta los archivos del ciclo 2.
- No se ejecutaron suites CLI ni pruebas beta/despliegue; no aplicaban a este cambio documental.
- Siguiente tarea elegible: TASK-047 en PM-00A, con verificación independiente de sus dependencias y contradicciones heredadas de HMAC/sesión.

## 10.88 Corrección final de whitespace CI — C1.967

- Run `45317652052` volvió a fallar en `git diff --check` por una línea vacía adicional al final de `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md`; el paso Node.js y el contrato quedaron NOT RUN.
- Se elimina únicamente la línea vacía final añadida en C1.966; se conserva el contenido del plan.
- No se cambia el contrato, las pruebas, la lógica de autorización ni el código productivo.
- Se requiere una nueva ejecución para confirmar el guard y las pruebas Node.js.

## 10.89 Implementación inicial de TASK-047 — registro de servicios por rol

- Sesión: IMA-EXEC-20261123-TASK047-REGISTRY-01.
- Rama: NG_beta_0.0.0.1_work; HEAD de entrada: 22741dbeffcaa9ea775291f153bd42b10dbcf4ad.
- Estado: Pendiente.
- Cambios preparados: catálogo de servicios v2 con roles múltiples, ID de puesto, modalidad individual/compartida, proyecto Apps Script, carpeta Drive y modo de acceso institucional; migración append-only desde el encabezado v1 sin reescribir filas antiguas; UI de alta/consulta en consola de Desarrollador; rol Administrador deja de heredar wildcard en el servicio DEVELOPER.
- Modalidades admitidas: individual (docente/profesor, coordinador, secretaria, contador); compartida Padres/Estudiantes; compartida de utilidades (Tienda/Cafetería/Transporte).
- Se conserva el historial y se rechazan endpoint no Apps Script, modo PUBLIC, roles incompatibles y duplicación de PositionID.
- Dependencias: CatalogoServicios y CatalogoSpreadsheets existentes. F23-TASK03/F23-TASK04 siguen en el plan como relacionadas; no se encontró dependencia runtime directa para UI/registro, por lo que no bloquean este alcance.
- Límite: no se implementa todavía la invocación interservicio desde el servicio maestro ni se verifica el acceso de Workspace en deployments reales. No se eliminó la validación silenciosa del token en DEVELOPER; la UI reutiliza la sesión iniciada, sin prompts adicionales. AUD-NG-082/083/084 se conservan y requieren reconciliación con los requisitos nuevos sin introducir endpoints públicos ni secretos.
- Pruebas: Developer Service Registry Contract y Academic Wellbeing Contract se ejecutarán en CI; pruebas reales entre cuentas quedan pendientes en beta.
## 10.90 Refuerzo del límite de acceso a la consola técnica — C1.970

- Sesión: IMA-EXEC-20261124-TASK047-ROLE-BOUNDARY-02.
- Se detectó que la consola técnica permitía el acceso UI sin usuario autenticado y aceptaba roles Administrador y Director, aunque el backend DEVELOPER ya restringía el plano de control al rol Desarrollador.
- Se corrigió la condición de acceso: requiere objeto de usuario, sessionToken creado en login y rol Desarrollador. No se agrega un login secundario ni una autorización interactiva.
- Se añadió una prueba Node.js dinámica para acceso anónimo, Administrador, Dirección, Coordinador, Docente, Estudiante, Padre y Desarrollador sin sesión.
- El workflow Developer Service Registry Contract ahora ejecuta sintaxis de js/developer.js y el nuevo contrato UI.
- La verificación de token firmado en el punto de entrada del backend se mantiene; no es un segundo login ni una solicitud interactiva. Suprimir esa verificación sin un mecanismo alternativo compatible con revocación/atribución dejaría la API del plano técnico sin identidad confiable. No se modifica el contrato de backend en esta corrección.
- HEAD de entrada: 327a8bd3b4d5d4a0eb39aa5569fb7f15b66ff499.
- Resultado de workflows en HEAD de entrada: Developer Service Registry run 45319443700 SUCCESS; Regional Formatting 45319443779, Department Scope 45319443690, Hierarchical Configuration 45319443698, Accounting Import Preflight 45319443694 y Academic Wellbeing 45319443782 SUCCESS.
- Las nuevas pruebas de consola y la CI de este cambio quedan pendientes hasta su ejecución.

## 10.91 Alinear guardia de archivos del workflow académico con el nuevo contrato de consola — C1.971

- El Developer Service Registry Contract run 45320034556 aprobó Node.js 24, sintaxis de backend, sintaxis de developer.js, sintaxis de ambos contratos y ejecución de las pruebas de registro y de límite de rol UI.
- Regional Formatting Contract run 45320034406 y Department Scope Contract run 45320034461 también aprobaron.
- Academic Wellbeing Confidentiality Contract run 45320034509 falló en el paso inicial de integridad porque su allowlist no incluía el nuevo archivo tests/security/developer-console-role-boundary.test.js. Node.js y el contrato académico quedaron SKIPPED; no es un fallo de lógica académica.
- Se actualizó únicamente el path filter y la allowlist para reconocer ese archivo de prueba ya incorporado en la rama. No se debilitaron las aserciones del workflow.
- Se requiere una nueva ejecución del workflow académico para confirmar la corrección.
- HEAD de entrada: 65c40185741f2f25e87a98351887df050eecf684; rama base sin cambios.
## 10.92 CI de límite de consola y guardia académica aprobadas — C1.972

- Developer Service Registry Contract run 45320034556: SUCCESS. Incluyó Node.js 24, sintaxis de backend DEVELOPER, sintaxis de js/developer.js, sintaxis del contrato UI, contrato de registro y contrato de acceso por rol.
- Academic Wellbeing Confidentiality Contract run 45320213291: SUCCESS. Guard de diff, Node.js 24, sintaxis del servicio académico, sintaxis del contrato y ejecución del contrato PASS.
- Regional Formatting Contract run 45320034406: SUCCESS.
- Department Scope Contract run 45320034461: SUCCESS.
- El run 45320034509 permanece como fallo histórico por allowlist incompleta; su causa fue corregida en 1bfec59 y el run 45320213291 confirma la corrección.
- HEAD de entrada: 1bfec59b8d80669d30104f1b60b74eb6f5b803d1; rama base verificada sin cambios.
- TASK-047 continúa En ejecución: la UI/registro y separación de roles están implementados y verificados en CI; faltan operaciones de actualización del propietario/recursos, orquestación entre servicios y validación real entre cuentas/deployments.

## 10.93 Backfill de checkpoints omitidos C1.968–C1.969

- Se detectó que el índice saltaba de C1.967 a C1.970, aunque los hitos C1.968 (re-ejecución CI tras whitespace) y C1.969 (implementación inicial TASK-047) tenían evidencia en GitHub Actions y commits.
- Se incorporan como backfill en el índice y en el registro de checkpoints, conservando el contenido histórico y sin borrar ni renumerar C1.970–C1.972.
- C1.968: run 45317870853 SUCCESS.
- C1.969: Developer Service Registry Contract run 45319976509 SUCCESS; TASK-047 sigue En ejecución por alcance interservicio y despliegues multi-cuenta pendientes.

## 10.94 Gestión de ciclo de vida del servicio desde la consola — C1.973

- Se añadió a cada servicio un selector de estado y acción Guardar estado en la consola de Desarrollador.
- Estados disponibles: registrado, activo, degradado, desconectado, suspendido y retirado. La consola utiliza la acción existente `updateServiceStatus`; cada cambio se registra en `HistorialServiciosDistribuidos` con actor autenticado y motivo.
- El backend ya aplica LockService, evita duplicidad, conserva el estado anterior y compensa la escritura si falla el historial. Se amplió el contrato Node.js para recorrer los seis estados y rechazar estados inválidos.
- Developer Service Registry Contract run 45321021206 PASS; Regional Formatting Contract 45321021158 PASS; Department Scope Contract 45321021104 PASS.
- Límite pendiente: el servicio maestro todavía no enruta solicitudes ni bloquea llamadas reales a endpoints suspendidos/retirados. El cambio de estado está registrado y auditado, pero el bloqueo efectivo depende de implementar el resolver/router central.
- No se ejecutó CLI ni despliegue real entre cuentas. TASK-047 permanece En ejecución.

## 10.95 Antecedente histórico: reinicio extraordinario del ciclo 3 — 2026-11-24 (cerrado)

- **Estado del antecedente:** Cerrado y concluido. No representa el estado operativo actual ni una tarea pendiente.
- **Autorización:** reinicio extraordinario solicitado expresamente por el propietario del proyecto. Esta operación de limpieza se ejecuta como excepción de ciclo; las normas operativas vuelven a regir para la implementación posterior.
- **Estado inicial:** todas las tareas de los siete backlogs y del Plan Maestro quedan Pendiente. No se elimina, resume ni sustituye ningún requisito técnico, criterio de aceptación, dependencia, ID o tarea derivada.
- **Requisitos transversales:** se mantienen y aplican a todas las tareas los requisitos IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01 del §1.1; Desarrollador es un rol distinto de Administrador.
- **Limpieza del ciclo anterior:** se retiraron del árbol de trabajo los registros de auditoría, los archivos de checkpoints anteriores, los archivos de pruebas Node.js/CLI y las definiciones de workflows GitHub Actions del ciclo anterior. Las tareas derivadas y los documentos de planificación se conservaron.
- **Checkpoint:** numeración reiniciada en C3.001. El índice operativo mantiene un máximo de diez checkpoints; al crear el undécimo se retira del árbol de trabajo el más antiguo y se actualiza el índice. No se reescribe el historial de commits Git.
- **Cierre del antecedente:** la limpieza y reapertura de estados quedaron completadas en C3.001/C3.002; no existe una fase de reinicio pendiente ni debe repetirse esta operación.
- **Siguiente punto de ejecución:** iniciar directamente PM-00A, base del portal y registro de servicios por rol, comenzando por TASK-047 y aplicando §1.1 y Normas_Desarollo.md §17.8.
- **Integridad:** no se modificó código funcional en esta operación. Las pruebas eliminadas no se consideran ejecutadas ni aprobadas; las nuevas pruebas se crearán conforme avance la implementación.

## 10.96 PM-00A — cierre de implementación de TASK-047 (C3.013)

