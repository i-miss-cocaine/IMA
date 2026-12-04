- **Criterios de aceptación:** runbooks por incidente; roles y autorizaciones; precondiciones y rollback; referencias a logs/alertas; revisión por responsable; simulacro documentado; historial de versiones y lecciones aprendidas.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F30-11 señala expresamente que no hay guía de contingencia/recuperación para soporte.

---

<!-- ID: F30-TASK15 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK15] Formalizar autorización de Go-Live y actas de certificación departamental
- **Hallazgo de origen:** F30-14 y certificación de las 13 áreas; brecha de autorización formal de despliegues.
- **Severidad:** Media / P2 (con controles de despliegue P0). **Objetivo:** asegurar que cada departamento apruebe formalmente su preparación antes de producción.
- **Acción ejecutable:** definir flujo de certificación por área con criterios, evidencia, responsable, fecha, versión de código/contratos, excepciones y firmas; integrar checklist de regresión y aprobación técnica/institucional antes de Go-Live.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, control de versiones/despliegues Apps Script, matriz de certificación, actas y documentación operativa.
- **Dependencias/riesgos:** F29-Task08/10/12/16, F30-Task14, suites de regresión y permisos de firma; riesgo de aprobación basada en pruebas no reproducibles o versión distinta a la desplegada.
- **Alcance:** gobierno de certificación y autorización; no ejecutar despliegues ni declarar certificada la plataforma por el mero registro de firmas.
- **Criterios de aceptación:** criterios por departamento; evidencia ligada a commit/deployment exacto; regresión aprobada; riesgos/excepciones aceptados por responsable; firmas verificables; Go/No-Go auditable; rollback y soporte post-Go documentados.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe describe suites y control de contratos, pero el plan requiere checklist automatizado y actas de certificación.

---

<!-- ID: F31-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK11] Generar códigos QR dinámicos para verificación CUV
- **Hallazgo de origen:** F31-23; plan G.11.
- **Severidad:** Media / P2. **Objetivo:** facilitar verificación de autenticidad de documentos oficiales desde un dispositivo móvil.
- **Acción ejecutable:** generar QR que codifique URL pública de verificación CUV sin incluir datos personales; mantener destino estable, firma/consulta server-side y representación en cabecera/pie.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `generateSchoolDocument`, `DocumentosEscolaresEmitidos`, portal público de verificación y renderizador PDF.
- **Dependencias/riesgos:** CUV existente, F31-Task01/08 y seguridad de enlaces; riesgo de filtrar DNI, nombre u otros datos en el QR.
- **Alcance:** código QR como atajo al verificador; no reemplaza firma, hash ni control de acceso a documentos privados.
- **Criterios de aceptación:** QR contiene solo identificador/URL segura; verificación confirma autenticidad y estado; revocación/anulación reflejada; lectura en impresión y móvil; pruebas de QR alterado, documento revocado y datos sensibles.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz B indica CUV activo, pero el plan pide QR dinámico para consulta instantánea.

---

<!-- ID: F31-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK12] Implementar plantillas multilingües sincronizadas
- **Hallazgo de origen:** F31-23; plan G.12.
- **Severidad:** Media / P2. **Objetivo:** mantener versiones en español e inglés de una plantilla con variables y campos equivalentes.
- **Acción ejecutable:** ampliar catálogo con idioma, grupo de plantilla, versión relacionada y mapa de variables; validar que ambas versiones compartan contrato de datos y ciclo de aprobación.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `PlantillasEscolares`, `populatePropSourceTags`, editor y generador PDF.
- **Dependencias/riesgos:** F31-Task04 (variables repetibles), F26-Task02 (locale) y F31-Task08; riesgo de traducciones desfasadas o de omitir cláusulas legales.
- **Alcance:** español/inglés para plantillas seleccionadas; no traducir automáticamente contenido jurídico sin revisión.
- **Criterios de aceptación:** plantillas agrupadas por idioma; variables/campos compatibles; aprobación por versión; cambios sincronizados con alerta de desajuste; pruebas de placeholders, tablas repetibles y documentos históricos.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz B señala que falta soporte multilingüe.

---

<!-- ID: F31-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK13] Implementar revisión colaborativa y comentarios en borradores de plantillas
- **Hallazgo de origen:** F31-13/F31-14; plan G.13.
- **Severidad:** Media / P2. **Objetivo:** permitir revisión interna antes de publicar una plantilla oficial.
- **Acción ejecutable:** añadir comentarios anclados a versión/sección, autor verificado, fecha, estado, respuesta y resolución; integrar flujo de revisión/aprobación directiva sin modificar documentos ya emitidos.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `PlantillasEscolares`, `FirmasConformidades`, flujo de aprobación y UI de administración.
- **Dependencias/riesgos:** F22 (gestión documental/firmas), F34 (bandejas/revisión/firmas), AUD-NG-024 (identidad del revisor); riesgo de filtrar comentarios internos o perder trazabilidad de versión.
- **Alcance:** comentarios sobre borradores y versiones; no alterar documentos emitidos ni confundir comentario con firma/aprobación.
- **Criterios de aceptación:** comentario ligado a versión y ubicación; autor desde sesión verificada; permisos por rol; resolución auditable; publicación requiere aprobación; historial inmutable; pruebas de acceso cruzado, versión obsoleta y comentario privado.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el plan identifica ausencia de revisión colaborativa de borradores.

