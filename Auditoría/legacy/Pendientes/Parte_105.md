### [TASK-477] [AUD-NG-179] Evitar el éxito parcial cuando no se adquiere LockService en capacidad y presupuesto
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-179 (auditoría FASE2-T06, 2026-11-05).
- **Prioridad:** P1 (Alta).
- **Severidad/Clasificación:** Alto (consistencia de cupos, presupuesto y control de concurrencia).
- **Archivos Involucrados:**
  - backend/academic-service/Code.gs (checkEnrollmentCapacity, doPost y pruebas de concurrencia).
  - backend/accounting-service/Code.gs (recordAccountsPayableExpense y pruebas de presupuesto).
  - tests/regression/ y/o suite de integración aislada.
- **Dependencias Expuestas:** LockService, OfertaAcademica, Matriculas, SolicitudesAdmision, CuentasPorPagarGastos, PresupuestosInstitucionales, checkEnrollmentCapacity, recordAccountsPayableExpense, AUD-NG-161 y AUD-NG-049.
- **Descripción del Alcance:**
  1. Definir explícitamente si checkEnrollmentCapacity exige un snapshot protegido por lock o si ofrece una consulta deliberadamente no bloqueante. Si el lock es obligatorio y tryLock falla, devolver un error controlado; si la consulta es no bloqueante, eliminar la falsa garantía de protección y documentar la consistencia del snapshot.
  2. En recordAccountsPayableExpense, impedir que la obligación se confirme como exitosa si no se actualizó el compromiso/ejecución presupuestaria requerido. Adquirir el lock antes de las escrituras irreversibles o persistir un estado pendiente durable con identificador de operación y mecanismo de reconciliación/reanudación.
  3. Distinguir timeout, fila presupuestaria inexistente, fallo de lectura y fallo de escritura. No convertir ninguno de esos casos en success con ejecucionPresupuestaria null cuando la operación exige actualización presupuestaria.
  4. Liberar el lock únicamente cuando haya sido adquirido y mantener la liberación en finally para éxito y error.
  5. Mantener la protección de las rutas externas frente a skipLock/isInternalCall según TASK-118 y AUD-NG-161; no confiar en banderas aportadas por el cliente.
- **Criterios de Aceptación:**
  - Un timeout de lock no produce una respuesta que represente una operación protegida como exitosa.
  - La creación de una obligación y su afectación presupuestaria quedan confirmadas conjuntamente o en un estado pendiente verificable y recuperable.
  - Una obligación no puede quedar aprobada con el presupuesto sin actualizar y sin señal de reconciliación.
  - Los errores de contención, validación, persistencia y ausencia de configuración se distinguen.
  - Las pruebas aisladas fuerzan contención y fallo de escritura y verifican que no exista éxito parcial silencioso.
  - Ninguna prueba escribe en hojas productivas.
- **Relaciones:** AUD-NG-161 (pruebas conductuales), AUD-NG-049 (atomicidad de pagos de proveedor), TASK-118 (política de locks y bypasses).
- **Estado:** [ ] Pendiente

---
### [TASK-478] [AUD-NG-180] Hacer idempotente y recuperable la recepción de compras y sus movimientos de inventario
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-180 (auditoría FASE2-T06, 2026-11-05).
- **Prioridad:** P1 (Alta).
- **Severidad/Clasificación:** Alto (integridad de inventario, recepción y recuperación de operaciones).
- **Archivos Involucrados:**
  - backend/accounting-service/Code.gs (recordPurchaseReceipt, recordInventoryMovement, getPurchaseReceipts).
  - tests/regression/ y/o suite de integración aislada.
