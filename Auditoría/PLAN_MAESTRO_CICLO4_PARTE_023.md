# Plan Maestro IMA — Ciclo 4, parte activa 023
**Tarea matriz:** C4-003 — deduplicación semántica y reconciliación global.  
**Fecha:** 2026-12-05 · **Norma única:** `Normas_Desarollo.md` 1.11.  
**Estado:** tres grupos consolidados provisionalmente; revalidación funcional/fiscal Ciclo 4 pendiente.

## Decisión de identidad
Los registros F17-TASK03/04/05 describen los mismos entregables que TASK-009/010/011, respectivamente, y agregan requisitos derivados de auditoría. Se conserva como canónico el ID TASK existente y se registra el ID F17 como alias histórico. Los hallazgos de auditoría asociados se conservan como ampliaciones de requisitos, no como tareas paralelas. No se heredan cierres históricos.

| ID canónico provisional | Alias | Relación | Plan Maestro histórico |
|---|---|---|---|
| TASK-009 | F17-TASK03 | Mismo cálculo de aportaciones patronales; F17 amplía parámetros legales/versionado y evidencia contable | Parte 012 |
| TASK-010 | F17-TASK04 | Mismo motor ISR progresivo/anualizado; F17 amplía proyección y deducciones | Parte 012 |
| TASK-011 | F17-TASK05 | Mismo procesamiento de 13º/14º mes; F17 amplía intervalos contractuales, boleta real y controles de fallback | Parte 023 |

**Fuentes:** `pendientes/Contabilidad/Pendientes_legacy/Parte_004.md` (TASK-009, blob `46930e3d466cc145c83bc508863d471079529061`); `Parte_005.md` (TASK-010/011, blob `429e41e2154f9ee1d3d6e1281cd1d407c5754a30`); `Parte_001.md` (F17-TASK03/04/05, blob `8aaaf9051a0066d92513032a8ca1e8c0441150f1`). Las claves se cotejaron con las 71 partes históricas del Plan Maestro: TASK-009/010 y F17-TASK03/04 aparecen en parte 012; TASK-011 y F17-TASK05 aparecen en parte 023. No se encontraron estas seis claves en las demás partes.

---

## TASK-009 — Aportaciones patronales y separación de costos institucionales
**ID canónico provisional:** TASK-009 · **Alias:** F17-TASK03  
**Área/módulo:** Contabilidad / Nómina / Costos laborales  
**Prioridad:** P0 · **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN  
**Componentes:** `backend/accounting-service/Code.gs`, `calculatePayrollPeriod`, `updatePayrollPeriodStatus`, `getPayrollPeriodSummary`, `PoliticasFiscales`, `PlanillasNomenclatura`, `AsientosContables`, `recordAccountingJournalEntry`.

### Requisitos consolidados
1. Separar aportaciones obreras de aportaciones patronales y mantener separados salario bruto, deducciones del empleado, salario neto, aportaciones patronales, costo laboral total y pasivos pendientes.
2. Calcular IHSS patronal (Salud y Maternidad + IVM), RAP patronal e INFOP sobre sus bases legales específicas; no asumir que todas las contribuciones comparten base, techo o exclusiones.
3. Parametrizar porcentajes, bases, techos, exclusiones, condiciones y vigencias por ejercicio/período en `PoliticasFiscales`; versionar los parámetros aplicados y conservarlos en planillas históricas.
4. No deducir aportaciones patronales del salario neto del trabajador.
5. Integrar gasto y pasivo patronal al asiento de nómina, con cuentas diferenciadas, partida doble balanceada y detalle por empleado, departamento y período.
6. Reflejar costo laboral institucional y desglose de obligaciones patronales en reportes y resúmenes.
7. Evitar duplicar aportaciones al recalcular o reintentar; cambios normativos futuros no alteran períodos cerrados.
8. Los valores aproximados históricos citados por F17-TASK03 (IHSS patronal ~7.2%, RAP 1.5%, INFOP 1.0%) son referencias de origen, no constantes de código. Verificar porcentajes, bases y topes oficiales vigentes para el período antes de habilitarlos.

### Criterios de aceptación
- Aportaciones patronales independientes de deducciones obreras; salario neto no disminuye por su incorporación.
- Parámetros legales vigentes por período y versión aplicada conservada.
- Reportes separan salario, aportaciones patronales y deducciones obreras.
- Asiento automático balanceado: gasto patronal al Debe y pasivos por pagar al Haber.
- Reprocesamiento/reintento no duplica aportaciones.
- Modificar parámetros no altera planillas de períodos cerrados; auditoría reproduce el cálculo.

### Dependencias y trazabilidad
Dependencias: `PoliticasFiscales`, `PlanillasNomenclatura`, `AsientosContables`, `F17-Task07`, `F17-Task08`. F17-TASK03 agrega las funciones de consulta/resumen de nómina y referencias a AUD-NG-022/AUD-NG-141. Estado de cierre histórico: pendiente de versionado normativo, contabilización verificable y reconciliación de ambos hallazgos.

---

## TASK-010 — Motor de retención progresiva y anualizada del ISR
**ID canónico provisional:** TASK-010 · **Alias:** F17-TASK04  
**Área/módulo:** Contabilidad / Nómina / Impuestos  
**Prioridad:** P0 · **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN  
**Componentes:** `backend/accounting-service/Code.gs`, `calculatePayrollPeriod`, `configureFiscalPolicy`, `getFiscalPolicies`, `PoliticasFiscales`, `PlanillasNomenclatura`, historial de retenciones ISR.