---

<!-- ID: F32-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK09] Detectar líneas guía y sugerir ubicación de campos
- **Hallazgo de origen:** B.2 y plan H.9.
- **Severidad:** Media / P2. **Objetivo:** reducir trabajo manual sugiriendo cajas sobre líneas y espacios detectables del PDF.
- **Acción ejecutable:** analizar imagen renderizada en Canvas para detectar segmentos horizontales y regiones candidatas; mostrar sugerencias editables sin aplicarlas automáticamente.
- **Archivos/módulos:** `js/teacher.js`, `pdfjsLib`, Canvas y editor PDF Overlay.
- **Dependencias/riesgos:** F32-Task02/04, rendimiento móvil y resolución de render; riesgo de falsos positivos en tablas/gráficos.
- **Alcance:** sugerencias heurísticas; no inferir campos oficiales ni alterar la plantilla sin confirmación humana.
- **Criterios de aceptación:** detección configurable; sugerencias con confianza/indicador; edición/rechazo manual; no bloquea UI; pruebas con escaneos, líneas tenues, tablas y fondos complejos.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara OCR/reconocimiento ausente y colocación manual.

---

<!-- ID: F32-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK10] Integrar OCR asistido para documentos escaneados
- **Hallazgo de origen:** B.2, CAR-10 y G.4; plan H.10.
- **Severidad:** Media / P2. **Objetivo:** extraer texto de PDFs escaneados y sugerir campos editables.
- **Acción ejecutable:** integrar OCR autorizado (local o proveedor externo) con detección de páginas escaneadas, idioma español y coordenadas de bounding boxes; exigir revisión humana antes de crear campos.
- **Archivos/módulos:** `js/teacher.js`, servicio OCR, `backend/developer-service/Code.gs` y editor PDF Overlay.
- **Dependencias/riesgos:** F25-Task01 (integración externa), privacidad de documentos, F32-Task09 y límites GAS; riesgo de enviar documentos personales a proveedores sin autorización o de reconocer mal nombres/números.
- **Alcance:** OCR asistido y sugerencias; no convertir reconocimiento automático en dato oficial sin revisión.
- **Criterios de aceptación:** idioma/precisión reportados; coordenadas asociadas; proveedor/consentimiento configurados; datos sensibles protegidos; corrección humana; pruebas con escaneos de baja calidad, español, tablas y manuscritos (marcados como limitados).
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no existe motor OCR integrado en el repositorio.

---

<!-- ID: F32-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK12] Crear biblioteca de plantillas PDF preimpresas escolares
- **Hallazgo de origen:** plan H.12 y necesidades de formatos hondureños.
- **Severidad:** Media / P2. **Objetivo:** reutilizar formatos preimpresos institucionales aprobados sin diseñar cada uno desde cero.
- **Acción ejecutable:** crear catálogo versionado de plantillas PDF (excusas, fichas acumulativas, solicitudes de matrícula y otros formatos aprobados), con metadatos, institución, año, idioma, permisos y overlays de referencia.
- **Archivos/módulos:** `PlantillasEscolares`, `DocumentosEscolaresEmitidos`, `js/teacher.js`, catálogo de documentos y Drive.
- **Dependencias/riesgos:** F31-Task12/14 (multilingüismo/catálogo), F31-Task08 (estilos), F32-Task01 (estampado); riesgo de usar formatos desactualizados o sin autorización.
- **Alcance:** biblioteca de formatos preimpresos aprobados; no distribuir documentos oficiales no verificados.
- **Criterios de aceptación:** catálogo con versión/vigencia/propietario; preview del PDF base y overlay; permisos; archivo obsoleto se retira sin borrar historial; pruebas de duplicación, vigencia y emisión.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el plan identifica ausencia de biblioteca precargada de formatos escolares hondureños.

---

