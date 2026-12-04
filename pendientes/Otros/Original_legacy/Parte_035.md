- **Archivos/módulos:** `backend/user-service/Code.gs`, `FormulariosInstitucionales`, `js/teacher.js`, F31 diseñador documental y F32 PDF Overlay.
- **Dependencias/riesgos:** F31-Task02/03, F32-Task09/10, F33-Task01/06; riesgo de sugerencias erróneas o de publicar formularios sin validación.
- **Alcance:** generación asistida de borradores; no publicar automáticamente ni inferir reglas legales sin revisión.
- **Criterios de aceptación:** campos sugeridos con confianza; esquema JSON válido; revisión humana; versionado; validaciones server-side; pruebas DOCX/PDF, tablas, etiquetas ambiguas y formularios de varias páginas.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; los formularios se definen manualmente y no existe asistente desde documentos subidos.

---

<!-- ID: F39-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md -->
### [ ] [F39-TASK08] Implementar ingesta de ZIP por lotes con asignación y recuperación por archivo
- **Hallazgo de origen:** 3.2 y CAR-F39-02; P14/P22 no aprobados.
- **Severidad:** Alta / P1. **Objetivo:** cargar paquetes documentales masivos y asociar cada archivo al expediente correcto con reanudación selectiva.
- **Acción ejecutable:** aceptar ZIP/paquetes Drive; inspeccionar rutas y archivos; mapear identificadores; procesar por lotes con executionId/cursor; registrar estado por archivo; permitir reintentar solo fallidos y conservar copia original privada.
- **Archivos/módulos:** servicios Academic/Developer, `uploadStudentDocument`, cola de importación documental, Drive y `AuditoriaMigraciones`.
- **Dependencias/riesgos:** F25-Task05, F29-Task09/18, F35-Task08, F35-ID-Task04/05; riesgo de ZIP bombs, archivos duplicados, asignaciones erróneas y reintentos que dupliquen documentos.
- **Alcance:** ingesta masiva de binarios; no ejecutar ZIP sin límites ni asignar por nombre sin validar identidad.
- **Criterios de aceptación:** límites de tamaño/archivos/profundidad; escaneo de rutas; ID resuelto y confirmado; checkpoint por archivo; reintento selectivo idempotente; errores y progreso visibles; copia original y hash; pruebas de ZIP mixto, archivo corrupto, interrupción, reintento parcial y colisión.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se soporta ZIP con asignación automática ni reanudación selectiva de archivos.

---

<!-- ID: F40-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK06] Implementar motor de retención, archivo pasivo y Legal Hold
- **Hallazgo de origen:** F40-11; falta de política y ejecución de conservación.
- **Severidad:** Alta / P1. **Objetivo:** aplicar plazos de retención por categoría y bloquear eliminación cuando exista obligación legal/investigación.
- **Acción ejecutable:** ampliar `AUD-NG-146/TASK-499` con `PoliticasRetencionDocumental`, categorías, plazo, inicio de cómputo, archivo, legal hold, trigger programado, notificación y bitácora; distinguir archivo lógico de borrado.
- **Archivos/módulos:** `backend/user-service/Code.gs`, servicios Academic/Accounting, `PoliticasRetencionDocumental`, `executeDataRetentionPolicyCheck`, Drive.
- **Dependencias/riesgos:** AUD-NG-146/TASK-499, TASK-500 (anonimización), F29-Task15, asesoría legal; riesgo de purgar documentos sujetos a retención o legal hold.
- **Alcance:** política y archivo de documentos; no ejecutar purga irreversible sin autorización y verificación legal.
- **Criterios de aceptación:** reglas por categoría/fecha; trigger real y monitoreado; legal hold bloquea; archivo conserva hash/ACL/relación; simulación previa; aprobación de baja; pruebas de vencimiento, hold, archivo y reanudación.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de TASK-499/AUD-NG-146).
- **Evidencia de cierre:** pendiente; el informe no encuentra motor de purga ni política WORM/Legal Hold ejecutable.

---

<!-- ID: F40-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK07] Exigir doble autorización para destrucción y baja documental
- **Hallazgo de origen:** F40-12/F40-21; baja lógica sin doble autorización.
- **Severidad:** Alta / P1. **Objetivo:** impedir destrucción irreversible por una sola cuenta o por un rol que también solicita la baja.
- **Acción ejecutable:** crear flujo de disposición con solicitante, motivo, documento/versión/hash, aprobación de Dirección y Secretaría, legal hold, periodo de gracia y ejecución separada; conservar tombstone y acta.
- **Archivos/módulos:** servicios User/Academic/Accounting, `updateDocumentStatus`, `FirmasConformidades`, `PoliticasRetencionDocumental`.
- **Dependencias/riesgos:** F40-Task06, F30-Task08 (delegación), F34-Task07 (conformidad), TASK-502; riesgo de autoaprobación o destrucción durante investigación.
- **Alcance:** disposición/baja documental; no borrar archivos directamente desde el cliente ni eliminar historial.
- **Criterios de aceptación:** dos aprobadores distintos; separación solicitante/aprobador/ejecutor; legal hold comprobado; periodo de gracia configurable; acta firmada; tombstone y hash conservados; pruebas de autoaprobación, revocación y documento retenido.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; doble aprobación existe solo en órdenes de compra, no en disposición documental.

