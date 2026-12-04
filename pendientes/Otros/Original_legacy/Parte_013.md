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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3738-3763; clave TASK-076; asignación única: Otros -->

---

<!-- ID: TASK-076 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-076] [P0] Pruebas Automáticas de Integridad y Funcionamiento Posterior a la Migración (Smoke Tests)
- **Orden de Ejecución:** 14
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`runPostMigrationSmokeTests`)
  - Suite de regresión general
- **Subcapacidades Relacionadas:** F29-13.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Principales:** [F29-Task05], [F29-Task06], [F29-Task07], [F29-Task08], [F29-Task13].
- **Problema Detectado y Riesgos:**
  Una migración puede completar la inserción en tablas pero dejar registros con punteros nulos o formatos que hagan fallar los boletines, estados de cuenta o dashboards en las operaciones cotidianas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  Batería de pruebas automatizadas sobre una muestra aleatoria de registros migrados:
  1. *Integridad académica:* Consultar expedientes de alumnos migrados, emitir boletines de ciclos históricos, verificar que las notas históricas no se recalculen.
  2. *Integridad financiera:* Generar estados de cuenta, verificar saldos iniciales y confirmar ausencia de cargos duplicados.
  3. *Integridad documental y de cuentas:* Abrir documentos migrados en Drive, verificar permisos y validar activación de cuentas.
  4. *Operatividad general:* Confirmar que los procesos habituales no fallen por datos nulos o relaciones ausentes.
- **Criterios de Aceptación:**
  - [ ] La batería de pruebas posterior genera un informe detallado de resultados.
  - [ ] Cualquier fallo crítico en los tests de humo bloquea la aprobación de la migración.
  - [ ] Boletines y estados de cuenta se generan sin errores para los registros migrados.
  - [ ] La suite general existente continúa aprobando sus 53 pruebas al 100%.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3797-3827; clave TASK-078; asignación única: Otros -->

---

<!-- ID: TASK-078 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-19.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-078] [P0] Rollback Operativo con Conservación y Exportación de Transacciones Posteriores al Corte
- Reutilizar los mecanismos generales de backup/rollback y registro delta post-corte cuando sean aplicables, asegurando que la migración curricular emita un identificador, snapshot y diario compatibles.
- No considerar el backup general como sustituto del rollback selectivo: AUD-NG-172 debe identificar y revertir únicamente los cambios de su propia migración, protegiendo modificaciones posteriores ajenas.
- Documentar el procedimiento operativo de recuperación y probarlo con fixtures antes de autorizar una migración real.
- **Orden de Ejecución:** 22
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`restoreSystemBackup`, `executeEmergencyCutoverRollback`)
  - `backend/accounting-service/Code.gs` (`exportPostCutoverDeltaTransactions`)
  - `backend/developer-service/Code.gs`
- **Subcapacidades Relacionadas:** F29-15, F29-16, F29-17.
- **Estado de Partida:** Defectuosa.
- **Dependencias Principales:** [F29-Task01], [F29-Task06], [F29-Task13], [F29-Task21].
- **Problema Detectado y Riesgos:**
  Restaurar una copia de seguridad tras varios días de operación productiva eliminaría todas las matrículas, cobros y calificaciones registradas en la nueva plataforma, perdiendo datos financieros y académicos irrecuperables.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Registro y extracción delta post-corte (`exportPostCutoverDeltaTransactions`):*
     - Rastrear todas las transacciones ocurridas con posterioridad a la fecha/hora de corte ($T_0$).
     - Generar paquete descargable en CSV/JSON con altas, modificaciones, pagos, abonos, matrículas y calificaciones.
  2. *Preservación de relaciones y dependencias:*
     - Exportar en orden causal respetando dependencias (ej. alumno creado antes de su matrícula o cobro).
     - Identificar operaciones que no tengan equivalencia en el sistema anterior para revisión manual.
     - Informe de impacto y consecuencias del rollback.
  3. *Protocolo formal de reversión:*
     - Poner plataforma nueva en solo lectura, generar exportación delta y emitir acta de reversión con causas y autorizaciones.
- **Criterios de Aceptación:**
  - [ ] Se exportan el 100% de las transacciones generadas tras el corte sin duplicados.
  - [ ] Los registros exportados conservan identificadores y relaciones íntegras.
  - [ ] Se emite un informe de operaciones no transferibles.
  - [ ] No se considera rollback operativo completo si no se rescatan las transacciones posteriores.
