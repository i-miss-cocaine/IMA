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
