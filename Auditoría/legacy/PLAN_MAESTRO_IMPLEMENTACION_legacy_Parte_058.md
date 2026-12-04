<!-- Plan Maestro original; parte 058/071; offsets Unicode [930612,947182); contenido original contiguo. -->

## Registro de ejecución C1.718 — TASK-188 — Integración contable de entregas y consumo de materiales
- **Sesión:** IMA-EXEC-20261113-2336Z-01. Continuidad C1.717. La rama autorizada se recuperó en HEAD 8b66a0c1530b858f95cbc84ac0e955bba2172c08, 18 commits después del checkpoint documental C1.717; la implementación TASK-188 ya estaba iniciada y se continuó sin repetir TASK-186.
- **Rama:** NG_beta_0.0.0.1_work. Rama base de solo lectura NG_beta_0.0.0.1, HEAD 44d9891132332e692dbe2ba8602b41f50a508a59; sin cambios.
- **Implementación:** requisiciones con departamento canónico y centro de costo; reconocimiento inmediato (5201/1301) o material asignado (1302/1301); consumo efectivo asignado (5201/1302); devoluciones con reversión; transferencias internas sin gasto; repuestos de mantenimiento con cargo al departamento del custodio o al departamento autorizado indicado.
- **Controles:** scope departamental revalidado dentro de ScriptLock; identidad verificada para auditoría; idempotencia con comparación de payload y asiento; rechazo de claves duplicadas ambiguas; verificación de asientos existentes; costo contable limitado a costo promedio o última adquisición (no costo referencial); migración de esquemas no destructiva y bloqueo ante encabezados incompatibles; rollback de movimientos y asientos ante fallos.
- **Interfaz:** consulta de requisiciones devuelve centro de costo y modo de reconocimiento; formulario de mantenimiento permite especificar departamento, centro de costo, almacén, estado y repuestos JSON.
- **Revisión de código:** se revisaron sintaxis, lógica contable, partida doble, scope, identidad, concurrencia, idempotencia, rollback, colisiones de esquema, lectura aislada y conservación de datos existentes. Se añadieron pruebas para conflictos de clave, costos faltantes, scope, lock ocupado, transferencias sin gasto y consumo de mantenimiento.
- **Archivos de implementación:** backend/accounting-service/Code.gs; js/accounting.js; tests/security/accounting-catalog.test.js.
- **Commits de implementación:** 1e7160fad1babbc33bd565bcc7d1076fcd1e98d6; 331c1effb7683615827e7bef890c43e6d1b5908a; 2727e6b21785f5afc6cd749d78f59a14b8edcc32; 83ceac214a4429c7809796e94aac973b79348c9a.
- **Pruebas:** tests/security/accounting-catalog.test.js PASS y syntax-check de backend Apps Script/JS PASS en GitHub Actions Node.js 24; Department Scope 43528354275 SUCCESS; Department Reference Consumers 43528354359 SUCCESS; Identity Mapping 43528354318 SUCCESS. Los contratos generales del workflow también finalizaron correctamente.
- **Limitaciones:** CLI local NOT RUN; se intentó clonar el repositorio y el contenedor no pudo resolver github.com (DNS). Apps Script/Sheets desplegado NOT RUN. No se usaron datos productivos. BETA-FUNC-088 queda pendiente de validación desplegada.
- **Estado:** Pendiente.
- **Siguiente tarea elegible:** TASK-189 — sistema integral de valoración económica del inventario (PEPS/Promedio ponderado, capas de costo, transferencias valorizadas, ajustes y conciliación).


### C1.743 — F22-TASK04 — contrato local del callback autenticado de firma avanzada
- Se añadió un contrato Node independiente para handleSignatureProviderCallback_: HMAC y secreto Script Properties, envelope/allowlist, timestamp, anti-replay, lock ocupado y reentrada; confirma que la respuesta queda AUTHENTICATED_PENDING_VALIDATION y no muta el estado transaccional.
- Se integró al workflow Department Scope Contract. Pruebas locales aisladas con Node.js v22.16.0 y node --check PASS. No hubo checkout completo local por fallo DNS de github.com; CI Node.js 24 ejecutó el nuevo contrato y el chequeo de sintaxis (run 43678080608: SUCCESS).
- AUD-NG-063 ya estaba completada en C1.474; la exigencia de proveedor explícito/activo en createAdvancedSignatureRequest ya estaba implementada y cubierta. No se repitió.
- **Estado:** Pendiente.
- **Siguiente acción:** con PSC y especificación técnica/credenciales autorizadas, implementar adaptador real y validación de firma/certificado X.509, cadena, sello de tiempo, hash del PDF y transición transaccional.


