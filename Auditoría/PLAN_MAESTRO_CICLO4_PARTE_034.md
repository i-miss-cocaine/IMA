# Plan Maestro IMA — Ciclo 4, parte activa 034
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Infraestructura de despacho documental y eventos de notificación
**Decisión:** TASK-108 y TASK-227 son infraestructuras complementarias, no duplicadas.
- TASK-108 controla la bandeja de salida institucional y la fehaciencia de entrega/recepción de documentos, con estados y acuses probatorios.
- TASK-227 unifica el contrato/esquema de notificaciones y su generación por eventos de workflow.
La apertura/lectura de una notificación nunca equivale a recepción formal de un documento oficial.

**Fuentes:** TASK-108 `Secretaria/Pendientes_legacy/Parte_021.md`, blob `26dbe3bc53ac79164102894c29f3dd2219e0720c`; TASK-227 `Parte_034.md`, blob `cec50e587bb2e24e3364bc887156bbc318b56c66`. Prioridad TASK-108 P0; TASK-227 P1. Estados pendientes de revalidación.

---

## TASK-108 — Bandeja de salida institucional y control de entregas con acuses de recibo
**ID canónico:** TASK-108 · **Prioridad:** P0.

<!-- ID: TASK-108 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-108] [P0] Bandeja de salida institucional y control de entregas con acuses de recibo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Crítica)
- **Orden de Ejecución:** 4 (Trazabilidad y fehaciencia de comunicaciones despachadas)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getDepartmentalOutbox`, `recordDocumentDeliveryReceipt`, `recordDocumentOpenReceipt`, `sendInstitutionalDispatch`)
  - `backend/accounting-service/Code.gs`
  - Hoja de Cálculo: `EntregasDocumentales`
- **Subcapacidades Relacionadas:** F34-02, F34-09, F34-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-02), Matriz CAR-F34-02 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existe consulta de trámites enviados por usuarios mediante `getAdministrativeRequests`, pero no existe una bandeja formal de salida para que Secretaría, Dirección, Contabilidad y otros departamentos puedan controlar los documentos que emiten y verificar qué ocurrió después del envío. Actualmente no se diferencian de forma suficiente el envío solicitado, la entrega, la apertura, la lectura y la recepción formal, dejando a la institución sin respaldo legal probatorio ante citaciones o notificaciones oficiales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Bandeja de salida personal y departamental:*
     - Incorporar vistas de bandeja de salida personal (`mis despachos`) y departamental (`despachos del departamento`).
     - Registrar y consultar cada emisión con:
       * Identificador único de entrega (`entregaId`).
       * Identificador del documento (`documentoId`).
       * Identificador del trámite o expediente relacionado (`tramiteId`).
       * Remitente (`emisorUserId`).
       * Departamento de origen.
       * Destinatario o destinatarios (individual o lista).
       * Fecha y hora ISO de emisión y despacho.
       * Documento y versión exacta enviada.
       * Archivos adjuntos y sus hashes asociados.
       * Medio o canal de entrega (portal institucional, correo, notificación push).
       * Estado individualizado de cada destinatario.
  2. *Diferenciación rigurosa de estados y acontecimientos de entrega:*
     - Diferenciar inequívocamente y sin equiparaciones automáticas:
       * `Preparado`: Documento elaborado en borrador.
       * `Envío Solicitado`: Encolado para despacho.
       * `Enviado`: Emitido por el servidor.
       * `Entregado`: Depositado en el canal o casilla del destinatario.
       * `Abierto o Consultado`: El destinatario abrió o descargó el documento.
       * `Recibido Formalmente`: El destinatario confirmó la recepción expresa.
       * `Respondido`: El trámite derivó en una contestación.
       * `Devuelto o Rechazado`: Rebotado por dirección inválida o rechazo.
       * `Fallido`: Error técnico de transmisión.
     - Regla estricta: La apertura de una notificación o recepción de un correo jamás debe interpretarse como recepción formal de un documento oficial vinculante.
  3. *Acuses de recibo verificables y reenvíos:*
     - Generar acuse de recibo con identificador único, marca temporal, IP y hash del documento recibido al momento en que el destinatario confirme la recepción.
     - En envíos multidestinatario, conservar el estado de entrega y lectura independiente para cada uno.
     - Permitir reenviar documentos ante fallos de entrega sin sobrescribir ni borrar los intentos fallidos previos.
     - Mantener la relación con el expediente original evitando generar copias huérfanas.
  4. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `MODALIDAD_ACUSE_RECIBO_NOTIFICACIONES`: Valores `EXPLICITO_CLIC_CONFIRMACION` (exige botón de aceptación de recibido) vs. `AUTOMATICO_POR_LECTURA` (toma la apertura como recepción con advertencia).
- **Criterios de Aceptación:**
  - [ ] Emitir un documento desde un departamento y comprobar que aparece de inmediato en su bandeja de salida.
  - [ ] Verificar que remitente, destinatario, fecha, versión documental y hashes quedan registrados en `EntregasDocumentales`.
  - [ ] Comprobar que un fallo de transmisión no se marque falsamente como entrega exitosa.
  - [ ] Abrir el documento desde la cuenta del destinatario y verificar que se registra la consulta sin marcarlo automáticamente como "Recibido Formalmente".
  - [ ] Confirmar formalmente la recepción y comprobar la generación del acuse con IP y marca de tiempo.
  - [ ] Enviar a múltiples destinatarios y verificar que cada uno conserva su propio estado de lectura y entrega.
  - [ ] Intentar consultar la bandeja de salida de otro departamento sin autorización y verificar que el acceso es denegado (error 403).
  - [ ] Comprobar que un reenvío conserva el historial del intento previo sin destruirlo.
  - [ ] Modificar una copia posterior del documento y verificar que el acuse original permanece vinculado a la versión efectivamente recibida.
- **Dependencias:** F34-Task04 (integridad criptográfica), F34-Task06 (notificaciones de envío y entrega), historial institucional.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5723-5755; clave TASK-130; asignación única: Secretaria -->

- **Avance C1.757 (2026-11-15):** se agregaron bandeja personal del emisor (getMyDepartmentalOutbox), alias sendInstitutionalDispatch, lote de despachos con un registro/acuse independiente por documento y destinatario, canales PLATAFORMA/CORREO con consentimiento explícito, modalidad tenant-scoped MODALIDAD_ACUSE_RECIBO_NOTIFICACIONES, y reconciliación del estado de correo al completar reintentos. Se conservan eventos de intentos previos y la apertura automática se etiqueta por separado; no se falsifica FechaConfirmacion.
- **Verificación de código/CI:** parseo USER y test de contrato PASS; GitHub Actions ima/department-scope-contract SUCCESS en Node 24. Harness de contrato aislado en V8 PASS para lote multi-documento, consentimiento, bandeja personal, filtro anti-impersonación y modo automático.
- **Brechas no cerradas:** Apps Script Web App no expone una IP cliente confiable en el contexto actual; no se registra una IP inventada. accounting-service/Code.gs está vacío y no existe fuente canónica de comprobantes contables para conectar. No hay proveedor push ni modelo de múltiples adjuntos en la emisión actual; el despacho por lote requiere un documento emitido canónico por destinatario para preservar ownership.
---



---

## TASK-227 — Sistema centralizado de notificaciones por eventos del workflow
**ID canónico:** TASK-227 · **Prioridad:** P1.

<!-- ID: TASK-227 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-16.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-227] [P1] [Notificaciones - Sistema Centralizado de Notificaciones por Eventos del Workflow]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-203 (ALTO/P1); parte de AUD-NG-206 (ALTO/P1).
- **Severidad:** Alta. **Objetivo:** restablecer la lectura de notificaciones con un contrato único, consistente y compatible con todos los productores.
- **Acción ejecutable:** declarar y validar explícitamente los filtros de `getUnifiedNotifications`; corregir la consulta que hoy puede producir `ReferenceError`; unificar el esquema de `BandejaNotificaciones` y el orden/tipo de sus columnas para `createUserNotification` y `sendMultiChannelNotification`; añadir migración/validación de registros históricos sin desplazar campos.
- **Archivos/módulos:** `backend/user-service/Code.gs`; `getUnifiedNotifications`; `getUserNotifications`; `getOrCreateSheet`; `createUserNotification`; `sendMultiChannelNotification`; hoja `BandejaNotificaciones`.
- **Dependencias/riesgos:** coordinar con TASK-316 y TASK-045; riesgo de interpretar campos desplazados como destinatario, fecha, estado o destino de acción.
- **Alcance:** contrato backend y persistencia de notificaciones; no asumir que la existencia de endpoints demuestra integración con paneles.
- **Criterios de aceptación:** lectura sin excepciones con hoja vacía y con datos; esquema único versionado; ambos productores escriben el mismo orden y tipos; filtros por usuario/categoría/estado funcionan; registros antiguos migrados o rechazados de forma explícita; pruebas de compatibilidad y regresión.
- **Prioridad:** P1. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; el informe documenta variables no declaradas y escrituras incompatibles de nueve y doce columnas.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task09`, `F23-Task12`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-016, F23-006, F23-004.
- **Problema Detectado:**
  Las notificaciones están distribuidas en diferentes funciones y no todas las transiciones generan avisos automáticos consistentes.
