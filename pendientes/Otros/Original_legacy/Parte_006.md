- **Alcance:** acceso temporal autenticado; no exponer claves HMAC ni confiar en un token enviado sin comprobar expiración/propietario.
- **Criterios de aceptación:** token firmado y no predecible; TTL máximo de 15 minutos configurable; vinculado a documento/usuario/institución; autorización revalidada; expiración/revocación efectiva; logs sin token; pruebas de replay, expiración, cambio de rol, acceso cruzado y URL compartida.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe solicita confirmar que todas las descargas usan tokens temporales y no URLs públicas de Drive.

---

<!-- ID: F30-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK05] Crear simulador de impacto previo a restauración (dry-run restore)
- **Hallazgo de origen:** F30-08; restauración de hojas completas sin vista previa interactiva del impacto.
- **Severidad:** Crítica / P0. **Objetivo:** evitar sobrescrituras accidentales y mostrar diferencias antes de restaurar.
- **Acción ejecutable:** implementar `previewBackupRestoreImpact` que compare backup y estado vivo por hoja/entidad, calcule altas/cambios/bajas, identifique dependencias y preserve registros protegidos; exigir confirmación explícita antes de aplicar.
- **Archivos/módulos:** `backend/academic-service/Code.gs` (`createSystemBackup`, `listSystemBackups`, `restoreSystemBackup`), `backend/developer-service/Code.gs`, UI de recuperación.
- **Dependencias/riesgos:** F27-Task03 (restauración granular), AUD-NG-146, TASK-151/TASK-152 y AUD-NG-161; riesgo de ejecutar escrituras durante preview.
- **Alcance:** simulación no destructiva; no ejecutar restauración real ni omitir checksum y confirmación.
- **Criterios de aceptación:** dry-run no escribe ni dispara notificaciones; diff por hoja/campo; checksum validado; preservación de notas históricas; impacto y dependencias visibles; usuario autorizado confirma; pruebas de diferencias, hoja faltante, backup corrupto y rollback.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F30-08 confirma restauración protegida, pero carece de simulación visual previa.

---

<!-- ID: F31-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK01] Implementar editor universal WYSIWYG de composición documental
- **Hallazgo de origen:** F31-01/F31-02; brecha F de editor enriquecido completo.
- **Severidad:** Crítica / P0. **Objetivo:** crear documentos institucionales desde cero con composición paginada y formato controlado, sin depender de Word/Docs externos.
- **Acción ejecutable:** integrar editor enriquecido con tamaño A4/Carta/Oficio, márgenes, tipografías, interlineado, sangrías, tablas avanzadas, celdas combinadas, saltos de página, encabezados/pies y numeración; guardar contenido estructurado y previsualizar PDF.
- **Archivos/módulos:** `js/teacher.js`, `js/ui-common.js`, editor PDF Overlay, `backend/accounting-service/Code.gs`, `PlantillasEscolares`.
- **Dependencias/riesgos:** F31-Task03/08, F26-Task02 (formato regional), motor de PDF y esquema versionado; riesgo de pérdida de formato entre editor y renderizador.
- **Alcance:** editor de documentos nuevos y plantillas; no sustituir el editor PDF Overlay ya existente ni ejecutar contenido activo.
- **Criterios de aceptación:** paginación reproducible; estilos y tablas se conservan en PDF; vista previa coincide con salida; guardado versionado; edición por teclado y ratón; pruebas con documentos largos, tablas partidas, saltos, márgenes y fuentes.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz B reconoce PDF Overlay, pero falta procesador de texto enriquecido y unificación entre dashboards.

---

<!-- ID: F31-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK03] Implementar importador DOCX binario compatible con Word 2013-2017
- **Hallazgo de origen:** F31-08; brecha F.2 y plan G.3.
- **Severidad:** Crítica / P0. **Objetivo:** importar plantillas DOCX conservando estructura y formato sin ejecutar macros ni scripts.
- **Acción ejecutable:** analizar el paquete OpenXML y reconstruir párrafos, estilos, tablas anidadas, bordes, imágenes, encabezados/pies y saltos de página; producir una vista previa de diferencias antes de guardar como plantilla.
- **Archivos/módulos:** `importDocumentTemplateBase`, `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`, parser DOCX y `PlantillasEscolares`.
- **Dependencias/riesgos:** F31-Task01/08, almacenamiento de archivos y límites GAS; riesgo de archivos DOCX malformados, ZIP bombs y pérdida silenciosa de formato.
- **Alcance:** extracción segura de OpenXML; no ejecutar macros, OLE embebido ni scripts, ni prometer fidelidad perfecta para elementos no soportados.
- **Criterios de aceptación:** validación MIME/magic bytes y tamaño; parser no ejecuta contenido activo; soporta estilos, tablas, imágenes y saltos definidos; elementos no soportados se reportan; previsualización comparativa; pruebas con Word 2013/2016/2017, archivos dañados y documentos complejos.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; `importDocumentTemplateBase` extrae texto, pero no reconstruye estructuras OpenXML avanzadas.