### C1.744 — F22-Task10 — corrección contractual parcial de regresión Fase 22
- Se corrigieron parámetros/ID de plantilla PT22-01/02, contrato SACE PT22-08, dependencia cruzada inválida PT22-11, etiquetas de hashes no probatorios PT22-02/07/12 y propagación de fallos del orquestador.
- verifySchoolDocumentByCUV dejó de crear hojas durante consultas; generateSACEReportFile conserva AUSENTE/EXENTO aunque notaFinal sea null y diferencia PENDIENTE.
- Se agregó un contrato Node que extrae funciones reales y usa SpreadsheetApp en memoria; no accede a hojas institucionales ni Drive. 12 casos del orquestador pasan; no se ejecuta el orquestador Apps Script contra producción.
- CI final: Department Scope Contract 43679192402 SUCCESS; Identity mapping 43679192378 SUCCESS; Department Reference Consumers 43679192396 SUCCESS. El run previo 43679125644 falló al detectar la regresión AUSENTE/EXENTO; corregida en 83fee5e y validada después.
- **Estado:** F22-Task10 sigue Pendiente: objetivo original 53 pruebas; actualmente 12 casos del orquestador y cobertura adicional de contrato/aislamiento. El orquestador Apps Script legado sigue escribiendo en el Spreadsheet configurado si se invoca directamente; requiere despliegue desechable antes de ejecución operativa.
- **Siguiente elegible:** F22-Task01 P0, validación binaria/privacidad de adjuntos en ambos servicios.


### C1.745 — F22-Task01 — validación binaria estricta compartida
- Se unificó la implementación de validateFileBinaryIntegrity en ACCOUNTING y USER, con comprobación de estructura PDF/JPEG/PNG/WEBP y contenedor OpenXML DOCX/XLSX, MIME/extensión, Base64, tamaño y nombre.
- Nuevo contrato Node con 24 escenarios por servicio (48 combinaciones), incluyendo tipos válidos, archivos truncados, OpenXML incompleto, MIME cruzado, extensiones desconocidas, Base64 inválido, tamaño y rutas. CI final SUCCESS.
- **Pendiente:** uploadPaymentVoucher aún no falla de forma cerrada en todos los errores; submitInstitutionalFormRequest aún acepta referencias cliente, publica adjuntos y absorbe fallos; rutas adyacentes también aceptan adjuntoUrl. Falta endpoint de descarga privada con autorización institucional. F22-Task01 continúa En progreso.
- **Siguiente:** endurecer callsites y servir adjuntos mediante autorización.


### C1.746 — F22-Task01 — persistencia privada y descarga autorizada
- Se completaron los callsites pendientes de C1.745: voucher individual y pagos conjuntos en ACCOUNTING/USER, formularios institucionales, justificantes de ausencia y trámites administrativos. Los servicios exigen pares fileData/fileName, rechazan referencias de archivo aportadas por cliente, almacenan en carpetas/archivos privados y compensan fallos de persistencia.
- Se implementó/ajustó la entrega autenticada: ACCOUNTING getPaymentVoucherFile y USER getAdministrativeRequestAttachment verifican identidad, ownership/scope, privacidad, tamaño, MIME y contenido binario; getPaymentVouchers/getAdministrativeRequests no exponen URLs de Drive. La descarga de voucher rechaza también referencias legacy públicas. La UI de estudiante recupera por ID de comprobante y presenta Blob URL local.
- Revisión: validadores binarios ACCOUNTING/USER idénticos; no hay ANYONE_WITH_LINK en ACCOUNTING. El único uso restante en USER corresponde a imágenes públicas del módulo Noticias_Imagenes, fuera del alcance documental. Se revisaron rollback, ScriptLock de carpetas/uploads/pagos conjuntos, escrituras parciales, referencias no confiables, lectura de recursos y cambios limitados a los callsites relacionados.
- Pruebas Node/CI: 48 combinaciones de validación binaria; contratos de persistencia/descarga con rutas de entrada USER y ACCOUNTING, denegación de archivos públicos legacy, rollback y aislamiento; contrato de recursos departamentales; cliente de comprobantes y sintaxis Apps Script/JS. Department Scope run 43686093512 SUCCESS (Node.js 24.22.2). Run 43686001435 SUCCESS tras corregir fixtures obsoletos.
- La primera ejecución 43685937158 detectó mocks de archivos sin getSharingAccess/validador; se actualizaron fixtures en 720f705 y el siguiente run completó todos los pasos. No se ocultó ni reinterpretó el fallo inicial.
- Commits de esta iteración: bf905e2, 720f705, 1b642ac. CLI local no aplicable: no hay package.json ni scripts/CLI en el repositorio. Node local no ejecutado por fallo DNS al intentar checkout; Node y sintaxis sí ejecutados en CI.
- Estado: Pendiente.
- Siguiente tarea elegible: F22-Task02 (P0), hash SHA-256 sobre bytes PDF definitivos y vínculo con versión documental/identidad autenticada.


