  - [ ] Las validaciones no modifican datos durante una ejecución de diagnóstico.
  - [ ] Las reparaciones autorizadas dejan un registro de auditoría completo con valor previo y posterior.
  - [ ] Las relaciones históricas se conservan tras cambios de grado, sección, rol, estado laboral o situación administrativa.
  - [ ] Una ejecución repetida produce resultados consistentes y no introduce nuevas inconsistencias.
- **Estado:** [ ] Pendiente

---
---
### [TASK-084] [F30-Task03] [P0] Versionado Histórico de Políticas, Aranceles y Parámetros de Cálculo
- **Orden de Ejecución:** 2
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`getHistoricalBillingPolicy`, `freezeChargeFinancialTerms`, `compareBillingPolicyVersions`)
  - Hoja: `PoliticasTarifariasHistoricas`, `ParametrosInstitucionales`
- **Subcapacidades Relacionadas:** F30-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-03).
- **Problema Detectado y Riesgos:**
  Los cálculos financieros dependen de parámetros institucionales que cambian entre períodos. Si se modifica una tarifa, descuento, recargo o regla de cálculo, una consulta o recálculo histórico podría utilizar erróneamente los valores actuales en lugar de los vigentes cuando se generó el cargo original, alterando facturas emitidas, estados de cuenta históricos y reportes contables.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Versionado formal de parámetros de cálculo financiero:*
     - Aranceles de matrícula ordinaria y extraordinaria.
     - Mensualidades y colegiaturas por nivel/grado.
     - Cuotas extraordinarias y aranceles de graduación.
     - Recargos por mora y tasas punitivas.
     - Descuentos institucionales (pronto pago, hermanos).
     - Becas y convenios de cooperación.
     - Políticas de redondeo y precisión monetaria.
     - Reglas de imputación y distribución de pagos parciales.
     - Impuestos y parámetros fiscales aplicables (exenciones ISV Art. 15).
  2. *Estructura del registro inmutable de versión:*
     - Identificador de política (`politicaId`), institución/sede aplicable, ciclo lectivo o intervalo de vigencia (`fechaInicio`, `fechaFin`).
     - Fecha de creación, fecha de entrada en vigor, usuario responsable.
     - Valores anteriores y nuevos, motivo justificado del cambio, estado de aprobación directiva.
  3. *Enlace inmutable y conservación de cobros:*
     - Al generar un cargo en `CargosEstudiante`, factura fiscal SAR o comprobante, almacenar una referencia a la versión de política (`politicaId`) y una copia inmutable (snapshot JSON) de los valores aplicados.
     - Prohibir que una actualización de parámetros modifique automáticamente cargos o documentos ya emitidos.
  4. *Diferenciación estricta de modalidades de cálculo:*
     - Recalcular una operación con sus parámetros originales históricos.
     - Simular un escenario con parámetros actuales (modo sandbox sin alterar base viva).
     - Rectificar formalmente una operación mediante autorización directiva y registro de contrasiento.
     - En caso de disputa entre recálculo automático o inmutabilidad absoluta, implementar parámetro configurable (`INMUTABILIDAD_ESTRICTA_CONGELADA` vs `RECALCULO_DINAMICO_VERSIONADO`).
  5. *Herramientas de auditoría y comparación:*
     - Comparador interactivo entre versiones para identificar variaciones de conceptos, montos o reglas.
     - Los cambios retroactivos exigen autorización mancomunada de Dirección y Contabilidad con justificación obligatoria.
- **Criterios de Aceptación:**
  - [ ] Un estado de cuenta histórico conserva sus importes intactos tras modificar los aranceles actuales.
  - [ ] Es posible consultar qué versión de parámetros generó cada cargo específico.
  - [ ] Se puede reproducir un cálculo histórico con fidelidad idéntica utilizando su versión original.
  - [ ] Los cambios retroactivos quedan identificados y exigen autorización formal.
  - [ ] Las simulaciones con parámetros nuevos no modifican registros contables existentes.
  - [ ] Los reportes históricos y actuales mantienen consistencia y cuadre matemático entre sí.
- **Estado:** [ ] Pendiente

---
---
### [TASK-085] [F30-Task04] [P0] Acceso Seguro y Temporal a Documentos Institucionales Sensibles
- **Orden de Ejecución:** 3
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`generateSecureDocumentAccessUrl`, `verifySecureDocumentAccessUrl`, `revokeDocumentAccessTokens`)
  - `backend/academic-service/Code.gs`
  - Hoja: `TokensAccesoDocumentos`
