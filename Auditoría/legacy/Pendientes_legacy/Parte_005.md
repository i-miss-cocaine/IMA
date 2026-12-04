- **Dependencias Expuestas:** `AprobacionHorasExtras`, `DeduccionesAsistencia`, `SolicitudesVacaciones`, `IncapacidadesMedicas`, `F17-Task01`
- **Descripción del Alcance:**
  El motor `calculatePayrollPeriod` inicializa en cero las horas extras, sus importes, las bonificaciones y otras deducciones (`horasExtras = 0; montoHorasExtras = 0; bonificaciones = 0; otrasDed = 0;`), sin incorporar los registros aprobados existentes. Asimismo, las tardanzas y ausencias registradas en `DeduccionesAsistencia` no se trasladan a la planilla.
  Requerimientos Funcionales Detallados:
  1. Recopilación e integración de novedades del período:
     - Consultar las novedades correspondientes a cada empleado y al rango de fechas del período de planilla procesado.
     - Incorporar únicamente novedades que cuenten con estado formal de aprobación y que no hayan sido procesadas previamente en otra nómina.
     - Diferenciar nítidamente los tipos de novedad: horas extras aprobadas, tardanzas acumuladas, ausencias injustificadas, permisos remunerados, permisos sin goce de sueldo, incapacidades médicas y bonificaciones autorizadas.
  2. Trazabilidad e idempotencia de novedades:
     - Conservar la referencia del registro de origen (`origenRefId`) para cada valor monetario incorporado.
     - Evitar que una misma novedad se procese más de una vez mediante el marcado de estado a `ProcesadaEnNomina` vinculado al `planillaId`.
     - Diferenciar novedades pendientes, aprobadas, rechazadas, anuladas y ya incorporadas.
     - Identificar novedades registradas con posterioridad al cálculo de una planilla pero que corresponden a dicho período.
     - Evitar que la modificación de una novedad ya incorporada altere silenciosamente una planilla aprobada o cerrada; en su defecto, exigir un ajuste de período o recálculo controlado.
     - Presentar incidencias cuando existan registros incompletos, duplicados, contradictorios o pendientes de autorización.
     - Diferenciar ingresos adicionales y deducciones sin agruparlos indiscriminadamente en campos genéricos.
- **Criterios de Aceptación:**
  - Las horas extras aprobadas se incorporan exactamente una sola vez en el período correspondiente.
  - Las tardanzas y ausencias injustificadas se descuentan conforme a las horas/días reales según la política institucional configurada.
  - Un permiso sin goce de sueldo aprobado se descuenta proporcionalmente al salario diario del trabajador.
  - Un permiso remunerado o vacación aprobada no genera descuentos indebidos en el salario base.
  - Una incapacidad médica aceptada por el IHSS se procesa con su subsidio legal y no se califica como ausencia injustificada.
  - Ejecutar dos veces el cálculo no duplica novedades ni importes devengados o deducidos.
  - Una novedad rechazada o pendiente no afecta el resultado económico de la planilla.
  - El detalle de cada concepto permite rastrear el identificador del registro de asistencia u horas extras de origen.
- **Estado:** [ ] Pendiente

---
---
### [TASK-009] [ ] [F17-Task03] Implementar las aportaciones patronales y separar los costos institucionales de las deducciones del empleado
- **Origen del Hallazgo:** `AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md` / Sección C (C.1), Sección E (Brecha E.3) y Sección G (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Costos laborales institucionales, cumplimiento de seguridad social y exactitud contable)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `PlanillasNomenclatura`
  - `PoliticasFiscales`
  - `AsientosContables`
  - `recordAccountingJournalEntry`
