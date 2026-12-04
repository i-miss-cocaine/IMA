     - Idempotencia estricta mediante claves hash que impidan duplicar expedientes, matrículas, cobros o asientos contables.
     - Acciones compensatorias preservando trazabilidad: prohibido borrar registros; registrar marcas de anulación/compensación.
     - Generar ticket de incidencia automática con contexto técnico cuando una compensación automática falle.
     - Capacidad de reanudar una transacción interrumpida desde la última etapa válida sin duplicar pasos previos.
     - Aislamiento de responsabilidades: el orquestador interactúa únicamente a través de las APIs autorizadas de cada microservicio.
- **Criterios de Aceptación:**
  - [ ] Una falla inducida en cualquier etapa no produce duplicados ni registros inconsistentes en otros servicios.
  - [ ] Los pasos completados quedan identificados y son auditables con su `sagaId` y `correlationId`.
  - [ ] Las compensaciones generan trazabilidad y conservan los registros originales con estado compensado.
  - [ ] Las solicitudes repetidas con el mismo identificador no duplican efectos secundarios.
  - [ ] Las transacciones que requieren intervención manual aparecen en una bandeja de incidencias para resolución.
  - [ ] Se verifica la recuperación exitosa de una matrícula interrumpida antes de generar el cargo financiero.
- **Estado:** [ ] Pendiente

---
---
### [TASK-087] [F30-Task05] [P0] Asistente de Simulación de Impacto Previo a la Restauración de Respaldos (Dry-Run)
- **Orden de Ejecución:** 5
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`previewBackupRestoreImpact`, `compareBackupDiffWithLiveSpreadsheet`, `executeSelectiveRestoreWithIntegrity`)
  - Hoja: `SimulacionesRestauracion`
- **Subcapacidades Relacionadas:** F30-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-08).
- **Problema Detectado y Riesgos:**
  El mecanismo actual restaura hojas completas directamente tras ingresar el token `"RESTORE-CONFIRMED"`, sin brindar una previsualización detallada del impacto. Una restauración accidental puede sobrescribir transacciones recientes, revertir calificaciones cerradas o desvincular relaciones operativas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Simulación de restauración (Dry-Run sin efectos secundarios):*
     - Comparar hoja por hoja el archivo de respaldo seleccionado contra la base viva de Google Sheets sin alterar datos.
     - Resumen cuantitativo y cualitativo: registros idénticos, registros existentes solo en el respaldo, registros existentes solo en el estado actual, registros modificados, colisiones de IDs y dependencias rotas.
  2. *Alcance del análisis de impacto:*
     - Evaluar efectos sobre: Matrículas, Calificaciones, Expedientes, Cargos, Pagos, Asientos Contables, Planillas, Inventario, Usuarios, Relaciones Familiares y Parámetros Institucionales.
     - Mostrar advertencias explícitas sobre datos que se perderían, recuperarían o sobrescribirían.
     - Comprobación de compatibilidad de esquemas entre el backup y la versión actual de la base de datos.
  3. *Restauración selectiva controlada y salvaguardas:*
     - Permitir restauración selectiva por conjunto de datos solo si no se vulnera la integridad referencial.
     - Parámetro configurable para la protección de notas históricas (`PRESERVAR_CALIFICACIONES_HISTORICAS_EN_RESTORE`).
     - Validación de integridad de archivo: hashes SHA-256, estructura JSON y metadatos del backup.
     - Requerir confirmación reforzada y crear obligatoriamente un respaldo del estado vivo inmediatamente antes de aplicar la restauración definitiva.
     - Ejecutar suite de integridad referencial posterior al proceso de recuperación.