- **Dependencias Expuestas:** OrdenesCompra, RecepcionesCompra, InventariosKardex, recordPurchaseReceipt, recordInventoryMovement, LockService, idempotencia, estado de operación y AUD-NG-161.
- **Descripción del Alcance:**
  1. Asignar a cada recepción una clave estable de operación y reservarla atómicamente antes de ejecutar movimientos de inventario. Vincular la clave con la orden, el payload normalizado y el resultado persistido; rechazar su reutilización con datos incompatibles.
  2. Asociar cada movimiento de InventariosKardex con el identificador de la recepción/operación para que un reintento pueda reconocer movimientos ya aplicados sin volver a incrementar existencias.
  3. Persistir estados de operación (por ejemplo, Pendiente, EnProceso, Aplicada, RequiereRecuperacion y Fallida) o un mecanismo equivalente que permita conocer qué escrituras se confirmaron.
  4. Definir un orden de persistencia y una estrategia de recuperación o compensación para fallos entre movimientos de inventario, actualización de OrdenesCompra y creación de RecepcionesCompra. No devolver success hasta que todas las invariantes estén confirmadas.
  5. Definir el comportamiento de adquisición de locks anidados entre recordPurchaseReceipt y recordInventoryMovement; evitar re-adquirir el mismo lock dentro de una sección crítica o demostrar su comportamiento con pruebas de runtime aisladas.
  6. Mantener el acumulado de cantidades conformes/no conformes y el estado de la orden coherentes al reanudar una recepción ya iniciada.
- **Criterios de Aceptación:**
  - Repetir la misma recepción con la misma clave produce un único efecto observable en inventario y una sola recepción lógica.
  - La misma clave con payload diferente se rechaza.
  - Una interrupción después de cualquier movimiento parcial deja un estado detectable y reanudable sin duplicar existencias.
  - EstadoOrden, RecepcionesCompra e InventariosKardex pueden reconciliarse mediante el ID de operación.
  - No se devuelve éxito si quedan movimientos o escrituras requeridas sin confirmar.
  - Las pruebas incluyen concurrencia, pérdida de respuesta, fallo después de cada escritura y reintento; utilizan fixtures aislados y no alteran datos productivos.
  - El comportamiento de LockService anidado queda probado o eliminado por diseño.
- **Relaciones:** AUD-NG-161 (pruebas de concurrencia/recuperación), AUD-NG-023 (suites que no ejercitan los módulos reales), TASK-012 (recepción de compras marcada completada).
- **Estado:** [ ] Pendiente


---

### [TASK-479] [AUD-NG-182] [P1] Corregir el ciclo de vida y la detección real de cambios no guardados
- **Origen del Hallazgo:** Auditoria.txt (AUD-NG-182).
- **Severidad/Clasificación:** Alto.
- **Archivos Involucrados:** `js/ui-common.js`.
- **Dependencias Expuestas:** `window.setupUnsavedChangesProtection`, `window.runUXSuiteTests` / UX-03, eventos DOM `input/change/submit/reset`, `MutationObserver`, `window.beforeunload`, formularios y flujos de guardado de los paneles consumidores.
- **Descripción del Alcance:**
  1. Capturar una línea base del estado inicial de los controles compatibles y determinar el estado modificado comparando valores actuales contra esa línea base, de modo que revertir un campo a su valor inicial quite el estado dirty.
  2. Mantener la advertencia activa durante intentos de guardado cancelados, rechazados o fallidos. La limpieza del estado debe realizarse únicamente mediante una confirmación explícita posterior al guardado exitoso (o una operación equivalente documentada), nunca por el mero evento submit.
  3. No limpiar el estado dirty cuando un evento reset haya sido cancelado; tras un reset efectivo, actualizar la línea base y confirmar el estado limpio.
  4. Gestionar controles agregados y retirados dinámicamente, incluidos formularios descendientes insertados después de la inicialización; documentar el contrato para contenteditable y controles personalizados, o incorporarlos de forma verificable.
  5. Implementar un ciclo de vida explícito de registro/desregistro: evitar listeners beforeunload duplicados, retirar los listeners propios y desconectar MutationObserver al desmontar/reinicializar la protección. Una instancia retirada no debe seguir bloqueando navegación.
  6. Preservar compatibilidad con la interfaz pública existente (`markClean`, `markDirty`, `isDirty`, `resetProtection`) o documentar y migrar de forma controlada todos sus consumidores.
  7. Ampliar UX-03 con pruebas conductuales aisladas para modificación/reversión, submit exitoso/cancelado/fallido, reset cancelado/efectivo, controles y formularios dinámicos, beforeunload, múltiples instancias y teardown. No considerar como PASS la sola existencia de la función.