- **Estado:** [ ] Pendiente

- Aplicar los principios de snapshot previo, exportación delta posterior al corte, orden causal, autorización y acta de reversión a las migraciones curriculares. TASK-078 sigue cubriendo rollback operativo general; AUD-NG-172 define el flujo específico de mapeo y migración curricular.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3828-3855; clave TASK-079; asignación única: Otros -->

---

<!-- ID: TASK-079 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-07.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-079] [P0] Fortalecimiento de Respaldos, Recuperación y Medición de Métricas RPO/RTO
- Registrar el RPO y el RTO observados en ejercicios de respaldo y recuperación, con marca temporal, alcance y resultado.
- Incorporar pruebas de recuperación en un entorno aislado y conservar evidencia medible; no inferir cumplimiento a partir de la mera existencia de funciones.
- Documentar las limitaciones y los fallos de recuperación que impidan cumplir los objetivos establecidos.
- **Orden de Ejecución:** 23
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`createSystemBackup`, `restoreSystemBackup`, `measureRecoveryMetrics`)
  - Google Drive / Carpeta de respaldos del sistema
- **Subcapacidades Relacionadas:** F29-16.
- **Estado de Partida:** Completa y verificada.
- **Dependencias Principales:** [F29-Task21], [F29-Task22].
- **Problema Detectado y Riesgos:**
  La creación y restauración de respaldos funciona, pero la recuperación requiere intervención manual con clave fija `"RESTORE-CONFIRMED"` y no existe medición automatizada de objetivos de recuperación (RPO y RTO).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Medición automatizada de RPO y RTO:*
     - RPO: Antigüedad de la información respaldada y volumen de pérdida potencial ante contingencia.
     - RTO: Medir el tiempo real de restauración desde el inicio del proceso hasta la validación de integridad.
  2. *Autorización contextual y verificación criptográfica:*
     - Sustituir clave fija por autorización contextual con firma del Administrador y token temporal.
     - Verificar hash de integridad antes de iniciar cualquier restauración.
     - Conservar la protección existente de inalterabilidad de notas históricas (`preserveHistoricGrades`).
- **Criterios de Aceptación:**
  - [ ] Se conserva la creación de respaldos íntegros con hash SHA-256.
  - [ ] Se calculan y registran los tiempos reales de RPO y RTO.
  - [ ] Se ejecutan pruebas de restauración en entorno controlado sin afectar producción.
  - [ ] Las restauraciones críticas exigen autorización contextual verificable.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3917-3974; clave TASK-083; asignación única: Otros -->

---

<!-- ID: TASK-083 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-083] [P0] Motor de Integridad Referencial Cruzada y Gestión de Registros Huérfanos
- **Orden de Ejecución:** 1
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`auditCrossSheetReferentialIntegrity`, `repairOrphanedRecordRelationships`, `configureReferentialIntegrityRules`)
  - Hoja: `AuditoriaIntegridadReferencial`, `ConfiguracionIntegridad`
