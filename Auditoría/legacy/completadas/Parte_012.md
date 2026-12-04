  - [x] La aprobación del pago actualiza el saldo del aspirante y habilita la siguiente fase del trámite.
  - [x] Exenciones financieras requieren autorización auditada y motivo justificado.
  - [x] La conversión a matrícula migra el historial de pagos de admisión sin duplicar cobros.
  - [x] El resumen familiar distingue los cobros de admisión de los cargos de estudiantes matriculados.
  - [x] Operaciones financieras fallidas devuelven errores claros sin marcar los cargos como pagados.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-014] Completar la trazabilidad de admisiones y las notificaciones de auditoría
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P1-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.15, Brecha P1-01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs` (l. 743, 795), `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Hojas `BitacoraEventos`, `BitacoraTraceability`, `HistorialCambiosEntidad`, `logStructuredEvent`
- **Descripción del Alcance:**
  1. Registrar todas las operaciones críticas de admisión en `logStructuredEvent`, `BitacoraTraceability` y `HistorialCambiosEntidad`.
  2. Persistir en la auditoría: ID de solicitud, tipo de acción, usuario o actor, fecha/hora exacta, IP/sesión, valores anteriores, valores nuevos, motivo y resultado.
  3. Registrar el diff sanitizado de cambios de estado, modificaciones de datos de aspirantes y sustituciones de documentos en `HistorialCambiosEntidad`.
  4. Proteger la bitácora frente a modificaciones o eliminaciones directas (registros inalterables y de solo lectura).
  5. Diferenciar eventos de negocio (`ADMISSION_CREATED`, `STATUS_CHANGED`, `CONVERTED_TO_STUDENT`) de logs de error o depuración técnica.
  6. Registrar de forma diferenciada las peticiones fallidas y las excepciones producidas durante el proceso de admisión.
  7. Registrar los accesos y descargas de documentos de menores para cumplimiento de leyes de privacidad.
  8. Sanitizar automáticamente contraseñas, tokens, DNI sensibles y secrets mediante `sanitizeValueForAudit` antes de guardar en la bitácora.
  9. Aplicar seudonimización o enmascaramiento de datos personales en los logs exportables.
  10. Habilitar la consulta paginada del historial de auditoría de un aspirante desde la consola de administración.
  11. Facilitar la reconstrucción cronológica completa de una conversión o de una operación que haya fallado parcialmente.
  12. Vincular los identificadores de trazabilidad (`correlationId`) entre el servicio académico, de usuarios y contable.
- **Criterios de Aceptación:**
  - [x] Toda actualización de estado o conversión de admisión genera su registro de diff en `HistorialCambiosEntidad`.
  - [x] Intentos de modificación no autorizados en la bitácora son bloqueados.
  - [x] Los logs sanitizan contraseñas, tokens e información altamente confidencial.
  - [x] Operaciones fallidas quedan marcadas con nivel `ERROR` o `WARN` con el detalle de la excepción.
  - [x] Se puede reconstruir la línea de tiempo completa de una solicitud desde su recepción hasta la matrícula.
  - [x] Descargas de documentos de menores quedan registradas con el usuario y la fecha.
  - [x] El `correlationId` permite rastrear una transacción a través de los 5 microservicios backend.
- **Estado:** [X] Completada

---

## PRIORIDAD P2: CONTINUIDAD DEL TRÁMITE, EXPERIENCIA DE USUARIO Y CALIDAD DE LA INFORMACIÓN

### [X] [TAREA-F5-015] Implementar guardado automático de borradores y recuperación de solicitudes
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P2-02) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.2, Brecha P2-02)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/student.js`, `admision.html`, `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Hoja `BorradoresAdmision`, `localStorage`, `setupUnsavedChangesProtection`
- **Descripción del Alcance:**
  1. Implementar la función de guardado de borradores parciales de admisión (`saveAdmissionDraft`, `getAdmissionDraft`).
  2. Activar el guardado automático en segundo plano con técnica de *debounce* (cada 5 segundos tras modificar campos) y la opción de guardado manual.
  3. Guardar el estado del borrador de forma híbrida: copia local inmediata en `localStorage` y sincronización con la hoja `BorradoresAdmision` si el usuario está autenticado.
  4. Recuperar y rellenar automáticamente los datos guardados al abrir nuevamente el formulario tras una desconexión o recarga.
  5. Indicar visualmente la fecha y hora del último borrador guardado y el estado de sincronización ("Borrador guardado localmente / en la nube").
  6. Permitir guardar borradores con campos obligatorios incompletos (validaciones estrictas aplican únicamente al envío formal final).
  7. Reintentar silenciosamente las sincronizaciones de borradores fallidas por problemas de red.
  8. Convertir el borrador en solicitud formal al presionar "Enviar Solicitud", eliminando o marcando como consumido el borrador.
  9. Proteger los borradores guardados en `localStorage` evitando la exposición de datos personales en computadoras públicas.
  10. Resolver conflictos de versión si el mismo borrador se edita desde múltiples dispositivos.
