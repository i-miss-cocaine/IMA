  - [ ] Detecta identificadores duplicados dentro del archivo y contra la base institucional.
  - [ ] Detecta calificaciones fuera de la escala correspondiente (0-100 o escala de origen).
  - [ ] Detecta asignaturas incompatibles con el grado o ciclo.
  - [ ] Detecta matrículas, pagos y documentos con referencias inexistentes.
  - [ ] Diferencia errores bloqueantes de advertencias.
  - [ ] Permite consultar y exportar el detalle completo de incidencias en CSV/Excel.
  - [ ] Una fila inválida no se incorpora silenciosamente a los registros definitivos.
  - [ ] Las reglas pueden aplicarse a distintas fuentes sin duplicar código.
- **Estado:** [ ] Pendiente

---
---
### [TASK-070] [F29-Task04] [P0] Área de Preparación de Datos (Staging) y Aislamiento de Importaciones
- **Orden de Ejecución:** 4
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`stageIncomingDataBatch`, `commitStagedBatch`, `discardStagedBatch`)
  - Hoja: `StagingMigracionRegistros`, `StagingMigracionLotes`
- **Subcapacidades Relacionadas:** F29-02, F29-04, F29-11.
- **Estado de Partida:** Defectuosa.
- **Dependencias Principales:** [F29-Task02], [F29-Task03].
- **Problema Detectado y Riesgos:**
  La recepción y procesamiento actual trabajan directamente con los datos recibidos en memoria o impactando hojas de producción, sin un área de preparación aislada. Esto genera riesgos graves de escrituras parciales ante caídas de conexión y dificulta revisar o corregir los datos antes de su confirmación definitiva.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructura independiente de Staging:*
     - Almacenar temporalmente los registros recibidos asignando un `ejecucionId` único (`MIG-STAGE-xxx`).
     - Registrar metadatos: fuente origen, archivo recibido, usuario responsable, fecha recepción, tipo entidad, perfil mapeo, versión reglas, estado validación (`PENDIENTE`, `VALIDADO_CON_ERRORES`, `LISTO_PARA_APROBACION`, `CONFIRMADO`, `DESCARTADO`).
  2. *Aislamiento absoluto respecto a producción:*
     - Mantener los registros preparados en tablas de staging separadas; una importación fallida o pendiente no toca tablas institucionales definitivas.
  3. *Operaciones sobre el área de preparación:*
     - Consultar, revisar, corregir y descartar lotes completos antes de confirmar.
     - Permitir reanudar importaciones interrumpidas sin duplicar registros confirmados.
     - Cancelar ejecuciones limpiamente sin dejar residuos en producción.
     - Controles de acceso RBAC estrictos para consultar o aprobar datos en staging.
- **Criterios de Aceptación:**
  - [ ] Una importación recibida en staging no altera registros institucionales antes de su confirmación.
  - [ ] Es posible auditar el conjunto completo de registros preparados en la hoja de staging.
  - [ ] Una ejecución interrumpida puede reanudarse sin duplicar registros.
  - [ ] Una ejecución cancelada no deja modificaciones parciales en producción.
  - [ ] Las importaciones de diferentes usuarios o fuentes permanecen aisladas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-071] [F29-Task05] [P0] Protección de Historiales Académicos y Conservación de Calificaciones Históricas
- **Orden de Ejecución:** 5
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`calculateUnifiedAcademicGrade`, `generateStudentReportCard`, `importHistoricGradesBatch`)
  - Hojas: `CalificacionesEstudiantes`, `RecuperacionesEstudiante`, `HistorialAcademicoMigrado`
