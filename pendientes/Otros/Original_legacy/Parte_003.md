### [ ] [F21-TASK05] Administrar flota y conductores con validación de vigencias y mantenimiento
- **Hallazgo de origen:** secciones B, C.1.1/C.1.2/C.1.13, E/F21-01/F21-02, G.4 y H P0; ampliación TASK-035.
- **Severidad:** Crítica. **Objetivo:** asignar a rutas únicamente vehículos y conductores aptos y vigentes.
- **Acción ejecutable:** crear catálogos `TransporteVehiculos` y `TransporteConductores`; registrar placa, capacidad, pólizas, revisión técnica, licencia, categoría y acompañantes; bloquear vehículos con seguro/revisión vencidos, conductores con licencia vencida y unidades con órdenes activas de mantenimiento.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `manageTransportVehicle`, `getTransportVehicles`, `manageTransportDriver`, `getTransportDrivers`, `manageTransportRoute`, `TransporteVehiculos`, `TransporteConductores`.
- **Dependencias/riesgos:** mantenimiento, proveedores, licencias, pólizas y F21-Task01; riesgo de operar vehículos no aptos.
- **Alcance:** expediente de flota/conductor y disponibilidad; no sustituir el checklist preoperacional F21-Task11.
- **Criterios de aceptación:** vehículo y conductor tienen ficha independiente; vencimientos bloquean asignación; unidad en mantenimiento activa no se asigna; capacidad proviene del catálogo; vigencias y cambios quedan auditados.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-033/F21-Task05 registra catálogos y bloqueo `VEHICLE_INSURANCE_EXPIRED`/`DRIVER_LICENSE_EXPIRED`. TASK-035 está etiquetada F21-Task07, pero su contenido sincroniza órdenes de mantenimiento con `TransporteVehiculos` y bloquea con `VEHICLE_UNDER_MAINTENANCE`; se incorpora como ampliación de flota, no como evidencia de portal familiar.
- **Evidencia de cierre:** registros TASK-033/TASK-035 y resultados reportados de 214/214 pruebas; no reejecutados aquí.

---

<!-- ID: F21-TASK14 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK14] Implementar suite automatizada de pruebas y regresión integral de transporte
- **Hallazgo de origen:** sección H P0 Calidad, PT-21-01..PT-21-53 y registro posterior TASK-037.
- **Severidad:** Crítica (calidad). **Objetivo:** demostrar seguridad, integridad, privacidad y no regresión del ecosistema de transporte.
- **Acción ejecutable:** ampliar `runPhase21TransportAndServicesRegressionSuite` para cubrir los 53 escenarios PT-21-01..PT-21-53, incluidos cupos, privacidad, abordaje/descenso, entrega autorizada, cierre, flota, rutas, GPS, incidencias, cobros y servicios complementarios.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `backend/developer-service/Code.gs`, `tests/regression/academic-grading-suite.js`, `modular-dashboard-suite.js`.
- **Dependencias/riesgos:** F21-Task01..13, datos aislados, permisos, persistencia y contratos de servicios; riesgo de PASS superficial o cobertura parcial.
- **Alcance:** suite específica Fase 21; reutilizar harness común y probar comportamiento/persistencia, no solo presencia de símbolos.
- **Criterios de aceptación:** trazabilidad de 53 escenarios; pruebas negativas de privacidad y entrega; concurrencia/idempotencia; persistencia real o dobles conductuales fieles; resultados por caso reproducibles.
- **Prioridad:** P0 Calidad. **Estado:** Pendiente de ampliación.
- **Reconciliación:** TASK-037 registra la suite con etiqueta F21-Task34 y solo PT21-01..PT21-12; el informe denomina la suite F21-Task14 y contiene 53 escenarios. Se conserva F21-Task14 como ID del informe y se documenta el ID externo sin renombrar; ampliar cobertura antes de cerrar.
- **Evidencia de cierre:** parcial/histórica; suite creada y 214/214 + 23/23 pruebas reportadas, pero solo 12 casos PT21 aparecen detallados en el registro de TASK-037.

---

