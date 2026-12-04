     - Verificar nuevamente la vigencia de los permisos al utilizar una referencia compartida.
  5. *Aislamiento en consultas, búsquedas e importaciones:*
     - Aplicar filtros departamentales en el backend; evitar que la búsqueda global o autocompletados revelen registros de otros departamentos.
     - Validar el departamento de destino antes de importar registros; rechazar asignaciones a departamentos no autorizados o archivos que mezclen registros de ámbitos diferentes sin rol institucional global.
  6. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `POLITICA_ESTRICTA_AISLAMIENTO_DEPARTAMENTAL`: `BLOQUEO_TOTAL_CROSS_DEPARTAMENTO` (por defecto) vs. `PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL`.
- **Criterios de Aceptación:**
  - [ ] Un usuario de un departamento no puede consultar registros de otro mediante manipulación de IDs en peticiones backend.
  - [ ] Las consultas directas a los endpoints aplican las mismas restricciones que la interfaz de usuario.
  - [ ] Las búsquedas y listados no revelan información de departamentos no autorizados ni mediante mensajes de error.
  - [ ] Las referencias compartidas permiten acceder exclusivamente al contenido autorizado y su revocación es inmediata.
  - [ ] Las operaciones de descarga, firma y exportación respetan el ámbito departamental asignado.
  - [ ] Los roles institucionales con acceso global funcionan conforme a sus permisos explícitos sin falsos bloqueos.
- **Dependencias:** Sistema de usuarios, departamentos, roles y estructura de propiedad documental.
- **Estado:** [ ] Pendiente

---
---
### [TASK-154] [F41-Task02] [P0] Reanudación idempotente y procesamiento por lotes de importaciones masivas
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 2 (Resiliencia operativa, checkpoints y prevención de duplicados)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `resumeFailedImportBatch`)
  - `backend/academic-service/Code.gs` (`generateInstitutionalId`, `SecuenciasIDs`)
  - Hojas de Cálculo: `AuditoriaMigraciones`, `DetalleRegistrosImportados`
- **Subcapacidades Relacionadas:** F41-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-09), E (E2E-41-10) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las importaciones interrumpidas no pueden reanudarse de forma segura. Si un archivo de 500 filas falla después de procesar 249 por timeout de Apps Script o desconexión, volver a importarlo procesa todo el archivo desde el inicio, duplicando los registros que ya se guardaron o corrompiendo correlativos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Identificación única de lote y clave idempotente por fila:*
     - Cada importación debe poseer un `ejecucionId` único y permanente (`MIG-timestamp-hash`).
     - El identificador debe mantenerse a lo largo de todos los reintentos.
     - Asignar a cada fila una clave de idempotencia (`idempotencyKey` = hash de datos de la fila + `ejecucionId`).
     - Cuando exista un identificador institucional, utilizarlo para reconocer el registro; la misma fila no debe crear dos registros aunque se reintente múltiples veces.
  2. *Puntos de control (Checkpoints) y procesamiento por bloques:*
     - Registrar el estado individual de cada fila en `DetalleRegistrosImportados`: `pendiente`, `procesando`, `completada`, `omitida`, `rechazada`, `error_recuperable`.
     - Guardar el último punto de control confirmado en `AuditoriaMigraciones` (`ultimoBloqueIndice`).
     - Procesar archivos en bloques controlados (ej. 50-100 filas) confirmando el resultado de cada bloque.
     - Interrupciones en un bloque no invalidan los bloques previos ya confirmados.
  3. *Reintentos progresivos y reanudación selectiva:*
     - Reconocer errores transitorios aplicando reintentos progresivos limitados; no reintentar indefinidamente errores de validación definitivos.
     - Implementar `resumeFailedImportBatch(payload)` para continuar desde las filas pendientes sin reprocesar las completadas.
     - Permitir descargar los registros fallidos con indicación precisa de fila y error para corregirlos y reintentarlos.
  4. *Protección y consistencia de identificadores institucionales:*
     - Coordinar la asignación de identificadores con el bloqueo atómico existente de `LockService` en `generateInstitutionalId`.
     - Una fila reintentada no debe recibir un nuevo ID cada vez que se ejecute.
     - Una reserva de ID no se considera completada hasta que el registro correspondiente sea confirmado en la hoja de destino.
- **Criterios de Aceptación:**
  - [ ] Una importación de 500 filas interrumpida tras procesar 249 puede reanudarse procesando únicamente las filas pendientes.
  - [ ] Las primeras 249 filas no se duplican bajo ninguna circunstancia.
  - [ ] Los identificadores institucionales asignados a registros ya creados permanecen inalterados.
  - [ ] Peticiones repetidas con el mismo identificador de lote o clave de idempotencia devuelven el resultado existente sin duplicar inserciones.
  - [ ] Errores de validación en filas aisladas no bloquean el procesamiento de las filas válidas del lote.
  - [ ] El estado mostrado en pantalla coincide exactamente con los registros confirmados en la base de datos.
- **Dependencias:** F41-Task03, `LockService` y `SecuenciasIDs`.
- **Estado:** [ ] Pendiente