<!-- ID: F34-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md -->
### [ ] [F34-TASK08] Crear consola unificada de bandejas con filtros avanzados y diseño responsivo
- **Hallazgo de origen:** F34-01/F34-03 y CAR-F34-01/CAR-F34-09/CAR-F34-10.
- **Severidad:** Media / P2. **Objetivo:** ofrecer a Secretaría y Dirección una vista operativa de entradas y salidas con filtros, vencimientos y uso móvil.
- **Acción ejecutable:** unificar bandejas personales/departamentales y salida; incorporar filtros combinados por fecha, estado, prioridad, tipo, estudiante y responsable; paginación/ordenamiento server-side; indicadores SLA y tarjetas responsivas para móviles.
- **Archivos/módulos:** dashboards Secretaría/Dirección, `js/ui-common.js`, `backend/user-service/Code.gs`, `getDepartmentalWorkInbox`, `getAdministrativeRequests`, `getDepartmentalOutbox`.
- **Dependencias/riesgos:** TASK-221/TASK-318 (bandejas), TASK-279 (SLA), F33-Task04 (consola de trámites); riesgo de duplicar bandejas existentes o filtrar datos interdepartamentales.
- **Alcance:** experiencia de bandeja y filtros; no sustituir autorización server-side ni depender de filtrado solo en cliente.
- **Criterios de aceptación:** filtros combinados server-side; paginación/orden estable; SLA calculado con calendario institucional; estados de carga/error; vista móvil sin desbordamiento; permisos por rol/departamento; pruebas de volumen, accesibilidad, multirol y datos cruzados.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz identifica filtros limitados, ausencia de paginación/orden y tablas que desbordan en móvil.

---

<!-- ID: F35-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK09] Rediseñar el importador como asistente guiado responsivo de cuatro pasos
- **Hallazgo de origen:** F35-17; CAR-F35-17.
- **Severidad:** Media / P2. **Objetivo:** guiar al usuario por carga, mapeo, simulación y resultados con estados claros.
- **Acción ejecutable:** rediseñar `#modal-excel-importer` con pasos, validación de avance, resumen, recuperación del paso anterior y diseño adaptable a móvil.
- **Archivos/módulos:** `teacher-dashboard.html`, `js/teacher.js`, `#modal-excel-importer`.
- **Dependencias/riesgos:** F35-Task01/04/07; riesgo de permitir confirmar antes de completar validaciones obligatorias.
- **Alcance:** flujo de UX; no sustituir controles de seguridad/validación backend.
- **Criterios de aceptación:** cuatro pasos claros; progreso/errores accesibles; navegación atrás sin pérdida; confirmación bloqueada sin preview válido; responsive y teclado; pruebas de cancelación, volver, sesión expirada y error de red.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el modal es estático y no presenta asistente secuencial.

---

<!-- ID: F40-TASK28 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK28] Implementar clasificación asistida de sensibilidad documental
- **Hallazgo de origen:** F40-25; ausencia de análisis de metadatos/OCR para sugerir categoría.
- **Severidad:** Media / P2. **Objetivo:** ayudar a etiquetar documentos sensibles sin confiar ciegamente en clasificación automática.
- **Acción ejecutable:** sugerir categoría usando tipo, origen, metadatos y texto OCR autorizado; mostrar confianza y explicación; requerir confirmación de usuario autorizado; aplicar etiqueta de sensibilidad a permisos/retención.
- **Archivos/módulos:** servicios Academic/User/Developer, `NivelSensibilidad`, F39-Task04/19/20, OCR y catálogo documental.
- **Dependencias/riesgos:** F40-Task01/06, F39-Task04/19, F38-Task02; riesgo de falsos negativos en datos médicos/financieros o de indexar contenido sensible sin autorización.
- **Alcance:** sugerencia asistida y revisión humana; no asignar automáticamente permisos ni tomar decisiones legales por modelo.
- **Criterios de aceptación:** categorías controladas; score/explicación; revisión humana; fallback conservador para documentos ambiguos; auditoría de cambios; pruebas de falsos positivos/negativos y datos sensibles.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F40-25 está ausente.

---

<!-- ID: F40-TASK29 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK29] Añadir marcas de agua dinámicas y trazabilidad de copias consultadas
- **Hallazgo de origen:** F40-26; PDFs sin marca del usuario que los visualiza.
- **Severidad:** Media / P2. **Objetivo:** disuadir redistribución no autorizada y vincular una copia visible a la sesión/usuario que la recibió.
- **Acción ejecutable:** renderizar watermark en el stream/preview con identidad minimizada, timestamp y código de seguimiento; no alterar el original custodiado; registrar la versión marcada y su destinatario.
- **Archivos/módulos:** `getSecureDocumentStream`, visor PDF, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs` y generador PDF.
- **Dependencias/riesgos:** F40-Task01/02/05, F32-Task01 y privacidad; riesgo de incluir PII excesiva o romper validez/integridad del original.
- **Alcance:** copia de consulta/descarga marcada; no añadir marca al original oficial ni usar watermark como control de acceso.
- **Criterios de aceptación:** marca ligada a usuario/versión/tiempo; datos minimizados; original sin modificación; salida marcada conserva hash separado; watermark no oculta contenido; pruebas de impresión, descarga, sesión y documentos de alta sensibilidad.