- **Dependencias Expuestas:** `PoliticasFiscales`, `PlanillasNomenclatura`, `AsientosContables`, `F17-Task07`, `F17-Task08`
- **Descripción del Alcance:**
  El cálculo contempla actualmente determinadas retenciones del trabajador (IHSS 3.5% y RAP 1.5%), pero omite por completo las aportaciones patronales obligatorias en Honduras: IHSS patronal (~7.2%), RAP patronal (1.5%) e INFOP (1.0%). Esto impide determinar el costo laboral institucional real y registrar todas las obligaciones patronales por pagar en la contabilidad.
  Requerimientos Funcionales Detallados:
  1. Separación de conceptos obrero vs patronal:
     - Incorporar conceptos independientes para las aportaciones del empleado y las aportaciones a cargo del empleador.
     - Configurar bases de cálculo, porcentajes, techos, exclusiones, condiciones y vigencias para cada aportación.
     - Implementar los cálculos patronales del IHSS (Régimen de Salud y Maternidad + IVM), RAP e INFOP conforme a las disposiciones legales aplicables al período.
     - Mantener estrictamente separados: Salario bruto devengado, Deducciones del empleado, Salario neto a pagar, Aportaciones patronales, Costo laboral institucional total y Obligaciones pendientes de pago.
  2. Protección del salario del trabajador:
     - Prohibir taxativamente que las aportaciones patronales reduzcan el salario neto del trabajador.
     - Identificar los conceptos que integran la base de cada aportación patronal, sin asumir que todas utilizan la misma base imponible.
     - Permitir actualizar porcentajes, techos y reglas mediante parámetros con fecha de vigencia documentada en `PoliticasFiscales`.
     - Conservar los parámetros aplicados en cada planilla histórica.
  3. Integración en reportes y contabilidad:
     - Incorporar los importes patronales en los reportes de costo laboral institucional y en el asiento contable automático.
     - Desglosar las obligaciones patronales por empleado, departamento y período.
- **Criterios de Aceptación:**
  - La aportación patronal se calcula de forma independiente y separada de la deducción obrera.
  - El salario neto del empleado no disminuye por la incorporación de aportaciones patronales.
  - Los techos y porcentajes utilizados corresponden a la configuración vigente del período procesado.
  - Los reportes institucionales muestran por separado el costo salarial, las aportaciones patronales y las deducciones obreras.
  - Los asientos contables automáticos por partida doble incorporan el gasto patronal (Debe) y las cuentas de pasivo por pagar (Haber) manteniendo equilibrio exacto (`Math.abs(totalDebe - totalHaber) <= 0.01`).
  - Las aportaciones patronales no se duplican al recalcular o reintentar el procesamiento de la nómina.
  - Las modificaciones de parámetros normativos no alteran planillas de períodos cerrados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-010] [ ] [F17-Task04] Sustituir el cálculo simplificado del ISR por un motor de retención progresiva y anualizada
- **Origen del Hallazgo:** `AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md` / Sección C (C.1), Sección E (Brecha E.3) y Sección G (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Cumplimiento tributario con el SAR, retención progresiva y prevención de multas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`calculatePayrollPeriod`)
  - `PoliticasFiscales`
  - `configureFiscalPolicy`
  - `getFiscalPolicies`
- **Dependencias Expuestas:** `PoliticasFiscales`, `PlanillasNomenclatura`, `F17-Task07`, `F17-Task08`
- **Descripción del Alcance:**
  El cálculo actual aplica un 15% fijo sobre el excedente de L 20,000.00 (`salarioBase > 20000 ? (salarioBase - 20000) * 0.15 : 0`), lo cual viola la legislación del Impuesto Sobre la Renta de Honduras (Art. 22). No reproduce el cálculo progresivo anualizado ni contempla deducciones médicas de ley, tramos gravables progresivos, exenciones ni ajustes fiscales.
  Requerimientos Funcionales Detallados:
  1. Motor de retención progresiva anualizada:
     - Implementar el cálculo de retención en la fuente del ISR basado en los tramos oficiales y parámetros fiscales vigentes para cada ejercicio fiscal (ej. escala progresiva del SAR: tramo exento, 15%, 20%, 25%).
     - Proyectar los ingresos gravables anuales del empleado considerando los meses restantes del año fiscal.
     - Deducir los gastos médicos de ley que correspondan (deducción automática legalmente autorizada) y aportaciones a la seguridad social deducibles.
     - Determinar el impuesto anual proyectado aplicando las alícuotas correspondientes a cada tramo gravable progresivo.
     - Deducir las retenciones ya efectuadas en meses anteriores del ejercicio y dividir el saldo entre los meses restantes del año.
  2. Tratamiento de incidencias y cambios salariales:
     - Diferenciar conceptos gravables (sueldos, horas extras, comisiones) de no gravables (13º y 14º mes hasta los topes legales de exención).
     - Recalcular la proyección ante aumentos salariales, bonificaciones extraordinarias o ingresos a mitad de año fiscal.
     - Conservar el detalle de la base gravable proyectada, tramo aplicado, impuesto anual estimado y retención mensual del período.
     - Mantener las tablas fiscales parametrizadas por ejercicio fiscal y fecha de vigencia en `PoliticasFiscales` sin modificar código duro.
