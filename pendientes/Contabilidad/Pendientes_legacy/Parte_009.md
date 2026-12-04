  - `backend/accounting-service/Code.gs` (`integrateComplementaryServiceCharge`, `reconcileComplementaryChargesWithLedger`, `validateFamilyCreditLimitExceeded`)
  - Hojas: `CargosEstudiante`, `CreditoFamiliarLimites`, `BibliotecaIncidencias`, `TransporteAsignaciones`, `TiendaOrdenes`, `CafeteriaOrdenes`
- **Subcapacidades Relacionadas:** F30-01, F30-02, F30-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-01) y Sección G.
- **Problema Detectado y Riesgos:**
  Las operaciones de biblioteca (multas por retraso o extravío), transporte (rutas y mensualidades), cafetería y tienda escolar generan registros en sus propios módulos que en ocasiones no se sincronizan automáticamente con el estado de cuenta consolidado del estudiante o apoderado, causando cobros omitidos o conciliaciones contables manuales.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Integración automática con cuentas por cobrar centralizadas:*
     - Toda obligación financiera originada en servicios complementarios debe generar un cargo trazable en `CargosEstudiante`.
     - Metadatos obligatorios: identificador de operación de origen (`origenId`), estudiante/apoderado responsable, concepto detallado, monto, fecha, usuario/proceso originador, estado de autorización y estado de cobranza.
  2. *Servicios cubiertos y reglas de negocio:*
     - Multas de biblioteca por atraso, deterioro o pérdida de ejemplares físicos.
     - Contratación de servicio de transporte escolar ordinario o salidas extracurriculares.
     - Consumos autorizados de cafetería y compras en tienda escolar.
     - Convenios familiares de crédito escolar (`FamilyCreditAuthorization`).
     - Si hay disputa sobre la obligatoriedad de autorización previa del apoderado para consumos menores, permitir configurar el umbral (`MONTO_MAXIMO_CONSUMO_SIN_AUTORIZACION_PREVIA`).
  3. *Control de límites de crédito e idempotencia:*
     - Comprobar saldo disponible del límite de crédito familiar antes de autorizar ventas a crédito.
     - Mecanismos de idempotencia para impedir duplicar cargos ante reintentos de conexión.
     - Capacidad de anular o rectificar cargos generando notas de crédito o reversiones sin borrar el historial.
     - Segregación estricta entre registros operativos y asientos contables para evitar doble contabilización.
     - Herramienta de conciliación periódica entre módulos complementarios y el libro contable de Tesorería.
- **Criterios de Aceptación:**
  - [ ] Una multa registrada en biblioteca genera su cargo financiero correspondiente en el estado de cuenta.
  - [ ] Las contrataciones de transporte generan los cargos periódicos estipulados en la configuración.
  - [ ] Un consumo a crédito que exceda el límite autorizado es bloqueado por el servidor.
  - [ ] Los reintentos de red no duplican cargos ni comprobantes.
  - [ ] Las anulaciones generan contrasientos y actualizan el saldo conservando el historial.
  - [ ] Tesorería puede auditar el origen exacto y detalle de cada cargo complementario.
  - [ ] Los reportes financieros concilian al 100% con los balances operativos de los servicios complementarios.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6686-6721; clave TASK-157; asignación única: Contabilidad -->

---

<!-- ID: TASK-535 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-04.md -->
### [ ] [TASK-535] Publicar exclusivamente el escenario confirmado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-239 / H6-H7.
- **Severidad:** Crítico.
- **Objetivo:** que una confirmación solo afecte los bloques del escenario revisado.
- **Acción ejecutable:** exigir escenarioId y versión; validar año/período/estado; revisar conflictos y bloqueos; no usar todos los borradores globales como fallback; registrar el conjunto exacto de IDs seleccionados.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js.
- **Dependencias y riesgos:** TASK-532/533/534, F7-IMP-01, VersionesHorarios y RBAC.
- **Alcance:** publicación de escenario; no publicar otros borradores ajenos.
- **Criterios de aceptación:** sin escenarioId válido no se publica; solo IDs del escenario confirmado cambian de estado; año/período se filtran por campos explícitos; cambios concurrentes requieren nueva validación.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-667 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK09.md -->
### [ ] [TASK-667] Normalizar el esquema y la clave de las asignaciones de ámbito
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-313.
- **Severidad/Prioridad:** CRÍTICO/P0.
- **Objetivo:** persistir cada ámbito de forma independiente por usuario, rol y responsabilidad.
- **Archivos/componentes:** backend/user-service/Code.gs; esquema de AsignacionesAmbitosRoles; migración y validadores.
- **Dependencias:** TASK-663 y TASK-664.
- **Alcance:** definir encabezados completos y estables; migrar las filas existentes sin pérdida; normalizar roleId, responsibilityId, scopeType, scopeValues, estado, fechas y suplencias; usar clave compuesta que no colapse roles/responsabilidades; actualizar todos los campos en operaciones de edición; validar tipos/valores; proteger escrituras concurrentes y verificar persistencia antes de devolver success.
- **Criterios de aceptación:** dos roles del mismo usuario pueden tener el mismo scopeType con valores distintos; actualizar uno no modifica el otro; todas las columnas tienen encabezado y se recuperan sin desplazamiento; fechas y suplencias sobreviven a actualización; escrituras incompletas o inválidas no devuelven éxito.