- **Criterios de Aceptación:**
  - [x] La simulación se ejecuta sin modificar ninguna celda o documento vivo.
  - [x] Se identifican con precisión matemática registros agregados, eliminados y modificados.
  - [x] Se detectan conflictos de identificadores y advertencias por sobrescritura de transacciones posteriores.
  - [x] Se genera automáticamente un respaldo previo al inicio de cualquier restauración definitiva.
  - [x] La restauración queda auditada y es seguida por chequeos de integridad referencial automáticos.
  - [x] Se comprueba la respuesta controlada ante una restauración fallida y su protocolo de contingencia.
- **Estado:** [x] Completada en código/CI; validación real Apps Script/Sheets/Drive pendiente en beta.
- **Evidencia de cierre (2026-12-03):**
  - `backend/academic-service/Code.gs` implementa validación SHA-256, comparación por dataset, selección por grupos, dependencias salientes/entrantes, simulación persistida, pre-backup verificado, revalidación bajo lock, restauración selectiva, preservación configurable de calificaciones y rollback.
  - `tests/contracts/academic-backup-restore-dry-run.contract.test.js` cubre integridad/tampering, diff, esquemas, IDs duplicados, dependencias, grupos, simulación no destructiva, stale preview, pre-backup inválido, rollback e idempotencia.
  - GitHub Actions run 47104866832, SHA `0b07a1bc04ce4da596f2b8a3c6b91837fc1fd801`: SUCCESS; 49/49 pruebas Node PASS, 4/4 `node --check` PASS y diff check del alcance de tarea PASS.
  - El diff global base→rama contiene whitespace histórico en archivos anteriores a esta tarea; no se modificaron. El diff de TASK-087 desde el HEAD de entrada C3.020 pasa `git diff --check`.
  - No se declara prueba local ni despliegue real: Node se ejecutó en runner GitHub Actions; beta real queda en `BETA-FUNC-160`.

---
---
### [TASK-088] [F30-Task16] [P0] Integración Financiera de Biblioteca, Transporte, Tienda y Cafetería
- **Orden de Ejecución:** 6
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`integrateComplementaryServiceCharge`, `reconcileComplementaryChargesWithLedger`, `validateFamilyCreditLimitExceeded`)
  - Hojas: `CargosEstudiante`, `CreditoFamiliarLimites`, `BibliotecaIncidencias`, `TransporteAsignaciones`, `TiendaOrdenes`, `CafeteriaOrdenes`
- **Subcapacidades Relacionadas:** F30-01, F30-02, F30-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-01) y Sección G.
- **Problema Detectado y Riesgos:**
  Las operaciones de biblioteca (multas por retraso o extravío), transporte (rutas y mensualidades), cafetería y tienda escolar generan registros en sus propios módulos que en ocasiones no se sincronizan automáticamente con el estado de cuenta consolidado del estudiante o apoderado, causando cobros omitidos o conciliaciones contables manuales.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Integración automática con cuentas por cobrar centralizadas:*
     - Toda obligación financiera originada en servicios complementarios debe generar un cargo trazable en `CargosEstudiante`.
     - Metadatos obligatorios: identificador de operación de origen (`origenId`), estudiante/apoderado responsable, concepto detallado, monto, fecha, usuario/proceso originador, estado de autorización y estado de cobranza.
  2. *Servicios cubiertos y reglas de negocio:*
     - Multas de biblioteca por atraso, deterioro o pérdida de ejemplares físicos.
     - Contratación de servicio de transporte escolar ordinario o salidas extracurriculares.
     - Consumos autorizados de cafetería y compras en tienda escolar.
     - Convenios familiares de crédito escolar (`FamilyCreditAuthorization`).
     - Si hay disputa sobre la obligatoriedad de autorización previa del apoderado para consumos menores, permitir configurar el umbral (`MONTO_MAXIMO_CONSUMO_SIN_AUTORIZACION_PREVIA`).
  3. *Control de límites de crédito e idempotencia:*
     - Comprobar saldo disponible del límite de crédito familiar antes de autorizar ventas a crédito.
     - Mecanismos de idempotencia para impedir duplicar cargos ante reintentos de conexión.
     - Capacidad de anular o rectificar cargos generando notas de crédito o reversiones sin borrar el historial.
     - Segregación estricta entre registros operativos y asientos contables para evitar doble contabilización.
     - Herramienta de conciliación periódica entre módulos complementarios y el libro contable de Tesorería.
