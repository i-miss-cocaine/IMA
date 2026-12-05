# Plan Maestro IMA — Ciclo 4, parte activa 024
**Tarea matriz:** C4-003 — deduplicación semántica y reconciliación global.  
**Fecha:** 2026-12-05 · **Norma única:** `Normas_Desarollo.md` 1.11.  
**Estado:** dos tareas canónicas provisionales y una tarea relacionada independiente; revalidación Ciclo 4 pendiente.

## Decisión de identidad y relaciones
- TASK-007 y F17-TASK01 describen el mismo entregable de salario contractual dinámico; se conserva TASK-007 y F17-TASK01 queda como alias.
- TASK-008 y F17-TASK02 describen el mismo entregable de integración de novedades aprobadas; se conserva TASK-008 y F17-TASK02 queda como alias. La discrepancia de recargos señalada por auditoría permanece abierta.
- F17-TASK06 y TASK-174 describen el mismo entregable de amortización mensual de préstamos/anticipos; se conserva TASK-174 como ID canónico provisional y F17-TASK06 como alias. TASK-174 no se fusiona con TASK-011: TASK-011 trata anticipos específicos de 13º/14º mes, mientras TASK-174 trata cuotas ordinarias mensuales. Relación: RELATED_TO TASK-011.

| ID canónico provisional | Alias | Relación | Plan Maestro histórico |
|---|---|---|---|
| TASK-007 | F17-TASK01 | Mismo entregable, ampliado por AUD-NG-019 | Parte 012 / parte 013 |
| TASK-008 | F17-TASK02 | Mismo entregable, ampliado por AUD-NG-020 y discrepancia de recargos | Parte 012 / parte 004; referencias de seguimiento en partes 027 y 029 |
| TASK-174 | F17-TASK06 | Mismo entregable; TASK-174 es la ficha canónica ampliada | Partes 013 y 017; avance histórico C1.703 en parte 057 |

**Fuentes:** `pendientes/Contabilidad/Pendientes_legacy/Parte_004.md` (TASK-007/008, blob `46930e3d466cc145c83bc508863d471079529061`); `pendientes/Dirección/Pendientes_legacy/Parte_001.md` (F17-TASK01/02, blob `a8a6f1677a22b872c195745a3c1a151a8c092b1c`); `pendientes/Contabilidad/Pendientes_legacy/Parte_014.md` (TASK-174, blob `88ffde5492a3227fe76d6499efa3461117a99bfe`) y continuación en `Parte_015.md` (blob `57f01a7dfdc2097535725227ccec9d1d32a49a0c`); `pendientes/Dirección/Pendientes_legacy/Parte_010.md` (F17-TASK06, blob `26a52168e9914bed84a3e6f90d8455a14632121f`). Las claves se cotejaron contra las 71 partes históricas del Plan Maestro.

---

## TASK-007 — Salario base dinámico según contrato vigente
**ID canónico provisional:** TASK-007 · **Alias:** F17-TASK01  
**Área/módulo:** Nómina / Contratos laborales  
**Prioridad:** P0 · **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN  
**Componentes:** `backend/accounting-service/Code.gs` (`calculatePayrollPeriod`), `ContratosLaborales`, `ExpedientesLaborales`, `PlanillasNomenclatura`, `BoletasPago`, `IncidenciasNomina`.

### Requisitos consolidados
1. Consultar contrato por `expedienteId` y seleccionar el contrato cuya vigencia cubra el período de planilla.
2. Obtener salario base, jornada, modalidad de pago y condiciones económicas del contrato real; no usar constantes ni valores predeterminados (incluido L 22,000).
3. Admitir varios empleados con salarios diferentes.
4. Calcular proporcionalmente altas, bajas y cambios de salario dentro del período, ponderando cada intervalo contractual; mantener condiciones históricas separadas de las vigentes.
5. Detectar contratos vencidos, futuros, suspendidos, incompletos o superpuestos; contratos ausentes, ambiguos o inválidos generan incidencia y bloquean cálculo silenciosamente incorrecto.
6. Resolver contratos sucesivos no superpuestos dentro del mismo período sin excluir erróneamente al empleado.
7. Conservar snapshot de salario/condiciones usados para que cambios posteriores no alteren planillas calculadas o cerradas; rectificación requiere flujo controlado.