---

<!-- ID: F40-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK08] Crear panel de integridad y conciliación de documentos huérfanos
- **Hallazgo de origen:** F40-22/F40-23; ausencia de conciliación Drive↔Sheets.
- **Severidad:** Alta / P1. **Objetivo:** identificar archivos sin registro, registros sin binario, hash discrepante y relaciones rotas.
- **Acción ejecutable:** ampliar escáner de F37-Task05 con conciliación entre Drive, `DocumentosEstudiante`, `DocumentosEscolaresEmitidos` y manifiestos; presentar estado, hash, propietario, expediente, discrepancia y acción sugerida.
- **Archivos/módulos:** servicios Developer/Academic/User, panel Dirección, `DocumentosEstudiante`, `DocumentosEscolaresEmitidos`, `CorrespondenciaIdentificadores`.
- **Dependencias/riesgos:** F37-Task05/09, F39-Task02/03/19, F40-Task02/05; riesgo de eliminar automáticamente archivos sin contexto.
- **Alcance:** diagnóstico y conciliación; no reparar ni borrar automáticamente.
- **Criterios de aceptación:** archivos huérfanos y registros sin archivo diferenciados; hash comparado; filtros por departamento/fecha/tipo; acceso por rol; acciones sugeridas con aprobación; pruebas de archivo movido, borrado, duplicado y expediente sin referencia.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no existe panel ni proceso de conciliación entre Drive y Sheets.

---

<!-- ID: F40-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK09] Extender respaldos para incluir binarios y restauración verificable
- **Hallazgo de origen:** F40-15/F40-16; E2E-05.
- **Severidad:** Alta / P1. **Objetivo:** recuperar documentos físicos en Drive además de metadatos/filas de Sheets.
- **Acción ejecutable:** ampliar `createSystemBackup` con manifiesto de archivos, IDs/versiones, SHA-256, ubicación, ACL y referencias; verificar hash antes de restaurar; recuperar binarios faltantes y reconciliar vínculos.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `createSystemBackup`, `restoreSystemBackup`, `HistorialVersionesDocumentos`, Drive y manifiesto de backup.
- **Dependencias/riesgos:** TASK-151/TASK-152, AUD-NG-146, F27-Task03, F29-Task04/11; riesgo de respaldos incompletos o de restaurar ACL públicas.
- **Alcance:** backup/restauración de binarios y metadatos; no declarar RPO/RTO sin medición y simulacros.
- **Criterios de aceptación:** manifiesto por archivo; hash validado; binarios recuperables; ACL privada; preview y rollback; prueba de archivo borrado/sustituido, backup corrupto y restauración parcial.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de TASK-151/152/AUD-NG-146).
- **Evidencia de cierre:** pendiente; E2E-05 restaura hojas, pero no puede recuperar binarios eliminados de Drive.

---

<!-- ID: F40-TASK25 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK25] Detectar actividad documental anómala y alertar a responsables
- **Hallazgo de origen:** F40-19; ausencia de alertas por descargas masivas o intentos reiterados.
- **Severidad:** Alta / P1. **Objetivo:** detectar patrones compatibles con exfiltración o abuso de acceso.
- **Acción ejecutable:** ampliar AUD-NG-145/TASK-064 con reglas por ventana: descargas por usuario, volumen/bytes, múltiples expedientes, fallos de autorización y accesos fuera de patrón; deduplicar alertas y preservar evidencia.
- **Archivos/módulos:** `LogsSistema`, `RegistroEventos`, `getSecureDocumentStream`, panel de seguridad y notificaciones.
- **Dependencias/riesgos:** F40-Task05, AUD-NG-145, TASK-064, AUD-NG-144; riesgo de falsos positivos o de perfilar usuarios sin política de privacidad.
- **Alcance:** detección basada en eventos autorizados; no bloquear cuentas automáticamente sin umbrales/flujo de revisión.
- **Criterios de aceptación:** umbrales configurables por rol/ámbito; alertas deduplicadas; evidencia/correlationId; notificación a responsables; supresión/revisión; pruebas de descarga masiva, ráfaga de denegaciones y actividad normal.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F40-19 no tiene mecanismo de alertas anómalas.

---

