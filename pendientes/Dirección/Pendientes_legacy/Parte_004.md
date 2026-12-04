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
- **Estado:** Pendiente.
- **Evidencia:** mapeo de matrícula por encabezados; tarifa seleccionada por año/grado/concepto sin monto predeterminado; clave única estudiante+concepto+mes+año; repetición idempotente; faltante de tarifa sin cargo; lock y fail-closed ante concurrencia; liberación del lock tras error de escritura.
- **Cobertura:** grados, secciones, años lectivos, descuentos, distintos conceptos/meses, schema inválido, duplicidad de matrícula, reentrada concurrente y reintento tras fallo. Suite local del contenedor NOT RUN por DNS de github.com; no se declara como PASS.
- **Beta:** BETA-FUNC-058 Pendiente beta; no bloquea el cierre de implementación conforme NDASC.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3764-3796; clave TASK-077; asignación única: Dirección -->

---

<!-- ID: TASK-077 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-077] [P0] Protocolo Técnico de Corte Temporal y Transición Operativa (Cutover)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3856-3887; clave TASK-080; asignación única: Dirección -->

---

<!-- ID: TASK-080 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-080] [P0] Protocolo de Retiro Formal (Decommissioning) y Archivo Histórico de Sistemas Legados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3888-3913; clave TASK-081; asignación única: Dirección -->

---

<!-- ID: TASK-081 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-081] [P0] Protección de Datos Personales, Anonimización y Enmascaramiento en Pruebas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3975-4021; clave TASK-084; asignación única: Dirección -->

---

<!-- ID: TASK-084 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-084] [P0] Versionado Histórico de Políticas, Aranceles y Parámetros de Cálculo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4057-4096; clave TASK-086; asignación única: Dirección -->

---

<!-- ID: TASK-086 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-086] [P0] Orquestador de Transacciones Interdepartamentales y Compensación Automática
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
