# Plan Maestro IMA — Ciclo 4, parte activa 030
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación de firma multifirmante
**Decisión:** TASK-156, TASK-213 y F22-TASK06 describen el mismo flujo de solicitudes multifirmantes con orden secuencial/paralelo, participantes y condición de cierre. Se conserva **TASK-156** como ID canónico provisional; **TASK-213**, **F22-TASK06** y **F41-TASK04** quedan como aliases históricos. No crear tres implementaciones.
**Prioridad en conflicto:** TASK-156 declara P0; TASK-213 y F22-TASK06 declaran P1. No resolver por suposición; preservar la discrepancia para priorización formal del Plan Maestro.
**Estado:** Pendiente de ejecución/revalidación. No se acredita cierre en las fuentes.

**Fuentes:** `pendientes/Secretaria/Pendientes_legacy/Parte_028.md` (TASK-156, blob `e78c1665426154633275f5c8c724343c39229962`); `Parte_029.md` (F22-TASK06, blob `9e5af1d0624ddada231caea8d1259553f86105af`); `Parte_033.md` (TASK-213, blob `b8e6db115c7a5ea2c5c0aee599fe92f3f155fe39`). El Plan Maestro histórico conserva los IDs de origen; mantener sus enlaces y dependencias.

---

## TASK-156 — Gestión integral del ciclo de vida de solicitudes de firma multifirmante
**ID canónico provisional:** TASK-156 · **Aliases:** TASK-213, F22-TASK06, F41-TASK04.

<!-- ID: TASK-156 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-156] [P0] Gestión integral del ciclo de vida de solicitudes de firma multifirmante
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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



### Requisitos adicionales preservados desde TASK-213 y F22-TASK06
- Definir por firmante identidad, rol, relación con estudiante/proceso, tipo de participación, mecanismo de autenticación, orden y fecha límite.
- Permitir etapas mixtas secuenciales/paralelas y reglas de completitud: todos los obligatorios, cualquiera de los autorizados o participantes opcionales.
- Casos: ambos padres/tutores, tutor y Dirección, docente y coordinador, empleado y representante institucional.
- Ningún participante firma por otro sin autorización válida; registrar cada acción individualmente.
- Rechazo, declinación, cancelación o caducidad producen el resultado configurado y bloquean cierre cuando falta una firma obligatoria.
- Certificado final identifica todos los firmantes, rol, orden, fecha y evidencia.
- Reintentos/firmas duplicadas son idempotentes; una transacción incompleta nunca se presenta como finalizada.


### Requisitos adicionales preservados desde F41-TASK04
- Estados verificables Borrador, Enviado, Entregado, Visto, Firmado, Rechazado, Cancelado y Vencido.
- Tokens criptográficamente seguros, de un solo uso, revocables y con expiración.
- Reintentos de notificación no duplican eventos ni firmas; registrar cada transición.
- El registro final no sustituye evidencia separada de entrega/lectura.

## Relaciones con TASK-148/040/041
TASK-156 orquesta participantes y estados. TASK-148/TASK-039 vincula criptográficamente documento/versión/firma; TASK-040 genera certificado probatorio; TASK-041 integra PSC. Son capas complementarias, no duplicados de la orquestación multifirmante.