<!-- ID: F40-TASK26 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK26] Extender alertas de vencimiento y conservación a todas las categorías
- **Hallazgo de origen:** F40-20; cobertura parcial limitada a documentos de identidad.
- **Severidad:** Media / P1. **Objetivo:** avisar sobre vencimiento, renovación, revisión o fin de retención de cada categoría documental aplicable.
- **Acción ejecutable:** ampliar `checkAndNotifyExpiringStudentDocuments` con reglas por categoría, responsable y calendario; diferenciar vencimiento del documento, fecha de revisión y fin de retención; respetar Legal Hold.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`, `PoliticasRetencionDocumental`, notificaciones y dashboard.
- **Dependencias/riesgos:** F40-Task06, TASK-316, TASK-064; riesgo de alertar fechas erróneas o purgar documentos aún vigentes.
- **Alcance:** alertas de vigencia/conservación; no automatizar baja documental al vencer.
- **Criterios de aceptación:** reglas por categoría; responsables y anticipación configurables; Legal Hold suspende acciones; deduplicación y estado de entrega; pruebas identidad, contrato, comprobante, expediente cerrado y retención suspendida.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la función actual solo cubre carnés/documentos de identidad de estudiantes.

---

<!-- ID: F40-TASK27 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK27] Exportar evidencias de auditoría en informe sellado e inmutable
- **Hallazgo de origen:** F40-24; `getAuditReport` solo devuelve JSON.
- **Severidad:** Media / P1. **Objetivo:** entregar evidencia reproducible para auditoría externa con integridad verificable y filtros explícitos.
- **Acción ejecutable:** generar paquete PDF/CSV/JSON con criterios, rango temporal, filtros, hash SHA-256, firma institucional autorizada, manifiesto y cadena de custodia; permitir solo a Auditor/roles habilitados.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `getAuditReport`, exportador, F40-Task02/03/05 y almacenamiento privado.
- **Dependencias/riesgos:** F24-Task04 (exportación), F30-Task06 (correlación), F40-Task02/03/05; riesgo de exportar datos fuera de alcance o llamar "firmado" a un PDF sin firma válida.
- **Alcance:** paquete de evidencia verificable; no modificar logs fuente ni permitir que el exportador altere el rango consultado.
- **Criterios de aceptación:** filtros y fuentes visibles; hash del paquete; firma/autorización verificable; manifest de archivos; redacción de PII; acceso auditado; pruebas de integridad, rango, rol y reexportación.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe confirma JSON filtrado pero no exportación firmada/inmutable.

---

<!-- ID: F41-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md -->
### [ ] [F41-TASK06] Convertidor estructural DOCX a formularios digitales
- **Hallazgo de origen:** F41-04; E2E-41-05.
- **Severidad:** Media. **Objetivo:** convertir documentos Word en propuestas de formularios digitales conservando su estructura reconocible.
- **Acción ejecutable:** implementar parser DOCX para tablas, etiquetas y controles de contenido; generar esquema editable; exigir revisión y aprobación antes de publicar.
- **Archivos/módulos:** backend de formularios, `saveInstitutionalForm`, frontend de creación/edición y almacenamiento de plantillas.
- **Dependencias/riesgos:** catálogo de campos, validaciones y seguridad de archivos; riesgo de interpretar texto ordinario como campo o perder formato.
- **Alcance:** conversión asistida DOCX; OCR de PDF escaneado pertenece a F41-Task05.
- **Criterios de aceptación:** DOCX de prueba con tablas/controles genera esquema editable; etiquetas, tipos y orden preservados; ambigüedades marcadas; publicación requiere aprobación; pruebas con tablas anidadas, celdas combinadas y controles vacíos.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existe creación JSON, pero no convertidor DOCX y E2E-41-05 falló.

---

<!-- ID: F41-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md -->
### [ ] [F41-TASK07] Normalizador inteligente de encabezados y correspondencia de columnas
- **Hallazgo de origen:** F41-01; CAR-F41-01; E2E-41-01/E2E-41-02.
- **Severidad:** Media. **Objetivo:** reconocer encabezados equivalentes pese a diferencias de acentos, mayúsculas, espacios, orden y sinónimos.
- **Acción ejecutable:** normalizar Unicode, tildes, espacios y puntuación; aplicar diccionario de sinónimos y similitud difusa con umbral configurable; mostrar sugerencias y exigir confirmación en casos ambiguos.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `validateImportPreview` e interfaz de mapeo.
- **Dependencias/riesgos:** conservar mapeo manual y tipos/valores originales; riesgo de emparejamiento falso y asignación a columna incorrecta.
- **Alcance:** sugerencia de correspondencia de encabezados; no modificar celdas ni inferir silenciosamente casos ambiguos.
- **Criterios de aceptación:** reconoce tildes, mayúsculas, espacios, orden y sinónimos; muestra confianza; umbral bajo requiere aprobación; pruebas con encabezados desconocidos, duplicados y falsos amigos.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existe mapeo interactivo, pero el informe recomienda normalización y similitud difusa.

---

<!-- ID: F41-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md -->
### [ ] [F41-TASK08] Calibración de fidelidad visual e impresión multiformato
- **Hallazgo de origen:** F41-06; CAR-F41-07; E2E-41-07; registro H.
- **Severidad:** Media. **Objetivo:** mantener posición y tipografía de campos superpuestos al previsualizar, exportar e imprimir en Carta, Oficio y A4.
- **Acción ejecutable:** normalizar coordenadas/dimensiones por formato; establecer CSS de impresión y escalado; comparar PDF con plantilla de referencia; corregir desbordamientos y desplazamientos.
