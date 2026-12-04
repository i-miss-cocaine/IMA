<!-- Plan Maestro original; parte 057/071; offsets Unicode [916192,930612); contenido original contiguo. -->

### C1.701 — TASK-153 / AUD-NG-386 — ACCOUNTING: correcciones de asistencia
- submitAttendanceCorrection ahora vincula el empleado a la identidad firmada o, para RR. HH./Administrador, al expediente con scope y ResourceOwnership WRITE; valida asistencia, fecha, hora, motivo, evidencia y solicitudes pendientes duplicadas.
- reviewAttendanceCorrection limita revisores a RR. HH./Administrador, revalida ownership bajo ScriptLock, exige estado Pendiente, ID único y actor reviewer firmado; la aprobación actualiza entrada o salida según HoraOriginal y compensa la escritura si falla la actualización de la solicitud.
- Contrato Node añadido al Department Scope workflow para IDOR, scope, suplantación, integridad, transición, rollback y concurrencia.
- Department Scope run 43462250820 SUCCESS (Node.js 24.22.2; nuevo contrato, regresiones y sintaxis PASS). BETA-FUNC-074 Pendiente beta; sin despliegue ni datos reales.


### C1.702 — TASK-153 / AUD-NG-386 — ACCOUNTING: anticipos y préstamos laborales
- requestEmployeeLoanAdvance deriva el empleado desde identidad firmada o exige scope/ResourceOwnership WRITE para RecursosHumanos/Administrador; valida monto finito positivo, plazo entero y esquema canónico; protege escritura con ScriptLock y UUID.
- approveEmployeeLoanAdvance solo permite RecursosHumanos/Administrador; obtiene empleado desde la solicitud única, revalida expediente activo y ownership WRITE bajo lock, acepta solo Aprobado/Rechazado, limita monto aprobado al solicitado y registra actor.userId, no authRole.
- Actualización de fila completa para mantener consistencia de monto aprobado, cuota, saldo, estado y aprobador; revisión repetida bloqueada.
- Contrato Node agregado a Department Scope; Department Scope 43463145244, Identity Mapping 43463145440 y Department Reference Consumers 43463145456 SUCCESS (Node 24.22.2; contratos y sintaxis PASS). BETA-FUNC-075 Pendiente beta.


### C1.703 — TASK-174 — Amortización de anticipos y préstamos en nómina
- calculatePayrollPeriod incorpora cuotas de obligaciones aprobadas a otrasDeducciones, con cuota íntegra y límite del neto disponible; los anticipos se cobran en una cuota y las cuotas preliminares no modifican el principal.
- Se creó AmortizacionPrestamosNomina como ledger append-only de movimientos CALCULADO, APLICADO, REVERSADO, CANCELADO y eventos de gestión; las columnas históricas de PlanillasNomenclatura y AnticiposPrestamosEmpleado se conservan.
- updatePayrollPeriodStatus aplica amortización al pasar a Aprobada/Cerrada bajo ScriptLock, con identidad verificada de RR. HH./Administrador; bloquea reactivación de planillas anuladas y revierte saldo con evento compensatorio al anular.
- getLoanAmortizationSchedule deriva cuotas pagadas/restantes desde el ledger. manageEmployeeLoanAdvance permite suspender, reanudar, renegociar y liquidar anticipadamente con actor autenticado, ownership/scope WRITE, motivo documentado y referencia de pago para liquidación.
- Contrato Node accounting-payroll-loan-amortization.test.js cubre cálculo preliminar, cuota única, límite de neto, duplicidad por período, cierre, idempotencia, reversión, recalculado, última cuota, suspensión, reanudación, renegociación y liquidación anticipada.
- Department Scope run 43476863084 SUCCESS (Node.js 24.22.2; contrato de amortización y sintaxis de servicios Apps Script PASS); Identity Mapping 43476720440 SUCCESS; Department Reference Consumers 43476720577 SUCCESS.
- Incidencia de prueba: runs 43476614516 y 43476720762 fallaron por reutilizar en el fixture el período ya amortizado; el fixture se aisló a 2027-03 y el rerun 43476863084 pasó.
- CLI local: no ejecutado; el checkout no pudo resolver github.com por DNS en el contenedor. CI ejecutó las pruebas sobre checkout aislado. Apps Script/Sheets real: no ejecutado; no hubo despliegue ni datos reales.
- BETA-FUNC-076 Pendiente beta. El ledger nuevo requiere validación de despliegue/migración de hoja en ambiente beta antes de producción.
- Estado TASK-174: implementación y contratos CI completados; pruebas de entorno beta pendientes.


### C1.704 — TASK-175 — catálogo dinámico de conceptos salariales
- Se verificó la implementación de CatalogoConceptosPlanilla, AsignacionesConceptosPlanilla, motor de fórmulas con grafo acíclico, prioridades, fases de cálculo, tratamiento ISR/IHSS/RAP, asignaciones por ámbito, snapshots históricos, cuentas contables y visibilidad de boleta; interfaz HR y acceso desde Contabilidad.
- Se corrigió el doble escape en validación YYYY-MM de conceptos no recurrentes y se preservó el estado INACTIVO al editar desde la UI.
- Contrato accounting-payroll-concept-catalog.test.js ampliado para período único, no recurrencia y elegibilidad por empleado/departamento/cargo/estructura. Department Scope 43482214476 SUCCESS; Node.js 24.22.2; sintaxis Apps Script/HR PASS. Identity Mapping 43481793156 y Department Reference Consumers 43481793198 SUCCESS.
- TASK-175 Completada en código/CI. BETA-FUNC-077 Pendiente beta.


