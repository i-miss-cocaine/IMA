# Plan Maestro IMA — Ciclo 4, parte activa 028
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación de integridad criptográfica y certificado
- **TASK-148 / TASK-039:** mismo entregable de vinculación criptográfica de firma, aprobación y versión documental mediante SHA-256/HMAC y bloqueo de versión. Se conserva TASK-148 como ID canónico provisional y TASK-039 como alias histórico. Los requisitos originales de TASK-039 se absorben sin pérdida en TASK-148; no implementar un segundo motor hash.
- **TASK-040 / F22-TASK03:** mismo entregable de certificado de finalización/expediente probatorio. Se conserva TASK-040 como ID canónico provisional y F22-TASK03 como alias.
- TASK-148 y TASK-040 son capas distintas: TASK-148 sella y verifica el documento firmado; TASK-040 genera y persiste el certificado probatorio.
- **Prioridad:** P0 para los cuatro registros. **Estado:** Pendiente de ejecución/revalidación.

**Fuentes:** `pendientes/Secretaria/Pendientes_legacy/Parte_006.md` (TASK-039/040, blob `c55a280e35c4ee997ae492fe8f357e17366d8aed`); `Parte_001.md` (F22-TASK03, blob `9371093aa8c208805cc458c8ebfb556d16dbbf02`); `Parte_027.md` (TASK-148, blob `0e0d13ef9879b3e8a2d72952b60b8c1638663f70`). Plan Maestro histórico: parte 019 y parte 020.

---

## TASK-148 — Vincular criptográficamente firmas, aprobaciones y documentos finales
**ID canónico provisional:** TASK-148 · **Aliases:** TASK-039, F22-TASK02, F40-TASK04 · **Prioridad:** P0.

<!-- ID: TASK-148 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-148] [P0] Vincular criptográficamente firmas, aprobaciones y documentos finales (F40-04)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 10 (No repudio y validación de versiones aprobadas)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`)
  - `backend/accounting-service/Code.gs` (`generateSchoolDocument`)
  - Hoja de Cálculo: `FirmasConformidades`
- **Subcapacidades Relacionadas:** F40-07, F40-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-08), D (E2E-03) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El registro de firmas usa un token pseudoaleatorio `VERIF-` (`Math.random()`) desconectado del contenido binario del documento. Alterar el archivo con posterioridad a la aprobación no invalida la firma, vulnerando el no repudio.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Sellado criptográfico y HMAC:*
     - Vincular la firma a: ID de documento, ID de versión, SHA-256 del binario exacto, Identidad del firmante, Fecha/hora ISO, Tipo de aceptación, Contexto de aprobación, Estado de validez.
     - Sustituir el token aleatorio por un identificador seguro HMAC-SHA256 (`Utilities.computeHmacSha256Signature`).
     - Separar conceptualmente: Aceptación interna del usuario, Firma electrónica institucional, Firma electrónica avanzada/certificada externa.
  2. *Bloqueo de versión y versiones correctivas:*
     - Si el documento se modifica tras ser firmado, conservar la versión firmada intacta y registrar la nueva como documento correctivo derivado.
     - Permitir verificar la firma contra el hash del documento y el historial de eventos.
     - Mantener el CUV ampliándolo para verificar la integridad del archivo emitido.
- **Criterios de Aceptación:**
  - [ ] Registrar firma almacena el hash SHA-256 de la versión exacta firmada.
  - [ ] Verificar documento original confirma la validez de la firma.
  - [ ] Alterar el binario provoca que la verificación de firma falle de inmediato.
  - [ ] Sustituir directamente el archivo firmado mediante operaciones ordinarias queda bloqueado.
  - [ ] Crear versiones correctivas preserva la versión firmada original y registra la nueva relación.
  - [ ] El sistema no atribuye validez de firma avanzada certificada si solo representa conformidad interna.
- **Dependencias:** F40-Task06, F40-Task08.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6371-6405; clave TASK-149; asignación única: Secretaria -->

---



### Requisitos adicionales preservados desde F22-TASK02 y F40-TASK04
- Persistir el PDF final real y calcular SHA-256 sobre sus bytes; no usar hash de URL, metadatos ni texto.
- Al verificar, recuperar el archivo y recalcular hash; discrepancia bloquea firma/uso.
- `registerDocumentSignature` deriva firmante/rol desde `_verifiedUserId`/`_verifiedRole`; no aceptar hash, firmante, rol o IP aportados por el cliente como autoridad.
- Reemplazar una versión aprobada exige nueva versión y nuevo flujo de rectificación/aprobación.
- Las solicitudes repetidas son idempotentes; la alteración binaria se detecta.
- AUD-NG-059/060 y F40-08 documentan hash de metadatos, ausencia de PDF final y confianza en payload cliente; evidencia de cierre pendiente.

### Requisitos preservados desde TASK-039
- Calcular SHA-256 sobre los bytes exactos del PDF final, no sobre texto, URL o metadatos.
- Guardar el hash junto al ID/versión documental, firmante, fecha/hora y contexto de aprobación.
- La verificación del original debe pasar; cualquier alteración del binario debe invalidar la firma.
- El CUV debe permitir verificar integridad; impedir sustitución directa y conservar versiones correctivas.

---

## TASK-040 — Certificado de finalización y expediente probatorio de cada firma
**ID canónico provisional:** TASK-040 · **Alias:** F22-TASK03 · **Prioridad:** P0.

<!-- ID: TASK-040 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T05.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-040] Certificado de finalización y expediente probatorio de cada firma
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-061; requisito 9; flujo de firmas y verificación CUV.
- **Severidad:** Crítica. **Objetivo:** emitir un certificado probatorio persistente y coherente con el estado real, las firmas y la versión exacta del documento.
- **Acción ejecutable:** persistir el certificado como artefacto inmutable con ID/versionado; invocar su generación al completar el flujo; determinar estado final con una máquina de estados explícita; verificar orden y estado de cada firmante; vincular certificado al hash binario y versión documental; permitir consultar su vigencia sin reconstruirlo únicamente en memoria.
- **Archivos/módulos:** `backend/user-service/Code.gs`; `generateSignatureAuditCertificate`; `registerDocumentSignature`; `FirmasConformidades`; `SolicitudesTramites`; `backend/accounting-service/Code.gs`; `verifySchoolDocumentByCUV`.
- **Dependencias/riesgos:** TASK-039 para hash del binario; TASK-351 para exposición CUV; riesgo de declarar completado un trámite pendiente/cancelado/vencido o presentar metadatos como certificado conservado.
- **Alcance:** certificado de finalización y expediente probatorio; no atribuir validez legal avanzada sin mecanismo de firma y análisis aplicables.
- **Criterios de aceptación:** certificado se crea y persiste al cumplirse condiciones de finalización; contiene secuencia/identidad/fecha/estado y hash de la versión exacta; estados Pendiente, Cancelada, Rechazada o Vencida no se etiquetan como exitosos; verificación consulta el artefacto persistido; alteración invalida comprobación.
- **Prioridad:** P0. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; la auditoría detecta objeto en memoria, ausencia de persistencia y clasificación incorrecta de estados.
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-19), Sección D y Plan de Trabajo TAREA 22-03
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Pista de auditoría probatoria, evidencia legal de consentimiento y estándar Certificate of Completion)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`, nueva función `generateSignatureAuditCertificate`)
  - `backend/accounting-service/Code.gs`
  - `FirmasConformidades`
  - `DocumentosEscolaresEmitidos`
