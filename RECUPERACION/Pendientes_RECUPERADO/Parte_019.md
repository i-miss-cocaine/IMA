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
  Las simulaciones y pruebas de migración pueden exponer información personal sensible de menores de edad, tutores o personal (RNE, teléfonos, fichas médicas, salarios) en entornos compartidos o logs técnicos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Políticas de anonimización y enmascaramiento:*
     - Enmascarar RNE/Identidad, teléfonos, correos, domicilios, fichas médicas y salarios en ejecuciones de prueba.
     - Mantener consistencia referencial: si un estudiante ficticio se enmascara, sus notas y pagos deben permanecer asociados al mismo identificador ficticio.
  2. *Protección en bitácoras y diagnóstico:*
     - Suprimir volcado de datos personales en logs de depuración o reportes de incidencias técnicos.
     - Destrucción segura de conjuntos de prueba temporales al finalizar los ensayos.
- **Criterios de Aceptación:**
  - [ ] Los datos sensibles aparecen enmascarados en entornos de prueba configurados.
  - [ ] La consistencia relacional se mantiene intacta durante la anonimización.
  - [ ] Los logs no exponen datos personales sensibles.
- **Estado:** [ ] Pendiente

---
---
### [TASK-082] BLOQUE 1. INTEGRACIÓN INTERDEPARTAMENTAL, INTEGRIDAD Y ROBUSTEZ TRANSACCIONAL (P0)

---
### [TASK-083] [F30-Task02] [P0] Motor de Integridad Referencial Cruzada y Gestión de Registros Huérfanos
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
