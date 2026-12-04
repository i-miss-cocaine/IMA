- **Archivos Involucrados:** `backend/user-service/Code.gs` (l. 3113-3250), `backend/academic-service/Code.gs` (l. 4698-4820), `js/secretary.js`
- **Dependencias Expuestas:** Hojas `RelacionesFamiliares`, `InvitacionesVinculacion`, `Usuarios`, `validateContextualAccess`
- **Descripción del Alcance:**
  1. Unificar los flujos de vinculación para que toda relación familiar requiera una invitación con token o autorización explícita verificada.
  2. Diferenciar en la base de datos entre responsable declarado (texto de solicitud), relación verificada y cuenta con acceso activo al portal.
  3. Implementar tokens de invitación seguros de un solo uso (`TOK-UUID`) con 7 días de vigencia y revocación remota.
  4. Amarrar la invitación a la `solicitudId` / `expedienteId` y correo específico del tutor, impidiendo reutilización en otros alumnos.
  5. Verificar que el usuario que acepta el token coincida con el email invitado o cuente con autorización.
  6. Detectar vínculos duplicados en `RelacionesFamiliares` previniendo registros redundantes.
  7. Permitir múltiples tutores por estudiante y múltiples estudiantes por tutor en una estructura N:M limpia.
  8. Configurar permisos individuales por tutor (`PermisoAcademico`, `PermisoFinanciero`, `PermisoDocumental`, `PermisoAsistencia`), en lugar de otorgar un rol `Padre` plano y uniforme. Si la institución requiere un modelo simplificado o granular, el modo de permisos familiares se configurará mediante la directiva `GRANULAR_FAMILY_PERMISSIONS_ENABLED`.
  9. Permitir personalizar si un tutor puede ver notas, realizar pagos, solicitar excusas o autorizar salidas.
  10. Diferenciar permisos de lectura de permisos de escritura o transaccionales.
  11. Validar las restricciones de parentesco en el servidor dentro de `validateContextualAccess`.
  12. Soportar revocación inmediata de un vínculo impidiendo el acceso en las subsiguientes peticiones.
  13. Registrar en la bitácora quién creó, verificó, aceptó, modificó o revocó cada vínculo familiar.
  14. Prohibir la creación automática de cuentas de usuario basándose únicamente en cadenas de texto de un formulario.
  15. Integrar el proceso en la conversión a matrícula transfiriendo al tutor declarado a la cola de invitaciones de vinculación.
- **Criterios de Aceptación:**
  - [ ] El personal administrativo no puede otorgar acceso al portal sin completar el flujo de verificación.
  - [ ] Tokens expirados, revocados o usados previamente son rechazados.
  - [ ] Un token no se puede usar para vincular a un estudiante diferente del autorizado en la invitación.
  - [ ] Intentos de vinculación duplicados son neutralizados sin crear filas redundantes.
  - [ ] Dos tutores del mismo estudiante pueden tener conjuntos de permisos diferenciados (ej. Tutor 1 Financiero, Tutor 2 Académico).
  - [ ] La revocación de un vínculo bloquea inmediatamente el acceso del tutor a la información del alumno.
  - [ ] Alterar el ID de estudiante en peticiones API es rechazado por el aislamiento de `validateContextualAccess`.
  - [ ] La conversión de admisión a matrícula transfiere correctamente al tutor declarado al flujo de invitaciones sin perder sus datos.
  - [ ] Registro completo de auditoría para cada cambio de estado en la relación familiar.
  - [ ] La autorización efectiva se verifica en el servidor en cada endpoint del portal de familias.
- **Estado:** Pendiente

---

<!-- ID: TASK-018 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-018] Implementar suite automatizada de pruebas y regresión integral de compras
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección G (P0) y Sección F
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Aseguramiento de calidad, prevención de regresiones e integridad en adquisiciones)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Suites de pruebas del ecosistema, contratos de API de compras, inventario y cuentas por pagar
- **Descripción del Alcance:**
  Implementar la suite integral automatizada `runPhase18PurchasingAndSuppliersRegressionSuite` que valide de manera continua el ciclo de compras completo, recepciones parciales, Three-Way Matching, compromisos presupuestarios y asientos contables por partida doble.
  Requerimientos Funcionales Detallados:
  1. Batería de pruebas automatizadas:
     - Proveedores: registro, validación de RTN, contactos y bloqueo de inactivos.
     - Solicitudes y cotizaciones: creación, aprobación multinivel y comparativa de ofertas.
     - Órdenes de compra: prevención de autoaprobaciones (`AUTO_APPROVAL_BLOCKED`), umbral de L 50,000 (`HIGH_VALUE_APPROVAL_REQUIRED`) y generación de PDF.
     - Recepciones e inventario: recepciones parciales escalonadas sin cierre prematuro de orden e incremento exacto en `InventariosKardex`.
     - Facturas y Three-Way Matching: detección de diferencias de precio, bloqueo por cantidades no recibidas y conciliación exitosa de partidas conformes.
     - Cuentas por pagar: pagos parciales, saldo pendiente exacto y aplicación de notas de crédito comerciales.
     - Presupuesto y contabilidad: reserva y liberación de compromisos presupuestarios y verificación de balance por partida doble en `AsientosContables` (`totalDebe === totalHaber`).
  2. Prueba de flujo integral E2E (End-to-End):
     - Ejecutar en una sola prueba el ciclo: Solicitud -> Cotización -> Orden -> Recepción parcial 1 -> Recepción parcial 2 -> Inventario -> Factura con Three-Way Matching -> Aprobación -> Pago parcial -> Pago final -> Asiento contable.
  3. Aislamiento y reporte de resultados:
     - Operar sobre datos de prueba aislados sin alterar registros de producción ni las 53 pruebas de regresión previas.