### Requisitos consolidados
1. Sustituir el porcentaje fijo simplificado por cálculo progresivo anualizado usando tramos oficiales SAR y parámetros versionados por ejercicio fiscal.
2. Proyectar ingresos gravables del empleado considerando meses restantes, ingresos variables, horas extras, comisiones, bonificaciones y cambios salariales.
3. Aplicar deducciones médicas y de seguridad social legalmente permitidas; distinguir conceptos gravables y no gravables, incluidos 13º/14º mes dentro de exenciones y topes legales.
4. Consultar retenciones ISR ya efectuadas y calcular el saldo anual pendiente para distribuirlo entre los períodos restantes; un ingreso a mitad de año usa los meses efectivos.
5. Conservar para cada período base proyectada, tramo, impuesto anual estimado, deducciones, retenciones previas, retención del período y versión fiscal aplicada.
6. Parametrizar tablas, tramos, deducciones, umbrales y vigencias en `PoliticasFiscales`; no fijar permanentemente cifras ni fórmulas legales en código.
7. Actualizaciones de parámetros no alteran planillas cerradas; recalcular proyección ante cambios salariales sin sobrescribir retenciones históricas.

### Criterios de aceptación
- Cálculo exacto por cada tramo de la tabla SAR vigente; no aplicar tasa plana donde corresponde progresividad.
- Deducciones personales acreditables conforme a ley.
- Aumento salarial o ingreso a mitad de ejercicio recalcula proyección y retención proporcionalmente.
- Retenciones previas se descuentan y no se sobrescriben.
- Resultados coinciden con cálculos independientes basados en parámetros oficiales del ejercicio.
- La versión fiscal usada queda asociada a cada planilla; cambios futuros no alteran períodos cerrados.

### Dependencias y trazabilidad
Dependencias: `PoliticasFiscales`, `PlanillasNomenclatura`, `F17-Task07`, `F17-Task08`. F17-TASK04 agrega la deducción médica histórica de L 40,000 y ejemplos de tramos exento/15%/20%/25%; son valores de referencia del registro original y deben verificarse contra publicación SAR aplicable, no codificarse sin vigencia. AUD-NG-021 identifica falta de proyección según meses restantes y descuento de retenciones previas; AUD-NG-141 advierte parámetros fiscales desactualizados. Cierre histórico pendiente de resolver estos hallazgos.

---

## TASK-011 — Procesamiento independiente del décimo tercer y décimo cuarto mes
**ID canónico provisional:** TASK-011 · **Alias:** F17-TASK05  
**Área/módulo:** Contabilidad / Nómina / Beneficios extraordinarios  
**Prioridad:** P0 · **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN  
**Componentes:** `backend/accounting-service/Code.gs`, `calculateExtraordinaryPayroll`, `updatePayrollPeriodStatus`, `generatePayrollReceiptPDF`, `ContratosLaborales`, `PlanillasNomenclatura`, `AnticiposPrestamosEmpleado`, `BoletasPago`, `AsientosContables`.

### Requisitos consolidados
1. Mantener procesos de nómina extraordinaria separados de la nómina ordinaria para 13º mes y 14º mes.
2. Administrar períodos legales de acumulación por beneficio: 13º mes (1 de diciembre–30 de noviembre) y 14º mes (1 de julio–30 de junio), sujetos a validación normativa vigente.
3. Calcular importe completo al cumplir 12 meses y proporcional matemático por días/meses cuando el tiempo de servicio sea menor.
4. Reconstruir salario ordinario/promedio conforme a norma y jurisprudencia, considerando contratos y cambios salariales vigentes en cada intervalo; no aplicar el contrato más reciente a todo el período.
5. Registrar anticipos y deducirlos una sola vez; calcular beneficios proporcionales al terminar la relación laboral.
6. Aplicar exenciones y retenciones conforme a la política fiscal vigente, sin reutilizar automáticamente reglas de la nómina ordinaria.
7. Generar planillas extraordinarias con aprobación/cierre independientes, boleta PDF individual real vinculada al `planillaId`, y asientos balanceados en cuentas diferenciadas de gasto/pasivo.
8. Conservar historial inmutable e impedir pagos duplicados.
9. Evitar que el ciclo genérico aplique aportaciones patronales ordinarias a filas extraordinarias cuando no corresponda.

### Criterios de aceptación
- Beneficio completo y proporcional calculados correctamente por período e intervalos contractuales.
- Anticipos deducidos una sola vez; finiquito liquida proporcionales devengados a la fecha de salida.
- Beneficio cerrado/pagado no se incluye de nuevo.
- Cada beneficio genera boleta PDF individual real y asiento contable específico balanceado.
- Aportaciones patronales ordinarias no se aplican por fallback indebido.
- Reglas y períodos históricos se conservan al actualizar parámetros legales futuros.

### Dependencias y trazabilidad
Dependencias: `ContratosLaborales`, `PlanillasNomenclatura`, `BoletasPago`, `AsientosContables`, `F17-Task01` y TASK-009 (origen F17-TASK03). F17-TASK05 agrega AUD-NG-028: selección del último contrato sin intervalos de vigencia, ausencia de boleta/archivo PDF real, asiento genérico y posible aplicación indebida de aportaciones patronales por fallback en `updatePayrollPeriodStatus`. Cierre histórico pendiente de todos esos defectos.

---

## Restricciones de consolidación
- F17-TASK03/04/05 se conservan como aliases históricos; no se borran de los backlogs ni de la historia Git.
- Las tres fichas permanecen PENDIENTE DE REVALIDACIÓN en Ciclo 4; no heredan cierres anteriores.
- Tasas, tramos, deducciones y períodos legales son versionados por vigencia y requieren validación oficial del ejercicio; los valores numéricos citados en fuentes históricas no son autorización para fijarlos.
- No se modificó código en esta consolidación documental.
