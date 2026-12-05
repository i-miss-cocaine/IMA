# Plan Maestro IMA — Ciclo 4, parte activa 028
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación de hash y certificado probatorio
**Decisión:** TASK-040 y F22-TASK03 son el mismo entregable de certificado probatorio inmutable. Se conserva TASK-040 como ID canónico provisional y F22-TASK03 como alias. TASK-039 es un subrequisito técnico distinto (hash SHA-256 del PDF final) y dependencia de TASK-040.

**Fuentes:** `pendientes/Secretaria/Pendientes_legacy/Parte_006.md` (TASK-039/TASK-040, blob `c55a280e35c4ee997ae492fe8f357e17366d8aed`); `Parte_001.md` (F22-TASK03, blob `9371093aa8c208805cc458c8ebfb556d16dbbf02`). Plan Maestro histórico: partes 019 y 020. Ambos requisitos P0 y pendientes de revalidación.

---

## TASK-039 — Hash SHA-256 y vinculación criptográfica de las firmas con los documentos
**ID canónico:** TASK-039 · **Prioridad:** P0 · **Estado:** Pendiente de ejecución/revalidación.  
**Dependencia de:** TASK-040 y TASK-041; no fusionar.

<!-- ID: TASK-039 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T05.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-039] Hash SHA-256 y vinculación criptográfica de las firmas con los documentos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-059; requisito 9; emisión y verificación CUV.
- **Severidad:** Crítica. **Objetivo:** demostrar integridad del archivo emitido y detectar alteraciones posteriores, no solo conservar un hash de metadatos.
- **Acción ejecutable:** generar/obtener el PDF definitivo; calcular SHA-256 sobre sus bytes; persistir hash asociado a versión/archivo; recuperar el binario durante verificación CUV y recalcular hash; bloquear o marcar como alterado si falta el archivo o el hash no coincide.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`; `computeDocumentSHA256`; `generateSchoolDocument`; `verifySchoolDocumentByCUV`; `DocumentosEscolaresEmitidos`; almacenamiento Drive.
- **Dependencias/riesgos:** generación y custodia real del PDF; TASK-351 para estado/privacidad CUV; riesgo de confundir hash de metadatos con integridad binaria.
- **Alcance:** integridad del binario final y su versión exacta; SHA-256 no prueba por sí solo autoría ni validez legal de una firma.
- **Criterios de aceptación:** el PDF existe como archivo persistido; hash calculado sobre bytes; hash se conserva por versión; verificación vuelve a calcular y comparar; alteración, ausencia o sustitución genera rechazo/alerta; pruebas de corrupción y re-subida.
- **Prioridad:** P0. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; el informe indica hash de metadatos y referencia Drive sintética, sin recálculo de bytes del PDF.
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-15), Sección G (Defecto 2) y Plan de Trabajo TAREA 22-02
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Integridad documental matemática, valor probatorio inalterable y no repudio)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`generateSchoolDocument`, `verifySchoolDocumentByCUV`)
  - `backend/user-service/Code.gs` (`registerDocumentSignature`)
  - `DocumentosEscolaresEmitidos`
  - `FirmasConformidades`
- **Dependencias Expuestas:** Generación documental, almacenamiento de Drive, registros de firmas, control de versiones y certificados de finalización.
- **Descripción del Alcance:**
  El sistema registra una conformidad digital mediante un token, una fecha y una dirección IP, pero no demuestra criptográficamente que el archivo firmado sea exactamente el mismo que existía al momento de la aceptación.
  Requerimientos Funcionales Detallados:
  1. Huella criptográfica SHA-256 sobre bytes definitivos:
     - Calcular una huella criptográfica SHA-256 del documento definitivo que será aceptado o firmado:
       `hashSHA256 = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, documentBytes)`
       `hashHex = bytesToHex(hashSHA256)`
     - Calcular el hash sobre los bytes del archivo PDF definitivo, no únicamente sobre el HTML de la plantilla o los datos JSON utilizados para generarlo.
     - Asociar la huella al registro de firma y al documento correspondiente en `FirmasConformidades` y `DocumentosEscolaresEmitidos`.
  2. Metadatos de la vinculación criptográfica:
     - Registrar: identificador del documento, identificador de la solicitud de firma, hash SHA-256, versión del documento, identidad del firmante, rol del firmante, fecha y hora de aceptación, método de autenticación utilizado e identificador de la transacción.
     - Diferenciar entre: Hash del documento antes de la firma, Hash del documento final firmado y Hash de los anexos o evidencias (cuando corresponda).
  3. Verificación de inmutabilidad:
     - Impedir que una modificación posterior del documento se presente como parte de la misma firma.
     - Permitir verificar la integridad de un documento comparando su hash actual con el hash registrado al momento de la firma.
     - Si el documento cambia, generar una nueva versión y solicitar nuevamente las firmas que correspondan; una nueva versión nunca hereda las firmas anteriores.
     - Vincular cada firma con una versión concreta e inmutable del documento.
- **Criterios de Aceptación:**
  - [ ] Cada documento firmado tiene un hash SHA-256 asociado y persistido en la base de datos.
  - [ ] El hash corresponde al archivo PDF definitivo generado en Drive.
  - [ ] La verificación de un archivo sin modificaciones devuelve un resultado válido.
  - [ ] La modificación de un solo byte provoca que la verificación de integridad falle inmediatamente.
  - [ ] Una nueva versión del documento no hereda las firmas de una versión anterior.
  - [ ] Las firmas conservan su vínculo con el documento y versión originales.
  - [ ] El historial permite identificar cuándo se generó cada huella y a qué archivo corresponde.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2153-2200; clave TASK-040; asignación única: Secretaria -->

---



---

## TASK-040 — Certificado de finalización y expediente probatorio de cada firma
**ID canónico provisional:** TASK-040 · **Alias:** F22-TASK03 · **Prioridad:** P0 · **Estado:** Pendiente de ejecución/revalidación.  
**Dependencias:** TASK-039 (hash del binario), TASK-351 (estado/privacidad CUV), flujo multifirmante.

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

## Relación
TASK-039 valida integridad binaria; TASK-040 emite el expediente probatorio. Son capas distintas del mismo ciclo documental. F11-TASK05 (consentimiento familiar) y TASK-085 (acceso temporal) se relacionan, pero no son duplicados.