- **Criterios de Aceptación:**
  - La suite de regresión valida el ciclo de adquisiciones con el 100% de éxito en entorno controlado.
  - Se detecta y alerta automáticamente el cierre prematuro de órdenes de compra.
  - Se bloquean facturas que intenten cobrar cantidades no recibidas físicamente.
  - Los asientos contables generados se validan como perfectamente equilibrados.
  - No se produce ninguna regresión en las pruebas de las fases anteriores (Fases 9, 10, 11, 15, 16 y 17).
- **Estado:** Pendiente

---

<!-- ID: TASK-022 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-022] Implementar suite automatizada de pruebas y regresión integral de inventario y activos
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección G (P0), Sección F y Plan de Trabajo F19-20
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Aseguramiento continuo de integridad en recursos físicos, bodegas multialmacén y balances contables)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Todas las tareas de la Fase 19 (`F19-Task01` a `F19-Task19`), suites de pruebas del ecosistema institucional
- **Descripción del Alcance:**
  Implementar la suite integral automatizada `runPhase19InventoryAndAssetsRegressionSuite` que valide de manera continua el ciclo completo de inventarios multialmacén, transferencias, catálogo maestro, asignaciones y devoluciones de activos, planes preventivos, repuestos de mantenimiento, cálculo de depreciaciones, valoración económica y asientos contables por partida doble.
  Requerimientos Funcionales Detallados:
  1. Batería obligatoria de pruebas de aceptación (PT19-01 a PT19-20):
     * PT19-01: Entrada en dos almacenes -> Existencias calculadas independientemente sin mezclar saldos.
     * PT19-02: Salida superior al disponible en la bodega -> Operación bloqueada con excepción descriptiva.
     * PT19-03: Transferencia sin stock suficiente en origen -> Rechazo inmediato sin movimientos huérfanos.
     * PT19-04: Transferencia válida -> Salida en origen, entrada en destino y correlación documental idéntica.
     * PT19-05: Devolución de activo en buen estado -> Custodia cerrada y activo en estado `available`.
     * PT19-06: Devolución con daño físico -> Activo en estado `maintenance` y generación de orden técnica.
     * PT19-07: Depreciación mensual lineal -> Cálculo exacto y asiento contable balanceado por partida doble.
     * PT19-08: Intento de depreciación duplicada para el mismo período -> Bloqueo automático.
     * PT19-09: Consumo departamental de materiales -> Gasto imputado al centro de costo correspondiente.
     * PT19-10: Transferencia interna entre bodegas -> Movimiento de stock sin reconocimiento erróneo de gasto.
     * PT19-11: Despacho de lote vencido -> Bloqueo automático del consumo.
     * PT19-12: Despacho automático FEFO -> Selección prioritaria del lote con caducidad más cercana.
     * PT19-13: Consulta por código QR de activo -> Retorno exacto del expediente patrimonial y custodio.
     * PT19-14: Mantenimiento preventivo completado -> Proyección automática de la siguiente fecha del ciclo.
     * PT19-15: Repuestos utilizados en mantenimiento -> Descuento atómico y exacto en el Kardex.
     * PT19-16: Baja patrimonial de activo -> Expediente histórico preservado y asiento contable de baja asentado.
     * PT19-17: Conteo físico con discrepancia -> Conciliación y generación de ajuste trazable.
     * PT19-18: Solicitudes simultáneas concurrentes -> Control mediante `LockService` sin sobreasignación ni saldos negativos.
     * PT19-19: Matriz de permisos RBAC -> Operaciones administrativas bloqueadas para roles sin privilegios.
     * PT19-20: Reporte de inventario valorizado -> Conciliación monetaria matemática con el libro mayor.
  2. No regresión del ecosistema:
     - Garantizar que la ejecución de la suite no altere registros de producción ni las 53 pruebas de regresión previas de las Fases 9, 10, 11, 15, 16, 17 y 18.
- **Criterios de Aceptación:**
  - El 100% de las 20 pruebas transversales (PT19-01 a PT19-20) se ejecutan con resultado satisfactorio (`PASS`).
  - No existen desbalances contables (`totalDebe === totalHaber` en todos los asientos generados).
  - No se generan saldos negativos de inventario bajo ninguna circunstancia.
  - La suite de regresión previa (53/53 pruebas) se mantiene aprobada al 100%.