- **Subcapacidades Relacionadas:** F30-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-04) y Sección F.
- **Problema Detectado y Riesgos:**
  Los documentos institucionales (boletas de calificaciones oficiales, recibos de pago con datos fiscales SAR, contratos laborales y expedientes confidenciales) almacenados en Google Drive corren riesgo de accesos no autorizados o enlaces públicos compartidos si no se centraliza la autorización mediante tokens criptográficos con tiempo de vida restringido.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Centralización de la autorización de descargas:*
     - Validar antes de entregar cualquier archivo: identidad autenticada, vigencia de sesión, roles RBAC/ABAC, relación legítima con el expediente (estudiante, tutor legal, docente asignado, directivo), estado del documento y alcance institucional.
  2. *Tokens firmados criptográficamente y enlaces efímeros:*
     - Generar URLs temporales con firma HMAC-SHA256 conteniendo: identificador del documento (`docId`), solicitante autenticado (`solicitanteUserId`), operación autorizada (`VIEW`, `DOWNLOAD`), fecha de emisión, fecha de expiración y nonce/JTI único para impedir reutilización no autorizada.
     - Tiempo de expiración configurable: valor inicial de 15 minutos, ajustable por parámetro institucional según el nivel de sensibilidad (`TIEMPO_EXPIRACION_ENLACES_MINUTOS`).
  3. *Blindaje de almacenamiento y privacidad:*
     - Prohibir terminantemente hacer públicos los archivos en Google Drive para facilitar su descarga.
     - No exponer identificadores internos, rutas de Drive ni credenciales de almacenamiento al cliente.
     - Validar que modificar parámetros en la URL (tampering de `docId`) deniegue inmediatamente la entrega.
  4. *Revocación activa y auditoría estricta:*
     - Invalidar tokens automáticamente ante: deshabilitación de cuenta, revocación de roles, baja del documento o detección de comportamiento anómalo.
     - Registrar intentos de descarga, accesos rechazados, expiraciones y revocaciones en bitácora, sanitizando tokens completos y datos sensibles.
- **Criterios de Aceptación:**
  - [ ] Un usuario no autorizado no puede descargar un documento sensible aunque conozca su identificador.
  - [ ] La manipulación del identificador en la URL es rechazada de forma inmediata por el servidor.
  - [ ] Un enlace expirado o revocado genera error de acceso denegado.
  - [ ] La revocación de permisos de un usuario impide nuevas descargas de forma instantánea.
  - [ ] Los archivos en Drive conservan sus permisos privados institucionales.
  - [ ] Los accesos y rechazos quedan registrados en auditoría sin filtrar información sensible o credenciales.
- **Estado:** [ ] Pendiente

---
---
### [TASK-086] [F30-Task01] [P0] Orquestador de Transacciones Interdepartamentales y Compensación Automática
- **Orden de Ejecución:** 4
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`executeInterdepartmentalTransactionSaga`, `rollbackTransactionSagaStep`, `resumeInterdepartmentalTransaction`)
  - `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`
  - Hoja: `TransaccionesInterdepartamentales`, `IncidenciasTransaccionales`
- **Subcapacidades Relacionadas:** F30-01, F30-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-01) y Sección G.
- **Problema Detectado y Riesgos:**
  Las operaciones que atraviesan varios microservicios carecen de un mecanismo uniforme de coordinación distribuida (patrón Saga). Una falla en una etapa intermedia o tardía (ej. error al generar aranceles contables tras haber creado el expediente y la matrícula) deja registros huérfanos o inconsistentes sin compensación automática, requiriendo conciliación manual propensa a errores.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Coordinador de transacciones distribuidas por etapas:*
     - Metadatos por transacción: identificador único de transacción (`sagaId`), identificador de correlación interservicios (`correlationId`), proceso de negocio, estado general, etapas ejecutadas, resultado individual por paso, marcas de tiempo, microservicio responsable y payload mínimo para recuperación o compensación.
     - Estados explícitos de ciclo de vida: `Pendiente`, `En_Ejecucion`, `Completada`, `Fallida`, `Pendiente_Compensacion`, `Compensada`, `Requiere_Intervencion_Manual`.
     - Si surge disputa sobre la estrategia ante fallos, permitir configurar el comportamiento (`COMPENSACION_AUTOMATICA_INVERSA` vs `PAUSA_PARA_REANUDACION_ASISTIDA`).
  2. *Procesos interdepartamentales cubiertos:*
     - Admisión $\rightarrow$ Expediente $\rightarrow$ Matrícula $\rightarrow$ Asignación Académica $\rightarrow$ Cargo Arancelario Inicial.
     - Contratación $\rightarrow$ Expediente Laboral $\rightarrow$ Usuario $\rightarrow$ Permisos $\rightarrow$ Registro en Planilla Salarial.
     - Compra $\rightarrow$ Aprobación Jerárquica $\rightarrow$ Orden $\rightarrow$ Recepción $\rightarrow$ Kardex Inventario $\rightarrow$ Cuenta por Pagar.
     - Pago $\rightarrow$ Actualización de Cargo $\rightarrow$ Comprobante $\rightarrow$ Asiento Contable por Partida Doble.
     - Multas o consumos de servicios complementarios $\rightarrow$ Cargo Financiero en Cuenta Estudiantil.
     - Anulación de operaciones $\rightarrow$ Reversión simétrica de efectos colaterales.
  3. *Idempotencia, compensación y reanudación:*
     - Idempotencia estricta mediante claves hash que impidan duplicar expedientes, matrículas, cobros o asientos contables.
     - Acciones compensatorias preservando trazabilidad: prohibido borrar registros; registrar marcas de anulación/compensación.
     - Generar ticket de incidencia automática con contexto técnico cuando una compensación automática falle.
     - Capacidad de reanudar una transacción interrumpida desde la última etapa válida sin duplicar pasos previos.
     - Aislamiento de responsabilidades: el orquestador interactúa únicamente a través de las APIs autorizadas de cada microservicio.