- **Criterios de Aceptación:**
  - Modificar un control hace que la protección indique dirty y abandonar la página solicita confirmación nativa del navegador.
  - Restaurar todos los controles a sus valores iniciales devuelve el estado a clean y no genera advertencia.
  - Un submit cancelado o un guardado fallido conserva dirty y la advertencia; solo el guardado confirmado limpia el estado.
  - Un reset cancelado conserva el estado anterior; un reset efectivo restablece el baseline y deja el formulario limpio.
  - Los controles y subformularios añadidos dinámicamente reciben seguimiento completo; los retirados dejan de influir en el estado.
  - Al desmontar la protección se retiran sus listeners/observadores y una instancia antigua no puede disparar advertencias.
  - Varias instancias activas no duplican listeners globales ni interfieren entre sí.
  - UX-03 verifica los comportamientos anteriores y diferencia PASS, FAIL, BLOCKED y NOT RUN; las pruebas no operan sobre formularios/datos productivos.
- **Estado:** [ ] Pendiente.


---

### [TASK-480] [AUD-NG-183] [P1] Integrar y corregir el indicador de frescura y su ciclo de actualización
- **Origen del Hallazgo:** Auditoria.txt (AUD-NG-183).
- **Severidad/Clasificación:** Alto.
- **Archivos Involucrados:** `js/ui-common.js`, `dashboard-direccion.html`, `dashboard-secretaria.html` y las vistas que deban mostrar la frescura de sus datos.
- **Dependencias Expuestas:** `window.renderDataFreshnessBadge`, `window.openUserManagementAdministrationModal`, `window.openSecurityAndComplianceDashboardModal`, `runUXSuiteTests` / UX-04, timestamps reales de sincronización y operaciones de actualización de cada vista.
- **Descripción del Alcance:**
  1. Cerrar correctamente `renderDataFreshnessBadge` antes de declarar otros helpers globales; garantizar que los dos modales administrativos se registren al cargar `ui-common.js`, sin depender de invocar el indicador.
  2. Integrar el badge en las vistas de lista/paneles pertinentes y pasar la fecha/hora de la última actualización confirmada por la fuente real de datos; no usar la hora de renderizado como sustituto.
  3. Definir tratamiento explícito para timestamp ausente, inválido o futuro. Mostrar “Sin dato”/estado equivalente cuando no exista una actualización verificable, sin fingir frescura ni mostrar `Invalid Date`.
  4. Modelar estados distinguibles de actualizado, desactualizado, pendiente y error, con umbral de antigüedad documentado y mensajes accesibles.
  5. Definir contrato inequívoco para actualización manual: el botón debe estar deshabilitado/oculto si no existe callback; el callback debe confirmar éxito explícitamente y devolver timestamp válido; solo el éxito confirmado renueva la marca. Manejar excepciones, rechazos y callbacks sin respuesta para retirar el spinner y conservar el timestamp previo.
  6. Conectar el callback con la operación real de recarga/sincronización de cada vista integrada, evitando marcar éxito antes de completar la operación.
  7. Verificar que los botones de gestión de usuarios y seguridad de Dirección, y gestión de usuarios de Secretaría, abran sus modales después de la carga normal de la página.
  8. Ampliar UX-04 con pruebas conductuales para inserción en DOM, timestamp reciente/antiguo/ausente/inválido, estados, callback ausente, éxito confirmado, fallo, excepción, timeout y registro global de los dos helpers. Las pruebas deben ser aisladas y no sincronizar datos productivos.
- **Criterios de Aceptación:**
  - El indicador aparece en las vistas configuradas y refleja el timestamp de una actualización real confirmada.
  - La falta de timestamp no se presenta como “Hace un momento”; los valores inválidos/futuros se muestran de forma segura.
  - Los estados actualizado, desactualizado, pendiente y error son distinguibles.
  - Sin callback no aparece una acción manual engañosa; con callback, solo una confirmación explícita de éxito actualiza la hora.
  - Un fallo, rechazo, excepción o ausencia de respuesta no renueva el timestamp y siempre libera el indicador de carga.
  - Los dos helpers administrativos existen en `window` desde la carga normal de `ui-common.js`; los botones de Dirección y Secretaría funcionan sin invocar previamente el badge.
  - UX-04 comprueba comportamiento e integración, no solo `typeof`.