- **Estado:** Pendiente

---

<!-- ID: TASK-028 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-028] Implementar suite automatizada de pruebas y regresión integral de biblioteca
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección G (P0), Sección F y Plan de Trabajo F20-14
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Aseguramiento continuo de integridad en catálogo bibliográfico, préstamos, reservas y no regresión)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Todas las tareas de la Fase 20 (`F20-Task01` a `F20-Task13`), suites de pruebas del ecosistema institucional
- **Descripción del Alcance:**
  Implementar la suite integral automatizada `runPhase20LibraryAndResourcesRegressionSuite` que valide de manera continua el catálogo de obras y ejemplares, circulación de préstamos, devoluciones con inspección física, reservas con lista de espera, control de morosidad, recursos digitales y no regresión de las fases previas.
  Requerimientos Funcionales Detallados:
  1. Batería obligatoria de pruebas de aceptación:
     - Catálogo: registro de obras, gestión de ejemplares individuales con IDs únicos, búsqueda y filtrado.
     - Circulación: emisión de préstamo, rechazo de préstamo sobre libro ya prestado, validación de límite máximo de libros por rol de usuario.
     - Devoluciones: cierre de préstamo, restitución a disponible en buen estado, derivación a mantenimiento ante daño físico.
     - Reservas: creación de reserva sobre libro prestado, bloqueo de renovación ante reserva activa en lista de espera.
     - Incidencias y digitales: registro de pérdida de ejemplar, consulta de recursos digitales con control de permisos RBAC.
     - Concurrencia: verificación de bloqueo mediante `LockService` ante solicitudes simultáneas de préstamo.
  2. No regresión del ecosistema:
     - Garantizar que la suite opere en entorno controlado sin alterar registros de producción ni las 53 pruebas de regresión previas de las Fases 9, 10, 11, 15, 16, 17, 18, 19 y 21.
- **Criterios de Aceptación:**
  - La suite de regresión ejecuta todas las pruebas de biblioteca y recursos educativos con el 100% de éxito (`PASS`).
  - Se valida el correcto funcionamiento de las 6 funciones previamente ausentes en backend.
  - Las suites de regresión previas (53/53 pruebas) se mantienen aprobadas al 100%.
- **Estado:** Pendiente

---

<!-- ID: TASK-037 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-037] Suite automatizada de pruebas y regresión integral de transporte y servicios complementarios
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E, Sección G (P0) y Plan de Implementación TAREA 33
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Aseguramiento continuo de integridad en movilidad escolar, cupos, seguridad infantil y cobros)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Todas las tareas de la Fase 21 (`F21-Task01` a `F21-Task33`), suites de pruebas del ecosistema institucional
- **Descripción del Alcance:**
  Implementar la suite integral automatizada `runPhase21TransportAndServicesRegressionSuite` que valide de manera continua el ciclo de transporte y servicios complementarios, certificando todas las operaciones críticas y la no regresión del sistema.
  Requerimientos Funcionales Detallados:
  1. Batería obligatoria de pruebas automatizadas:
     - Capacidad y cupos: rechazo estricto de asignación al superar el límite de asientos de la unidad.
     - Privacidad RBAC: verificación de que un rol Padre solo recibe datos de sus hijos y se bloquean accesos cruzados.
     - Abordaje y descenso: registro de eventos QR, prevención de abordajes duplicados y bloqueo de cierre de viaje con alumnos a bordo.
     - Entregas autorizadas: verificación de que solo adultos vigentes en expediente familiar son aceptados al entregar menores.
     - Habilitación de flota: bloqueo de autobuses con revisión mecánica o seguro caducado y choferes con licencia vencida.
     - Rutas asimétricas: asignación independiente mañana/tarde y control por días lectivos.
     - Facturación de transporte: generación del cargo en `CargosEstudiante` con tarifa adecuada y prevención de duplicados.
     - Cafetería, tienda y extracurriculares: cobros con crédito familiar, consolidación de consumos y asistencia a clubes.
  2. No regresión del ecosistema:
     - Garantizar que la suite opere en entorno controlado sin alterar registros de producción ni las 53 pruebas de regresión previas de las Fases 9, 10, 11, 15, 16, 17, 18, 19 y 20.
- **Criterios de Aceptación:**
  - La suite de regresión ejecuta todas las pruebas de transporte y servicios complementarios con el 100% de éxito (`PASS`).
  - Se valida el bloqueo efectivo de sobrecupos y la protección de datos de menores.
  - Las suites de regresión previas (53/53 pruebas) se mantienen aprobadas al 100%.
- **Estado:** Pendiente

---

<!-- ID: TASK-042 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-042] Suite de pruebas automatizadas y regresión integral de la Fase 22
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección G (P0), Sección F y Plan de Trabajo TAREA 22-13
- **Prioridad:** P0