---

<!-- ID: F31-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK05] Implementar generación masiva por lotes y paquetes de documentos
- **Hallazgo de origen:** F31-19 y generación por lotes; plan G.5.
- **Severidad:** Crítica / P0. **Objetivo:** emitir documentos para grados/secciones completos sin exceder límites de ejecución ni duplicar correlativos.
- **Acción ejecutable:** crear trabajos de generación con executionId, cursor, lote configurable, progreso, errores por documento y empaquetamiento ZIP; reanudar por trigger/cola y reservar correlativos de forma atómica.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `generateSchoolDocument`, `DocumentosEscolaresEmitidos`, cola de trabajos, triggers y Drive.
- **Dependencias/riesgos:** F29-Task09, TASK-154/TASK-227/TASK-265, idempotencia y cuotas; riesgo de ZIP incompleto, duplicación de CUV o trabajos abandonados.
- **Alcance:** generación masiva y descarga empaquetada; no usar una ejecución síncrona única para miles de documentos.
- **Criterios de aceptación:** lotes reanudables; correlativo/CUV único y reservado; progreso y fallos visibles; paquete ZIP íntegro; permisos por documento; idempotencia ante reintentos; pruebas de timeout, reinicio, lote parcial, ZIP corrupto y duplicado.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe reconoce generación individual y por lotes, pero el backlog exige empaquetamiento, progreso y control de timeout.

---

<!-- ID: F32-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK01] Implementar motor de estampado binario y aplanado definitivo de PDF
- **Hallazgo de origen:** B.10, C.3, CAR-13 y G.1.
- **Severidad:** Crítica / P0. **Objetivo:** insertar los valores capturados sobre el PDF original en coordenadas exactas y producir un archivo final aplanado con CUV.
- **Acción ejecutable:** integrar una biblioteca PDF segura en cliente o servicio de conversión para escribir texto/controles en coordenadas derivadas de ratios y dimensiones reales de página; aplanar campos, preservar páginas y metadatos permitidos y calcular hash después del estampado.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `generateSchoolDocument`, `js/teacher.js`, PDF Overlay y `DocumentosEscolaresEmitidos`.
- **Dependencias/riesgos:** F31-Task01/07/11, motor CUV/correlativos y F27-Task03 (recuperación); riesgo de desplazamiento, pérdida de fuentes o emitir un PDF visualmente distinto del preview.
- **Alcance:** estampado binario del PDF original; no sustituirlo por conversión HTML que altere geometría.
- **Criterios de aceptación:** ratios convertidos a coordenadas de página; dimensiones/rotación/crop box respetadas; campos quedan aplanados; texto y firmas visibles en varios visores; CUV y hash corresponden al archivo final; pruebas con PDFs multipágina, distintos tamaños, rotación, fuentes y overlays.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe confirma que `generateSchoolDocument` genera PDF, pero el aplanado binario sobre el PDF base sigue siendo básico/incompleto.

---

<!-- ID: F32-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK02] Añadir entradas numéricas de precisión y rejilla magnética
- **Hallazgo de origen:** C.1, CAR-11/CAR-12 y G.2.
- **Severidad:** Crítica / P0. **Objetivo:** permitir posicionar campos con precisión milimétrica o porcentual sin depender exclusivamente del mouse.
- **Acción ejecutable:** añadir inputs X/Y/ancho/alto con unidades explícitas y conversión bidireccional entre mm, puntos y ratios; implementar snap-to-grid configurable y alineación a guías.
- **Archivos/módulos:** `js/teacher.js`, `#field-props-form`, `updateFieldPropsPanel`, `configFormatoJSON`.
- **Dependencias/riesgos:** sistema de coordenadas normalizadas existente; riesgo de redondeo acumulativo, confusión de unidades o valores fuera de página.
- **Alcance:** edición precisa de geometría; no cambiar el modelo persistido sin migración/versionado.
- **Criterios de aceptación:** unidades visibles y convertibles; valores validados dentro de página; cambios actualizan overlay en tiempo real; snap configurable/desactivable; coordenadas sobreviven zoom 50%-250%; pruebas de conversión, límites, rotación y reabrir plantilla.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; actualmente se muestran ratios, pero no existe entrada manual numérica ni rejilla magnética.

---

