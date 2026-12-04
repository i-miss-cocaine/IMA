- **Implementación parcial C1.730:** `getStoreOrders` y `getCafeteriaOrders` validan los estudiantes vinculados al tutor antes de devolver pedidos; el estudiante no puede consultar pedidos de otro ID. Roles operativos mantienen su consulta existente. Contratos de ownership agregados; CI del commit de esta corrección pendiente.
- **Corrección C1.732:** las consultas de tienda/cafetería fuerzan siempre el ID del alumno autenticado, ignorando cualquier ID de estudiante enviado por el cliente; el contrato comprueba que el resultado permanece limitado al actor.
- **Corrección C1.731:** la consulta de tutor en cafetería filtra por estudiantes vinculados y no depende de `ResponsableUserId`, que en registros históricos puede ser el estudiante; se conserva compatibilidad con pedidos existentes.

- **Mejora parcial C1.733:** creación de pedidos de tienda/cafetería protegida con `ScriptLock`; se valida catálogo, precio, cantidad y stock completo antes de descontar; los renglones duplicados se agregan; no se permite stock negativo; ante fallo al guardar el pedido se intenta restaurar el stock. El ID del pedido usa UUID. En creación, el estudiante queda asociado al ID verificado y el tutor solo puede crear pedidos para estudiantes vinculados. El crédito familiar sigue bloqueado; no se habilitaron débitos ni se declara completada TASK-210.

- **Implementación parcial C1.734:** flujo POR_COMPRA integrado en tienda y cafetería: el pedido queda pendiente de aprobación; el padre/tutor vinculado aprueba con PIN desde Opciones del Rol; el servidor valida actor, relación activa, autorización, PIN, límites diario/mensual y referencia única antes de registrar el movimiento y actualizar el saldo usado. Los reintentos de aprobación no duplican débitos.
- **Implementación parcial C1.734 — POR_CUPO:** la autorización del cupo requiere PIN del tutor y registra tutor/fecha; las compras posteriores se debitan automáticamente dentro de límites, sin pedir PIN por compra. El responsable financiero del pedido de cafetería se deriva del cupo verificado, no del payload.
- **Implementación parcial C1.734 — anulaciones/devoluciones:** los cambios a estados de cancelación, rechazo, devolución o reembolso generan un movimiento Reversado vinculado al movimiento original, restauran el saldo usado y son idempotentes. Los consumos reversados dejan de consumir límites diario/mensual. Los fallos de persistencia preservan el débito original o dejan el intento de reversión anulado, con error explícito.
- **Estado de cuenta y no doble cargo:** los movimientos familiares aprobados/reversados se presentan en sección separada del estado de cuenta; no se agregan de nuevo a CargosEstudiante ni al saldo de colegiatura. El contrato comprueba que el saldo pendiente de colegiatura no se altera por estos consumos.
- **Interfaz:** se corrigió la validación de seis dígitos del PIN y la normalización de estados de pedidos en la lista de aprobaciones del tutor.
- **Pruebas:** tests/security/accounting-family-credit-preference.test.js amplía cobertura de POR_COMPRA, POR_CUPO, tienda/cafetería, aprobación repetida, límite diario, devoluciones, reintentos, bloqueo por ScriptLock, rollback de persistencia y conservación del saldo. GitHub Actions ejecutó Node.js 24.22.2 y el contrato terminó PASS; el paso de sintaxis Apps Script también terminó SUCCESS.
- **CI:** commit de implementación 48650223c8d315cd7b68115379f0554d762f46d6: Department Scope 43625477144 SUCCESS; Identity Mapping 43625477146 SUCCESS; Department Reference Consumers 43625477154 SUCCESS. Contrato ampliado en commit 5f8f5f2619789061e8c20fc4b162f540b32acced: Department Scope 43625761904 SUCCESS.
- **Límites de verificación:** Node se ejecutó en GitHub Actions; no se ejecutó una segunda copia local independiente. No se encontró un comando/paquete CLI de proyecto para una prueba CLI específica. Apps Script/Sheets reales no se ejecutaron. No se verificó todavía un reporte consolidado de ventas que concilie exactamente pedidos, reversos y ledger.
- **Revisión de alcance:** cambios de código limitados a backend/accounting-service/Code.gs, js/ui-common.js y el contrato familiar relacionado; no se eliminaron archivos ni se modificó la rama base.
- **Estado:** Pendiente.
- **Siguiente acción:** localizar los reportes de ventas y hacer que sus totales netos coincidan con movimientos aprobados menos reversos; ampliar contrato de conciliación antes de cerrar TASK-210.

