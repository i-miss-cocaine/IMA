- **Alcance:** controles nativos tipados; no permitir opciones arbitrarias que evadan catálogos o permisos.
- **Criterios de aceptación:** tipo y esquema persistidos; máscara y rango configurables; moneda con unidad explícita; selectores alimentados por catálogo autorizado; valores normalizados en backend; pruebas de nulos, decimales, negativos, límites y opciones obsoletas.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica cinco tipos activos y ausencia de números con máscara, selectores y QR.

---

<!-- ID: F32-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK07] Añadir firma táctil y código QR en el lienzo PDF
- **Hallazgo de origen:** B.6 y plan H.7.
- **Severidad:** Alta / P1. **Objetivo:** capturar firmas manuscritas en dispositivos táctiles y facilitar la verificación CUV desde el documento.
- **Acción ejecutable:** ampliar el control firma con Canvas/touch/pointer events y renderizar QR que contenga solo URL/identificador CUV; incorporar firma/QR al proceso de estampado final.
- **Archivos/módulos:** `js/teacher.js`, Canvas Overlay, `backend/user-service/Code.gs`, `backend/accounting-service/Code.gs`, `FirmasConformidades`, `DocumentosEscolaresEmitidos`.
- **Dependencias/riesgos:** F31-Task11 (QR CUV), F32-Task01 (aplanado), F31-Task09 (seguridad); riesgo de confundir imagen de firma con firma autenticada o exponer datos en QR.
- **Alcance:** captura y representación; la validez jurídica de firma requiere identidad, consentimiento y evidencia criptográfica separada.
- **Criterios de aceptación:** captura touch/mouse; trazo conservado; identidad/consentimiento registrados; QR no contiene PII; portal verifica CUV; firma y QR aparecen en PDF final; pruebas de móvil, rotación, revocación y verificación.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe acredita control firma básico, pero el plan requiere lienzo táctil y QR.

---

<!-- ID: F32-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK08] Implementar autoguardado de borradores de plantilla y recuperación
- **Hallazgo de origen:** persistencia/continuidad del editor; plan H.8.
- **Severidad:** Alta / P1. **Objetivo:** evitar pérdida de coordenadas y configuración ante cierres o fallos de conexión.
- **Acción ejecutable:** guardar borradores locales versionados por usuario/plantilla, registrar cambios incrementales y sincronizar con backend usando control de versión y detección de conflictos; permitir recuperar/descartar borrador.
- **Archivos/módulos:** `js/persistence.js`, `js/teacher.js`, `savePdfOverlayTemplate`, `configureSchoolDocumentTemplate`.
- **Dependencias/riesgos:** TASK-062 (versionado/invalidez), F26-Task04 (caché), F31-Task13 (revisión colaborativa); riesgo de mezclar borradores de usuarios o sobrescribir versión publicada.
- **Alcance:** borradores de diseño no publicados; no publicar ni emitir documentos automáticamente desde una copia local.
- **Criterios de aceptación:** aislamiento por usuario/institución; guardado incremental; indicador de estado; recuperación tras cierre; conflictos no sobrescriben silenciosamente; publicar requiere permiso; pruebas offline, reinicio, multiusuario y versión obsoleta.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el plan identifica riesgo de perder el diseño ante caídas/conexión y pide autoguardado.

---

<!-- ID: F32-TASK14 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK14] Completar validación de entradas de campos superpuestos
- **Hallazgo de origen:** B.7 y CAR-07; requisito de validación parcial.
- **Severidad:** Alta / P1. **Objetivo:** asegurar que cada campo PDF reciba datos válidos antes de emitir el documento.
- **Acción ejecutable:** definir reglas por tipo de control (required, longitud, patrón, rango, fecha, máscara, moneda, catálogo) y ejecutarlas tanto en formulario web como en backend antes de generar PDF/CUV.
- **Archivos/módulos:** `js/teacher.js`, `backend/user-service/Code.gs`, `backend/accounting-service/Code.gs`, `FormulariosInstitucionales` y esquema de overlays.
- **Dependencias/riesgos:** F32-Task05/06, F31-Task02, F26-Task02; riesgo de emitir documentos con valores inconsistentes o que un cliente manipule reglas.
- **Alcance:** validación de valores y tipos; no sustituye autorización de identidad/expediente ni validación de firma.
- **Criterios de aceptación:** reglas declarativas/versionadas; servidor valida independientemente; errores indican campo sin exponer datos sensibles; formularios preservan datos; validación ejecutada antes de emitir CUV; pruebas de required, fecha inválida, límites, regex, moneda y payload manipulado.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe califica validación parcial y solo acredita propiedad required más validaciones de trámites separadas.

---