---
---
### [TASK-155] [F41-Task01] [P0] Motor de reversión selectiva de importaciones masivas (Rollback Seguro)
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 3 (Integridad transaccional y reversión con detección de conflictos)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`revertDataImportBatch`, `validateImportRollbackFeasibility`, `previewImportRollbackImpact`)
  - Hojas de Cálculo: `AuditoriaMigraciones`, `DetalleRegistrosImportados`
- **Subcapacidades Relacionadas:** F41-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-10), E (E2E-41-11) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existe un registro de importaciones en `AuditoriaMigraciones`, pero no hay un mecanismo para revertir los cambios realizados por un lote. Una importación defectuosa puede corromper datos sin forma segura de recuperar el estado anterior. Eliminar a ciegas todas las filas es inaceptable si los registros adquirieron transacciones hijas o modificaciones legítimas posteriores.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Captura previa de instantáneas (Snapshots) por fila:*
     - Antes de modificar cualquier registro en `importDataWithColumnMapping`, registrar en `DetalleRegistrosImportados`: `ejecucionId`, `registroId`, `tipoOperacion` (`INSERT`/`UPDATE`), `valoresAnterioresJSON`, `valoresNuevosJSON`, `camposModificadosJSON`, `fechaHora`, `usuarioResponsable`.
     - Guardar la identidad del registro mediante su identificador institucional estable, no por número de fila.
     - Conservar detalle suficiente para reconstruir el estado anterior sin depender del archivo Excel/CSV original.
  2. *Motor de reversión selectiva:*
     - Desarrollar `revertDataImportBatch(payload)`: Identificar todos los registros afectados por el lote.
     - Distinguir registros creados (INSERT) de registros preexistentes actualizados (UPDATE).
     - Eliminar registros creados por la importación únicamente cuando sea seguro y carezcan de dependencias posteriores.
     - Restaurar los valores anteriores de registros actualizados sin sobreescribir campos no tocados por la importación.
  3. *Detección de dependencias y modificaciones posteriores:*
     - Comparar el estado actual de cada registro con el estado que dejó la importación.
     - Detectar cambios posteriores realizados por usuarios, procesos automáticos o importaciones subsecuentes.
     - Detectar registros vinculados a matrículas, calificaciones, pagos, comprobantes o firmas.
     - Si existe modificación posterior en un campo que se pretende restaurar, generar un conflicto para resolución asistida.
     - Si las modificaciones posteriores afectan campos diferentes, permitir reversión selectiva de los campos sin conflicto.
  4. *Previsualización obligatoria y control de autorización:*
     - Desarrollar `previewImportRollbackImpact(payload)` mostrando: Total de registros a revertir, Registros a restaurar, Registros creados a eliminar, Registros con dependencias bloqueantes, Campos en conflicto y resultado previsto.
     - Restringir la reversión a roles autorizados (`Administrador`, `Director`), exigiendo motivo formal y confirmación explícita auditada.
     - No eliminar el registro original de `AuditoriaMigraciones`; registrar la reversión como un nuevo evento vinculado conservando la trazabilidad completa.
- **Criterios de Aceptación:**
  - [ ] Revertir una importación que solo creó registros los elimina exactamente, siempre que no tengan relaciones hijas posteriores.
  - [ ] Revertir una actualización restaura los valores anteriores exactos preservados en el snapshot.
  - [ ] Modificaciones posteriores sobre los registros son detectadas impidiendo la sobreescritura silenciosa de cambios legítimos.
  - [ ] Si un registro creado tiene una matrícula, nota o pago posterior, se bloquea su eliminación automática y se reporta el conflicto.
  - [ ] Revertir una importación previa no deshace los cambios de una importación posterior sobre el mismo registro.
  - [ ] Repetir una reversión completada no altera nuevamente los datos de la base de datos.
  - [ ] Una importación sin snapshot suficiente no puede revertirse mediante operaciones destructivas improvisadas.
- **Dependencias:** F41-Task02, `AuditoriaMigraciones`.
- **Estado:** [ ] Pendiente

---
---
### [TASK-156] [F41-Task04] [P0] Gestión integral del ciclo de vida de solicitudes de firma multifirmante
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 4 (Orquestación de firmas, trazabilidad de entrega y no repudio)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`createSignatureWorkflow`, `getSignatureWorkflowStatus`, `registerDocumentSignature`, `cancelSignatureWorkflow`)
  - Hojas de Cálculo: `SolicitudesFirmas`, `FirmasConformidades`, `EventosTrazabilidadFirmas`