- **Requisitos Funcionales:**
  1. Centralizar la generación de notificaciones vinculadas a eventos del motor de flujos.
  2. Admitir notificaciones por:
     - Creación de solicitudes.
     - Asignación de tareas.
     - Cambio de responsable o derivación.
     - Aprobación de etapa.
     - Rechazo definitivo.
     - Devolución para correcciones.
     - Vencimiento próximo de SLA.
     - Escalamiento jerárquico.
     - Finalización y resolución del trámite.
     - Error crítico de procesamiento.
  3. Permitir configurar destinatarios por rol, departamento o usuario individual.
  4. Permitir definir plantillas dinámicas con variables de contexto.
  5. Incluir datos contextuales y enlaces directos a la operación.
  6. Diferenciar notificaciones informativas de tareas que requieren acción.
  7. Registrar el estado del envío en la bitácora.
  8. Evitar envíos duplicados de notificaciones.
  9. Permitir configuración de preferencias de notificación para avisos opcionales.
  10. Mantener los avisos obligatorios de seguridad y responsabilidad institucional.
  11. Permitir reintentar entregas fallidas.
  12. Evitar que una notificación enviada se interprete erróneamente como una aprobación de facto.
- **Comportamiento Esperado:**
  Los cambios del proceso generarán notificaciones mediante un mecanismo común, sin que cada módulo implemente su propio sistema aislado.
