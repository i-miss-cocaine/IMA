# Plan Maestro IMA — Ciclo 4, parte activa 032
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Clasificación de trazabilidad y firmas

### TASK-297 — Fortalecimiento de firmas, conformidades y evidencias
**Clasificación:** requisito compuesto/solapado; no crear implementación paralela. Sus criterios se distribuyen en:
- TASK-148: SHA-256/HMAC, identidad, versión exacta, bloqueo y verificación de alteraciones.
- TASK-040: certificado/hoja de evidencias y vinculación al CUV.
- TASK-041: distinción legal entre aceptación simple, firma institucional y firma avanzada certificada.
- TASK-156: orden y estados de múltiples firmantes.
Se conserva TASK-297 como origen de requisitos y se verifica cobertura por cada tarea canónica.

**Fuente:** `Secretaria/Pendientes_legacy/Parte_036.md`, blob `752d69fe6a3ac4b7ad1fd10c41902a5adebba459`.

<!-- ID: TASK-297 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-297] [F31-T16] [P1] Fortalecimiento de Firmas, Conformidades y Evidencias de Aprobación
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 16
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`, `verifyDocumentSignatureIntegrity`)
  - Hoja: `FirmasConformidades`, `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F31-11, F31-15.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-11) y Backlog de Implementación F31-T16.
- **Problema o Carencia:**
  El registro de firmas con token y hash aporta trazabilidad, pero se requiere diferenciar con rigor técnico y legal entre aceptación electrónica simple, conformidad registrada, firma manuscrita digitalizada y firma electrónica avanzada bajo el marco normativo aplicable (Decreto 149-2013).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Diferenciación de modalidades de firma:*
     - Aceptación simple (checkbox de consentimiento con marca de tiempo e IP).
     - Firma manuscrita digitalizada (trazo capturado en Canvas incrustado visualmente).
     - Firma electrónica institucional (asociada a la identidad del usuario con hash SHA-256 del documento y token de verificación).
  2. *Metadatos y sellado de integridad:*
     - Identidad del firmante (`userId`, DNI, rol), contexto de la operación, fecha/hora exacta.
     - Hash criptográfico SHA-256 del documento al momento de la firma para verificar que el contenido no ha cambiado posteriormente.
     - Soporte para flujos de múltiples firmantes con orden secuencial de intervención obligatorio.
     - Imposibilidad de reutilizar una evidencia de firma en otro documento o versión distinta.
  3. *Certificado de evidencia de firma:*
     - Generar hoja de evidencias o resumen de firmas anexable al documento PDF con código de verificación.
- **Criterios de Aceptación:**
  - [ ] Cada firma queda indisolublemente vinculada al hash de la versión exacta del documento firmado.
  - [ ] Cualquier alteración posterior del archivo se detecta al recalcular el hash criptográfico.
  - [ ] La interfaz comunica con total claridad el alcance y tipo de firma registrado sin atribuir falsas equivalencias legales.
  - [ ] Se respeta el orden estricto de intervención en flujos de firmas mancomunadas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11284-11316; clave TASK-301; asignación única: Secretaria -->

---



---

### TASK-313 — Trazabilidad documental, integridad criptográfica y ciclo de vida de firmas
**Clasificación:** requisito independiente relacionado con TASK-148/TASK-040/TASK-153. El hash y la versión firmada se cubren en TASK-148; la ficha consolidada del expediente (solicitud, subsanaciones, adjuntos, decisiones, firmas, PDF y CUV) es un entregable de legajo digital que no debe perderse al deduplicar.

**Fuente:** `Secretaria/Pendientes_legacy/Parte_038.md`, blob `22c7e2c9e56f517a4ed077f1731f61ea1a9c4179`.

<!-- ID: TASK-313 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-313] [P1] Fortalecimiento de la Trazabilidad Documental, Integridad Criptográfica y Ciclo de Vida de Firmas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 8
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`, `verifyDocumentSignatureIntegrity`, `getCompleteRequestDossierAuditTrail`)
  - `backend/accounting-service/Code.gs`
  - Hoja: `SolicitudesTramites`, `RevisionesDecisionesTramite`, `FirmasConformidades`, `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F33-12, F33-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-12, F33-14) y Plan de Implementación F33-Task07.
- **Problema Detectado y Riesgos:**
  Se requiere consolidar la relación indisoluble entre la solicitud original, sus evidencias adjuntas, las subsanaciones intermedias, las firmas electrónicas registradas y el documento final PDF emitido con CUV, certificando que el archivo final no haya sufrido alteraciones posteriores.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Integridad criptográfica mediante Hash SHA-256:*
     - Calcular el hash SHA-256 sobre los bytes exactos del documento final PDF firmado y registrarlo en `FirmasConformidades`.
     - Comprobación de integridad: al consultar o descargar el documento, recalcular el hash; si difiere, alertar sobre alteración documental.
     - Vincular cada firma a la versión exacta del documento; si el trámite sufre correcciones posteriores, la firma anterior no convalida la nueva versión.
  2. *Expediente documental institucional unificado (Legajo Digital):*
     - Ficha consolidada que integra: solicitud original, versiones de subsanación, evidencias adjuntas, historial de decisiones de revisores con marcas de tiempo, firmas registradas y PDF emitido con su CUV y correlativo anual.
     - Consulta pública del CUV que certifique autenticidad sin revelar datos confidenciales protegidos.
- **Criterios de Aceptación:**
  - [ ] El hash SHA-256 coincide exactamente con el archivo almacenado en Drive.
  - [ ] Cualquier alteración manual del archivo PDF firmado es detectada por el verificador de integridad.
  - [ ] Una firma registrada no puede reutilizarse en otra versión o trámite distinto.
  - [ ] El expediente unificado permite auditar el ciclo de vida completo de principio a fin.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11710-11748; clave TASK-315; asignación única: Secretaria -->

---



---

### TASK-472 — Optimización de firmas y conformidades dentro de los procesos
**Clasificación:** requisito de interfaz/consulta y control de duplicados relacionado con TASK-148/TASK-156; no es duplicado del motor criptográfico ni de la orquestación multifirmante.
**Contradicción de estado:** la fuente dice “Estado de Partida: Completa y verificada. No requiere reconstrucción”, pero al final marca “Estado: Pendiente”. Preservar ambos datos; verificar evidencia histórica antes de reabrir o cerrar.

**Fuente:** `Secretaria/Pendientes_legacy/Parte_049.md`, blob `5d5d3182da5581552a31a7110d32381795e47b2c`.

<!-- ID: TASK-472 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-472] [P3] [Firmas Institucionales - Optimización de Firmas y Conformidades dentro de los Procesos]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `FirmasConformidades`, `F23-Task06`, `F23-Task24`.
- **Capacidades Relacionadas:** F23-017.
- **Estado de Partida:** Completa y verificada. No requiere reconstrucción.
- **Requisitos Funcionales:**
  1. Conservar el mecanismo existente de registro de firmas y conformidades en `FirmasConformidades`.
  2. Mantener la vinculación estrecha entre firma, documento emitido, usuario firmante, proceso y etapa del workflow.
  3. Preservar los mecanismos de integridad criptográfica existentes (cálculo y validación de hash SHA-256).
  4. Permitir consultar y previsualizar las conformidades firmadas directamente desde el historial del proceso.
  5. Mejorar la presentación visual del estado de firma en la interfaz institucional.
  6. Diferenciar claramente los estados: `Pendiente de Firma`, `Firmado`, `Rechazado`, `Firma Inválida / Revocada`.
  7. Evitar registrar dos veces la misma conformidad sobre una etapa resuelta.
  8. Mantener inalterables las firmas históricas aunque el flujo cambie de versión o estructura.
- **Criterios de Aceptación:**
  - [ ] Firmar digitalmente una etapa de workflow de prueba.
  - [ ] Consultar la conformidad y verificar su vinculación con el documento y la decisión.
  - [ ] Intentar firmar dos veces la misma etapa y comprobar que se bloquea la duplicación.
  - [ ] Publicar una nueva versión del flujo y comprobar que las firmas de instancias previas permanecen válidas.
  - [ ] Verificar que la verificación criptográfica confirma la autenticidad de la firma registrada.
- **Estado:** [ ] Pendiente


---



## Criterios de reconciliación
- No fusionar TASK-297/TASK-313/TASK-472 como una sola tarea; sus objetivos son compuesto, expediente documental e interfaz/consulta, respectivamente.
- No repetir el trabajo de hash/certificado/multifirmante ya mapeado en partes 028–030; verificar cobertura y evidencia por criterio.
- El expediente unificado debe preservar versiones, subsanaciones, decisiones y CUV sin divulgar datos protegidos.