- **Subcapacidades Relacionadas:** F41-07.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-07), E (E2E-41-08) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  `registerDocumentSignature` solo registra la firma consumada unitaria. No existe seguimiento completo de estados intermedios ni soporte para solicitudes con múltiples firmantes en orden secuencial. El sistema confunde el envío de la solicitud con la entrega real y la visualización por parte del destinatario.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Máquina de estados formal de solicitudes:*
     - Crear la hoja `SolicitudesFirmas` con estados controlados: `Borrador`, `Enviado`, `Entregado`, `Visto`, `Firmado_Parcial`, `Completado`, `Rechazado`, `Cancelado`, `Vencido`, `Error_Entrega`.
     - No confundir `Entregado` con `Visto`: una notificación aceptada por el servidor no prueba que la persona haya abierto el documento.
  2. *Soporte multifirmante con orden secuencial o paralelo:*
     - Configurar múltiples participantes definiendo el orden de firma (paso 1, paso 2) o firma paralela.
     - Determinar qué participantes firman y cuáles solo reciben copia informativa.
     - Impedir terminantemente que un firmante posterior firme antes que el firmante previo en flujos secuenciales.
     - Identificar en todo momento quién tiene pendiente la siguiente acción.
  3. *Seguridad criptográfica y tokens efímeros:*
     - Vincular cada solicitud al documento exacto, versión y hash SHA-256 del binario.
     - Generar tokens seguros con entropía criptográfica (HMAC-SHA256 con expiración y revocación), descartando `Math.random()`.
     - Validar la identidad y facultades del firmante antes de aceptar su acción.
  4. *Registro de eventos bilaterales y notificaciones:*
     - Registrar en `EventosTrazabilidadFirmas`: Creación, Envío, Entrega, Apertura, Inicio de firma, Firma completada, Rechazo, Cancelación, Vencimiento, Recordatorios y Errores.
     - Notificar bilateralmente al emisor y destinatarios ante avances, rechazos o finalización.
     - Evitar notificaciones duplicadas por reintentos.
  5. *Generación de documento final inmutable:*
     - Generar el PDF final con sellado de tiempo y firmas sólo tras completar todas las firmas requeridas.
     - Relacionar el documento final con las evidencias de cada firmante bloqueando modificaciones posteriores.
- **Criterios de Aceptación:**
  - [ ] Permite enviar una solicitud a dos o más firmantes respetando el orden secuencial configurado.
  - [ ] El firmante posterior no puede completar su acción hasta que el firmante previo haya firmado.
  - [ ] Los estados reflejan eventos reales distinguiendo entre enviado, entregado y visto.
  - [ ] El rechazo o cancelación detiene el flujo y notifica de inmediato al emisor con las observaciones registradas.
  - [ ] La firma queda vinculada al hash SHA-256 de la versión exacta del documento.
  - [ ] El historial permite reconstruir cronológicamente todo el proceso con fechas, IPs y participantes.
- **Dependencias:** F40-Task04, F40-Task02, sistema de notificaciones y usuarios.
- **Estado:** [ ] Pendiente

---
---

# BLOQUE P1: TAREAS DE ALTA PRIORIDAD, FLUJOS DE TRABAJO E INTEGRACIÓN INTERDEPARTAMENTAL
*Prioridad:* P1 (Alta prioridad / Integración funcional)
*Total de tareas en este bloque:* 199 tareas.
*Alcance del Bloque:* Flujos multifirmante, reanudación idempotente, normalización inteligente de encabezados, depuración de permisos residuales, alertas tempranas, gestión de inventario/kardex, transporte y comedores.

---
### [TASK-157] [ ] [F15-Task04] Sistema de billetera familiar, anticipos y créditos a favor
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección E (Brecha E.4) y Sección J (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Experiencia de usuario, gestión de anticipos y trazabilidad familiar)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `BilleteraSaldoFavor`
  - `CreditoFamiliarMovimientos`
  - `CargosEstudiante`
  - `PagosAbonos`
  - `js/student.js`
- **Dependencias Expuestas:** `BilleteraSaldoFavor`, `CreditoFamiliarMovimientos`, `CargosEstudiante`, `PagosAbonos`, Portal Familiar
- **Descripción del Alcance:**
  Los excedentes de pagos, anticipos y créditos derivados de devoluciones no cuentan con un sistema de almacenamiento y aplicación estructurado.
  Requerimientos Funcionales Detallados:
  1. Crear la entidad y hoja `BilleteraSaldoFavor` con: `WalletID`, `FamilyID`, `UserIdResponsable`, `SaldoDisponible`, `SaldoReservado`, `Moneda`, `Estado`, `FechaCreacion`, `UltimaActualizacion`.
  2. Crear el libro de movimientos independiente `BilleteraMovimientos` con: `MovimientoID`, `WalletID`, `TipoMovimiento` (`Credito`, `Debito`, `Reserva`, `Reverso`), `Monto`, `SaldoAnterior`, `SaldoNuevo`, `PagoOrigenID`, `CargoDestinoID`, `ReembolsoID`, `Fecha`, `UsuarioResponsable`, `Observaciones`.
  3. Implementar las funciones: `creditFamilyWallet`, `getFamilyWalletBalance`, `getFamilyWalletStatement`, `applyWalletBalanceToCharges`, y `reverseWalletMovement`.
  4. Permitir generar saldo a favor mediante: Sobrepagos, pagos anticipados, devoluciones convertidas en crédito, reasignaciones autorizadas y ajustes administrativos justificados.
  5. Permitir aplicar el crédito: A un hijo específico, a varios hijos de la misma familia, a mensualidades futuras, a cargos extraordinarios o a obligaciones seleccionadas manualmente.
