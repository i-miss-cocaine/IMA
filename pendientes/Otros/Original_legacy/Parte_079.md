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
  - [ ] El stepper de admisión permite navegar entre las secciones del formulario de manera fluida.
  - [ ] Los datos ingresados se conservan intactos al retroceder a pasos anteriores.
  - [ ] Botones de envío muestran estados de carga e impiden envíos repetidos por doble clic.
  - [ ] La interfaz se adapta correctamente a dispositivos móviles de pantallas reducidas (320px en adelante).
  - [ ] Todos los formularios son navegables con teclado y compatibles con lectores de pantalla.
  - [ ] La auditoría en tiempo real de `auditAndFixAccessibility()` no reporta faltas de contraste o atributos ARIA ausentes.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-020 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-020] Optimizar las consultas, la sincronización y la capacidad de respuesta del proceso de admisión
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P3-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.15, Brecha P3-01)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`, `js/api.js`
- **Dependencias Expuestas:** `CacheService`, `manageInstitutionalDataCache`, `fetchApi`
- **Descripción del Alcance:**
  1. Optimizar los llamados y lecturas a Hojas de Cálculo Google Apps Script en los endpoints de admisiones y portal familiar.
  2. Aplicar caché selectiva en `CacheService` para catálogos estáticos (grados, requisitos documentales, ofertas académicas) con tiempo de vida de 10 minutos.
  3. Implementar paginación en servidor (`page`, `pageSize`) en `getAdmissionRequests` evitando traer miles de filas en una sola petición.
  4. Invalidar la caché de forma inmediata ante cambios de estado de admisiones, asignaciones de cupos o revocación de vínculos familiares (`purgeSecurityCaches`).
  5. Optimizar las llamadas paralelas en el cliente usando `Promise.all` en el portal familiar.
  6. Definir límites de tamaño de peticiones y control de velocidad (*rate limiting*) para prevenir abuso de endpoints públicos.
  7. Monitorear tiempos de ejecución y registrar advertencias si un endpoint de admisión supera los 2000 ms.
- **Criterios de Aceptación:**
  - [ ] Las listas de solicitudes cargan mediante paginación en servidor sin retrasos visuales.
  - [ ] Catálogos estáticos se recuperan desde la caché reduciendo lecturas a las hojas de cálculo.
  - [ ] La invalidación de caché funciona en tiempo real al actualizar un registro de admisión.
  - [ ] Las consultas del portal familiar responden en menos de 1.5 segundos en condiciones normales.
  - [ ] Pruebas de estrés verifican que la optimización no corrompe la integridad de los datos.
- **Estado:** Pendiente

*Plan Maestro de Tareas Pendientes registrado y unificado por Jules conforme a los requerimientos oficiales de la Plataforma Integral de Gestión Educativa.*

================================================================================

---

<!-- ID: TAREA-F6-028 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-028] Mejorar la accesibilidad y la eficiencia de uso del expediente en dispositivos móviles
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 16 (P3 · Experiencia de Usuario)
- **Prioridad:** P3
- **Severidad/Clasificación:** Bajo (UX, accesibilidad WCAG y rendimiento móvil)
- **Archivos Involucrados:**
  - `dashboard-secretaria.html`
  - `teacher-dashboard.html`
  - `student-dashboard.html`
  - `css/style.css`
  - `js/secretary.js`
  - `js/teacher.js`
- **Dependencias Expuestas:** `auditAndFixAccessibility`, `#modal-student-file`
- **Descripción del Alcance:**
  Optimizar la presentación del expediente digital en pantallas táctiles y dispositivos móviles, asegurando legibilidad, atajos por teclado y cumplimiento de pautas WCAG 2.2 AA.

  Requisitos Funcionales:
  1. Garantizar legibilidad de datos clave, estado y alertas en pantallas desde 320px de ancho.
  2. Evitar desbordamientos horizontales en tablas de expediente mediante tarjetas colapsables.
  3. Permitir navegación por pestañas y modales mediante teclado (`Tab`, `Esc`, `Enter`).
  4. Asegurar contraste de color suficiente y etiquetas `aria-*` en todos los controles interactivos.
  5. Preservar datos de formularios tras fallos de validación o pérdidas temporales de conexión.
  6. Proporcionar diálogos de confirmación claros para acciones críticas de expediente.
  7. Acompañar códigos de color con iconos y texto explicativo.
- **Criterios de Aceptación:**
  - CA-142: El expediente se consulta y opera completamente desde dispositivos móviles de 320px+.
  - CA-143: Los errores de formulario conservan la información previamente ingresada.
  - CA-144: Todos los controles del expediente responden a navegación por teclado con indicadores de foco visibles.
  - CA-145: Los estados visuales incluyen icono y texto descriptivo además del color.