- **Criterios de Aceptación:**
  - [ ] Una multa registrada en biblioteca genera su cargo financiero correspondiente en el estado de cuenta.
  - [ ] Las contrataciones de transporte generan los cargos periódicos estipulados en la configuración.
  - [ ] Un consumo a crédito que exceda el límite autorizado es bloqueado por el servidor.
  - [ ] Los reintentos de red no duplican cargos ni comprobantes.
  - [ ] Las anulaciones generan contrasientos y actualizan el saldo conservando el historial.
  - [ ] Tesorería puede auditar el origen exacto y detalle de cada cargo complementario.
  - [ ] Los reportes financieros concilian al 100% con los balances operativos de los servicios complementarios.
- **Estado:** [ ] Pendiente

---
---
### [TASK-089] [F30-Task17] [P0] Ampliación de Pruebas Automatizadas End-to-End y Cobertura de Fallos Interdepartamentales
- **Orden de Ejecución:** 7
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs` (`runEndToEndInterdepartmentalRegressionSuite`)
- **Subcapacidades Relacionadas:** F30-14, F30-01.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección D (INT-01 a INT-16) y Sección H.
- **Problema Detectado y Riesgos:**
  Aunque existen 53 pruebas pasando, la auditoría evidenció que las pruebas actuales se concentran en lógica unitaria de evaluación y asistencia, mientras que los recorridos completos interdepartamentales (INT-01 a INT-16) presentan una cobertura de fallo, recuperación y concurrencia que debe ser automatizada y sistematizada para evitar regresiones invisibles en producción.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Cobertura automatizada de los 16 recorridos interdepartamentales (INT-01 a INT-16):*
     - INT-01: Admisión y Matrícula Completa con generación de cargos arancelarios.
     - INT-02: Cambio de Grado/Sección con preservación de historial de calificaciones.
     - INT-03: Registro, revisión de actas, cierre y publicación de calificaciones ponderadas.
     - INT-04: Registro de asistencia, deduplicación atómica y despacho de alertas tempranas.
     - INT-05: Confirmación de pago, comprobante fiscal SAR y asiento contable por partida doble.
     - INT-06: Anulación de pago, reversión contable y reactivación de saldo en cargo.
     - INT-07: Contratación de personal, habilitación de usuario RBAC y alta en nómina salarial.
     - INT-08: Modificación de roles y revocación inmediata de sesiones activas.
     - INT-09: Solicitud, validación presupuestaria y aprobación jerárquica de compras (> L 50,000).
     - INT-10: Recepción de mercancía física, actualización de Kardex y cuenta por pagar.
     - INT-11: Procesamiento de planilla con deducciones hondureñas (IHSS/RAP/ISR) y pólizas contables.
     - INT-12: Emisión y cuadre de reportes institucionales contra fuentes transaccionales.
     - INT-13: Emisión de constancias con CUV y descarga autenticada con tokens firmados.
     - INT-14: Notificación multicanal con clave de deduplicación y control de entrega.
     - INT-15: Recuperación idempotente ante interrupciones de red sin duplicidad de datos.
     - INT-16: Despliegue seguro con validación previa de contratos y chequeos de salud.
  2. *Escenarios obligatorios de fallo, concurrencia y estrés:*
     - Fallo en etapa intermedia con verificación de compensación.
     - Reintentos con payloads idénticos para confirmar idempotencia.
     - Solicitudes concurrentes sobre el mismo estudiante o cuenta.
     - Pérdida de conexión tras confirmación en backend.
     - Permisos revocados en mitad de una transacción.
     - Ejecución sobre datos sintéticos aislados sin alterar tablas de producción.
  3. *Generación de reportes de ejecución:*
     - Detallar: prueba, resultado esperado, resultado observado, duración, versión evaluada y estado.
     - Prohibir que la suite reporte éxito si se omiten pruebas obligatorias.
- **Criterios de Aceptación:**
  - [ ] Los 16 recorridos integrales cuentan con pruebas automatizadas ejecutables en Node.js y Apps Script.
  - [ ] Cada proceso crítico cuenta con casos de prueba de fallo y compensación verificados.
  - [ ] Se verifica la ausencia de duplicados ante solicitudes repetidas.
  - [ ] Los resultados de las pruebas se vinculan formalmente al identificador de versión desplegada.
  - [ ] La suite se ejecuta en un entorno aislado sin corromper la base de datos real.
- **Estado:** [ ] Pendiente

---
---
### [TASK-090] BLOQUE 1. EDICIÓN Y COMPOSICIÓN DOCUMENTAL — PRIORIDAD P0

---
### [TASK-091] [F31-T01] [P0] Editor Universal de Documentos Enriquecidos (WYSIWYG)
- **Orden de Ejecución:** 1
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`saveDocumentTemplateWysiwyg`, `previewWysiwygDocument`)
  - `js/teacher.js`, `js/ui-common.js`
  - Hoja: `PlantillasEscolares`
- **Subcapacidades Relacionadas:** F31-01, F31-02, F31-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-01, F31-02) y Backlog de Implementación F31-T01.
- **Problema o Carencia:**
  La plataforma permite configurar contenido HTML y posicionar campos dinámicos sobre documentos PDF, pero todavía no ofrece una experiencia completa de edición de documentos desde cero. El editor actual no sustituye las capacidades de un procesador de textos para elaborar circulares, actas, contratos, reglamentos, constancias, informes y documentos institucionales extensos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Edición de contenido:*
     - Crear documentos en blanco y a partir de plantillas existentes.
     - Insertar, seleccionar, modificar, copiar, cortar, pegar y eliminar contenido.
     - Deshacer y rehacer operaciones con pila de historial fluida.
     - Seleccionar fragmentos, párrafos, tablas e imágenes.
     - Permitir copiar contenido desde otras aplicaciones conservando, cuando sea posible, el formato compatible.
     - Opciones configurables de pegado: conservar formato original, adaptar al estilo del documento o pegar únicamente texto plano (`MODO_PEGADO_PREDETERMINADO`).
     - Mantener la edición fluida en documentos extensos sin bloqueos de memoria.
  2. *Formato de texto:*
     - Familia tipográfica, tamaño, color y resaltado.
     - Negrita, cursiva, subrayado, tachado y subíndice/superíndice.
     - Alineación izquierda, derecha, centrada y justificada.
     - Interlineado, espaciado anterior y posterior, sangrías y tabulaciones.
     - Listas numeradas y con viñetas, incluyendo listas multinivel.
     - Estilos reutilizables para títulos (H1, H2, H3), subtítulos, párrafos, citas y notas.
     - Aplicación y actualización coherente de estilos en todo el documento.
  3. *Configuración de página:*
     - Tamaños normalizados A4, Carta (Letter), Oficio (Legal) y tamaños personalizados.
     - Orientación vertical y horizontal con márgenes independientes (superior, inferior, izquierdo, derecho).
     - Saltos de página y de sección controlados.
     - Columnas y distribución de contenido periodístico/multicolumna.
     - Configuración diferenciada de encabezados y pies de página.
     - Numeración automática de páginas con formato (`Página X de Y`), posición y numeración inicial configurable.
     - Diferenciación de primera página y páginas pares e impares.
  4. *Tablas estructuradas:*
     - Insertar tablas y configurar filas y columnas.
     - Agregar y eliminar filas o columnas dinámicamente.
     - Combinar y dividir celdas horizontal y verticalmente.
     - Configurar bordes, colores, alineación, márgenes internos (padding) y dimensiones.