### Criterios de aceptación
- Tres empleados con salarios contractuales distintos reciben cálculos individualizados.
- Altas/bajas y cambios intermedios producen prorrateo exacto por días/intervalos.
- Ausencia, superposición o ambigüedad contractual genera incidencia y no asigna salario arbitrario.
- Contratos sucesivos no superpuestos se procesan correctamente.
- Cambios contractuales posteriores no alteran planillas históricas calculadas/cerradas.

### Trazabilidad y evidencia
F17-TASK01 agrega AUD-NG-019: contratos sucesivos no superpuestos dentro de un período podían excluir al empleado; la ampliación exige resolverlo sin duplicar la implementación dinámica inicial. Evidencia de cierre para AUD-NG-019: pendiente. No se hereda el estado histórico de TASK-007.

---

## TASK-008 — Integración automática de novedades aprobadas en nómina
**ID canónico provisional:** TASK-008 · **Alias:** F17-TASK02  
**Área/módulo:** Nómina / Asistencia / Horas extras / Incapacidades  
**Prioridad:** P0 · **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN  
**Componentes:** `backend/accounting-service/Code.gs` (`calculatePayrollPeriod`, `calculateOvertime`, `reviewOvertimeRequest`), `AprobacionHorasExtras`, `DeduccionesAsistencia`, `SolicitudesVacaciones`, `IncapacidadesMedicas`, `PlanillasNomenclatura`.

### Requisitos consolidados
1. Consultar novedades por empleado y rango de fechas; incorporar únicamente novedades formalmente aprobadas y no procesadas previamente.
2. Diferenciar horas extras, tardanzas, ausencias injustificadas, permisos remunerados, permisos sin goce, incapacidades médicas y bonificaciones autorizadas.
3. Conservar `origenRefId`, `planillaId` y estado de procesamiento; marcar `ProcesadaEnNomina` una sola vez y distinguir pendientes, aprobadas, rechazadas, anuladas y procesadas.
4. Identificar novedades registradas después del cálculo que correspondan al período; no alterar silenciosamente planillas aprobadas/cerradas: exigir ajuste o recálculo controlado.
5. Presentar incidencias por registros incompletos, duplicados, contradictorios o pendientes de autorización; no agrupar ingresos/deducciones heterogéneos en campos genéricos.
6. Incorporar horas extras aprobadas con recargos legales diferenciados por tipo de jornada; deducir ausencias y permisos sin goce según horas/días reales y política aplicable.
7. Procesar incapacidades aceptadas por IHSS con su tratamiento remunerativo/subsidio legal, sin tratarlas como ausencias injustificadas ni marcarlas procesadas sin cálculo.
8. Mantener idempotencia por novedad/planilla para que un recálculo no duplique ingresos ni deducciones.

### Criterios de aceptación
- Horas extras aprobadas se incorporan una sola vez; el cálculo de recargos corresponde a la categoría legal vigente.
- Tardanzas/ausencias injustificadas se descuentan según horas/días y política configurada.
- Permisos sin goce se prorratean; permisos remunerados/vacaciones no generan descuentos indebidos.
- Incapacidad IHSS aceptada genera subsidio/tratamiento correcto y trazable.
- Novedades rechazadas/pendientes no afectan importes; origen rastreable.
- Reprocesar no duplica; modificaciones posteriores requieren rectificación controlada.

### Conflicto de recargos pendiente
F17-TASK02 indica recargos diferenciados 25%, 50% y 75% según jornada, y su reconciliación reporta que TASK-008 describía un factor estándar 1.25. El bloque TASK-008 recuperado en la fuente actual no contiene ese factor literal; por ello la discrepancia queda registrada como **reportada pero pendiente de corroboración de origen**. No seleccionar tasas ni factores hasta verificar el texto original y la norma laboral aplicable. No se debe reducir una categoría de recargo a una tasa plana sin sustento.