<!-- ID: F32-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK03] Implementar auto-ajuste tipográfico ante desbordamiento
- **Hallazgo de origen:** CAR-05 y G.3.
- **Severidad:** Crítica / P0. **Objetivo:** evitar truncar nombres u otros valores largos en documentos oficiales.
- **Acción ejecutable:** medir texto con fuente/tamaño reales y reducir progresivamente hasta un mínimo configurable (8 pt inicial) antes de truncar; definir comportamiento para multilínea y textos que no caben incluso al mínimo.
- **Archivos/módulos:** `js/teacher.js`, renderizador PDF Overlay, `generateSchoolDocument` y configuración de campos.
- **Dependencias/riesgos:** F32-Task01, tipografías disponibles y motor PDF; riesgo de diferencias de métricas entre Canvas y PDF final.
- **Alcance:** ajuste de fuente y overflow; no reducir indefinidamente ni ocultar información obligatoria.
- **Criterios de aceptación:** algoritmo determinista; tamaño mínimo/máximo configurable; texto no se recorta sin aviso; alineación y saltos conservados; preview coincide con PDF; pruebas con nombres largos, ñ/acentos, números y varias fuentes.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica truncamiento visual de textos largos.

---

<!-- ID: F33-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md -->
### [ ] [F33-TASK02] Persistir borradores de trámites en backend y sincronizar entre dispositivos
- **Hallazgo de origen:** Fase 33-04 y riesgo G.1.
- **Severidad:** Crítica / P0. **Objetivo:** permitir continuar un trámite no enviado desde otro dispositivo sin perder datos ni adjuntos.
- **Acción ejecutable:** crear `BorradoresTramites` con propietario, institución, formulario/versión, payload, adjuntos, estado, versión, timestamp y expiración; implementar guardar/recuperar/sincronizar con control de concurrencia y cifrado/protección adecuada.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `BorradoresTramites`, `js/student.js`, `js/persistence.js`, `SolicitudesTramites`.
- **Dependencias/riesgos:** TASK-062 (versionado/consistencia), F26-Task04 (invalidación), F32-Task08 (autoguardado local); riesgo de mezclar borradores de cuentas distintas o sobrescribir cambios concurrentes.
- **Alcance:** borradores previos al envío oficial; no confundir borrador con solicitud recibida ni permitir consulta por ID arbitrario.
- **Criterios de aceptación:** borrador aislado por usuario/institución; guardado y recuperación multi-dispositivo; adjuntos privados; control de versión y conflicto; expiración/purga documentada; envío convierte borrador en solicitud sin duplicar; pruebas de desconexión, cambio de dispositivo, sesión expirada y concurrencia.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la auditoría indica que los borradores dependen de LocalStorage y no existe hoja backend dedicada.

---

<!-- ID: F34-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md -->
### [ ] [F34-TASK04] Añadir hash SHA-256 a adjuntos y evidencias documentales
- **Hallazgo de origen:** F34-10 y CAR-F34-05; PT-F34-07 no aprobado.
- **Severidad:** Crítica / P0. **Objetivo:** detectar sustituciones o alteraciones de archivos almacenados en Drive después de su recepción.
- **Acción ejecutable:** calcular SHA-256 sobre bytes del archivo al subirlo; guardar hash, tamaño, MIME, propietario, timestamp y referencia; verificar hash al consultar, descargar o incorporar el archivo a una decisión.
- **Archivos/módulos:** `backend/academic-service/Code.gs` (`uploadStudentDocument`), `backend/user-service/Code.gs`, `SolicitudesTramites`, `DocumentosEstudiante`, `FirmasConformidades` y Drive.
- **Dependencias/riesgos:** F31-Task09 (seguridad de adjuntos), F29-Task11/15 (integridad y transferencia), TASK-296 (enlaces Drive seguros); riesgo de calcular hash sobre URL/metadatos en lugar de bytes.
- **Alcance:** integridad binaria de adjuntos; no afirmar antivirus ni autenticidad del autor a partir del hash.
- **Criterios de aceptación:** SHA-256 de bytes; verificación previa a uso/descarga; discrepancia bloquea el uso y genera incidente; hash ligado al documento/versión; ACL privada; pruebas de sustitución, corrupción, archivo eliminado y re-subida legítima.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; los adjuntos tienen URLs privadas, pero no se calcula ni conserva hash SHA-256.

---

<!-- ID: F35-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK04] Exigir simulación previa y ejecutar importación atómica por lotes
- **Hallazgo de origen:** F35-10/F35-11/F35-12; CAR-F35-10..12.
- **Severidad:** Crítica / P0. **Objetivo:** impedir que el usuario confirme una importación sin conocer sus efectos y garantizar consistencia/idempotencia al escribir.
- **Acción ejecutable:** hacer obligatorio `validateImportPreview` antes de habilitar confirmación; presentar conteos Crear/Actualizar/Omitir/Error; persistir ejecuciónId y clave idempotente por lote; aplicar LockService, validación final y compensación/rollback ante fallo parcial.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `validateImportPreview`, `importDataWithColumnMapping`, `AuditoriaMigraciones`, UI de importación.
- **Dependencias/riesgos:** F29-Task06 (dryRun), F29-Task09 (lotes), F25-Task05 (reanudación); riesgo de que preview escriba datos o que reintentos dupliquen efectos.
- **Alcance:** simulación no destructiva y confirmación transaccional; no enviar directamente a importación real desde el primer botón.