- **Criterios de Aceptación:**
  - Se valida el cálculo exacto de ingresos anuales ubicados en cada uno de los tramos de la tabla progresiva vigente del SAR.
  - No se aplica un porcentaje único plano sobre toda la base imponible cuando corresponda tarifa progresiva.
  - Se aplica correctamente el tratamiento de deducciones personales acreditables conforme a ley.
  - Al registrar un aumento salarial a mitad del ejercicio, el sistema recalcula la proyección y ajusta la retención mensual proporcionalmente.
  - Un empleado que ingresa a mitad del año fiscal recibe una proyección basada en los meses efectivos a laborar.
  - Los resultados se contrastan y coinciden con cálculos independientes basados en los parámetros oficiales del ejercicio del SAR.
  - La retención de un período no sobrescribe las retenciones históricas de meses anteriores.
  - La actualización de la tabla tributaria para un nuevo año fiscal no altera los cálculos de planillas cerradas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-011] [ ] [F17-Task05] Crear el cálculo y procesamiento independiente del décimo tercer y décimo cuarto mes
- **Origen del Hallazgo:** `AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md` / Sección C (C.1), Sección E (Brecha E.4) y Sección G (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Beneficios sociales obligatorios en Honduras: Aguinaldo y Décimo Cuarto Mes Decreto 135-94)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `PlanillasNomenclatura`
  - `ContratosLaborales`
  - `ExpedientesLaborales`
  - `BoletasPago`
  - `AsientosContables`
- **Dependencias Expuestas:** `ContratosLaborales`, `PlanillasNomenclatura`, `BoletasPago`, `AsientosContables`, `F17-Task01`, `F17-Task03`
- **Descripción del Alcance:**
  No existe un motor para calcular y procesar las remuneraciones extraordinarias del Décimo Tercer Mes (Aguinaldo, pagadero en diciembre) y Décimo Cuarto Mes de Compensación Social (pagadero en junio conforme al Decreto 135-94). La plataforma no permite gestionar sus períodos de acumulación, proporcionalidad por tiempo laborado, anticipos ni su liquidación al cese laboral.
  Requerimientos Funcionales Detallados:
  1. Motor de remuneraciones extraordinarias independientes:
     - Incorporar el Décimo Tercer y Décimo Cuarto Mes como procesos de planilla extraordinaria diferenciados de la nómina ordinaria mensual.
     - Administrar por separado los períodos legales de acumulación: 13º mes (1 de diciembre al 30 de noviembre) y 14º mes (1 de julio al 30 de junio).
     - Calcular el valor completo (un mes de salario ordinario devengado) cuando se cumpla el período de 12 meses completos.
     - Calcular el valor proporcional matemático en días/meses cuando el empleado tenga menor tiempo de servicio en el período de cómputo.
  2. Salarios base, anticipos y retenciones:
     - Utilizar el promedio de salarios ordinarios devengados o el salario vigente conforme a la normativa y jurisprudencia aplicable.
     - Registrar anticipos previamente otorgados sobre estos beneficios y deducirlos del saldo neto a pagar para evitar duplicaciones.
     - Aplicar la exención tributaria y de seguridad social correspondiente a estos beneficios conforme a las leyes de Honduras.
     - Calcular el beneficio proporcional correspondiente en caso de terminación laboral (finiquito).
  3. Cierre, boletas y contabilidad:
     - Generar planillas extraordinarias independientes con su propio ciclo de aprobación, cierre y boleta de pago en PDF.
     - Registrar los asientos contables automáticos en cuentas diferenciadas de pasivo y gasto.
     - Conservar el historial inmutable de cada beneficio para impedir pagos duplicados.