- **Subcapacidades Relacionadas:** F29-04, F29-06, F29-12.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task03].
- **Problema Detectado y Riesgos:**
  Las calificaciones históricas pueden importarse desde estructuras diferentes a las utilizadas actualmente (semestres, trimestres, notas finales anuales sin desglose). Si posteriormente se ejecutan los motores vigentes de cálculo académico, las notas podrían recalcularse con ponderaciones o reglas de 2024 que no corresponden al ciclo en que fueron generadas, alterando promedios y estados de aprobación pasados.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Marcado de procedencia histórica e inalterabilidad:*
     - Incorporar bandera obligatoria `esRegistroHistoricoMigrado: true`, `esquemaEvaluativoOrigen: string`, `formulaEquivalencia: string`.
  2. *Protección en motores de cálculo:*
     - Modificar `calculateUnifiedAcademicGrade` y `generateStudentReportCard` para que los registros con `esRegistroHistoricoMigrado === true` no sufran recálculo automático ni re-ponderación.
     - Conservar y desplegar la nota final original, promedios y estados de aprobación históricos (`Aprobado`, `Reprobado`, `Recuperación`).
  3. *Advisión de estructuras de evaluación heterogéneas:*
     - Permitir importar notas organizadas por semestres, trimestres, unidades o consolidadas anuales en `HistorialAcademicoMigrado`.
     - Conservar calificaciones finales cuando no exista desglose de parciales.
     - Prohibición de conversión automática de escalas sin regla explícita aprobada.
  4. *Protocolo de rectificaciones excepcionales:*
     - Exigir procedimiento autorizado para rectificaciones de notas históricas, registrando valor previo, nuevo valor, usuario autorizador y justificante formal.
- **Criterios de Aceptación:**
  - [ ] Una nota histórica migrada no cambia al modificar las ponderaciones del ciclo actual.
  - [ ] Se importan historiales semestrales y estructuras diferentes a las 4 parciales vigentes.
  - [ ] Los boletines reproducen exactamente los resultados y promedios históricos originales.
  - [ ] Las escalas diferentes se conservan o convierten únicamente mediante reglas explícitas aprobadas.
  - [ ] Las rectificaciones históricas quedan registradas y auditables.
- **Estado:** [ ] Pendiente