- **Criterios de Aceptación:**
  - [ ] Crear una solicitud y verificar que se despachan los avisos al asignado.
  - [ ] Aprobar y rechazar una etapa y verificar las notificaciones resultantes.
  - [ ] Simular un error de envío y comprobar que se encola para reintento.
  - [ ] Comprobar que no se envían notificaciones duplicadas ante reintentos.
  - [ ] Verificar que los destinatarios no reciben información ajena a sus permisos de acceso.

- **Ampliación C1.57 / T-UX-16 (2026-11-06):**
  - **AUD-NG-203 (ALTO/P1):** `getUnifiedNotifications` (backend/user-service/Code.gs:4033-4072) usa `categoria`, `leido` y `userId` sin declararlos; `getUserNotifications` delega directamente en esta función. Con filas existentes la consulta puede fallar por ReferenceError. Además, getOrCreateSheet define 9 columnas (línea 892), createUserNotification escribe 9 (5007-5030) y sendMultiChannelNotification escribe 12 con orden distinto (4818-4885); el lector interpreta mal las filas multicanal.
  - **AUD-NG-206 (ALTO/P1):** centralizar deduplicación para todos los productores. sendMultiChannelNotification busca la clave y luego hace append sin reserva atómica; llamadas concurrentes pueden duplicar. createUserNotification no acepta ni persiste clave. Coordinar con TASK-045.
  - Definir esquema versionado con ID estable, destinatario, tipo, origen, entidad relacionada, título, mensaje, categoría, prioridad, fecha, leído/fecha de lectura, enlace, acción requerida, estado de entrega y clave de deduplicación. Migrar o leer de forma compatible las filas históricas de 9/12 columnas.
  - Validar enlaces y contenido según TASK-475; no incluir notas internas ni interpretar una notificación como decisión de workflow.
  - **Criterios adicionales:** consultas con y sin filtros funcionan; contadores coinciden con filas autorizadas; los campos se leen correctamente en ambos formatos; dos creaciones concurrentes con la misma clave producen un evento; cada aviso contiene origen, fecha, contexto y destino.

- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9104-9133; clave TASK-229; asignación única: Secretaria -->

---



## Límites entre ambos
- El outbox almacena documento/versión/hash, destinatarios y estados Preparado, Envío Solicitado, Enviado, Entregado, Abierto/Consultado, Recibido Formalmente, Respondido, Devuelto/Rechazado y Fallido.
- La bandeja de notificaciones informa eventos, acciones y enlaces seguros; no acredita recepción formal.
- TASK-227 define el contrato de persistencia/lectura; TASK-108 define el ciclo probatorio de despacho. La integración debe mantener esquemas, permisos y eventos consistentes sin colapsar ambos modelos.