### C1.705 — TASK-177 — distribución segura de comprobantes de nómina
- Se verificó y completó el flujo de distribución existente: previewPayrollReceiptDistribution y processPayrollReceiptDistribution limitan la operación a RR. HH./Administrador, planillas CERRADAS y expedientes dentro del scope; detectan expedientes/usuarios/correos ambiguos, duplicados, faltantes e inactivos.
- La generación PDF se realiza por empleado con _requireClosedForDistribution; el correo individual solo comunica disponibilidad y remite al portal autenticado, sin salario ni PDF adjunto. Los estados PENDIENTE, PROCESANDO, ENVIADO, FALLIDO y REINTENTABLE previenen reclamaciones simultáneas y reenvío de entregas confirmadas.
- Se corrigió la iteración UI para drenar lotes reintentables; se conserva DriveFileId en el ledger cuando hay una relación única. getStaffPayrollReceipt/getPayrollReceiptPDFFile mantienen descarga histórica con scope.
- Contrato Node accounting-payroll-receipt-distribution.test.js PASS; cubre preview, planilla abierta, roles, correos, envío, privacidad, reintento, idempotencia, reentrada/concurrencia, scope y descargas históricas. Department Scope 43488044739 SUCCESS; Identity Mapping 43487819815 y Department Reference Consumers 43487819899 SUCCESS.
- BETA-FUNC-078 Pendiente beta. CLI local NOT RUN por DNS; Apps Script/Sheets real NOT RUN.
- **Siguiente tarea elegible del Plan Maestro:** TASK-179 — integración contable de obligaciones patronales por partida doble.


### Ejecución C1.706 — TASK-179 — Integración contable de nómina
- **Estado de implementación:** completada en backend y dashboard.
- Se incorporó el asiento integral por planilla: gastos 5101–5105, pasivos laborales 2101–2106, amortización de préstamos 1105 y neto por pagar 1101; se incluyen líneas de conceptos dinámicos y se verifica el balance Debe/Haber con tolerancia de L 0.01.
- El identificador AST queda persistido en PlanillasNomenclatura.AsientoContableID; la operación recupera el asiento existente y no duplica ante reintentos. La conciliación de préstamos considera previews CALCULADO y movimientos APLICADO y valida el asiento antes de mutar saldos.
- Los ajustes compensatorios de planillas CERRADAS se registran en AjustesAsientosPlanilla y AsientosContables como PlanillasAjuste, con referencia idempotente, motivo, actor firmado, scope y ownership; el asiento original no se modifica.
- Se añadió UI en dashboard-contabilidad.html / js/accounting.js para registrar ajustes equilibrados.
- El catálogo por defecto reserva 2101–2106 para obligaciones laborales y 2107 para proveedores. Catálogos históricos que tengan 2101 como Proveedores se bloquean preventivamente; no se reescriben asientos históricos.
- **CI:** Department Scope 43493002428 SUCCESS; contratos de amortización, conceptos dinámicos, distribución de comprobantes y TASK-179 PASS; sintaxis Apps Script y js/accounting.js PASS (Node.js 24). Identity Mapping 43491651675 y Department Reference Consumers 43491651567 SUCCESS.
- **Pendiente beta:** BETA-FUNC-079 requiere prueba desplegada con planilla real sintética, catálogo de cuentas institucional, ajuste compensatorio y conciliación de saldo. No se desplegó Apps Script ni se accedió a datos institucionales.
- **Siguiente tarea elegible:** TASK-180 — procesamiento de planillas por lotes y revisión comparativa de resultados.