- **Criterios de Aceptación:**
  - [ ] Una falla inducida en cualquier etapa no produce duplicados ni registros inconsistentes en otros servicios.
  - [ ] Los pasos completados quedan identificados y son auditables con su `sagaId` y `correlationId`.
  - [ ] Las compensaciones generan trazabilidad y conservan los registros originales con estado compensado.
  - [ ] Las solicitudes repetidas con el mismo identificador no duplican efectos secundarios.
  - [ ] Las transacciones que requieren intervención manual aparecen en una bandeja de incidencias para resolución.
  - [ ] Se verifica la recuperación exitosa de una matrícula interrumpida antes de generar el cargo financiero.
- **Estado:** [ ] Pendiente

---
---
### [TASK-087] [F30-Task05] [P0] Asistente de Simulación de Impacto Previo a la Restauración de Respaldos (Dry-Run)
- **Orden de Ejecución:** 5
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`previewBackupRestoreImpact`, `compareBackupDiffWithLiveSpreadsheet`, `executeSelectiveRestoreWithIntegrity`)
  - Hoja: `SimulacionesRestauracion`
- **Subcapacidades Relacionadas:** F30-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-08).
- **Problema Detectado y Riesgos:**
  El mecanismo actual restaura hojas completas directamente tras ingresar el token `"RESTORE-CONFIRMED"`, sin brindar una previsualización detallada del impacto. Una restauración accidental puede sobrescribir transacciones recientes, revertir calificaciones cerradas o desvincular relaciones operativas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Simulación de restauración (Dry-Run sin efectos secundarios):*
     - Comparar hoja por hoja el archivo de respaldo seleccionado contra la base viva de Google Sheets sin alterar datos.
     - Resumen cuantitativo y cualitativo: registros idénticos, registros existentes solo en el respaldo, registros existentes solo en el estado actual, registros modificados, colisiones de IDs y dependencias rotas.
  2. *Alcance del análisis de impacto:*
     - Evaluar efectos sobre: Matrículas, Calificaciones, Expedientes, Cargos, Pagos, Asientos Contables, Planillas, Inventario, Usuarios, Relaciones Familiares y Parámetros Institucionales.
     - Mostrar advertencias explícitas sobre datos que se perderían, recuperarían o sobrescribirían.
     - Comprobación de compatibilidad de esquemas entre el backup y la versión actual de la base de datos.
  3. *Restauración selectiva controlada y salvaguardas:*
     - Permitir restauración selectiva por conjunto de datos solo si no se vulnera la integridad referencial.
     - Parámetro configurable para la protección de notas históricas (`PRESERVAR_CALIFICACIONES_HISTORICAS_EN_RESTORE`).
     - Validación de integridad de archivo: hashes SHA-256, estructura JSON y metadatos del backup.
     - Requerir confirmación reforzada y crear obligatoriamente un respaldo del estado vivo inmediatamente antes de aplicar la restauración definitiva.
     - Ejecutar suite de integridad referencial posterior al proceso de recuperación.
- **Criterios de Aceptación:**
  - [ ] La simulación se ejecuta sin modificar ninguna celda o documento vivo.
  - [ ] Se identifican con precisión matemática registros agregados, eliminados y modificados.
  - [ ] Se detectan conflictos de identificadores y advertencias por sobrescritura de transacciones posteriores.
  - [ ] Se genera automáticamente un respaldo previo al inicio de cualquier restauración definitiva.
  - [ ] La restauración queda auditada y es seguida por chequeos de integridad referencial automáticos.
  - [ ] Se comprueba la respuesta controlada ante una restauración fallida y su protocolo de contingencia.
- **Estado:** [ ] Pendiente

---
---
### [TASK-088] [F30-Task16] [P0] Integración Financiera de Biblioteca, Transporte, Tienda y Cafetería
- **Orden de Ejecución:** 6
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`integrateComplementaryServiceCharge`, `reconcileComplementaryChargesWithLedger`, `validateFamilyCreditLimitExceeded`)
  - Hojas: `CargosEstudiante`, `CreditoFamiliarLimites`, `BibliotecaIncidencias`, `TransporteAsignaciones`, `TiendaOrdenes`, `CafeteriaOrdenes`
- **Subcapacidades Relacionadas:** F30-01, F30-02, F30-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-01) y Sección G.
- **Problema Detectado y Riesgos:**
  Las operaciones de biblioteca (multas por retraso o extravío), transporte (rutas y mensualidades), cafetería y tienda escolar generan registros en sus propios módulos que en ocasiones no se sincronizan automáticamente con el estado de cuenta consolidado del estudiante o apoderado, causando cobros omitidos o conciliaciones contables manuales.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Integración automática con cuentas por cobrar centralizadas:*
     - Toda obligación financiera originada en servicios complementarios debe generar un cargo trazable en `CargosEstudiante`.
