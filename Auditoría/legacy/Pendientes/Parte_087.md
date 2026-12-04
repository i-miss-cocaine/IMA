- **Descripción del Alcance:** Calcular y registrar el tratamiento salarial/subsidio aplicable a incapacidades aprobadas por IHSS. No marcar una incapacidad como procesada si no se ha aplicado el importe o tratamiento correspondiente.
- **Criterios de Aceptación:** Las incapacidades no se descuentan como ausencias injustificadas; los importes se calculan con reglas vigentes; cada registro se procesa una sola vez y conserva su referencia de origen.
- **Estado:** [ ] Pendiente

### [AUD-NG-021] Completar el cálculo anualizado del ISR con saldo pendiente y parámetros por ejercicio
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-021
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** calculatePayrollPeriod, PoliticasFiscales, PlanillasNomenclatura, retenciones ISR históricas
- **Descripción del Alcance:** Proyectar ingresos conforme a meses efectivos restantes, restar retenciones acumuladas y distribuir el saldo anual pendiente. Leer tramos, deducciones y vigencias desde parámetros fiscales versionados, sin constantes anuales hardcodeadas.
- **Criterios de Aceptación:** Casos de ingreso a mitad de año, aumento salarial y retenciones previas coinciden con cálculo independiente basado en tabla oficial del ejercicio; planillas históricas conservan los parámetros aplicados.
- **Estado:** [ ] Pendiente

### [AUD-NG-022] Parametrizar aportaciones patronales y demostrar su contabilización
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-022
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** calculatePayrollPeriod, PoliticasFiscales, PlanillasNomenclatura, AsientosContables
- **Descripción del Alcance:** Obtener porcentajes, techos, bases y vigencias patronales desde políticas versionadas. Integrar el gasto y pasivo patronal al asiento contable automático sin afectar el salario neto del trabajador.
- **Criterios de Aceptación:** Cada período usa parámetros vigentes; se preservan versiones históricas; el asiento patronal cuadra por partida doble y no se duplica ante reintentos.
- **Estado:** [ ] Pendiente

### [AUD-NG-023] Sustituir pruebas simuladas de compras e inventario por pruebas de comportamiento
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-023
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs, tests/regression/
- **Dependencias Expuestas:** runPhase18PurchasingAndSuppliersRegressionSuite, runPhase19InventoryAndAssetsRegressionSuite, persistencia, Kardex, compras y activos
- **Descripción del Alcance:** Hacer que las pruebas ejerciten funciones de producción mediante dependencias aisladas, datos controlados y verificaciones de persistencia, permisos, concurrencia y rollback. Mantener separadas las pruebas de lógica pura y las de integración.
- **Criterios de Aceptación:** Cada criterio de aceptación de F18/F19 tiene una prueba que invoca el flujo real; las pruebas detectan errores de persistencia y no solo resultados calculados en variables locales.
- **Estado:** [ ] Pendiente

### [AUD-NG-024] Vincular las decisiones de workflow con identidad autenticada y asignación de etapa
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-024
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** processWorkflowDecision, validateRolePermission, SolicitudesTramites, RevisionesDecisionesTramite
- **Descripción del Alcance:** Tomar el revisor exclusivamente de _verifiedUserId; validar rol y asignación contra la definición y etapa de cada workflow; impedir decisiones fuera del ámbito asignado.
- **Criterios de Aceptación:** revisorId manipulado no altera el autor; un usuario no asignado no puede aprobar/rechazar; cada decisión queda vinculada a identidad y etapa autorizadas.

- **Ampliación de evidencia C1.57 / T-UX-16 (2026-11-06):** processWorkflowDecision (backend/user-service/Code.gs:6757-6818) calcula callerId como revisorId || payload._verifiedUserId || "Revisor"; un revisorId enviado por el cliente prevalece sobre la identidad verificada. La autorización debe comprobarse contra _verifiedUserId y asignación persistida. Se mantiene AUD-NG-024.

- **Estado:** [ ] Pendiente

### [AUD-NG-025] Hacer atómica la reserva de claves de idempotencia
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-025
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** checkAndRegisterIdempotencyKey, saveIdempotentResult, CacheService, doPost
- **Descripción del Alcance:** Reservar la clave de idempotencia antes de ejecutar la operación mediante mecanismo atómico y persistente; distinguir en curso, completada y fallida; devolver el mismo resultado ante duplicados concurrentes.
- **Criterios de Aceptación:** Dos solicitudes simultáneas con igual clave ejecutan el efecto una sola vez; claves reutilizadas con payload distinto se rechazan; la idempotencia crítica no depende únicamente de caché volátil.
- **Estado:** [ ] Pendiente