- **Dependencias Expuestas:** `F22-Task02`, gestión de firmas, almacenamiento documental y trazabilidad.
- **Descripción del Alcance:**
  La plataforma conserva información básica de las conformidades, pero no genera un documento consolidado que permita revisar y verificar las evidencias de una transacción de firma para su validez legal ante terceros.
  Requerimientos Funcionales Detallados:
  1. Generador de Certificado de Finalización (Audit Trail):
     - Generar automáticamente un certificado de finalización asociado a cada proceso de firma completado, conteniendo:
       * Identificador único de la transacción.
       * Identificador y tipo de documento.
       * Nombre o descripción del documento.
       * Versión firmada.
       * Hash SHA-256 del archivo.
       * Relación completa de firmantes.
       * Nombre e identidad de cada firmante (según los datos verificados disponibles).
       * Rol con el que participó cada firmante.
       * Método de autenticación utilizado.
       * Fecha y hora exacta de cada aceptación (en formato UTC y Hora Oficial de Honduras GMT-6).


### Requisitos adicionales preservados desde F22-TASK03
- Certificado final independiente (PDF/JSON firmado según diseño) persistido en Drive con ID, versión y hash, vinculado al CUV.
- Incluir documento y versión, orden de firmantes, roles verificados, correos, timestamps, IP obtenida de fuente confiable, tokens y hash del documento.
- Generar solo después de completar válidamente todos los pasos/firmantes; Pendiente, Cancelada, Vencida o Rechazada nunca se etiquetan como éxito.
- Correcciones generan evidencia nueva versionada; no reconstruir el certificado únicamente en memoria.
- AUD-NG-061 detecta certificado en memoria, sin persistencia/disparador automático y clasificación incorrecta de estados. Evidencia de cierre pendiente.

## Relaciones
TASK-156 orquesta múltiples firmantes; TASK-148 sella la versión firmada; TASK-040 emite el certificado probatorio; TASK-041 integra PSC. Son capas complementarias, no duplicados entre sí.