### C1.748 — F22-Task02 — integridad criptográfica del PDF y versión firmada
- Se verificó que ACCOUNTING genera PDF real, persiste en Drive privado, calcula SHA-256 sobre bytes recuperados, guarda CUV/DriveFileID/versión y verifica nuevamente los bytes en verifySchoolDocumentByCUV. La consulta detecta archivo ausente, público, inválido o alterado y asocia firmas únicamente por hash y versión.
- USER registerDocumentSignature deriva firmante/rol de la sesión verificada, valida ownership/scope, privacidad, PDF, hash y versión persistidos; recalcula bytes, repite lectura para detectar cambios, rechaza claims no coincidentes y guarda la firma manual idempotentemente bajo ScriptLock.
- La revisión detectó un hueco en createAdvancedSignatureRequest: calculaba hash sin compararlo con metadatos persistidos ni guardar la versión. Se corrigió con hash esperado, versión obligatoria, PDF privado/no eliminado, segunda lectura estable, VersionDocumento en la transacción y versión en el endpoint de estado. El estado de PSC sigue Pendiente y no se declara firma avanzada válida.
- Se añadieron/ajustaron contratos Node para mismatch, archivo público/en papelera/alterado, versión ausente, estabilidad entre lecturas, identidad, idempotencia, lock y reentrada. Department Scope run 43726054293 SUCCESS; Task-Service security 43725992636 SUCCESS; Identity Mapping 43725992655 SUCCESS. Los intentos iniciales detectaron una expectativa incorrecta de número de lecturas en el test de hash cliente; se corrigió y el run final pasó.
- Node local NOT RUN por ausencia de checkout local ejecutable; CI Node.js 24.22.2 y sintaxis Apps Script/JS PASS. CLI no aplicable: no hay package.json ni scripts CLI. BETA-FUNC-099 sigue Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente candidata:** F22-Task03; analizar subflujo de certificado para conformidad manual y respetar dependencias PSC/múltiples firmantes antes de cerrar la tarea completa.


### C1.749 — F22-Task03 — aislamiento del resumen por hash y versión (subflujo)
- El grafo de dependencias revela ciclo entre F22-Task03 (certificado final), F22-Task04 (PSC real) y F22-Task06 (multifirmante). El certificado probatorio no puede generarse hasta disponer de una transacción criptográficamente validada y del conjunto completo de firmantes requeridos.
- Se aisló un subflujo seguro: generateSignatureAuditCertificate exige metadatos binarios vigentes y limita el resumen a las firmas de la solicitud/documento/hash/versión exactos. Se incluyen las versiones por firmante y se excluyen versiones históricas o hashes divergentes. El resultado continúa explícitamente como resumen NO_PROBATORIO y no se persiste como certificado.
- Contrato user-service-signature-ownership, callback PSC, integridad documental y sintaxis CI PASS. Department Scope run 43726394404 SUCCESS (Node.js 24.22.2). Node local NOT RUN; CLI no aplicable.
- **Estado:** Pendiente.
- **Continuidad:** seleccionar otro P0 de PM-06 que sea técnicamente independiente; no cerrar ni simular F22-Task03/04/06.


### C1.750 — F34-Task01 — ciclo canónico de justificaciones y asistencia
- Se implementó un único motor en ACADEMIC para ambos canales, con USER como proyección interservicio firmada mediante HMAC; vínculos estructurados de alumno/fecha/período/sesiones y decisiones históricas.
- La aprobación aplica Justificado=true solo a sesiones ausentes/tardías exactas; la revocación retira únicamente la vinculación propia; las fallas parciales/proyecciones pendientes son reconciliables. Se bloquean updateRequestStatus y processWorkflowDecision genéricos para ausencias.
- Contrato Node ambos canales, ownership, idempotencia, ambigüedad, rechazo/revocación, recuperación parcial y lock PASS; Department Scope run 43727954380 SUCCESS y sintaxis Apps Script/JS PASS.
- BETA-FUNC-100 pendiente por ACADEMIC_SERVICE_URL, secreto HMAC compartido, autorización UrlFetch y prueba real Apps Script/Sheets. Node local NOT RUN; CLI no aplicable.
- Siguiente P0: F34-Task02. F22-Task03 no se cierra.