---

<!-- ID: F8-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK02] / TAREA-MOD-01 — Inventario y dependencias (C1.262)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Dictamen:** NO CUMPLE; se conserva la marca histórica [ ] en completadas.md.
- **Criterios:** CA-MOD-101 NO CUMPLE; CA-MOD-102 PARCIAL.
- **Hallazgos:** AUD-NG-281 inventario parcial; AUD-NG-282 mapa/rutas sin cobertura integral; AUD-NG-283 falta de evidencia de duplicaciones/globales/ciclos.
- **Tareas ejecutables derivadas:** TASK-637 inventario completo; TASK-638 trazabilidad de dependencias y contratos; TASK-639 revisión manual de duplicaciones, globales, ciclos y acoplamientos.
- **Evidencia:** árbol Git 974 archivos; repository-inventory.md 40 líneas; routing-and-paths.md 28 líneas; modular-dashboard-suite.js 61 líneas; MapaDependencias.md 3.757 líneas. Los documentos existentes no demuestran cobertura de todos los archivos.
- **Pendientes.md:** lectura convencional 0 caracteres; blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee recuperado (1.786.011 caracteres, 20.224 líneas, 0 U+FFFD, 515 IDs TASK numéricos únicos TASK-001..TASK-636); blob histórico 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c también recuperado. Se conserva el blob actual del HEAD; no se restauró el histórico ni se modificó el archivo.
- **Pruebas:** inspección manual/documental y Git. No ejecutados Node, navegador, HTTP, Apps Script ni E2E.
- **Siguiente tarea exacta:** F8-Task03, actualizar y verificar las rutas y dependencias después de reorganizar el repositorio.

- **ID Anterior:** `[TAREA-MOD-01]`
- **Origen del Hallazgo:** Anexo de Tareas: Modularización / Tarea MOD-01 (P1 · Inventario de Dependencias)
- **Prioridad:** P1
- **Severidad/Clasificación:** Crítica (Análisis de dependencias)
- **Archivos Involucrados:**
  - Todo el repositorio (`app/`, `backend/`, `js/`, `css/`, `index.htm`)
- **Dependencias Expuestas:** Todas las referencias cruzadas de scripts, links, importaciones y endpoints
- **Descripción del Alcance:**
  Auditar minuciosamente todos los archivos del repositorio (respetando `index.htm`) y mapear dependencias directas e indirectas, referencias de scripts, llamadas API y funciones compartidas.

  Requisitos Funcionales:
  1. Inventariar todos los archivos HTML, JS, CSS, motores, servicios, plantillas y assets.
  2. Identificar funciones duplicadas, dependencias circulares, variables globales y acoplamientos.
  3. Mapear referencias en etiquetas script, link, importaciones, llamadas backend y rutas.
  4. Documentar contratos de comunicación y puntos de entrada sin alterar el nombre de `index.htm`.
- **Criterios de Aceptación:**
  - CA-MOD-101: El inventario cubre el 100% de los archivos del repositorio y sus dependencias explícitas.
  - CA-MOD-102: Se genera el mapa de dependencias formal antes de iniciar traslados de archivos.
- **Estado:** Pendiente

---