- **Ampliación C1.87 / TAREA-F4-P2-03:** Revalidado en la rama de trabajo: `renderDataFreshnessBadge` sigue abarcando las declaraciones de `openUserManagementAdministrationModal` y `openSecurityAndComplianceDashboardModal`; no se encontraron llamadas a `renderDataFreshnessBadge` en dashboard-direccion.html ni dashboard-secretaria.html. Ambos botones comprueban `typeof` y omiten la acción cuando el helper aún no está registrado. Se mantiene íntegro el alcance existente de TASK-480; no crear duplicado.
- **Estado:** [ ] Pendiente.

---

### [TASK-481] Aplicar autorización contextual por entidad en la búsqueda Omnibox
- **Origen del Hallazgo:** AUD-NG-184 (T-UX-06, exposición de noticias y trámites), AUD-NG-195 (T-UX-14, alcance institucional excesivo en expedientes y usuarios) y AUD-NG-196 (T-UX-14, filtros incompletos y consultas vacías).
- **Severidad/Clasificación:** Alto / P1.
- **Archivos Involucrados:** `backend/user-service/Code.gs`.
- **Dependencias Expuestas:** `searchGlobalOmnibox`, `validateRolePermission`, `getUserVerifiedRole`, `validateContextualAccess`, `getNews`, `getAdministrativeRequests`, hojas `ExpedientesEstudiantes`, `Matriculas`, `Usuarios`, `NoticiasPortal` y `SolicitudesTramites`, claims verificados, grado, sección y departamento.
- **Descripción del Alcance:**
  1. Definir y aplicar en servidor la política de acceso por entidad y tipo de registro; no conceder acceso global a noticias, trámites, expedientes o usuarios por el solo hecho de tener una sesión válida o pertenecer a una lista general de roles.
  2. Para solicitudes, limitar los resultados al titular/estudiante vinculado o al personal con permiso departamental explícito. Obtener el usuario efectivo de los claims verificados; ignorar IDs de propietario enviados libremente por el cliente.
  3. Para noticias, excluir registros retirados/inactivos/fuera de vigencia y aplicar GradoAudiencia/SeccionAudiencia al contexto verificado del usuario.
  4. Para expedientes y usuarios, comprobar el ámbito académico, institucional o departamental concreto del solicitante. Profesor, Coordinador, Consejeros, Contador y RecursosHumanos no deben recibir automáticamente todos los expedientes/usuarios por figurar en una allowlist; verificar grupos, secciones, responsabilidades y permisos efectivos antes de devolver cada registro. El enmascaramiento de DNI no sustituye el control de acceso.
  5. Corregir el contrato de filtros: incluir `filterSeccion` en la detección de filtros válidos; aplicar cada filtro únicamente a entidades con ese atributo y no devolver colecciones completas de noticias/trámites cuando la consulta esté vacía y exista otro filtro. Una combinación de filtros nunca debe ampliar el conjunto autorizado.
  6. Gestionar consultas vacías, parciales y filtros incompletos con una política explícita por entidad. No utilizar `indexOf("")` como coincidencia general para registros que no cumplen los filtros aplicables.
  7. Mantener las restricciones de acceso al combinar varias entidades y al ordenar/limitar resultados; la paginación o el límite global no debe permitir recuperar registros que no superaron la autorización.
- **Criterios de Aceptación:**
  - Un estudiante solo obtiene sus solicitudes y expedientes; un tutor/responsable solo los de estudiantes vinculados mediante una relación verificada y vigente.
  - Personal docente, coordinación, consejería, contabilidad y RR. HH. solo obtiene los registros incluidos en su ámbito y permisos efectivos; manipular grado, sección, departamento o IDs no amplía el alcance.