<!-- ID: F35-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK08] Procesar archivos grandes por bloques y conservar copia de trabajo
- **Hallazgo de origen:** F35-18/F35-19; CAR-F35-18/CAR-F35-19.
- **Severidad:** Alta / P1. **Objetivo:** procesar archivos grandes sin agotar cuotas GAS y conservar evidencia del archivo importado.
- **Acción ejecutable:** ampliar F25-Task05 con chunking configurable (200 filas iniciales), executionId/cursor/checkpoint y reanudación; almacenar archivo original o copia de trabajo privada en Drive con hash, propietario y política de retención.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `importDataWithColumnMapping`, `AuditoriaMigraciones`, Drive, cola/triggers y `PropertiesService`.
- **Dependencias/riesgos:** F25-Task05, F29-Task09/18, F35-Task04/05; riesgo de duplicar filas al reanudar o retener archivos sensibles indefinidamente.
- **Alcance:** lotes y respaldo forense privado; no almacenar el archivo públicamente ni ejecutar una sola petición con todo el payload.
- **Criterios de aceptación:** tamaño/filas límite configurables; checkpoint durable; reanudación idempotente; progreso y errores visibles; copia privada con SHA-256 y retención; limpieza segura; pruebas con >500 filas, timeout, reintento y archivo eliminado.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de F25-Task05).
- **Evidencia de cierre:** pendiente; archivos >500 filas pueden agotar memoria/tiempo y no se conserva el binario original en Drive.

---

<!-- ID: F35-TASK17 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK17] Crear catálogo declarativo de esquemas y módulos importables
- **Hallazgo de origen:** F35-20; CAR-F35-20.
- **Severidad:** Alta / P1. **Objetivo:** ampliar el importador a nuevos módulos sin hardcodear cada destino en el frontend.
- **Acción ejecutable:** crear catálogo de entidades importables con campos, tipos, relaciones, permisos, validadores, claves de idempotencia y estrategia de escritura; resolver el esquema en backend según rol y destino autorizado.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `backend/accounting-service/Code.gs`, selector `excel-target-module`, catálogo de esquemas y módulos destino.
- **Dependencias/riesgos:** F25-Task01 (catálogo de integraciones), F35-Task01/03/16, RBAC/ABAC; riesgo de permitir que el cliente seleccione un módulo fuera de sus permisos.
- **Alcance:** extensibilidad declarativa; no permitir que una definición enviada por el cliente agregue campos o permisos.
- **Criterios de aceptación:** esquemas versionados y aprobados; destino resuelto en servidor; campos/relaciones validados; permisos por entidad; módulos nuevos se agregan sin cambiar flujo base; pruebas de módulo no autorizado, esquema obsoleto y destino incompatible.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el selector contempla tres módulos, pero el backend carece de esquemas dinámicos por entidad.

---

<!-- ID: F37-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md -->
### [ ] [F37-TASK06] Crear consola administrativa de destinos, fuentes y relaciones interdepartamentales
- **Hallazgo de origen:** F37-04/F37-11; CAR-F37-04/CAR-F37-11.
- **Severidad:** Alta / P1. **Objetivo:** permitir a Dirección administrar destinos, relaciones y reglas de compartición sin modificar código.
- **Acción ejecutable:** ampliar `CatalogoSpreadsheets` con relaciones, propietario, ámbito, estado y política de proyección; crear consola para crear/editar/desactivar destinos y revisar dependencias; validar cambios con preview y aprobación.
- **Archivos/módulos:** `backend/accounting-service/Code.gs` (`registerSpreadsheetSource`, `resolveSpreadsheetSource`, `getSpreadsheetCatalog`), `backend/developer-service/Code.gs`, dashboard Dirección.
- **Dependencias/riesgos:** F35-ID-Task02/07, F26-Task01/05, F37-Task01/02; riesgo de cambios de catálogo que redirijan escrituras o amplíen acceso.
- **Alcance:** administración de destinos y relaciones; no permitir que usuarios ordinarios cambien fuentes ni que se borren referencias históricas.
- **Criterios de aceptación:** roles administrativos; cambios versionados; preview de impacto; desactivación no destructiva; validación de destino/relación; pruebas de acceso, sede, rollback y concurrencia.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existe registro técnico de Spreadsheet, pero no consola para administrar reglas de compartición.

---

<!-- ID: F37-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md -->
### [ ] [F37-TASK09] Implementar reasignación asistida de registros ubicados en destinos incorrectos
- **Hallazgo de origen:** PT-F37-32; F37-12 y CAR-F37-12.
- **Severidad:** Alta / P1. **Objetivo:** corregir desvíos detectados sin perder identidad, referencias ni trazabilidad.
- **Acción ejecutable:** crear flujo de reasignación que valide origen/destino, construya plan de movimiento, conserve ID interno, actualice referencias dependientes, genere snapshot y registre aprobación; no mover automáticamente registros ambiguos.
- **Archivos/módulos:** servicios Developer/Academic/Accounting, `CatalogoSpreadsheets`, `CorrespondenciaIdentificadores`, `RegistroEventos` y `AuditoriaMigraciones`.
- **Dependencias/riesgos:** F37-Task05/06, F29-Task01/04/07, F35-ID-Task05/08/09; riesgo de duplicar/eliminar el registro o romper relaciones.
- **Alcance:** reparación controlada de destino; no ejecutar movimientos productivos sin preview, respaldo y autorización.
- **Criterios de aceptación:** preview muestra filas/relaciones afectadas; ID estable conservado; movimiento idempotente; referencias reconciliadas; snapshot/rollback; actor y motivo registrados; pruebas de destino erróneo, referencias múltiples y conflicto.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; PT-F37-32 falla porque no existe función de reasignación asistida.