<!-- ID: F22-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md -->
### [ ] [F22-TASK01] Validar binariamente y proteger la recepción y persistencia de archivos adjuntos
- **Hallazgo de origen:** secciones B, C.5, D/F22-11, G.1 y H P0; ampliaciones AUD-NG-055, AUD-NG-056, AUD-NG-057 y AUD-NG-058.
- **Severidad:** Crítica. **Objetivo:** impedir archivos falsificados/maliciosos, rutas de omisión y exposición pública de adjuntos institucionales.
- **Acción ejecutable:** centralizar la validación compartida para Accounting y User; validar firmas binarias completas y estructura real (PDF, JPEG, PNG, WEBP, DOCX/XLSX OpenXML); rechazar unknown, truncados, MIME/extensión incompatibles y ejecutables camuflados; exigir fileData y fileName juntos; descargar/verificar adjuntoUrl/adjuntoFileId en servidor; no continuar si Drive falla; compensar archivos huérfanos; eliminar `ANYONE_WITH_LINK` y servir archivos mediante autorización institucional.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`, `validateFileBinaryIntegrity`, `uploadPaymentVoucher`, `submitInstitutionalFormRequest`, Google Drive, `ComprobantesPago`, `SolicitudesTramites`.
- **Dependencias/riesgos:** MIME, decodificación Base64, límites de tamaño, Drive, expediente y permisos RBAC/ABAC; riesgo crítico de malware, éxito falso, archivos huérfanos y fuga de datos.
- **Alcance:** validación, almacenamiento y recuperación privada de adjuntos; no confiar en MIME/URL/ID aportados por cliente.
- **Criterios de aceptación:** PDF exige firma completa y estructura válida; ZIP se inspecciona como OpenXML para DOCX/XLSX; formatos desconocidos se rechazan; ambos servicios usan la misma política; todos los caminos de entrada validan; Drive failure no devuelve success ni persiste una referencia vacía; adjuntos no son públicos por enlace; descarga exige sesión/ámbito autorizado.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-038/F22-Task01 registró validación inicial y 221/221 pruebas, pero AUD-NG-055 detecta validación incompleta (cabecera PDF parcial, ZIP sin estructura, unknown aceptado); AUD-NG-056 duplicación entre microservicios; AUD-NG-057 bypass de validación y éxito ante fallo de Drive; AUD-NG-058 compartición pública. La marca [ ] de Pendientes.md contradice el estado interno [ ] Pendiente y no certifica cierre.
- **Evidencia de cierre:** pendiente para los cuatro hallazgos; el resultado de pruebas históricas no cubre la validación estructural ni las rutas de almacenamiento/privacidad.

---

<!-- ID: F22-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md -->
### [ ] [F22-TASK02] Vincular SHA-256 a los bytes y versión exactos del documento firmado
- **Hallazgo de origen:** secciones B, C.7, D/F22-15, G.2 y H P0; ampliaciones AUD-NG-059, AUD-NG-060 y AUD-NG-027.
- **Severidad:** Crítica. **Objetivo:** demostrar integridad del PDF definitivo y atribuir la conformidad al usuario/rol autenticado y a una versión documental inmutable.
- **Acción ejecutable:** generar y almacenar el PDF final real; calcular SHA-256 sobre sus bytes; guardar hash, versión, DriveFileId y CUV; al verificar, recuperar el archivo y recalcular hash; en `registerDocumentSignature`, derivar firmante/rol de `_verifiedUserId`/`_verifiedRole`, exigir documento existente y hash verificado, y no aceptar documentoHash/firmanteId/rolFirmante/IP del cliente como autoridad.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`, `computeDocumentSHA256`, `generateSchoolDocument`, `verifySchoolDocumentByCUV`, `registerDocumentSignature`, `DocumentosEscolaresEmitidos`, `FirmasConformidades`.
- **Dependencias/riesgos:** generación real de PDF, Drive, versionado de plantilla, identidad autenticada y CUV; riesgo de atribución falsa y hash sin relación con el documento.
- **Alcance:** integridad documental y vínculo firma-documento; no presentar hash de metadatos como hash del archivo.
- **Criterios de aceptación:** PDF real persistido; hash calculado sobre bytes; verificación recalcula y compara; firma requiere documento/version válida; identidad y rol coinciden con sesión autenticada; solicitudes repetidas son idempotentes; alteración del archivo se detecta.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-039/F22-Task02 registró `computeDocumentSHA256` y 221/221 pruebas, pero AUD-NG-059 demuestra hash de metadatos y ausencia de PDF final/verificación de bytes; AUD-NG-060 demuestra que se confía en documentoHash y datos de firmante aportados por cliente; AUD-NG-027 ya identificaba aceptación de identidad/hash del cliente. TASK-351/TASK-118 y AUD-NG-161 son referencias relacionadas para CUV, identidad/correlativo y pruebas de colisión; coordinar sin duplicar esos alcances.
- **Evidencia de cierre:** pendiente; no se ha demostrado vínculo criptográfico con bytes PDF ni identidad firmante verificada.