- **Criterios de Aceptación:**
  - [x] Un usuario puede cerrar la página a mitad del formulario y recuperar los datos al reingresar.
  - [x] Se permite guardar un borrador sin haber completado todos los campos obligatorios.
  - [x] El estado del borrador muestra claramente la fecha y hora de la última actualización.
  - [x] Al confirmar el envío formal, el borrador se convierte en solicitud y se purga del almacenamiento temporal.
  - [x] Errores de conexión no borran la copia local del borrador.
  - [x] Múltiples reintentos de guardado no generan borradores duplicados en la base de datos.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-016] Mejorar la experiencia de uso, accesibilidad y adaptación móvil del proceso de admisión
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P3-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.14, Brecha P3-01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `admision.html`, `js/ui-common.js`, `css/`
- **Dependencias Expuestas:** `auditAndFixAccessibility`, `setupUnsavedChangesProtection`, WCAG 2.2 AA
- **Descripción del Alcance:**
  1. Estructurar el formulario de admisión en un *Stepper* guiado por pasos:
     - Paso 1: Datos del Aspirante
     - Paso 2: Datos de la Familia / Tutor
     - Paso 3: Selección Académica
     - Paso 4: Requisitos Documentales
     - Paso 5: Revisión General y Consentimiento
     - Paso 6: Confirmación y Comprobante
  2. Mostrar una barra de progreso elástica y clara que indique la fase actual y los pasos completados.
  3. Permitir la navegación libre hacia pasos anteriores sin perder la información reresada.
  4. Resaltar visualmente los pasos con campos incompletos o errores de validación.
  5. Desplegar una vista de resumen de verificación antes de la confirmación final.
  6. Presentar mensajes de error claros e interactivos junto a cada control afectado con foco automático.
  7. Deshabilitar los botones de envío durante la transmisión e incluir spinners de carga para prevenir el doble clic.
  8. Garantizar un diseño 100% responsivo para pantallas móviles, tabletas y computadoras de escritorio.
  9. Garantizar el cumplimiento estricto de accesibilidad WCAG 2.2 AA (navegación completa por teclado `Tab`, contraste alto, etiquetas ARIA, restauración de foco).
  10. Ejecutar `auditAndFixAccessibility()` automáticamente al renderizar las vistas de admisión.
  11. Asegurar la compatibilidad con lectores de pantalla para ciegos o personas con visión reducida.
- **Criterios de Aceptación:**
  - [x] El stepper de admisión permite navegar entre las secciones del formulario de manera fluida.
  - [x] Los datos ingresados se conservan intactos al retroceder a pasos anteriores.
  - [x] Botones de envío muestran estados de carga e impiden envíos repetidos por doble clic.
  - [x] La interfaz se adapta correctamente a dispositivos móviles de pantallas reducidas (320px en adelante).
  - [x] Todos los formularios son navegables con teclado y compatibles con lectores de pantalla.
  - [x] La auditoría en tiempo real de `auditAndFixAccessibility()` no reporta faltas de contraste o atributos ARIA ausentes.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-017] Mejorar la gestión de duplicados, validación y calidad de los datos de aspirantes
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.1 y 5.6, Brecha P0-01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/academic-service/Code.gs` (l. 714, 4615-4650), `js/student.js`
- **Dependencias Expuestas:** Endpoint `findDuplicateStudents`, `normalizeString`, `SolicitudesAdmision`
- **Descripción del Alcance:**
  1. Implementar reglas estrictas de validación de formato en el servidor para DNI, pasaportes, números telefónicos, correos y fechas de nacimiento.
  2. Implementar la normalización diacrítica de texto (`normalizeString`) eliminando tildes, caracteres especiales y espacios redundantes antes de comparar.
  3. Extender `findDuplicateStudents` para comparar solicitudes de admisión activas contra expedientes existentes y otras solicitudes recibidas.
  4. Algoritmo de detección que clasifique:
     - Coincidencia Exacta (Mismo DNI / Identificación Nacional) -> Bloqueo preventivo de solicitud duplicada.
     - Coincidencia Alta (Mismos Nombres, Apellidos y Fecha de Nacimiento) -> Alerta de revisión para Secretaría.
     - Coincidencia Media (Mismo Email y Teléfono con Nombres Similares) -> Advertencia de posible duplicado.
  5. Prohibir la fusión o vinculación automática de registros sin la verificación manual de Secretaría.
  6. Proteger la privacidad evitando que los mensajes de alerta de duplicidad expongan datos personales de los expedientes existentes a usuarios no autorizados.
  7. Panel de resolución de duplicados para que Secretaría apruebe la creación de un nuevo expediente o vincule a una persona existente.
  8. Registrar la decisión de resolución de duplicados en la bitácora de auditoría.
  9. Validar que la corrección de datos en una solicitud conserve la trazabilidad original.
- **Criterios de Aceptación:**
  - [x] Intentos de registrar un aspirante con un DNI ya existente en `SolicitudesAdmision` o `ExpedientesEstudiantes` son detectados e informados.
  - [x] No se realizan fusiones automáticas de personas basadas únicamente en coincidencias de nombres.
  - [x] La consola de administración despliega alertas de duplicidad para la revisión de Secretaría.
  - [x] Los mensajes de validación no revelan información confidencial de terceros.
  - [x] La resolución de duplicados queda documentada con el usuario, fecha y decisión en la bitácora.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-018] Completar la experiencia multiestudiante y el resumen familiar consolidado
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P1-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.9, Brecha P1-01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/student.js` (l. 182-350), `backend/user-service/Code.gs` (l. 3261-3320)
- **Dependencias Expuestas:** `getGuardianStudents`, `getFamilyConsolidatedSummary`, `consolidateStudentDashboardSummary`
- **Descripción del Alcance:**
  1. Optimizar el selector multiestudiante (`initFamilyStudentSwitcher`) y el resumen consolidado (`getFamilyConsolidatedSummary`).
  2. Garantizar una estricta separación de contexto al conmutar entre estudiantes vinculados, refrescando completamente calificaciones, tareas, asistencias, avisos y saldos contables.
  3. En la vista consolidada familiar, distinguir explícitamente entre:
     - Saldo confirmado L 0.00 (Solvente).
     - Información pendiente o no cargada por el docente.
     - Fallo de conexión o respuesta del servidor.
     - Falta de permisos de consulta para el tutor.
  4. Garantizar que el cálculo de saldos consolidados sume correctamente los cargos pendientes de todos los hijos autorizados sin duplicar pagos en revisión.
  5. Mantener desglosados los cobros de admisión de los cargos de colegiatura y matrícula.
  6. Aplicar la matriz de permisos individuales por relación (Tutor Académico vs Tutor Financiero).
  7. Permitir la realización de pagos conjuntos multihijo (`submitJointFamilyPayment`) desglosando los montos aplicados a cada estudiante con comprobante único.
  8. Asegurar que un error de red en la consulta de un estudiante no altere ni ponga a cero los datos de los demás hijos.
  9. Si se revoca la relación familiar de un estudiante, removerlo inmediatamente del selector y de los totales consolidados.