- **Estado:** Pendiente

===============================================================================
FASE 6. EXPEDIENTE INSTITUCIONAL Y CICLO DE VIDA DEL ESTUDIANTE
SEGUNDA PARTE: REESTRUCTURACIÓN ARQUITECTÓNICA, ESCALABILIDAD Y ADMINISTRACIÓN INTEGRAL DE MICROSERVICIOS

---

<!-- ID: TAREA-F7-IMP-24 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-24] Auditoría de preferencias de calendario y personalización de vistas (C1.259)
- **Dictamen:** NO CUMPLE; se conserva la marca histórica [ ].
- **Criterios:** CA-F7-143 PARCIAL; CA-F7-144/145/146/147 NO CUMPLE.
- **Hallazgos:** AUD-NG-274 (calendario/UI ausentes); AUD-NG-275 (preferencias compartidas/no rehidratadas); AUD-NG-276 (categorías críticas ocultables).
- **Tareas ejecutables derivadas:** TASK-630 calendario integrado; TASK-631 preferencias por usuario y protección de eventos críticos; TASK-632 regresión conductual CA-F7-143..147.
- **Ampliaciones:** AUD-NG-252/TASK-611 visibilidad; AUD-NG-236/TASK-554 contrato; AUD-NG-001/TASK-567 token; AUD-NG-243/TASK-561 y AUD-NG-253/TASK-610 excepciones/ciclo de vida; AUD-NG-246/TASK-562 proyección/refresh; AUD-NG-161/TASK-612 pruebas.
- **Evidencia:** teacher-dashboard.html 1-1475; student-dashboard.html 1-412; teacher.js 1221-1250; student.js 844-875; api.js 11-60; Code.gs 524-590/839/5008-5065/6616-6644/7925-7983/14109-14165; ChangesLogs 2623-2647; completadas.md 4692-4715.
- **SHAs:** teacher-dashboard cbb9e6a272a7d8ad33f99727303305d950533e71; student-dashboard 6379ea0ed39d71b89747a0280bb925fdf12202c1; teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; student.js e2888cea60322e49a40b89adadb8010489605dcc; Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5; api.js 6b24f666db30a811a8e9b38d466fc6001cf6dfa9; suite a22cb3ef376fe09e65c1b17c2f4f5125290bfba6.
- **Documentación:** informe individual IMP-24 y fuente Fase 7 no existen; auditoría ejecutada desde completadas.md. Pendientes.md blob 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c: 1.782.094 caracteres, 20.182 líneas, 0 U+FFFD, 511 TASK únicos; no contiene IMP-24 ni TASK-630..632; blob íntegro presente y no modificado.
- **Pruebas:** inspección manual/estática y verificación Git/blob. No ejecutados navegador, Apps Script, HTTP/OAuth, datos productivos, cuentas reales, móvil, Node ni E2E.
- **Siguiente tarea exacta:** TAREA-F7-IMP-25, batería automatizada de regresión, integración y calidad de planificación.

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-24 (P3 · Personalización de Calendarios)
- **Prioridad:** P3
- **Severidad/Clasificación:** Bajo (Mejora de experiencia de usuario)
- **Archivos Involucrados:**
  - `teacher-dashboard.html`
  - `student-dashboard.html`
  - `js/teacher.js`
  - `js/student.js`
- **Dependencias Expuestas:** `getAcademicCalendar`, `F7-IMP-02`, `F7-IMP-10`
- **Descripción del Alcance:**
  Incorporar controles de personalización de vista en el calendario académico unificado (alternancia de filtros por categoría de evento, leyenda explicativa por colores y adaptabilidad en pantallas móviles).

  Requisitos Funcionales:
  1. Permitir filtrar las actividades por tipo, período, asignatura, sección y estado.
  2. Permitir mostrar u ocultar categorías de eventos cuando el usuario esté autorizado.
  3. Diferenciar clases, evaluaciones, actividades institucionales y cancelaciones.
  4. Permitir consultar los detalles de cada evento desde el calendario.
  5. Facilitar la navegación entre días, semanas y períodos.
  6. Mantener filtros compatibles con el rol y el ámbito de acceso.
  7. Proporcionar una vista adecuada para dispositivos móviles.
  8. Evitar que las preferencias visuales oculten permanentemente información crítica, como cancelaciones o cambios importantes.
  9. Permitir restablecer la configuración de visualización.
  10. Actualizar la vista cuando cambien los datos de origen.