### Trazabilidad y evidencia
F17-TASK02 agrega AUD-NG-020: incapacidades aprobadas podían marcarse procesadas sin cálculo de subsidio ni tratamiento remunerativo. AUD-NG-020 y la cobertura completa de recargos/incapacidades siguen pendientes de evidencia de cierre. No se hereda el estado histórico de TASK-008.

---

## TASK-174 — Amortización mensual de anticipos y préstamos
**ID canónico provisional:** TASK-174 · **Alias:** F17-TASK06  
**Área/módulo:** Contabilidad / Nómina / Cuentas por cobrar a empleados  
**Prioridad:** P1 · **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN  
**Componentes:** `backend/accounting-service/Code.gs`, `requestEmployeeLoanAdvance`, `approveEmployeeLoanAdvance`, `getLoanAmortizationSchedule`, `calculatePayrollPeriod`, `updatePayrollPeriodStatus`, `AnticiposPrestamosEmpleado`, `PlanillasNomenclatura`.

### Requisitos consolidados
1. Recuperar obligaciones aprobadas/vigentes por empleado e identificar la cuota correspondiente al período de nómina.
2. Incorporar la cuota automáticamente en `otrasDeducciones`, sin captura manual.
3. Distinguir anticipos salariales recuperables en una cuota de préstamos institucionales amortizables en N cuotas.
4. El descuento no puede exceder `SaldoPendiente` ni producir salario neto negativo.
5. Actualizar saldo y cuotas pagadas únicamente cuando la planilla esté `Cerrada` o `Aprobada`; un cálculo `Calculada` no reduce saldo.
6. Anulación/reversión debe restituir saldo o registrar reverso compensatorio auditable.
7. Evitar dos descuentos del mismo préstamo en el mismo período; reintentos/recalculados son idempotentes.
8. Permitir suspensión, renegociación o liquidación anticipada con autorización documentada.
9. Distinguir préstamos ordinarios y anticipos específicos de 13º/14º mes. Estos últimos se coordinan con TASK-011; no duplicar la deducción ni fusionar los ciclos.
10. Dependencias: `AnticiposPrestamosEmpleado`, `PlanillasNomenclatura`, F17-TASK02 (alias de TASK-008), F17-Task07; mantener la procedencia original.

### Criterios de aceptación
- Cuota aprobada se incorpora automáticamente a nómina.
- El saldo permanece intacto en estado preliminar `Calculada`.
- Al cierre, saldo disminuye exactamente por la cuota y actualiza cuotas restantes.
- La última cuota deja saldo 0.00 y estado `Liquidado`.
- Reintentar/recalcular no duplica descuentos.
- Anular planilla restituye saldo con auditoría inmutable.
- Cuotas aprobadas/vigentes se aplican una vez por planilla; el recibo refleja la deducción.

### Evidencia histórica del alias F17-TASK06
La fuente F17-TASK06 declara pendiente el cierre; la evidencia de anticipos de 13º/14º no demuestra amortización mensual general. El Plan Maestro histórico registra C1.703 para TASK-174 como implementación y contratos CI completados, con pruebas de entorno beta pendientes. Ese cierre histórico no acredita el alcance ampliado de F17-TASK06 ni cierra Ciclo 4; revalidar atomicidad, idempotencia, anulación, límites de saldo y autorización.

## Restricciones de consolidación
- F17-TASK01 y F17-TASK02 se conservan como aliases históricos de TASK-007 y TASK-008.
- F17-TASK06 se conserva como alias de TASK-174; TASK-174 mantiene relación RELATED_TO TASK-011 por la coordinación de anticipos extraordinarios, sin fusionar ambos ciclos.
- Las tres fichas permanecen pendientes de revalidación Ciclo 4. No se eliminaron fuentes ni se heredaron cierres históricos.
- Los parámetros y recargos legales requieren verificación oficial vigente.
- No se modificó código en esta consolidación documental.
