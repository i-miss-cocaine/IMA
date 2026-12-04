     - Tipo de entidad admitido: estudiante, responsable, empleado, usuario, curso, asignatura, matrícula, cuenta, documento u otra entidad admitida.
     - Restricción única compuesta: `(sistemaOrigen, tipoEntidad, idOriginalLegado, institucionId)`.
  2. *Resolución bidireccional y referencias múltiples:*
     - Permitir que un mismo registro interno tenga varias referencias externas cuando proceda (ej. un alumno con código interno de secretaría `ALU-2018-045` y RNE de SACE `0801200512345`), sin crear registros duplicados.
     - Funciones: `resolveInternalIdFromLegacy` y `resolveLegacyIdFromInternal`.
     - Permitir búsquedas por identificador original, identificador actual, sistema de origen y entidad.
  3. *Motor de detección de coincidencias y homologación:*
     - Reconocer coincidencias exactas mediante identificadores confiables (RNE, identidad nacional o códigos únicos de origen).
     - Incorporar mecanismo de detección de posibles coincidencias cuando no existan identificadores confiables (nombres normalizados, fecha de nacimiento, responsables, historial de matrícula).
     - Clasificación rigurosa de coincidencias:
       a) Coincidencia confirmada.
       b) Coincidencia probable pendiente de revisión.
       c) Coincidencia insuficiente.
       d) Posible duplicado.
  4. *Políticas de homónimos y revisión humana obligatoria:*
     - Prohibición estricta: No fusionar automáticamente personas únicamente por compartir nombre, apellido u otros datos no exclusivos. Dos estudiantes homónimos con RNE o fecha de nacimiento diferentes permanecen como personas independientes.
     - Interfaz accesible para Secretaría o Administrador autorizado para revisar, confirmar, descartar o vincular coincidencias ambiguas.
     - Conservar el historial completo de decisiones de vinculación y las identidades originales.
  5. *Idempotencia en reimportaciones:*
     - Al reimportar, reconocer correspondencias existentes y actualizar o completar el registro relacionado sin duplicarlo.
- **Criterios de Aceptación:**
  - [ ] Una reimportación del mismo archivo o registro no genera duplicados.
  - [ ] Un registro institucional puede conservar múltiples identificadores de origen vinculados.
  - [ ] Dos estudiantes homónimos con RNE diferentes permanecen como personas independientes.
  - [ ] Los registros sin identificador confiable pueden someterse a revisión de coincidencias.
  - [ ] Las coincidencias ambiguas no se fusionan automáticamente.
  - [ ] Las decisiones de vinculación pueden consultarse y auditarse en bitácora.
  - [ ] Las relaciones académicas, familiares y administrativas permanecen asociadas al identificador interno correcto.
  - [ ] Se demuestra la resolución de identidades provenientes de, al menos, dos fuentes diferentes.
- **Estado:** [ ] Pendiente

---
---
### [TASK-069] [F29-Task02] [P0] Motor de Validación Integral y Control de Calidad de Datos
- **Orden de Ejecución:** 2
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `validateStagedImportBatch`)
  - `backend/academic-service/Code.gs`
  - Hoja: `AuditoriaMigracionesDetalle`
  - `js/teacher.js`, `js/accounting.js` (UI de previsualización de errores)
- **Subcapacidades Relacionadas:** F29-02, F29-04, F29-11.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Principales:** [F29-Task01].
- **Problema Detectado y Riesgos:**
  La validación actual comprueba principalmente la presencia de identificadores y algunos requisitos estructurales básicos. No detecta de manera suficiente duplicados existentes en base institucional, inconsistencias entre entidades, valores fuera de rango (ej. notas > 100), relaciones inválidas ni incompatibilidades con las reglas académicas y administrativas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  Implementar tres niveles complementarios de validación antes de persistir cualquier registro:
  1. *Nivel A: Validación Estructural:*
     - Formato esperado (CSV, XLSX, JSON). Columnas obligatorias presentes, encabezados duplicados, nombres ambiguos.
     - Identificar filas vacías, registros incompletos, columnas inesperadas, tipos de datos, longitudes, rangos y caracteres ilegibles/codificación UTF-8.
     - Fechas imposibles, números mal formados y valores monetarios inválidos en Lempiras.
  2. *Nivel B: Validación de Identidad:*
     - Identificadores repetidos dentro del archivo. Comparación contra registros existentes en base institucional.
     - Consulta a `CorrespondenciaIdentificadores` para reconocer registros ya migrados. Detección de homónimos y conflictos entre fuentes.
     - Evitar sobreescrituras silenciosas de datos institucionales válidos.
  3. *Nivel C: Validación Relacional y de Reglas de Negocio:*
     - Matrículas asociadas a estudiantes existentes; compatibilidad de grado, curso, sección, modalidad y ciclo académico.
     - Asignaturas correspondientes al nivel y grado; calificaciones respetando la escala y reglas del período de origen.
     - Pagos asociados a estudiantes, responsables o cargos existentes; documentos vinculados a expediente real.
     - Relaciones de empleados, cargos, departamentos y nómina; consistencia de fechas (matrícula, traslado, retiro, promoción).
     - Detección de relaciones circulares, huérfanas o contradictorias.
  4. *Clasificación y exportación de incidencias:*
     - Clasificar incidencias por severidad: `ERROR_BLOQUEANTE`, `ADVERTENCIA_CORREGIBLE`, `DIFERENCIA_ACEPTABLE`.
     - Mostrar registro, campo, valor recibido y regla incumplida; sugerir correcciones seguras.
     - Exportar el detalle completo de incidencias para corrección externa y posterior reimportación.
- **Criterios de Aceptación:**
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