- **Implementación C1.735 — conciliación de ventas:** se añadió el endpoint de solo lectura getFamilyCreditSalesReconciliation y la vista Contabilidad → Informes. El reporte concilia pedidos familiares de tienda/cafetería con movimientos aprobados y reversos, calcula ventas brutas/devoluciones/netas, identifica pedidos pendientes y detecta débitos duplicados, movimientos huérfanos, pedidos aprobados sin movimiento, importes discordantes, responsables diferentes y reversos múltiples o inconsistentes. Acceso restringido a Contador, Director, Subdirector y Administrador; lectura serializada con ScriptLock.
- **Criterio financiero:** el estado de cuenta familiar muestra el consumo una sola vez en su sección de crédito familiar, sin generar un segundo cargo de colegiatura en CargosEstudiante. Las compras POR_COMPRA y POR_CUPO quedan en el ledger; las devoluciones revierten el saldo y el reporte las resta del neto.
- **Pruebas C1.735:** contrato Node valida conciliación exacta tienda/cafetería, pedido pendiente, devolución, movimiento huérfano, discrepancia de responsable, denegación por rol y contención de lock; también comprueba la ruta API, RBAC y la vista UI.
- **CI final:** código de reporte f425ceb2ea5ad350554beaf075906a7bb1952b7c: Department Scope 43626290445 SUCCESS; Identity Mapping 43626290452 SUCCESS; Department Reference Consumers 43626290390 SUCCESS. Corrección de validación 33b42763798b3e6aa1e154160ad4cd81faf6a94e: Department Scope 43626558232 SUCCESS; Identity Mapping 43626558231 SUCCESS; Department Reference Consumers 43626558236 SUCCESS. UI c5d6135a41a3d5e9bddec6b533e9c33fe47e6d0b: Department Scope 43626395382 SUCCESS. Contrato final e656660e7fb1c56fa3afe8fa1ee8d7b8b47c13cc: Department Scope 43626679591 SUCCESS. Node.js 24.22.2 y syntax-check Apps Script PASS.
- **Cierre:** TASK-210 satisfecha en código, revisión y CI. La validación funcional contra una implementación beta real de Apps Script/Sheets queda como validación posterior al despliegue, no como bloqueo de código.
- **Estado:** Pendiente.


<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9572-9642; clave TASK-245; asignación única: Contabilidad -->

---