- **Criterios de Aceptación:**
  - CA-F7-143: Los filtros modifican la visualización sin alterar los datos académicos.
  - CA-F7-144: Los eventos mostrados corresponden al ámbito autorizado.
  - CA-F7-145: Las cancelaciones y cambios importantes pueden identificarse.
  - CA-F7-146: Las preferencias personales no afectan a otros usuarios.
  - CA-F7-147: La vista continúa mostrando los datos actualizados después de modificaciones confirmadas.
- **Estado:** Pendiente

---

<!-- ID: AUD-NG-003 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-003] Exigir expiración válida y obligatoria en todos los tokens de sesión
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-003
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs, backend/academic-service/Code.gs, backend/accounting-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs
- **Dependencias Expuestas:** generateSessionToken, verifySessionToken, claims.exp
- **Descripción del Alcance:** Rechazar tokens sin exp, con exp no numérico, vencido o con estructura de claims incompleta. Aplicar la misma validación en todos los servicios que aceptan tokens.
- **Criterios de Aceptación:** Tokens sin expiración, con expiración inválida o vencida son rechazados en todos los microservicios; los tokens válidos emitidos por loginUser siguen funcionando.
- **Ampliación C1.72:** La misma condición if (claims.exp && now > claims.exp) está presente en verifySessionToken de ACADEMIC y ACCOUNTING, además de USER, TASK y EXAM. El archivo de la tarea se amplía para cubrir los cinco servicios.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-004 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-004] Sustituir la derivación predecible del secreto HMAC por configuración segura
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-004
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs, backend/academic-service/Code.gs, backend/accounting-service/Code.gs
- **Dependencias Expuestas:** AUTH_TOKEN_SECRET, Script Properties, computeHmacSignature, generateSessionToken, verifySessionToken
- **Descripción del Alcance:** Eliminar el fallback derivado de SPREADSHEET_ID y exigir un secreto aleatorio de alta entropía configurado fuera del código. Definir distribución segura, rotación y compatibilidad coordinada entre servicios.
- **Criterios de Aceptación:** Si falta el secreto, el servicio falla de forma cerrada; ningún servicio deriva secretos de identificadores públicos; la rotación invalida o migra credenciales según procedimiento documentado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-006 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-006] Incorporar idempotencia por operación en reintentos del cliente API
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-006
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** js/api.js y endpoints de escritura en backend/
- **Dependencias Expuestas:** fetchApi, contratos de acciones, claves de idempotencia, persistencia
- **Descripción del Alcance:** Clasificar acciones por semántica de lectura/escritura y enviar una clave idempotente estable para cada operación de escritura reintentable. El servidor debe reservar la clave atómicamente y devolver el resultado original ante duplicados.
- **Criterios de Aceptación:** Simular pérdida de respuesta después de persistir una escritura y comprobar que el reintento no duplica datos, pagos, documentos ni movimientos.

- **Ampliación C1.33 / FASE2-05 (2026-11-05):** En `js/api.js`, `fetchApi` (11-205) no genera ni agrega `idempotencyKey`/`idempotencyToken`; ante fallos de red reintenta la misma acción y payload hasta dos veces. En Accounting y Academic, `checkAndRegisterIdempotencyKey` solo consulta `CacheService.getScriptCache()`; no reserva una clave pendiente ni adquiere un lock antes de ejecutar. `saveIdempotentResult` escribe el resultado después de que la operación termina exitosamente y lo conserva 21600 segundos (6 horas). Dos solicitudes simultáneas pueden observar cache miss y ejecutar ambas; una escritura parcial que termina en error tampoco guarda resultado y el reintento puede repetirla.
- **Criterios adicionales:** generar una clave estable por mutación antes del primer intento; reservarla atómicamente con estado en curso; persistir resultado/estado de forma recuperable y con retención definida; asociar operación, actor verificado e institución; resolver reintentos concurrentes y respuestas perdidas sin duplicar efectos; probar expiración/evicción de caché y fallos después de persistencia. FASE2-T02 marcada completada no acredita estos criterios.

- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-007 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-007] Aplicar el timeout configurado por llamada en fetchApi
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-007
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** js/api.js
- **Dependencias Expuestas:** fetchApi, checkMicroserviceHealth, checkAllMicroservicesHealth
- **Descripción del Alcance:** Usar options.timeout cuando se configure y definir un valor predeterminado cuando no se suministre. Limpiar el temporizador en todos los caminos de éxito, error y reintento.
- **Criterios de Aceptación:** Una llamada con timeout de 6000 ms aborta dentro del margen definido; las llamadas sin opción conservan el límite predeterminado; los reintentos no dejan temporizadores activos.