### [AUD-NG-026] Completar la continuidad y cobertura de datos de la cadena de auditoría de workflows
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-026
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** processWorkflowDecision, verifyWorkflowDecisionAuditChain, RevisionesDecisionesTramite, computeDocumentSHA256
- **Descripción del Alcance:** Incluir en el hash todos los campos cuya integridad se promete proteger y verificar que cada hashPrevio coincide con el hashActual del evento anterior. Definir anclaje o autenticación criptográfica que impida recalcular hashes libremente tras modificar la hoja.
- **Criterios de Aceptación:** Alterar observaciones, actor, decisión, fecha o enlace previo produce una inconsistencia; la verificación comprueba continuidad global y por solicitud.
- **Estado:** [ ] Pendiente

### [AUD-NG-027] Vincular las conformidades con la identidad verificada y el documento exacto
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-027
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** registerDocumentSignature, FirmasConformidades, _verifiedUserId, _verifiedRole, generateSignatureAuditCertificate
- **Descripción del Alcance:** Obtener firmante y rol desde la sesión autenticada; exigir documentoHash calculado sobre el documento exacto y verificar que el firmante esté autorizado para ese trámite. No presentar un hash SHA-256 de datos controlados por el cliente como prueba de firma avanzada.
- **Criterios de Aceptación:** No es posible firmar en nombre de otro usuario; toda conformidad se vincula a documento y versión identificables; los registros incompletos o sin autorización se rechazan.
- **Estado:** [ ] Pendiente


---

### [AUD-NG-028] Completar el cálculo, cierre, boletas y contabilización de beneficios extraordinarios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-028
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** calculateExtraordinaryPayroll, updatePayrollPeriodStatus, generatePayrollReceiptPDF, ContratosLaborales, ExpedientesLaborales, PlanillasNomenclatura, AnticiposPrestamosEmpleado, BoletasPago, AsientosContables, recordAccountingJournalEntry
- **Descripción del Alcance:** Ajustar el motor de décimo tercer y décimo cuarto mes para calcular el beneficio considerando la vigencia de cada contrato y los cambios salariales dentro del período de acumulación, conforme a la regla salarial aplicable. Corregir el cálculo de aportaciones patronales del cierre genérico para que los valores cero explícitos de beneficios extraordinarios no activen tasas de respaldo. Implementar la emisión y persistencia de una boleta PDF individual vinculada inequívocamente a planillaId y empleadoId. Generar asientos contables específicos y diferenciados para el pasivo y gasto de cada beneficio, conservando el ciclo de aprobación/cierre y evitando contabilizaciones duplicadas.
- **Criterios de Aceptación:** Los períodos con más de un contrato o cambio salarial se calculan por tramos y con base salarial verificable; los beneficios extraordinarios con aportaciones patronales en cero conservan esos ceros al aprobarse/cerrarse; cada empleado obtiene un PDF real almacenado y vinculado a la planilla y al beneficio correctos; cada planilla extraordinaria genera un asiento equilibrado con cuentas diferenciadas; la misma planilla no puede generar boletas o asientos duplicados; las pruebas cubren períodos completos, ingresos/salidas parciales, cambios contractuales, anticipos, aprobación y cierre.
- **Estado:** [ ] Pendiente


---

### [AUD-NG-029] Reforzar la validación de cantidades, referencias e idempotencia en recepciones de compra
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-029
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** recordPurchaseReceipt, recordInventoryMovement, getPurchaseReceipts, OrdenesCompra, RecepcionesCompra, InventariosKardex
- **Descripción del Alcance:** Validar cada artículo recibido contra las partidas autorizadas de la orden y rechazar artículos no incluidos, salvo autorización excepcional registrada. Calcular el saldo pendiente por partida y bloquear cantidades superiores a las autorizadas o requerir una aprobación excepcional trazable. Incorporar una clave de idempotencia persistente por recepción y propagar una referencia única al movimiento de Kardex para impedir duplicaciones ante reintentos. Implementar el registro de devoluciones posteriores y descontarlas de las cantidades conformes acumuladas, manteniendo el historial documental.
- **Criterios de Aceptación:** No se acepta un artículo ajeno a la orden sin autorización; no se reciben unidades por encima del saldo autorizado sin excepción documentada; repetir la misma solicitud no crea otra recepción ni otro movimiento Kardex; cada movimiento se vincula a una recepción mediante referencia persistente; las devoluciones reducen las cantidades netas recibidas y ajustan existencias; se prueban recepciones parciales, múltiples partidas, daños, rechazos, excesos, devoluciones y reintentos concurrentes.
- **Estado:** [ ] Pendiente

---
## Tareas derivadas de la auditoría técnica del 2026-11-04