- **Criterios de Aceptación:**
  - [x] Al seleccionar otro estudiante, todo el panel refresca su información académica y contable sin mezclar datos del estudiante anterior.
  - [x] Un saldo de L 0.00 se diferencia visualmente de un error de carga del servidor.
  - [x] El pago conjunto multihijo registra la transacción contable desglosando los abonos para cada estudiante.
  - [x] Tutores sin permisos financieros no pueden ver ni operar los saldos consolidados de la familia.
  - [x] La revocación de un vínculo actualiza en tiempo real el selector multiestudiante.
- **Estado:** [X] Completada

---

## PRIORIDAD P3: OPTIMIZACIÓN OPERATIVA Y MEJORA CONTINUA

### [X] [TAREA-F5-019] Implementar herramientas de seguimiento operativo y análisis de admisiones
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P3-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.15, Brecha P3-01)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `dashboard-direccion.html`, `js/teacher.js`, `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Endpoints `getAdmissionRequests`, `getSecurityAndComplianceDashboardData`
- **Descripción del Alcance:**
  1. Crear un panel de indicadores métricos y analítica de admisiones en `dashboard-direccion.html`.
  2. Calcular métricas clave en tiempo real:
     - Total de Solicitudes Recibidas, En Revisión, Evaluadas, Admitidas, Rechazadas, En Espera y Convertidas.
     - Tasa de Conversión (% de admitidos que completan la matrícula).
     - Tiempo Promedio de Tramitación (Días entre recepción de solicitud y decisión final).
     - Embudo de Conversión por Grado y Nivel Académico.
  3. Desplegar filtros por año lectivo, periodo, nivel y departamento.
  4. Identificar embotellamientos operativos (solicitudes estancadas por falta de documentos o citas de evaluación).
  5. Analizar los motivos principales de rechazo o de abandono de solicitudes de admisión.
  6. Exportación de reportes analíticos en formato CSV/PDF para reuniones de junta directiva.
  7. Garantizar que las consultas analíticas se ejecuten sin alterar los estados o datos de los expedientes.
- **Criterios de Aceptación:**
  - [x] El cuadro de mando despliega métricas exactas calculadas desde los registros reales de `SolicitudesAdmision`.
  - [x] Los indicadores permiten filtrar dinámicamente por año lectivo y grado.
  - [x] Se calculan con precisión los tiempos promedios de atención y las tasas de conversión.
  - [x] La exportación de datos genera reportes sanitizados sin exponer contraseñas ni secrets.
  - [x] La generación de reportes no degrada el rendimiento de las operaciones ordinarias.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-020] Optimizar las consultas, la sincronización y la capacidad de respuesta del proceso de admisión
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P3-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.15, Brecha P3-01)