---

<!-- ID: F38-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md -->
### [ ] [F38-TASK05] Implementar onboarding de primera visita no invasivo
- **Hallazgo de origen:** F38-08; CAR-F38-08.
- **Severidad:** Alta / P1. **Objetivo:** orientar a usuarios nuevos por módulo sin interrumpir el trabajo ni repetir tours descartados.
- **Acción ejecutable:** detectar primer acceso por usuario/módulo; iniciar tour solo cuando el usuario esté listo; permitir posponer/omitir; persistir estado con F38-Task03 y respetar versión del tour.
- **Archivos/módulos:** `js/ui-common.js`, `startInteractiveGuide`, dashboards y `PreferenciasUsuario`.
- **Dependencias/riesgos:** F38-Task03, F38-Task01; riesgo de mostrar tour repetidamente o interferir con tareas urgentes.
- **Alcance:** onboarding contextual; no bloquear acceso a módulos ni mostrar guías irrelevantes al rol.
- **Criterios de aceptación:** detección de primera visita real; segmentación por rol/módulo; posponer/omitir; progreso sincronizado; frecuencia controlada; pruebas usuario nuevo/recurrente, cambio de rol y tour actualizado.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el tour existe, pero no se activa automáticamente ni distingue usuarios nuevos/recurrentes.

---

<!-- ID: F38-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md -->
### [ ] [F38-TASK06] Crear panel de consulta y restablecimiento de guías desde preferencias
- **Hallazgo de origen:** F38-10; CAR-F38-10.
- **Severidad:** Alta / P1. **Objetivo:** permitir que el usuario vuelva a consultar guías o restablezca consejos descartados.
- **Acción ejecutable:** añadir en preferencias una sección para listar guías disponibles por rol, abrirlas y restablecer progreso individual o global con confirmación; persistir cambios en servidor.
- **Archivos/módulos:** `js/ui-common.js`, `openContextualHelpModal`, panel de preferencias y `backend/user-service/Code.gs`.
- **Dependencias/riesgos:** F38-Task02/03, RBAC por rol; riesgo de resetear preferencias de otro usuario o perder el progreso al guardar.
- **Alcance:** consulta/reset de ayuda; no modificar otras preferencias de usuario.
- **Criterios de aceptación:** catálogo filtrado por rol; reset individual/global; confirmación clara; estado sincronizado server-side; pruebas de permisos, reset, cancelación y multi-dispositivo.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; se pueden reabrir guías desde soporte, pero no existe control de restablecimiento en preferencias.

---

<!-- ID: F38-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md -->
### [ ] [F38-TASK12] Implementar versionado semántico e internacionalización del catálogo de ayuda
- **Hallazgo de origen:** F38-06 y CAR-F38-06; ausencia de versiones y fallback de idioma.
- **Severidad:** Media / P1. **Objetivo:** mantener ayudas traducibles y compatibles con versiones distintas de la interfaz.
- **Acción ejecutable:** ampliar `MetadatosInterfaz` con locale, versión, vigencia, fallback y estado; sincronizar claves entre idiomas y validar que toda versión de UI tenga catálogo compatible.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `MetadatosInterfaz`, `js/ui-common.js`, configuración regional.
- **Dependencias/riesgos:** F38-Task02, F26-Task02 (locale), F31-Task12 (plantillas multilingües); riesgo de traducir incorrectamente términos legales o dejar textos desfasados.
- **Alcance:** español/inglés inicial y versionado de contenidos; no traducir automáticamente mensajes legales críticos sin revisión.
- **Criterios de aceptación:** locale y fallback explícitos; versión de catálogo vinculada a versión de UI; claves faltantes detectadas; traducciones revisadas; cambios históricos preservados; pruebas de fallback, versión obsoleta y cambio de idioma.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F38-06 se marca ausente por falta de versionado e internacionalización.

---

<!-- ID: F39-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md -->
### [ ] [F39-TASK06] Crear asistente de conversión de documentos a formularios digitales
- **Hallazgo de origen:** 3.8 y CAR-F39-08; P17 requiere mejoras.
- **Severidad:** Alta / P1. **Objetivo:** proponer campos de formulario a partir de documentos existentes y acelerar la digitalización.
- **Acción ejecutable:** analizar DOCX/PDF, identificar etiquetas, líneas, casillas y tablas; proponer esquema JSON con tipos, etiquetas, obligatoriedad y ubicación; permitir edición, previsualización y aprobación antes de publicar en `FormulariosInstitucionales`.