- **Criterios de Aceptación:**
  - Se calcula el beneficio completo para empleados con el período de acumulación completo.
  - Se calcula el beneficio proporcional exacto para colaboradores con ingresos recientes o períodos fraccionados.
  - Los anticipos otorgados previamente se descuentan del total del beneficio sin errores de saldo.
  - Al procesar una desvinculación laboral se liquida el proporcional de 13º y 14º mes devengado a la fecha de salida.
  - Un beneficio extraordinario ya pagado y cerrado no puede volver a incluirse en otra planilla.
  - Cada beneficio genera su boleta de pago individual y su asiento contable específico.
  - Las reglas y períodos históricos se conservan sin alteración tras actualizar parámetros legales futuros.
- **Estado:** [ ] Pendiente

---

## TAREAS DE ALTA PRIORIDAD (P1 - AMORTIZACIÓN DE PRÉSTAMOS, CATÁLOGO DE CONCEPTOS, DISPERSIÓN ACH Y LOTES)

---
---
### [TASK-012] [ ] [F18-Task01] Corregir el control de recepciones parciales y entregas escalonadas
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección E (Brecha E.1) y Sección G (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Integridad en recepción física de compras, control de inventario y prevención de pérdidas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`recordPurchaseReceipt`)
  - `OrdenesCompra`
  - `RecepcionesCompra`
  - `InventariosKardex`
- **Dependencias Expuestas:** `OrdenesCompra`, `RecepcionesCompra`, `InventariosKardex`, `recordInventoryMovement`
- **Descripción del Alcance:**
  Actualmente, `recordPurchaseReceipt` cambia incondicionalmente el estado de la orden a `RecibidaTotal` después de registrar la primera recepción, sin comprobar si se recibió la totalidad de las cantidades autorizadas (`ordSheet.getRange(oIdx + 1, 10).setValue("RecibidaTotal");`). Esto impide registrar entregas posteriores y provoca que desaparezcan del seguimiento las cantidades pendientes de recibir.
  Requerimientos Funcionales Detallados:
  1. Recepciones múltiples y cálculo acumulado:
     - Permitir registrar varias recepciones asociadas a una misma orden de compra.
     - Mantener el detalle de las cantidades solicitadas, recibidas, rechazadas, devueltas y pendientes por cada partida.
     - Calcular las cantidades acumuladas recibidas considerando todas las recepciones válidas registradas para la orden.
     - Determinar el estado de recepción de cada partida individual y de la orden completa.
     - Admitir entregas parciales de diferentes artículos en fechas distintas.
     - Registrar cada recepción como un documento independiente en `RecepcionesCompra`, con identificador único (`REC-CMP-...`), fecha, responsable, observaciones y documentos adjuntos.
  2. Gestión de incidencias físicas y devoluciones:
     - Permitir registrar productos faltantes, sobrantes, dañados, incorrectos o rechazados sin contabilizarlos como unidades conformes.
     - Permitir registrar devoluciones posteriores a una recepción, conservando el historial y ajustando las existencias disponibles en `InventariosKardex`.
     - Mantener las cantidades pendientes abiertas aunque la orden tenga varias recepciones previas.
     - Evitar que una recepción repetida por doble clic, reintento o interrupción de conexión incremente dos veces las existencias físicas.