### C1.751 — F34-Task02 — bandeja de salida y acuses documentales verificables
- Se creó EntregasDocumentales y getDepartmentalOutbox con scope institucional/departamental, filtros, documento/destinatario/emisor, canal, hash/versión y correlación. registerDepartmentalDocumentDelivery verifica documento emitido, destinatario, ownership, archivo privado y hash real.
- Se separan solicitud, aceptación de notificación por plataforma, apertura autenticada y recepción formal explícita. La apertura/confirmación guarda timestamps y SHA-256; los enlaces tienen expiración/revocación; el retry usa clave estable y no duplica notificaciones.
- Contrato Node cubre entrega fallida/reintento, duplicados, scope, destinatario incorrecto, hash, privacidad, apertura, confirmación, revocación y expiración. Department Scope 43729081735, Task-Service 43729081760 e Identity Mapping 43729081762 SUCCESS; sintaxis Apps Script/JS PASS.
- Solo canal PLATAFORMA. TASK-316 (correo), TASK-221/TASK-318 (bandejas unificadas), TASK-227 (eventos) y F34-Task08 (UI) siguen pendientes. FechaApertura no prueba lectura humana del PDF; recepción formal requiere acción explícita.
- BETA-FUNC-101 pendiente de Drive/Sheets reales; Node local NOT RUN; CLI no aplicable. Siguiente P0: F34-Task03.


### C1.752 — F34-Task03 — ABAC docente para justificaciones
- Se implementó getTeacherStudentJustifications en ACADEMIC, derivando identidad del token verificado y validando asignación activa, oferta, período vigente, matrícula confirmada, sesión exacta y registro de asistencia. Se aplica fail-closed a relaciones ausentes, duplicadas o ambiguas.
- La respuesta docente minimiza datos y limita sesiones por profesor. Se añadieron constancias CONOCIMIENTO/CONFORMIDAD con ScriptLock, revalidación e idempotencia, además de consulta de evidencia privada condicionada por política institucional.
- Se integró la pestaña de justificaciones en el dashboard docente. Política de evidencia médica por defecto restringida; configuración faltante/inactiva/ambigua no habilita acceso.
- Contrato Node ABAC PASS: separación multi-docente, matrículas retiradas, período vencido, oferta inactiva, alumno sin matrícula, IDOR, auditoría, revocación entre validación y escritura, concurrencia/lock, idempotencia, privacidad y evidencia. Department Scope run 43737615044, Task-Service 43737615057 y Department Reference Consumers 43737615098 SUCCESS; Node.js 24.22.2 y sintaxis Apps Script/JS PASS.
- Node local NOT RUN: intento de checkout impedido por resolución DNS de github.com. Sin despliegue Apps Script ni validación real de Sheets/Drive.
- BETA-FUNC-102 pendiente. F34-Task04 permanece como siguiente P0 para SHA-256 de adjuntos/evidencias, conforme a F34-10; no se afirma integridad binaria en esta tarea.


### C1.753 — F34-Task04 — integridad SHA-256 de adjuntos/evidencias
- Revisión de continuidad confirmó implementación existente en USER y ACADEMIC: hash calculado sobre bytes reales, read-back de Drive, comparación de hash/tamaño/MIME, metadatos versionados, privacidad y rechazo de sustitución en descargas/consulta docente.
- Los adjuntos legacy sin hash se etiquetan LEGACY_UNVERIFIED; no se declaran criptográficamente verificados.
- Se añadió regresión en tests/security/user-service-request-attachment-integrity.test.js: bytes distintos en read-back provocan ATTACHMENT_STORAGE_INTEGRITY_MISMATCH y rollback del archivo.
- Department Scope Contract run 43740294235 SUCCESS; Node.js 24 y sintaxis Apps Script/JS PASS.
- F34-Task04 completada en código/CI; beta real de Drive/Sheets pendiente. TASK-106 no queda cerrada: múltiples adjuntos/versiones v2+, inmutabilidad preaprobación, hash vinculado a decisión y configuración institucional de discrepancias permanecen fuera de este subalcance.
- Próxima tarea elegible P0: revalidación de TASK-105 (orden 1; F34-Task03 y F34-Task04 satisfechas). TASK-106 es P0 orden 2.

