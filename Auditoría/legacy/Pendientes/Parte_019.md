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

---
---
### [TASK-077] [F29-Task21] [P0] Protocolo Técnico de Corte Temporal y Transición Operativa (Cutover)
- **Orden de Ejecución:** 21
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`manageSystemOperationalState`, `executeCutoverSequence`)
  - `js/ui-common.js` (banner institucional de transición)
  - Hoja: `BitacoraTransicionOperativa`
- **Subcapacidades Relacionadas:** F29-15, F29-18.
- **Estado de Partida:** Ausente.
- **Dependencias Principales:** [F29-Task06], [F29-Task10], [F29-Task11], [F29-Task13], [F29-Task14], [F29-Task22].
- **Problema Detectado y Riesgos:**
  Falta de un protocolo formal para congelar escrituras en sistemas legados, sincronizar la brecha final (*delta sync*) y activar la nueva plataforma en un punto de corte controlado.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Fases de la secuencia de corte:*
     - **Preparación:** Verificación de fuentes, aprobación de simulaciones, respaldo completo con hash.
     - **Congelamiento:** Establecer fecha y hora de corte ($T_0$), detener escrituras en sistemas anteriores.
     - **Sincronización Delta:** Extraer e importar exclusivamente el diferencial de cambios posterior a la última simulación.
     - **Validación de Corte:** Conciliación integral origen-destino y pruebas automáticas de humo.
     - **Go-Live:** Habilitación de accesos en la nueva plataforma, bloqueo de escrituras paralelas en el legado.
     - **Estabilización:** Monitoreo intensivo de errores y conciliaciones de control.
  2. *Reglas Go / No-Go automáticas:*
     - Discrepancia no justificada en saldos iniciales (diferencia > L 0.00) bloquea el Go-Live.
     - Falta de correspondencia en un expediente activo bloquea la transición del lote.
     - Fallo en pruebas de humo post-migración bloquea el Go-Live.
- **Criterios de Aceptación:**
  - [ ] Se registra y ejecuta el corte con fecha y hora verificables.
  - [ ] Se congela el sistema anterior y se extrae la brecha delta final.
  - [ ] Los criterios No-Go impiden la activación ante discrepancias críticas.
  - [ ] El Go-Live queda documentado con firmas y autorizaciones formales.
- **Estado:** [ ] Pendiente

---
---
### [TASK-078] [F29-Task22] [P0] Rollback Operativo con Conservación y Exportación de Transacciones Posteriores al Corte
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

---
---
### [TASK-079] [F29-Task23] [P0] Fortalecimiento de Respaldos, Recuperación y Medición de Métricas RPO/RTO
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

---
---
### [TASK-080] [F29-Task24] [P0] Protocolo de Retiro Formal (Decommissioning) y Archivo Histórico de Sistemas Legados
- **Orden de Ejecución:** 24
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`archiveLegacySystemSource`)
  - Documentación de arquitectura institucional
  - Hoja: `CatalogoFuentesMigracion`
- **Subcapacidades Relacionadas:** F29-18, F29-19.
- **Estado de Partida:** Ausente.
- **Dependencias Principales:** [F29-Task07], [F29-Task13], [F29-Task21], [F29-Task22], [F29-Task23].
- **Problema Detectado y Riesgos:**
  No existe un procedimiento formal para retirar sistemas anteriores ni para mantenerlos disponibles exclusivamente en modo de consulta histórica protegida, exponiendo a la institución a infracciones legales de retención documental.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Checklist de retiro institucional:*
     - Verificar migración completa de entidades y documentos.
     - Aprobación unánime de conciliaciones por Secretaría, Contabilidad y Dirección.
     - Garantizar período de estabilización operativa mínimo (30 a 60 días) en la nueva plataforma.
  2. *Modo archivo y solo lectura:*
     - Poner sistemas legados en solo lectura inhabilitando credenciales de escritura.
     - Conservar copias frías inmutables en dos ubicaciones separadas.
     - Definir plazos de retención según legislación hondureña (Código de la Niñez, SAR: 5 a 10 años según tipo documental).
  3. *Expediente de cierre:*
     - Emitir certificado de retiro con firmas de Dirección y Secretaría General.
- **Criterios de Aceptación:**
  - [ ] Cada sistema retirado dispone de su expediente formal de cierre.
  - [ ] Se conserva copia inmutable verificable de datos y documentos.
  - [ ] Se impide cualquier escritura en fuentes declaradas de solo lectura.
  - [ ] No se autoriza el retiro mientras existan discrepancias críticas sin resolver.
- **Estado:** [ ] Pendiente

---
---
### [TASK-081] [F29-Task25] [P0] Protección de Datos Personales, Anonimización y Enmascaramiento en Pruebas
- **Orden de Ejecución:** 25
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`anonymizeStagedDatasetForTesting`)
  - `backend/user-service/Code.gs`
- **Subcapacidades Relacionadas:** F29-21.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task04], [F29-Task08], [F29-Task10].
- **Problema Detectado y Riesgos:**
