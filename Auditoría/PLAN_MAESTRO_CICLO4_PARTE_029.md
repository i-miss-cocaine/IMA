# Plan Maestro IMA — Ciclo 4, parte activa 029
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación de firma avanzada y PSC
**Decisión:** TASK-041 y F22-TASK04 son el mismo entregable de integración PSC/firma avanzada y protección de credenciales. Se conserva TASK-041 como ID canónico provisional y F22-TASK04 como alias. **Prioridad:** P0 · **Estado Ciclo 4:** Pendiente de ejecución/revalidación.

**Fuentes:** `pendientes/Secretaria/Pendientes_legacy/Parte_007.md` (TASK-041, blob `4cb62a38fbb804d257f45299bc487a58c01ec619`); `Parte_001.md` (F22-TASK04, blob `9371093aa8c208805cc458c8ebfb556d16dbbf02`). Plan Maestro histórico: parte 019 (alias) y parte 020 (TASK-041).

---

## TASK-041 — Integración con firma electrónica avanzada y proveedores de certificación (Decreto 149-2013)
**ID canónico provisional:** TASK-041 · **Alias:** F22-TASK04.

<!-- ID: TASK-041 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-041] Integración con firma electrónica avanzada y proveedores de certificación (Decreto 149-2013)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección C (7), Sección E (F22-16) y Plan de Trabajo TAREA 22-04
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Cumplimiento normativo hondureño, contratos de matrícula vinculantes y convenios laborales docentes)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - Hoja `ConfiguracionFirmaAvanzada`
- **Dependencias Expuestas:** `F22-Task02`, `F22-Task03`, gestión documental, control de versiones, proveedores de certificación y revisión jurídica.
- **Descripción del Alcance:**
  La plataforma dispone de mecanismos de aceptación electrónica simple, pero no de una integración con un Prestador de Servicios de Certificación (PSC) que permita gestionar los casos que requieran firma electrónica avanzada bajo el marco legal de Honduras.
  Requerimientos Funcionales Detallados:
  1. Arquitectura de integración con proveedores de certificación:
     - Diseñar una arquitectura de integración con proveedores de firma electrónica y certificación compatibles con el marco normativo hondureño (Decreto Legislativo No. 149-2013 y Acuerdo Ejecutivo No. 41-2014).
     - Incorporar una capa de integración desacoplada del proveedor específico que permita configurar credenciales, endpoints, certificados y parámetros de cada proveedor de forma segura.
     - Permitir seleccionar el mecanismo de firma según la naturaleza del documento:
       * Aceptación electrónica simple.
       * Firma electrónica mediante proveedor externo.
       * Firma electrónica avanzada (con certificado X.509 v3 y sellado de tiempo cualificado), cuando corresponda.
  2. Gestión transaccional y validación:
     - Soportar: creación de solicitudes de firma, identificación y autenticación de firmantes, entrega del documento, recepción del resultado, recuperación del documento firmado, recepción y validación de certificados y consulta del estado de la transacción.
     - Verificar la autenticidad del resultado recibido y la integridad del documento.
     - Registrar el identificador de transacción proporcionado por el proveedor.
     - Gestionar fallos de comunicación, solicitudes pendientes, vencimientos, cancelaciones y reintentos sin generar firmas duplicadas.
     - No considerar una firma completada hasta recibir y verificar la confirmación correspondiente del proveedor.
  3. Consideraciones normativas hondureñas:
     - La plataforma no debe afirmar que una firma dibujada, un nombre escrito, un token o una casilla constituyen automáticamente una firma electrónica avanzada.
     - Los contratos de matrícula y laborales deben someterse a revisión jurídica para definir el mecanismo obligatorio.
- **Criterios de Aceptación:**
  - [ ] Los tipos de documentos pueden configurarse según el mecanismo de firma requerido.
  - [ ] Una solicitud externa puede crearse y consultarse.
  - [ ] La plataforma identifica correctamente los estados pendientes, completados, rechazados, cancelados y vencidos.
  - [ ] Un documento no se marca como firmado si el proveedor no confirma el resultado.
  - [ ] Se verifica la integridad del documento recibido.
  - [ ] Se conserva la evidencia de la transacción.
  - [ ] Los fallos de conexión no generan firmas duplicadas ni documentos inconsistentes.
  - [ ] La solución permite sustituir o incorporar otro proveedor sin reconstruir todo el módulo.
  - [ ] No se presentan como avanzadas las firmas que no cumplen los requisitos correspondientes.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4022-4056; clave TASK-085; asignación única: Secretaria -->

---



### Requisitos adicionales preservados desde F22-TASK04
- Adaptador desacoplado para PSC acreditado; solicitud real autenticada ligada a documento/hash.
- Callback validado mediante firma del proveedor, token/nonce anti-replay, certificado X.509, cadena de confianza y sello de tiempo.
- Recuperar PDF firmado y verificar hash contra el documento final.
- Secretos/API keys en gestor de secretos o PropertiesService protegido; nunca texto claro en hojas.
- El estado no puede fijarse por payload libre ni proveedor simulado; sin confirmación real del PSC no se declara firma avanzada completada.
- AUD-NG-062 detecta ausencia de llamada HTTP/validación criptográfica y posibilidad de fijar estado desde payload; AUD-NG-063 detecta API key en texto claro. Evidencia de cierre pendiente.

## Relación con tareas de firma
TASK-041 depende del hash binario de TASK-039 y del certificado probatorio de TASK-040. Son tres capas distintas: integridad, expediente probatorio e integración de firma avanzada. No fusionar TASK-039/TASK-040/TASK-041 entre sí.