---
---
### [TASK-072] [F29-Task06] [P0] Modelo de Corte Contable y Migración de Saldos Iniciales sin Duplicación
- **Orden de Ejecución:** 6
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importFinancialInitialBalances`, `getStudentAccountStatement`, `reconcileInconsistentDataAndOperations`)
  - Hojas: `SaldosInicialesCorte`, `EstadoCuentaEstudiantes`, `PagosAbonos`
- **Subcapacidades Relacionadas:** F29-04, F29-07, F29-12.
- **Estado de Partida:** Defectuosa.
- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task03].
- **Problema Detectado y Riesgos:**
  La plataforma no diferencia formalmente los saldos iniciales provenientes de un corte contable de las obligaciones históricas que los originaron. Si se importan facturas pendientes y un saldo inicial que ya las representa, el sistema duplica la deuda exigible a las familias (ej. un saldo de L 5,000 se convierte en L 10,000), provocando reclamos y distorsión en los estados financieros.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Entidad formal `SaldosInicialesCorte`:*
     - Columnas: `[saldoCorteId, estudianteId, responsableId, fechaHoraCorte, cuentaContable, concepto, montoDeudor, montoAcreedor, moneda, documentoSoporteRef, usuarioResponsable, estadoAprobacion, conciliadoConMayor]`
  2. *Diferenciación conceptual y política de corte:*
     - Diferenciar estrictamente:
       a) Movimientos históricos importados para consulta archivada.
       b) Obligaciones pendientes reconocidas al momento del corte (`SaldosInicialesCorte`).
       c) Movimientos financieros nuevos generados tras el corte.
     - **Opción Configurable en Plataforma (Política Financiera de Migración):**
       - Modo A (Corte Limpio): El estado de cuenta operativo arranca con el saldo inicial de corte; facturas previas se marcan como `HISTORICO_CERRADO` y no suman pasivo.
       - Modo B (Reconstrucción Completa): Se importan todas las transacciones históricas desde el origen y se calcula el saldo sin generar fila en saldos de corte.
     - Prohibición estricta de computar simultáneamente el saldo consolidado y las facturas históricas abiertas.
  3. *Conciliación con balance contable:*
     - La suma de saldos de corte debe alcanzar una diferencia de L 0.00 respecto a la cuenta de Cuentas por Cobrar del balance de apertura.
  4. *Tratamiento de nómina y obligaciones laborales:*
     - Importar saldos históricos de salarios, deducciones y prestaciones sin generar pagos operativos nuevos.
- **Criterios de Aceptación:**
  - [ ] Un saldo pendiente de L 5,000 no se convierte en L 10,000 al importar también facturas históricas.
  - [ ] Los documentos históricos pueden consultarse sin alterar el saldo operativo vigente.
  - [ ] Los saldos iniciales se aplican una sola vez por cuenta y estudiante.
  - [ ] Los estados de cuenta distinguen claramente movimientos anteriores y posteriores al corte.
  - [ ] La conciliación de saldos iniciales alcanza diferencia de L 0.00 con la contabilidad oficial.
- **Estado:** [ ] Pendiente

---
---
### [TASK-073] [F29-Task08] [P0] Migración Segura de Usuarios, Roles y Flujo de Activación Masiva de Cuentas
- **Orden de Ejecución:** 8
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`createMigratedUserAccountsBatch`, `generateAccountActivationToken`, `activateMigratedAccount`)
  - `js/auth.js`, plantillas de notificación institucional (`MailApp`)
  - Hoja: `Usuarios`, `RolesPermisos`
- **Subcapacidades Relacionadas:** F29-09, F29-21.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task25].
- **Problema Detectado y Riesgos:**
  Las cuentas migradas necesitan activación inicial segura. Las contraseñas de sistemas anteriores no deben trasladarse en texto plano ni deben asignarse contraseñas genéricas compartidas para toda la institución, lo cual expondría las cuentas a secuestro o acceso no autorizado.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Importación segura de cuentas:*
     - Importar usuarios, roles, perfiles y estados sin almacenar contraseñas en texto plano.
     - Asignar estado inicial: `estadoCuenta: 'PendienteActivacion'`.
     - Evitar duplicación reconociendo usuarios existentes a través de `CorrespondenciaIdentificadores`.
  2. *Tokens criptográficos de activación:*
     - Generar tokens de un solo uso con vencimiento configurable (ej. 72 horas), vinculados a la cuenta.
     - Invalidar tokens al utilizarlos, expirar o revocarse.
  3. *Flujo de primer inicio de sesión y cambio obligatorio de clave:*
     - Exigir verificación de identidad y establecimiento de contraseña segura que cumpla las políticas institucionales.
     - Transición a estado `'Activa'` tras el establecimiento exitoso.
  4. *Asignación rigurosa de roles RBAC:*
     - Mapear permisos según el modelo de roles actual sin otorgar privilegios por equivalencias ambiguas.
     - Revisión obligatoria previa para cuentas con roles elevados (Administrador, Contabilidad, Dirección).
- **Criterios de Aceptación:**
  - [ ] Ninguna contraseña original se almacena ni transmite en texto plano.
  - [ ] Los tokens de activación no pueden reutilizarse y vencen según la política definida.
  - [ ] No se asignan contraseñas genéricas masivas.
  - [ ] Los usuarios existentes no se duplican.
  - [ ] Ninguna cuenta hereda privilegios superiores a su perfil autorizado.
- **Estado:** [ ] Pendiente

---
---
### [TASK-074] [F29-Task10] [P0] Modo de Simulación Integral (Dry-Run) sin Escrituras en Producción
- **Orden de Ejecución:** 10
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`executeMigrationPipeline`)
  - `backend/academic-service/Code.gs`
  - Hoja: `AuditoriaMigraciones`
  - `js/teacher.js`, `js/accounting.js` (selector de simulación en interfaz)
- **Subcapacidades Relacionadas:** F29-02, F29-04, F29-11.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task02], [F29-Task03], [F29-Task04].
- **Problema Detectado y Riesgos:**
  No existe un modo de simulación que ejecute el pipeline completo de recepción, mapeo, transformación, validación y conciliación sin modificar las tablas institucionales definitivas, obligando a realizar pruebas que ensucian la base de datos de producción.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Parámetro global `dryRun: true`:*
     - Ejecutar el 100% de las transformaciones y validaciones sobre los datos en staging.
     - Simular correspondencias de identificadores, relaciones académicas, consecuencias financieras y cálculo de saldos.
  2. *Garantía de inmutabilidad en producción:*
     - Asegurar que la simulación no modifique hojas definitivas, calificaciones, saldos ni usuarios.
  3. *Informe pre-migración y comparabilidad:*
     - Generar matriz detallada: registros nuevos, actualizaciones, duplicados, conflictos y rechazos.
     - Permitir comparar diferentes configuraciones de mapeo sobre el mismo archivo.
     - La confirmación definitiva posterior debe utilizar exactamente el mismo conjunto de datos y versión de reglas validadas en la simulación; cualquier cambio en el archivo invalida la aprobación anterior.
- **Criterios de Aceptación:**
  - [ ] Una simulación completa no inserta ni modifica una sola fila en tablas de producción.
  - [ ] El informe de simulación detalla registros aceptados, rechazados, actualizaciones y conflictos.
  - [ ] La confirmación real solo se habilita tras una simulación exitosa sin errores bloqueantes.
  - [ ] Los resultados de la simulación son reproducibles con el mismo archivo y reglas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-075] [F29-Task13] [P0] Conciliación Integral Cuantitativa y Cualitativa entre Origen y Destino
- **Orden de Ejecución:** 13
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`executeComprehensiveMigrationReconciliation`, `generateReconciliationActPDF`)
  - `backend/academic-service/Code.gs`
  - Hoja: `ConciliacionesMigracion`
- **Subcapacidades Relacionadas:** F29-12, F29-19.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task05], [F29-Task06].
- **Problema Detectado y Riesgos:**
  Las funciones actuales concilian inconsistencias internas en Sheets, pero no comparan sistemáticamente los datos del archivo origen contra lo efectivamente insertado en destino, imposibilitando certificar la integridad de la migración ante directores y auditores.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Comparación cuantitativa y cualitativa:*
     - Comparar recuentos: filas originales, válidas, rechazadas, insertadas, actualizadas y omitidas.
     - Comparar sumatorias monetarias (débitos, créditos, saldos, cobros) por estudiante, responsable y cuenta.
     - Comparar promedios de calificaciones y recuentos de matrículas, asignaturas y documentos.
     - Detectar registros presentes en origen y ausentes en destino, y viceversa.
  2. *Clasificación de discrepancias y tolerancias:*
     - Diferenciar discrepancias explicadas de discrepancias no resueltas.
     - Exigir coincidencia matemática exacta (diferencia L 0.00 en saldos iniciales y 0% error en notas).
  3. *Acta formal de conciliación en PDF:*
     - Emitir acta descargable con resumen cuantitativo, lista de diferencias justificadas y firmas digitales de responsables.
- **Criterios de Aceptación:**
  - [ ] Los totales de origen y destino pueden compararse por entidad y categoría.
  - [ ] Las diferencias se desglosan hasta el nivel del registro individual afectado.
  - [ ] No se declara conciliada una migración con diferencias críticas sin resolver.
  - [ ] Se emite un acta descargable auditable y reproducible.
- **Estado:** [ ] Pendiente

---
---
### [TASK-076] [F29-Task14] [P0] Pruebas Automáticas de Integridad y Funcionamiento Posterior a la Migración (Smoke Tests)
- **Orden de Ejecución:** 14
- **Prioridad:** P0 (Crítica)