<!-- ID: TASK-211 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-211] Ampliación del sistema de actividades extracurriculares y sus servicios asociados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E, Sección C (1.14) y Plan de Implementación TAREA 31
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Gestión integral de clubes, deportes, tutorías, cupos y cobros asociados)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs` (`saveExtracurricularActivity`, `getExtracurricularActivities`)
  - `backend/accounting-service/Code.gs`
  - `ActividadesExtracurriculares`
  - `ServiciosInscripciones`
- **Dependencias Expuestas:** `ActividadesExtracurriculares`, `ServiciosInscripciones`, `CargosEstudiante`
- **Descripción del Alcance:**
  Las actividades extracurriculares registran metadatos pero carecen de gestión de inscripciones formales, cupos, listas de espera y vinculación con cobros de mensualidad.
  Requerimientos Funcionales Detallados:
  1. Ciclo completo de actividades extracurriculares:
     - Configurar sesiones, horarios, docentes responsables, cupos máximos y tarifas de inscripción.
     - Gestionar inscripciones desde el portal familiar con autorización de los padres.
     - Vincular con `CargosEstudiante` para generar el cargo por membresía de taller o club deportivo.
     - Permitir asociar actividades con transporte extraordinario para partidos o presentaciones fuera de sede.
- **Criterios de Aceptación:**
  - Las actividades controlan cupos máximos de inscripción.
  - Las inscripciones pagadas generan el cargo en el estado de cuenta del estudiante.
  - Los padres pueden consultar y gestionar las actividades de sus hijos.
- **Implementación C1.736:** configuración y edición de actividades con horario, responsables, supervisores, fechas, cupo máximo y tarifa; preservación de valores en actualizaciones parciales; validación de JSON, fechas y capacidad ya comprometida.
- **Inscripciones familiares:** nuevo registro ServiciosInscripciones con verificación de relación activa Padre/Tutor/Responsable ↔ estudiante, límite de cupos bajo ScriptLock, lista de espera, promoción ordenada, cancelación segura e idempotencia.
- **Facturación:** cada inscripción con tarifa crea un cargo CEX-* en CargosEstudiante usando el esquema contable de 12 columnas y ClaveUnicaDedupe; la lista de espera no genera cargo hasta obtener plaza. El estado pagado se refleja como inscripción confirmada. Cancelar una inscripción pagada requiere gestión administrativa y no anula el cargo pagado.
- **Transporte extraordinario:** asociación de actividad/inscripción a una ruta existente y activa de TransporteRutas, con fecha de evento y destino obligatorios; se vuelve a validar al inscribir.
- **Interfaz:** panel administrativo en el dashboard dinámico para configurar/editar actividades y panel familiar para consultar estudiantes vinculados, inscribir, ver estados y cancelar inscripciones no pagadas.
- **Seguridad y concurrencia:** permisos explícitos para Director/Subdirector y Padre/Tutor/Responsable; identidad verificada del servidor; relación familiar activa; ScriptLock en configuración, inscripción, consulta familiar y cancelación; protección de cupos, cargos duplicados y doble promoción de lista de espera.
- **Pruebas:** tests/security/academic-extracurricular-enrollment.test.js valida configuración, preservación de actualizaciones parciales, JSON/fechas, ruta activa, permisos, capacidad, lista de espera, promoción, facturación deduplicada, pago, cancelación y acceso familiar. Node.js 24.22.2 PASS; sintaxis Apps Script y JavaScript PASS.
- **GitHub Actions:** Department Scope Contract 43628920481 SUCCESS en HEAD final; Department Scope 43628902385 SUCCESS, Department Reference Consumers 43628902415 SUCCESS y Task-Service security 43628902373 SUCCESS para el cambio de permisos/backend.
- **Cierre:** TASK-211 satisfecha en código, revisión y CI. Validación funcional con una implementación beta real de Apps Script/Sheets y prueba E2E en navegador quedan pendientes de despliegue.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8633-8681; clave TASK-216; asignación única: Docente -->

---

<!-- ID: TASK-346 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-346] [P1] Implementar revisión automática de permisos obsoletos y accesos residuales (F40-14)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 16 (Gobernanza de identidades y depuración de accesos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`auditObsoletePermissions`, `revokeResidualAccess`)
  - `backend/academic-service/Code.gs`
  - Hoja de Cálculo: `AuditoriaPermisosResiduales`
- **Subcapacidades Relacionadas:** F40-18.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-18) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No se detectan permisos que deberían revocarse cuando un usuario cambia de departamento, finaliza contrato laboral, egresa un alumno o concluye una delegación temporal, dejando accesos residuales activos indefinidamente.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Detección de eventos institucionales de desvinculación:*
     - Relacionar permisos con eventos: Desvinculación laboral, Cambio de departamento, Cambio de rol, Fin de contrato, Egreso de estudiante, Cambio de tutor legal, Vencimiento de autorización temporal.
     - Identificar permisos directos, heredados y excepcionales en Drive y en la aplicación.
     - Generar alertas cuando cambie una relación institucional y persistan accesos incompatibles.
  2. *Flujo de revocación controlada:*
     - Revocación automática únicamente en permisos cuya política lo autorice expresamente.
     - En casos ambiguos, generar tarea de revisión para la autoridad responsable.
     - Preservar intactos los registros históricos de auditoría y autoría de documentos del usuario desvinculado.
- **Criterios de Aceptación:**
  - [ ] Desvincular un empleado identifica y lista todos sus permisos documentales asociados.
  - [ ] Cambios de rol recalculan y restringen accesos que ya no correspondan a sus nuevas funciones.
  - [ ] Permisos temporales finalizados dejan de dar acceso automáticamente.
  - [ ] La revocación de accesos no altera la trazabilidad histórica ni elimina documentos creados por el usuario.
- **Dependencias:** F40-Task01, F40-Task03.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12751-12780; clave TASK-348; asignación única: Secretaria -->

---

<!-- ID: TASK-392 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-392] Configuración centralizada de servicios complementarios institucionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.14) y Plan de Implementación TAREA 32
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Arquitectura reutilizable de servicios escolares, parametrización y escalabilidad)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - Hoja `ServiciosCatalogoInstitucional`
- **Dependencias Expuestas:** `CafeteriaMenu`, `TiendaProductos`, `ActividadesExtracurriculares`
- **Descripción del Alcance:**
  Los servicios escolares se crearon como funciones aisladas, dificultando la incorporación de nuevas ofertas (tutorías, club de robótica, seguro médico opcional) sin reescribir código.
  Requerimientos Funcionales Detallados:
  1. Catálogo maestro de servicios complementarios:
     - Configurar servicios con categoría, modalidad (recurrente, por consumo, por evento), cupos, responsables, tarifas y reglas de autorización familiar.
     - Permitir habilitar o pausar servicios por período lectivo conservando la información histórica.
- **Criterios de Aceptación:**
  - Se pueden parametrizar nuevos servicios complementarios desde la plataforma.
  - Los servicios existentes continúan funcionando con plena compatibilidad.
- **Implementación C1.737:** catálogo ServiciosCatalogoInstitucional con clave, categoría, modalidad, cupo, responsables, tarifa, reglas familiares, año lectivo, vigencia, estado, origen y metadatos; alta/edición y activación/pausa por año desde panel administrativo.
- **Compatibilidad:** cafetería, tienda y actividades existentes se exponen como servicios heredados sin migrar ni reescribir sus registros. La ausencia de una configuración conserva el comportamiento anterior; una pausa por año bloquea nuevos pedidos/inscripciones del servicio correspondiente.