### [AUD-NG-032] Restringir el acceso y las operaciones sobre expedientes sensibles de seguimiento estudiantil
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-032 (F10-Task01 y F11-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** validateRolePermission, getAttendanceFollowupCases, saveAttendanceFollowupCase, addCaseFollowUpNote, ROLE_PERMISSIONS, expedientes de seguimiento estudiantil
- **Descripción del Alcance:** Derivar el rol privilegiado exclusivamente de la sesión verificada; impedir que authRole del payload prevalezca sobre _verifiedRole. Aplicar autorización por expediente y categoría en lectura, creación y agregado de notas. Ejecutar la protección confidencial aunque categoriaCaso se omita o manipule. Verificar que el usuario tenga autorización sobre el expediente concreto.
- **Criterios de Aceptación:** Una cuenta Secretaria no obtiene acceso confidencial enviando authRole de Consejeros; omitir o manipular categoriaCaso no evita restricciones; las operaciones de escritura rechazan expedientes ajenos; las notas confidenciales no se exponen a roles no autorizados; se prueban roles, categorías omitidas/manipuladas y expedientes de otros estudiantes.
- **Estado:** [ ] Pendiente

### [AUD-NG-033] Validar importes contables y vincular las aprobaciones de compra con la identidad verificada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-033 (F11-Task02)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** recordAccountingJournalEntry, verifyAccountingIntegrity, approvePurchaseOrder, createPurchaseOrder, validateRolePermission, AsientosContables, OrdenesCompra
- **Descripción del Alcance:** Rechazar importes no numéricos, NaN e infinitos antes de calcular el equilibrio. Unificar los campos débito/crédito entre registro y verificación. Obtener al aprobador exclusivamente de _verifiedUserId y derivar al solicitante de la sesión verificada; impedir que userId, actorId, authenticatedUserId o solicitanteUserId del payload suplanten a los actores reales.
- **Criterios de Aceptación:** Un asiento con texto no numérico o valores no finitos es rechazado y nunca queda Asentado; el verificador detecta desequilibrios con los campos persistidos; el aprobador coincide con _verifiedUserId; no se puede crear o aprobar una orden atribuyéndola a otra persona; se prueban importes válidos, inválidos, desequilibrios y suplantación.
- **Estado:** [ ] Pendiente

### [AUD-NG-034] Aplicar autorización por participante e identidad verificada al centro de comunicaciones institucionales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-034 (F11-Task03)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs, dashboard-direccion.html, js/secretary.js, js/teacher.js
- **Dependencias Expuestas:** getInstitutionalConversations, getConversationMessages, sendInstitutionalMessage, archiveInstitutionalConversation, validateRolePermission, _verifiedUserId, _verifiedRole, adjuntosUrls, participantes
- **Descripción del Alcance:** Exigir identidad autenticada en consulta, lectura, envío y archivo. Filtrar conversaciones y mensajes por pertenencia efectiva; derivar remitenteUserId del servidor; impedir lectura con solo conversationId; comprobar participación antes de archivar. Validar propiedad y permisos de cada adjunto. Completar la integración de interfaz sin asumir que existe js/principal.js.
- **Criterios de Aceptación:** Omitir o manipular userId no amplía conversaciones; conocer conversationId no permite leer sin ser participante; remitente coincide con _verifiedUserId; solo participantes autorizados archivan; adjuntos ajenos se rechazan; las interfaces que ofrecen mensajería consumen endpoints existentes y manejan respuestas y errores.
- **Estado:** [ ] Pendiente

### [AUD-NG-035] Incorporar vigencia, programación y segmentación autenticada en comunicados institucionales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-035 (F11-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** createInstitutionalAnnouncement, getInstitutionalAnnouncements, ComunicadosInstitucionales, validateRolePermission, _verifiedUserId, _verifiedRole
- **Descripción del Alcance:** Ampliar el modelo con inicio/fin de vigencia y estados de borrador, programado, publicado y retirado. Validar fechas y transiciones en servidor. Resolver audiencia y permisos desde la sesión verificada y relaciones institucionales persistidas, no desde el payload. Excluir comunicados fuera de vigencia o cuya fecha de publicación no haya llegado.
- **Criterios de Aceptación:** Se pueden guardar borradores; los programados no aparecen antes de su inicio; los vencidos dejan de mostrarse; los cambios de estado requieren permisos verificados; manipular audiencia o rol no permite consultar comunicados ajenos; se prueban límites temporales y transiciones inválidas.
- **Estado:** [ ] Pendiente

### [AUD-NG-036] Verificar la relación legal del tutor y la identidad en solicitudes y confirmaciones de lectura
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-036 (F11-Task05)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs
