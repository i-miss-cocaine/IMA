# Plan Maestro IMA — Ciclo 4, parte activa 037
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación de migración, integridad y verificación documental
- **TASK-262 / F29-TASK11:** mismo entregable de migración documental con verificación SHA-256 antes/después, manifiesto, permisos y vínculo de expediente. TASK-262 se conserva como canónico provisional y F29-TASK11 como alias.
- **Prioridad en conflicto:** TASK-262 P1; F29-TASK11 P2. Mantener discrepancia hasta priorización vigente.
- **TASK-351:** verificador público CUV con DTO mínimo y minimización de datos; independiente de la migración binaria, relacionado con TASK-148/TASK-040.
- **TASK-441:** generación/incrustación de QR que dirige al verificador CUV; extensión UX de TASK-351, no duplicado.
- **TASK-458:** marcas de agua dinámicas en copias derivadas; independiente, relacionado con TASK-085/TASK-351/TASK-153; el original y su hash no se modifican.

**Fuentes:** TASK-262 `Secretaria/Pendientes_legacy/Parte_034.md` blob `cec50e587bb2e24e3364bc887156bbc318b56c66`; F29-TASK11 `Parte_042.md` blob `c0f0380639b9074e77fbbbe61a56c562889da3e3`; TASK-351 `Parte_041.md` blob `65d2b4e677014edebf8fce979b09e59455ea6af9`; TASK-441 `Parte_045.md` blob `48f54700491b867bc3ebc22f70c7238c67559d97`; TASK-458 `Parte_047.md` blob `f2259a40b1a1080c1872c1fc21907244389f76bd`.

---

## TASK-262 — Migración e integridad criptográfica de documentos y archivos institucionales
**ID canónico provisional:** TASK-262 · **Alias:** F29-TASK11 · **Prioridad:** P1/P2 en conflicto.

<!-- ID: TASK-262 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-262] [P1] Migración e Integridad Criptográfica de Documentos y Archivos Institucionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 7
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`verifyAndMigrateDriveDocumentsBatch`)
  - Google Drive API / Carpetas de almacenamiento institucional
  - Hojas: `DocumentosEscolaresEmitidos`, `ExpedientesAlumnos`
- **Subcapacidades Relacionadas:** F29-08, F29-21.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task04].
- **Problema Detectado y Riesgos:**
  Los documentos institucionales se relacionan mediante URLs de Google Drive. Si las carpetas se reorganizan, los enlaces web se rompen. Asimismo, no existe una verificación criptográfica de que los archivos trasladados conservan su contenido íntegro sin alteraciones o corrupciones.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Identificador inmutable y metadatos:*
     - Almacenar el `driveFileId` persistente en lugar de enlaces web temporales.
     - Registrar metadatos: nombre original, tipo MIME, tamaño en bytes, fecha de origen, fecha de migración, expediente relacionado, categoría documental y estado de integridad.
  2. *Verificación de integridad por hash SHA-256:*
     - Calcular y comparar el hash SHA-256 del archivo en origen y en destino para garantizar que no hubo alteraciones.
  3. *Auditoría y saneamiento documental:*
     - Detectar archivos duplicados, corruptos, incompletos o sin expediente asociado.
     - Permitir reconstruir referencias si se reorganizan carpetas.
     - Migración por lotes reanudable y reporte descargable de archivos aceptados y fallidos.
     - Verificación estricta de permisos para evitar que documentos privados queden expuestos públicamente.
- **Criterios de Aceptación:**
  - [ ] Los documentos migrados conservan el mismo SHA-256 que sus archivos originales.
  - [ ] Los enlaces internos funcionan tras reorganizar carpetas en Drive.
  - [ ] Los archivos corruptos o sin expediente se identifican y reportan.
  - [ ] La migración de archivos puede reanudarse sin duplicar elementos.
  - [ ] Los permisos de acceso se ajustan al perfil institucional autorizado.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10886-10928; clave TASK-288; asignación única: Secretaria -->

---



### Requisitos adicionales absorbidos desde F29-TASK11
- Manifiesto auditable de origen/destino, MIME, tamaño, propietario, ACL, fecha y checksum.
- Verificar que el vínculo del expediente resuelve al archivo destino y que ACL no se amplía.
- Pruebas de archivo ausente, corrupto, duplicado, checksum distinto y permiso público accidental.

---

## TASK-351 — Verificación pública de documentos oficiales mediante CUV e integridad del archivo
**ID independiente relacionado:** TASK-351 · **Prioridad:** P1.

<!-- ID: TASK-351 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-04.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T05.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-351] [P1] Fortalecer la verificación de documentos oficiales mediante CUV e integridad del archivo (F40-23)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** FASE2-04, apartado 3; ampliación de TASK-351.
- **Severidad:** Alto.
- **Objetivo:** evitar exposición pública de datos internos/personales y estados no vigentes.
- **Acción ejecutable:** limitar la respuesta pública a los campos mínimos de autenticidad; retirar datosJSON, IDs internos, enlaces privados, observaciones y datos de firmantes/tokens/IP; validar estadoDoc y estado de firma antes de responder.
- **Archivos/módulos afectados:** backend/accounting-service/Code.gs; verifySchoolDocumentByCUV y PUBLIC_ACTIONS.
- **Dependencias y riesgos:** AUD-NG-059/AUD-NG-061; conservar una ruta privada autenticada para detalles internos.
- **Alcance:** respuesta pública de consulta CUV.
- **Criterios de aceptación:** respuestas públicas no contienen PII, datosJSON, tokens, IP ni identificadores internos; documentos anulados/revocados/sustituidos no se muestran como vigentes; pruebas por rol y estado.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de minimización y matriz de estados.
- **Hallazgo de origen:** requisito 10; exposición en `verifySchoolDocumentByCUV`; reconciliación CUV.
- **Severidad:** Crítica. **Objetivo:** permitir verificación pública limitada sin exponer datos personales, identificadores internos, URLs de Drive, tokens ni metadatos de firma.
- **Acción ejecutable:** definir DTO público mínimo; retirar `datosJSON`, IDs internos, `driveFileId`, `driveUrl`, observaciones sensibles, `firmanteId`, `tokenVerificacion`, `ipOrigen` y `signatureHash`; verificar estado documental vigente y unicidad del CUV antes de responder; diferenciar vigente, revocado, anulado, sustituido, inexistente y alterado; registrar consultas sin filtrar secretos.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`; `PUBLIC_ACTIONS`; `validateRolePermission`; `doPost`; `verifySchoolDocumentByCUV`; `DocumentosEscolaresEmitidos`; `FirmasConformidades`.
- **Dependencias/riesgos:** TASK-039/TASK-040 para integridad y certificado; política de privacidad institucional; riesgo de exposición de PII, tokens y enlaces portadores.
- **Alcance:** respuesta pública del verificador CUV; mantener datos probatorios completos solo en rutas autenticadas y autorizadas.
- **Criterios de aceptación:** respuesta pública contiene solo estado, emisor y datos mínimos aprobados; no incluye tokens, IDs internos, URL/ID Drive ni PII no necesaria; rechaza CUV duplicado, inválido o de documento no vigente; pruebas anónimas de minimización y estados.
- **Prioridad:** P0. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; la auditoría documenta exposición de datosJSON, IDs, URL/Drive y datos de firma, además de ausencia de validación suficiente de estado.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 21 (Autenticación documental integral con hash y correlativo)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`generateSchoolDocument`, `verifySchoolDocumentByCUV`)
  - Hoja de Cálculo: `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F40-07, F40-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-07, F40-09), D (E2E-01) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El CUV valida metadatos pero no comprueba que el PDF presentado sea exactamente el binario emitido. Si alguien sustituye el PDF en Drive con el mismo nombre y correlativo, la consulta CUV puede dar falso positivo de autenticidad.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Asociación de huella SHA-256 al registro CUV:*
     - Conservar la relación probada: Plantilla, Versión, Entidad, Correlativo anual, CUV y Documento emitido.
     - Asociar obligatoriamente el hash SHA-256 del PDF final generado en la columna correspondiente de `DocumentosEscolaresEmitidos`.
  2. *Verificación binaria pública y estados ampliados:*
     - Permitir que la verificación CUV acepte opcionalmente el archivo para cotejar su hash actual.
     - Estados de respuesta: CUV válido y archivo íntegro, CUV válido pero archivo no disponible, CUV válido pero hash discrepante, CUV inexistente o inválido, Documento revocado o anulado formalmente.
     - No exponer datos personales innecesarios en la consulta pública ni dar acceso a expedientes vinculados.
     - Preservar intactos los registros históricos originales al emitir correcciones.
- **Criterios de Aceptación:**
  - [ ] Generar un documento oficial asocia el correlativo anual, CUV y el hash SHA-256 del PDF.
  - [ ] Cotejar el CUV y el archivo original devuelve resultado válido e íntegro.
  - [ ] Modificar el PDF manteniendo el CUV devuelve alerta de hash discrepante.
  - [ ] Documentos anulados reflejan claramente su condición de no vigencia.
- **Dependencias:** F40-Task06, F40-Task10.

- **Ampliación C1.32 / FASE2-04 (2026-11-05):** `verifySchoolDocumentByCUV` está incluido en `PUBLIC_ACTIONS` (línea 218), por lo que `validateRolePermission` lo autoriza sin token. El handler (15151-15235) devuelve públicamente `datosJSON`, `targetEntityId`, `solicitanteUserId`, `driveFileId`, `driveUrl`, observaciones y hash; cuando hay firmas también expone `firmanteId`, `tokenVerificacion`, `ipOrigen` y `signatureHash`. La consulta debe revelar solo un resumen probatorio mínimo, no el expediente ni datos personales/internos.
- **Estados:** al encontrar un CUV, el handler devuelve `status:"success"` sin comprobar `estadoDoc`; no distingue documento vigente, revocado, anulado o sustituido. No declarar válido un documento no vigente.
- **Revaluación de prioridad:** la exposición no autenticada de datos personales y metadatos de firmas puede tener impacto crítico; revisar la prioridad P1 de TASK-351 para tratamiento P0 antes de publicar el portal.
- **Criterios adicionales:** respuesta pública con campos permitidos explícitos (tipo documental, emisor, fecha y estado); nunca devolver `datosJSON`, IDs internos, URL/ID de Drive, tokens, IP ni metadatos de firmas; validar estado y unicidad del CUV; probar consultas anónimas, documentos vigentes/anulados/revocados, campos sensibles y códigos duplicados. Hash binario sigue en AUD-NG-059 y pruebas de colisión/concurrencia en AUD-NG-161; no duplicar.

- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12911-12951; clave TASK-353; asignación única: Secretaria -->

---



---

## TASK-441 — QR dinámico y verificación documental CUV ampliada
**ID independiente relacionado:** TASK-441 · **Prioridad:** P2.

<!-- ID: TASK-441 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-441] [F31-T18] [P2] Generación de Códigos QR Dinámicos y Verificación Documental CUV Ampliada
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 20
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`injectQRCodeInDocumentPdf`, `verifySchoolDocumentByCUV`)
  - `js/teacher.js`
  - Hoja: `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F31-23.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-23) y Backlog de Implementación F31-T18.
- **Problema o Carencia:**
  Actualmente el Código Único de Verificación (CUV) se plasma únicamente como texto alfanumérico, exigiendo que terceros que deseen autenticar un certificado deban escribir manualmente el código en lugar de escanear un código QR con su smartphone.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Generación e incrustación de Código QR:*
     - Generar automáticamente código QR dinámico por cada documento emitido que encadene la URL oficial de verificación: `https://[dominio]/verify?cuv=CUV-YYYY-XXXXXX`.
     - Configurar tamaño, posición y visibilidad del QR en la plantilla (membrete o pie de página).
     - Garantizar contraste y legibilidad óptima tanto en pantalla como al imprimir en blanco y negro.
  2. *Portal público de verificación seguro:*
     - Desplegar resultado oficial: estado del documento (`Válido`, `Revocado`, `Sustituido`), fecha de emisión, tipo documental, nombre del titular y emisor institucional.
     - Protección estricta de datos personales: no exponer notas individuales confidenciales, teléfonos ni direcciones en la consulta pública.
     - Registro de auditoría de consultas de verificación para detectar posibles sondeos maliciosos.
- **Criterios de Aceptación:**
  - [ ] Cada documento oficial emitido incorpora un código QR escaneable y nítido.
  - [ ] Al escanear el QR se abre la página oficial confirmando la validez del documento en menos de 2 segundos.
  - [ ] La consulta pública no expone información sensible protegida por la ley de privacidad.
  - [ ] El QR permanece asociado de forma inmutable al documento emitido.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15942-15968; clave TASK-442; asignación única: Secretaria -->

---



---

## TASK-458 — Marcas de agua dinámicas y control de copias visualizadas
**ID independiente relacionado:** TASK-458 · **Prioridad:** P2.

<!-- ID: TASK-458 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-458] [P2] Incorporar marcas de agua dinámicas y control de copias visualizadas (F40-20)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 23 (Trazabilidad visual y prevención de fugas de pantalla)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`generateWatermarkedDocumentCopy`)
  - `js/teacher.js`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** F40-26.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-26) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los documentos descargados o visualizados no incorporan marcas identificatorias. Si un archivo es divulgado mediante captura o impresión, no es posible vincularlo a la sesión que lo obtuvo.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Marcas de agua dinámicas sobre copias derivadas:*
     - Configurar marcas de agua para categorías sensibles con: Identificador/nombre del usuario, Fecha y hora de generación, Identificador de sesión no secreto, Leyenda institucional (ej. "Copia de consulta"), ID parcial del documento.
     - Diferenciar: Visualización protegida, Descarga de copia marcada, y Descarga de original autorizada.
  2. *Preservación del original:*
     - La marca de agua se aplica exclusivamente sobre una copia derivada, sin alterar el binario original ni su hash SHA-256.
     - Evitar cubrir información esencial del documento.
     - Registrar qué usuario generó la copia, fecha y versión.
     - Permitir desactivar la marca en documentos donde interfiera con su validez oficial.
- **Criterios de Aceptación:**
  - [ ] Consultar un documento restringido muestra la marca de agua con los datos del usuario activo.
  - [ ] Descargar una copia marcada registra el evento en auditoría.
  - [ ] El hash del archivo original permanece intacto e inalterado.
  - [ ] La marca de agua no oculta información esencial ni impide la lectura.
- **Dependencias:** F40-Task04, F40-Task06, F40-Task02.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16496-16534; clave TASK-461; asignación única: Secretaria -->

---



## Límites
- TASK-262 verifica integridad del traslado; TASK-148 vincula firma al binario firmado; no son la misma operación.
- TASK-351 limita la respuesta pública del CUV; TASK-040 conserva el certificado probatorio privado.
- TASK-441 añade QR; TASK-458 añade marca de agua a copias derivadas. Ninguno altera el original ni su hash.


## F34-TASK04 — Hash SHA-256 a adjuntos y evidencias documentales
**ID independiente:** F34-TASK04 · **Prioridad:** P0 · **Estado:** Pendiente.  
**Fuente:** `Otros/Original_legacy/Parte_006.md`, blob `1490572e73936edfe508e74ea430eb5203463b36`.

- Calcular SHA-256 sobre bytes al subir adjuntos; guardar hash, tamaño, MIME, propietario, timestamp y referencia.
- Verificar hash al consultar, descargar o incorporar archivo a una decisión.
- Discrepancia bloquea uso y genera incidente; ACL permanece privada.
- Pruebas de sustitución, corrupción, archivo eliminado y re-subida legítima.
- No es alias de TASK-148: F34-TASK04 protege todos los adjuntos recibidos; TASK-148 sella el PDF final firmado. Tampoco sustituye TASK-262, que verifica integridad durante migración/traslado.