<!-- ID: F11-TASK13 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [F11-TASK13] Completar conciliación bancaria asistida y pareo de extractos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Desarrollar la conciliación bancaria asistida y pareo automático de extractos
- **Hallazgo de origen:** sección 4.C.5; existe conciliación manual, pero falta pareo automático de movimientos de extractos.
- **Severidad:** Alta. **Objetivo:** reducir errores manuales y hacer trazable la correspondencia entre extractos y registros contables.
- **Acción ejecutable:** incorporar importación controlada de extractos, normalización de fecha/referencia/monto, reglas de coincidencia, cola de excepciones y confirmación humana antes de contabilizar ajustes.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `performBankReconciliation`, `ConciliacionBancaria`.
- **Dependencias/riesgos:** formatos bancarios, catálogo de cuentas, idempotencia y permisos financieros; riesgo de conciliaciones falsas o duplicación de movimientos.
- **Alcance:** asistencia al pareo y gestión de excepciones; no ejecutar ajustes irreversibles sin autorización.
- **Criterios de aceptación:** coincidencias sugeridas muestran evidencia y nivel/regla de correspondencia; movimientos no pareados quedan en excepción; no se contabiliza dos veces; usuario autorizado confirma los ajustes.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara disponible solo la conciliación manual.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área IV (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Control de tesorería)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** ConciliacionBancaria
- **Descripción del Alcance:**
  Permitir importar movimientos bancarios y compararlos contra ingresos/egresos internos, identificando partidas concilidadas y diferencias pendientes.
- **Criterios de Aceptación:**
  - El sistema marca los movimientos pareados y genera la hoja de trabajo de conciliación del mes.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 249-263; clave F11-Task14; asignación única: Contabilidad -->

---

<!-- ID: F11-TASK14 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [F11-TASK14] Implementar control presupuestario y alertas de sobregiro por centro de costo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Desarrollar el control presupuestario y alertas de sobregiro por centro de costo
- **Hallazgo de origen:** sección 4.C.2 y sección 5.10-15; se mide ejecución presupuestaria, pero falta alerta de sobregiro por centro de costo.
- **Severidad:** Alta. **Objetivo:** anticipar y prevenir compromisos que excedan el presupuesto autorizado.
- **Acción ejecutable:** calcular presupuesto aprobado, ejecutado y comprometido por centro de costo/partida; definir umbrales y emitir alertas antes de aprobar gastos u órdenes.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `getBudgets`, `saveBudgetPlan`, `getBudgetExecutionReport`, `PresupuestosInstitucionales`.
- **Dependencias/riesgos:** F11-Task02 y registros de compras/pagos; riesgo de datos desactualizados, doble compromiso o sobregiro concurrente.
- **Alcance:** control y alertas por centro de costo; no alterar registros históricos ni sustituir autorizaciones.
- **Criterios de aceptación:** los saldos reflejan aprobado/ejecutado/comprometido; alertas se disparan en umbrales configurados; operaciones concurrentes no exceden disponibilidad; cada bloqueo/aviso queda trazado.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la ejecución se mide, pero el informe identifica la alerta como faltante.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área IV (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Gestión presupuestaria)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** PresupuestosInstitucionales
- **Descripción del Alcance:**
  Comparar montos presupuestados vs ejecutados por departamento/centro de costo, emitiendo alertas cuando un gasto comprometa la partida asignada.
- **Criterios de Aceptación:**
  - Se genera una advertencia o bloqueo presupuestario cuando una solicitud excede el presupuesto disponible.
- **Estado histórico anterior:** Completada
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 264-278; clave F11-Task15; asignación única: Contabilidad -->

---

<!-- ID: F11-TASK15 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [F11-TASK15] Integrar becas y exoneraciones en los estados de cuenta
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Integrar la gestión de becas y exoneraciones con los estados de cuenta estudiantiles
- **Hallazgo de origen:** sección 4.C.6; se gestionan solicitudes de becas, pero falta integración directa y automatizada en estados de cuenta.
- **Severidad:** Alta. **Objetivo:** reflejar beneficios autorizados de manera consistente en los saldos de cada estudiante.
- **Acción ejecutable:** vincular reglas/solicitudes aprobadas con cargos y estados de cuenta; aplicar vigencias, porcentajes/montos, conceptos y topes; mantener historial de aplicación y reversión.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `configureDiscountScholarshipRule`, `submitDiscountScholarshipRequest`, `getStudentAccountStatement`.
- **Dependencias/riesgos:** autorización de becas, matrícula, periodos de cobro e idempotencia; riesgo de aplicar descuentos duplicados o fuera de vigencia.
- **Alcance:** integración de beneficios autorizados al estado de cuenta; no conceder becas automáticamente.
- **Criterios de aceptación:** solo beneficios aprobados y vigentes afectan saldos; aplicación única y trazable; cambios/revocaciones recalculan según reglas sin borrar movimientos históricos.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica la integración como parcial.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área IV (P1)