### Ejecución C1.707 — TASK-180 — Lotes de nómina y análisis de variaciones
- Se incorporó vista previa segmentada por departamento, cargo, tipo de contrato, modalidad y frecuencia de pago; grupos reanudables sobre planilla en borrador, contadores de incluidos/procesados/excluidos/pendientes y búsqueda local sin recarga.
- Se agregó configuración de modalidad/frecuencia por empleado con vigencia, navegación a detalle, comparación entre períodos AAAA-MM, diferencias absolutas/porcentuales por rubro, umbral de variación y causas trazables (horas extra, amortización, salario contractual y ausencias).
- El recálculo individual está limitado por identidad verificada, rol, ámbito departamental y planilla en borrador; valida estado de amortizaciones y conserva snapshots para rollback de filas, marcadores y eventos de préstamos. No recalcula toda la plantilla.
- Se reforzó la vista previa para excluir contratos ausentes/superpuestos y salarios contractuales inválidos antes de procesar.
- Contrato TASK-180: `tests/security/accounting-payroll-batch-variance.test.js` PASS; cubre segmentación, configuración, exclusiones, variaciones, causas, rollback, aportaciones patronales y sintaxis de scripts HR.
- GitHub Actions en commit `fea7186360323006d709352db8475ea4a28d8028`: Department Scope 43499960531 SUCCESS; Identity Mapping 43499960527 SUCCESS; ACADEMIC/ACCOUNTING reference consumers 43499960536 SUCCESS. El workflow ejecuta Node.js 24, contrato de nómina por lotes/variaciones y chequeos de sintaxis.
- Revisión de referencias de producto: QuickBooks documenta selección de empleados, revisión previa y filtros de elementos de nómina; reseñas G2 destacan facilidad de uso, pero también problemas de navegación y personalización de informes. IMA conserva el patrón de previsualización y filtros, añadiendo trazabilidad de causas, comparación multi-período y recálculo aislado. Fuentes: https://quickbooks.intuit.com/learn-support/en-us/help-article/payroll-processes/create-paycheck-employee/L5JFzGwNu_US_en_US ; https://quickbooks.intuit.com/r/payroll/bulk-payroll-item-management-article/ ; https://www.g2.com/categories/payroll
- **Limitaciones:** no se ejecutó CLI local ni Apps Script/Sheets desplegado; no se usaron datos reales. La validación de negocio desplegada se registra como BETA-FUNC-080.
- **Siguiente tarea elegible:** TASK-181 — matriz comparativa de cotizaciones y adjudicación por partidas.


### C1.715 — TASK-184 — corrección posterior a revisión de código
- Se detectó y corrigió una vía de exposición indirecta de URLs de evidencia en observaciones anidadas para roles restringidos; la respuesta completa se sanitiza recursivamente cuando el rol no puede ver documentos.
- El registro de confirmaciones revalida identidad, rol, scope, relación solicitud/orden y estado después de adquirir ScriptLock, evitando confirmar una orden cancelada durante la espera.
- La búsqueda parcial por número de factura ahora asocia la obligación localizada al expediente; se incorporó el detalle comparativo por partida de las cotizaciones al contrato y a la interfaz.
- El contrato local cubre el helper real de allowlist, entradas no permitidas, scope positivo/negativo, redacción anidada, detalle de cotización, búsqueda parcial y carrera determinista. GitHub Actions Node.js 24 y syntax-check PASS: Department Scope 43514861936, Identity Mapping 43514861917, Reference Consumers 43514861918.
- Commit correctivo: 828421d83bf9d2e0a032af4ab41e2e4a874b862c. CLI local y Apps Script/Sheets real NOT RUN; BETA-FUNC-085 Pendiente beta.
- **Siguiente tarea elegible:** TASK-185 — motor integral de depreciación y gestión contable de activos fijos.


### C1.716 — TASK-185 — Motor integral de depreciación y gestión contable de activos fijos
- Se completó la ficha financiera y las políticas de depreciación configurables por categoría para línea recta, saldo decreciente y unidades de producción, con activos históricos de apertura y mejoras capitalizables trazables.
- Se integró la contabilización por partida doble mediante el servicio contable, idempotencia por activo/período, reversión compensatoria auditable, bajas con valor neto y resultado de disposición, calendario individual/consolidado, resumen por categoría y conciliación con el libro mayor.
- Se corrigió el corte histórico de reportes, la colisión de claves idempotentes con payload distinto y la carrera de baja concurrente de un activo al registrar mejoras mediante revalidación dentro de ScriptLock.
- Contrato tests/security/accounting-asset-depreciation.test.js PASS; GitHub Actions Department Scope run 43519538296 SUCCESS (Node.js 24.22.2, contratos y syntax-check Apps Script/JS). Identity Mapping 43519439041 y Department Reference Consumers 43519439164 SUCCESS en el commit previo de código 63562112.
- **Limitaciones:** CLI local NOT RUN por ausencia de checkout local y resolución de red; Apps Script/Sheets real NOT RUN. La validación desplegada queda en BETA-FUNC-086 y no bloquea el cierre de código.
- **Estado:** Pendiente.
- **Siguiente tarea elegible:** TASK-186 — catálogo maestro institucional de artículos/materiales. La dependencia técnica F19-Task01 está implementada en recordInventoryMovement y getInventoryKardex con separación por ubicación; F19-TASK05 representa el mismo alcance de catálogo y se resolverá mediante TASK-186. TASK-188 queda después de ese catálogo.


## Registro de ejecución C1.717 — TASK-186 / F19-TASK05
- Catálogo maestro institucional independiente de Kardex, categorías/unidades configurables, conversiones, normalización y prevención de duplicados.
- Integración obligatoria en movimientos, transferencias, recepciones y solicitudes; conservación y reconciliación de históricos.
- Importación/exportación CSV compatible con Excel y validación transaccional de importación.
- Contratos Node.js 24.22.2 y GitHub Actions aprobados: Department Scope 43522764235, Identity Mapping 43522567093 y Department Reference Consumers 43522567045.
- Estado: Pendiente.
- Siguiente tarea elegible: TASK-188 — contabilización de entregas y consumo de materiales.