- **Subcapacidades Relacionadas:** F30-02, F30-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-02).
- **Problema Detectado y Riesgos:**
  Google Sheets no impone de forma nativa restricciones de claves foráneas ni reglas de eliminación en cascada. La integridad depende de validaciones implementadas en los servicios y de que las modificaciones se realicen mediante los procedimientos oficiales. Existe riesgo severo de registros huérfanos cuando una identidad, expediente o relación se archiva, modifica o elimina sin actualizar las referencias dependientes.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Motor centralizado de validación de integridad referencial:*
     - Comprobar relaciones obligatorias y opcionales entre entidades institucionales:
       - Usuarios y expedientes de estudiantes (`Usuarios` $\leftrightarrow$ `ExpedientesEstudiantes`).
       - Usuarios y expedientes laborales (`Usuarios` $\leftrightarrow$ `ExpedientesLaborales`).
       - Estudiantes y matrículas (`ExpedientesEstudiantes` $\leftrightarrow$ `MatriculasEstudiantes`).
       - Estudiantes y relaciones familiares (`ExpedientesEstudiantes` $\leftrightarrow$ `RelacionesFamiliares`).
       - Estudiantes y cargos financieros (`ExpedientesEstudiantes` $\leftrightarrow$ `CargosEstudiante`).
       - Docentes y asignaciones académicas (`Usuarios`/`Docentes` $\leftrightarrow$ `AsignacionesDocentes`).
       - Compras y órdenes de compra (`SolicitudesCompra` $\leftrightarrow$ `OrdenesCompra`).
       - Órdenes de compra y recepciones (`OrdenesCompra` $\leftrightarrow$ `RecepcionesCompra`).
       - Recepciones e inventario (`RecepcionesCompra` $\leftrightarrow$ `InventariosKardex`).
       - Pagos y cargos (`PagosEstudiante` $\leftrightarrow$ `CargosEstudiante`).
       - Movimientos contables y documentos de origen (`LibroDiarioAsientos` $\leftrightarrow$ `DocumentosOrigen`).
       - Préstamos de biblioteca y ejemplares (`BibliotecaPrestamos` $\leftrightarrow$ `BibliotecaEjemplares`).
       - Asignaciones de transporte y estudiantes (`TransporteAsignaciones` $\leftrightarrow$ `ExpedientesEstudiantes`).
  2. *Detección exhaustiva de anomalías:*
     - Referencias inexistentes o rotas.
     - Identificadores duplicados.
     - Relaciones incompletas.
     - Registros que apuntan a entidades archivadas indebidamente.
     - Entidades sin relaciones obligatorias.
     - Relaciones contradictorias entre hojas.
  3. *Reglas de integridad configurables por tipo de relación:*
     - Tipologías: Obligatoria, Opcional, Uno a uno (1:1), Uno a varios (1:N), Varios a varios (N:M).
     - Relación Histórica: Inmutable y conservada aunque cambie el estado operativo de la entidad relacionada.
     - Si surge discrepancia sobre la severidad de una relación, habilitar parámetro configurable en la plataforma (`ESTRICTA_BLOQUEANTE` vs `PERMISIVA_AUDITABLE`).
  4. *Modos de ejecución y reportes:*
     - Ejecución bajo demanda y revisiones programadas automáticas.
     - Informe estructurado: identificador del registro, entidad afectada, relación esperada, referencia encontrada y gravedad (`CRITICA`, `ADVERTENCIA`).
     - Las validaciones diagnósticas no modifican datos en modo lectura.
  5. *Mecanismos de corrección controlada:*
     - Proponer la relación correcta cuando exista evidencia identificable.
     - Permitir corrección autorizada por el usuario competente, registrando valor anterior y nuevo en bitácora.
     - Prohibir terminantemente reparaciones automáticas destructivas o ambiguas.
     - Impedir que la baja de una entidad con dependencias destruya información histórica: utilizar archivado, desactivación o baja lógica.
     - En operaciones masivas de modificación, comprobar previamente las dependencias y previsualizar los efectos colaterales.
- **Criterios de Aceptación:**
  - [ ] Se detectan referencias inexistentes y duplicadas en el 100% de las entidades evaluadas.
  - [ ] Se identifican correctamente los registros dependientes antes de archivar o desactivar una entidad.
  - [ ] Las validaciones no modifican datos durante una ejecución de diagnóstico.
  - [ ] Las reparaciones autorizadas dejan un registro de auditoría completo con valor previo y posterior.
  - [ ] Las relaciones históricas se conservan tras cambios de grado, sección, rol, estado laboral o situación administrativa.
  - [ ] Una ejecución repetida produce resultados consistentes y no introduce nuevas inconsistencias.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4097-4131; clave TASK-087; asignación única: Otros -->

---

<!-- ID: TASK-087 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-07.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-087] [P0] Asistente de Simulación de Impacto Previo a la Restauración de Respaldos (Dry-Run)
- Ejecutar una vista previa sin escrituras que identifique impacto, entidades afectadas, conflictos y dependencias.
- Exigir una copia de salvaguarda previa y un resultado de simulación revisable antes de autorizar cambios.
- La vista previa debe detectar conflictos de registros e IDs, no limitarse a comparar cantidades de filas.
- **Orden de Ejecución:** 5
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`previewBackupRestoreImpact`, `compareBackupDiffWithLiveSpreadsheet`, `executeSelectiveRestoreWithIntegrity`)
  - Hoja: `SimulacionesRestauracion`
- **Subcapacidades Relacionadas:** F30-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-08).
- **Problema Detectado y Riesgos:**