---

<!-- ID: F22-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md -->
### [ ] [F22-TASK10] Implementar suite conductual, aislada y reproducible de regresión documental
- **Hallazgo de origen:** sección H P0 Calidad, PT-22-01..PT-22-53 y ampliaciones AUD-NG-064/AUD-NG-065; alias histórico TASK-042/F22-Task13.
- **Severidad:** Alta (calidad crítica). **Objetivo:** demostrar comportamiento, persistencia, seguridad y no regresión sin contaminar datos institucionales.
- **Acción ejecutable:** ampliar `runPhase22DocumentManagementAndSACERegressionSuite` con pruebas conductuales de 53 escenarios; ejecutar operaciones reales contra fixture aislado/desechable; corregir ID dinámico/fijo inconsistente; limpiar/revertir escrituras; probar bytes PDF, hashes, persistencia de certificados, callbacks PSC simulados criptográficamente, privacidad Drive, errores de almacenamiento y permisos.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`, `backend/developer-service/Code.gs`, `tests/regression/academic-grading-suite.js`, `PlantillasEscolares`, `DocumentosEscolaresEmitidos`, `FirmasConformidades`.
- **Dependencias/riesgos:** F22-Task01..09, entorno aislado, Drive/Sheets de prueba, mocks criptográficos y limpieza; riesgo de mutar datos reales o generar PASS nominal.
- **Alcance:** pruebas conductuales en entorno aislado; no invocar PSC real ni enviar documentos a terceros en regresión.
- **Criterios de aceptación:** 53 escenarios trazados a pruebas; aserciones ejecutan contratos y verifican persistencia; PDF/hash/certificado se verifican sobre bytes/artefactos; callbacks inválidos se rechazan; fixtures usan IDs coherentes; limpieza/rollback garantizados; suite no modifica hojas productivas.
- **Prioridad:** P0 Calidad. **Estado:** Pendiente.
- **Reconciliación:** TASK-042 se etiqueta F22-Task13 y reporta 12 casos PT22-01..PT22-12, mientras este informe denomina F22-Task10 y exige 53 pruebas. AUD-NG-064 detecta aserciones estructurales/simuladas que no ejecutan flujos; AUD-NG-065 detecta fixture inconsistente y escrituras persistentes sin limpieza. Conservar ambos IDs como referencias históricas y ampliar, sin duplicar el harness.
- **Evidencia de cierre:** pendiente; la suite existente no cubre los 53 escenarios ni acredita aislamiento/limpieza.

---

<!-- ID: F23-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK01] Proteger las decisiones de workflow con autorización contextual y transiciones atómicas
- **Hallazgo de origen:** CA-F23-01..03; F23-002, F23-013, F23-014 y F23-031; TASK-044 y AUD-NG-024.
- **Severidad:** Crítica. **Objetivo:** garantizar que cada decisión sea ejecutada por el revisor autenticado y asignado a la etapa activa.
- **Acción ejecutable:** adquirir ScriptLock antes de leer/validar/mutar; derivar actor de `_verifiedUserId` y `_verifiedRole`; comprobar asignación real a solicitud/etapa; calcular en servidor la siguiente etapa y estado permitido desde `PasosEtapasJSON`; validar estado previo, transición terminal y versión del flujo.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `processWorkflowDecision`, `validateRolePermission`, `FlujosAprobacion`, `SolicitudesTramites`, `RevisionesDecisionesTramite`.
- **Dependencias/riesgos:** identidad autenticada, F23-Task02 y delegaciones; riesgo crítico de suplantación o decisión concurrente.
- **Alcance:** decisiones y transiciones; no confiar en `revisorId`, `siguienteAsignadoA` ni `nuevoEstadoSolicitud` aportados por cliente.
- **Criterios de aceptación:** actor coincide con sesión/asignación; etapa activa corresponde a la solicitud; transición calculada en backend; dos decisiones simultáneas producen una sola resolución; precondiciones/versionado verificados; errores no dejan estado parcial.
- **Prioridad:** P0. **Estado:** Pendiente de ampliación.
- **Reconciliación:** TASK-044/F23-Task01 registra lock y transiciones del lado servidor, pero AUD-NG-024 demuestra que `processWorkflowDecision` prioriza `revisorId` del payload y no comprueba la asignación contextual. Ampliar TASK-044; no duplicar el motor.
- **Evidencia de cierre:** pendiente para AUD-NG-024; la implementación histórica no acredita autorización contextual.

---

<!-- ID: F23-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK02] Estandarizar el enrutamiento dinámico y validado de fuentes distribuidas
- **Hallazgo de origen:** CA-F23-04; F23-008, F23-009 y F23-023; TASK-046 y AUD-NG-073..077.
- **Severidad:** Crítica. **Objetivo:** resolver hojas por dominio, año lectivo, departamento y servicio sin depender de SPREADSHEET_ID rígido.
- **Acción ejecutable:** centralizar `resolveSpreadsheetSource`/`registerSpreadsheetSource`; incluir dimensiones completas en clave; validar existencia, acceso y esquema; aplicar fallback solo con política explícita; migrar consumidores User/Academic/Accounting al resolver y preservar historial.
- **Archivos/módulos:** servicios User/Academic/Accounting, `resolveSpreadsheetSource`, `registerSpreadsheetSource`, `CatalogoSpreadsheets`.
- **Dependencias/riesgos:** F23-Task10, catálogo de cuentas/servicios y permisos Drive; riesgo de leer/escribir en Spreadsheet equivocado.
- **Alcance:** resolución de fuentes y migración de consumidores; no crear catálogos divergentes.
- **Criterios de aceptación:** clave incluye dominio/año/departamento/servicio; fuente única; existencia/permisos/esquema/version verificados; fuente deshabilitada produce error controlado; fallback autorizado; consumidores dejan de abrir SPREADSHEET_ID directamente para dominios particionados.
- **Prioridad:** P0. **Estado:** Pendiente de ampliación.
- **Reconciliación:** TASK-046 está etiquetada F23-Task03, pero su alcance real coincide con F23-Task02 del informe. AUD-NG-073..077 documentan router no integrado, catálogos locales, clave incompleta, fallback inseguro y falta de validación/versionado. Conservar TASK-046 y mapear por alcance.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F23-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK06] Garantizar idempotencia durable y reserva atómica de operaciones
- **Hallazgo de origen:** F23-015; TASK-045 y AUD-NG-025.
- **Severidad:** Crítica. **Objetivo:** evitar duplicados cuando clientes reintentan solicitudes con efectos secundarios.
- **Acción ejecutable:** sustituir consulta-ejecución-guardado de CacheService por reserva atómica y registro durable del resultado; vincular clave a usuario, acción, payload y recurso; coordinar locks y transacciones.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `doPost`, `checkAndRegisterIdempotencyKey`, `saveIdempotentResult`, almacenamiento durable.
- **Dependencias/riesgos:** F23-Task01 y servicios consumidores; riesgo de doble decisión ante solicitudes simultáneas o expiración de caché.
- **Alcance:** operaciones con efectos secundarios; CacheService no es garantía durable.
