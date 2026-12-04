       - `timestampModificacion`: Marca temporal ISO de última modificación.
       - `versionBorrador`: Número secuencial de versión del borrador local.
       - `estadoGuardado`: `'guardando'`, `'guardado'`, `'error'`.
       - `estadoSincronizacion`: `'local'`, `'sincronizado'`, `'conflicto'`.
       - `campos`: Mapa asociativo de valores `{ [inputId]: valor }`.
     - Evitar colisiones entre formularios diferentes o instancias múltiples.
  3. *Recuperación selectiva y validación contextual:*
     - Al cargar un formulario, buscar y restaurar exclusivamente borradores cuyos metadatos coincidan exactamente con el `authUserId` y el `institucionId` de la sesión activa.
     - Ignorar e impedir la lectura de datos pertenecientes a otros usuarios o contextos.
     - Validación de vigencia: Comprobar que el usuario conserve permisos activos para acceder al registro y evitar restaurar borradores correspondientes a registros que ya fueron confirmados en el servidor, consolidados o eliminados.
     - Presentar diálogo de restauración controlada: Permitir al usuario identificar borradores recuperables (con fecha y hora legible) o descartarlos limpiamente.
  4. *Gestión ante cambio de usuario y cierre de sesión:*
     - Al cerrar sesión (`logoutUser`) o por expiración de token de sesión:
       - **Opción Configurable en Plataforma:** Política de conservación de borradores locales configurable a nivel de sistema o perfil de usuario:
         a) *Modo Estricto / Dispositivo Compartido:* Purga inmediata y segura de todos los borradores locales asociados al `authUserId` que cierra sesión.
         b) *Modo Dispositivo Personal / Privado:* Conservación cifrada de borradores asociados al usuario, manteniéndolos estrictamente aislados y bloqueados para cualquier otra cuenta que inicie sesión en el navegador.
       - Si existen operaciones pendientes no sincronizadas en cola (`sync_queue`), advertir explícitamente al usuario antes del cierre para evitar pérdida de trabajo y ofrecer opción de forzar sincronización.
       - Evitar que una transición de cuenta durante eventos de escritura en segundo plano asigne datos al usuario entrante.
  5. *Protección y cifrado de información sensible:*
     - Prohibición absoluta de almacenar contraseñas, tokens de autenticación (JWT/Bearer), datos bancarios confidenciales o credenciales en borradores locales.
     - Implementar ofuscación/cifrado ligero del lado del cliente (ej. Web Crypto API con clave derivada de sesión) para campos marcados como confidenciales (`data-sensitive="true"`).
     - Entender que el cifrado en cliente no sustituye la autorización y validación del servidor.
     - Suprimir volcado de valores de borradores en registros de consola de depuración (`console.log`).
  6. *Indicador visual de estado de borrador:*
     - Mostrar etiqueta o tooltip discreto en la barra de herramientas o pie de formulario indicando: "Borrador guardado localmente para tu usuario" junto a la marca temporal formateada y estado de persistencia.
- **Criterios de Aceptación:**
  - [ ] Dos cuentas de usuario diferentes que utilicen el mismo equipo/navegador no comparten ni pueden visualizar los borradores del otro.
  - [ ] Dos formularios diferentes del mismo usuario conservan borradores aislados e independientes sin colisiones.
  - [ ] Dos registros diferentes dentro de una misma entidad no mezclan información de recuperación.
  - [ ] Al cambiar de usuario, la interfaz no presenta datos ni campos pre-rellenados de la sesión previa.
  - [ ] Los borradores pendientes legítimos no se eliminan silenciosamente sin confirmación o sin política de conservación documentada.
  - [ ] La manipulación manual de identificadores en el almacenamiento local del navegador (`localStorage`/`IndexedDB`) no permite vulnerar la seguridad ni restaurar datos sin sesión activa coincidente.
  - [ ] La restauración de un borrador no altera de forma automática los registros oficiales en la base de datos hasta que el usuario envíe formalmente el formulario.
  - [ ] Se verifica el comportamiento correcto en escenarios de pestañas múltiples y sesiones concurrentes.
  - [ ] Se mantiene total compatibilidad retroactiva con los formularios que ya invocan `auditAndFixAccessibility`.
- **Ampliación C1.27 / T-UX-26:** Incluir la clave global `INSTITUTIONAL_RECENT_ACTIVITY_LOG_V1` de `js/ui-common.js` en el aislamiento multiusuario. Actualmente `recordRecentActivity` y `getRecentActivity` leen/escriben la misma clave de `localStorage` sin `authUserId` ni `institucionId`; cambiar de cuenta en el mismo navegador puede mostrar actividad de la sesión anterior. La segregación debe basarse en identificadores internos autenticados, no en el rol o nombre visible, y el cierre/cambio de sesión debe aplicar la política de conservación/purga correspondiente.
- **Criterios adicionales:** Probar dos usuarios y dos instituciones en el mismo navegador, pestañas concurrentes, logout, expiración y cambio de cuenta; confirmar que no se comparten títulos, descripciones, IDs ni destinos de actividad.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3490-3535; clave TASK-069; asignación única: Otros -->

---

<!-- ID: TASK-082 | Fuentes: Pendientes.md -->
### [ ] [TASK-082] BLOQUE 1. INTEGRACIÓN INTERDEPARTAMENTAL, INTEGRIDAD Y ROBUSTEZ TRANSACCIONAL (P0)


---

<!-- ID: TASK-090 | Fuentes: Pendientes.md -->
### [ ] [TASK-090] BLOQUE 1. EDICIÓN Y COMPOSICIÓN DOCUMENTAL — PRIORIDAD P0


---

<!-- ID: TASK-097 | Fuentes: Pendientes.md -->
### [ ] [TASK-097] BLOQUE 1. INTEGRIDAD DOCUMENTAL Y PRECISIÓN DE GENERACIÓN (P0)


---

<!-- ID: TASK-101 | Fuentes: Pendientes.md -->
### [ ] [TASK-101] BLOQUE 1. CAPTURA INTEGRAL, MODALIDADES Y BORRADORES (P0)


---

<!-- ID: TASK-218 | Fuentes: Pendientes.md -->
### [ ] [TASK-218] P1 — PRIORIDAD ALTA


---

<!-- ID: TASK-224 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-224] [P1] [Resiliencia - Sistema de Reintentos, Colas y Recuperación de Operaciones Interservicio]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task02`, `F23-Task05`, `F23-Task14`.
- **Capacidades Relacionadas:** F23-011, F23-025, F23-026.
- **Problema Detectado:**
  La comunicación actual dispone de un fallback local limitado, pero no existe una política general de reintentos y recuperación para todos los servicios distribuidos.
- **Requisitos Funcionales:**
  1. Incorporar una cola persistente de operaciones pendientes en Google Sheets.
  2. Registrar cada operación con identificador único y estado (`Pendiente`, `EnProceso`, `Fallido`, `Completado`).
  3. Diferenciar errores temporales (red, timeouts) de errores permanentes (403 Forbidden, 400 Bad Request).
  4. Implementar retroceso exponencial (`exponential backoff`) con variación aleatoria (`jitter`).
  5. Establecer un máximo de intentos configurables.
  6. Respetar los tiempos de espera de cada servicio.
  7. Evitar reintentos simultáneos excesivos que saturen las cuotas.
  8. Permitir reanudar operaciones después de una interrupción de ejecución.
  9. Identificar operaciones que requieren intervención administrativa (Dead Letter Queue).
  10. Permitir reintentos manuales autorizados desde panel administrativo.
  11. Evitar que una respuesta tardía genere duplicaciones de datos.
  12. Incorporar una bandeja de operaciones fallidas o pendientes de recuperación.
  13. Registrar el resultado de cada intento en la bitácora.
  14. Incorporar mecanismos de aislamiento temporal (Circuit Breaker) para servicios que presentan fallos repetidos.
  15. Permitir restablecer la comunicación cuando el servicio vuelva a estar disponible.
- **Comportamiento Esperado:**
  Cuando un servicio no responda, la operación deberá permanecer registrada como pendiente o fallida, según corresponda. El sistema podrá recuperarla sin volver a ejecutar acciones ya completadas.
- **Criterios de Aceptación:**
  - [ ] Simular timeout de red y verificar encolamiento en reintentos.
  - [ ] Simular error temporal y comprobar retroceso exponencial.
  - [ ] Simular error permanente y comprobar que no se reintenta indefinidamente.
  - [ ] Comprobar el número máximo de intentos configurados.
  - [ ] Restablecer el servicio caído y reprocesar la operación con éxito.
  - [ ] Comprobar que no se duplican los efectos de una operación completada.
  - [ ] Verificar que una operación irrecuperable queda marcada para intervención manual.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8960-8996; clave TASK-225; asignación única: Otros -->

---

<!-- ID: TASK-225 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-225] [P1] [Observabilidad - Registro Estructurado y Trazabilidad Universal de Eventos con Correlation ID]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task05`.
- **Capacidades Relacionadas:** F23-003, F23-012, F23-025, F23-028.
- **Problema Detectado:**
  Existe registro de eventos y correlation ID, pero no se ha estandarizado su propagación ni su relación con todas las operaciones del motor.
- **Requisitos Funcionales:**
  1. Estandarizar la estructura de eventos de auditoría institucional.
  2. Incluir identificador de evento único.
  3. Incluir identificador de proceso o trámite.
  4. Incluir `correlationId` propagado universalmente en el payload.
  5. Identificar el servicio emisor y el servicio receptor.
  6. Identificar al usuario o proceso automatizado que originó el evento.
  7. Registrar fecha y hora precisa en formato ISO 8601.
  8. Registrar operación, resultado y severidad (`INFO`, `WARN`, `ERROR`, `SECURITY`).
  9. Registrar errores y trazas de excepción sanitizadas.
  10. Propagar el `correlationId` a todos los servicios involucrados en una transacción.
  11. Permitir consultar el recorrido completo de una operación distribuida a través de su identificador de correlación.
  12. Separar los eventos operativos de los datos de negocio sensibles.
  13. Evitar almacenar credenciales, contraseñas, secretos o información confidencial en los logs.
  14. Permitir filtrar eventos por proceso, servicio, usuario, severidad y rango de fechas.
- **Comportamiento Esperado:**
  Una operación que atraviese varios servicios debe poder reconstruirse íntegramente utilizando su identificador de correlación.
- **Criterios de Aceptación:**
  - [ ] Ejecutar una operación entre varios microservicios.
  - [ ] Consultar todos sus eventos y verificar que comparten el mismo `correlationId`.
  - [ ] Simular un error en un servicio secundario y verificar su registro correlacionado.
  - [ ] Comprobar que los logs no exponen credenciales ni secretos.
  - [ ] Consultar eventos filtrados por servicio, severidad y periodo.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8997-9029; clave TASK-226; asignación única: Otros -->

---

<!-- ID: TASK-226 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-226] [P1] [Rendimiento - Procesamiento Asíncrono y Ejecución por Lotes de Operaciones Pesadas]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task12`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-011, F23-025, F23-026.
- **Problema Detectado:**
  Las transiciones pueden ejecutar acciones pesadas dentro de la misma llamada `doPost`, aumentando el riesgo de superar los límites de ejecución de Apps Script (6 minutos).
- **Requisitos Funcionales:**
  1. Separar la confirmación de una transición de las acciones secundarias que pueden diferirse (notificaciones por correo, generación de reportes, emisión de asientos).
  2. Permitir registrar trabajos asíncronos en una cola de despacho.
  3. Dividir operaciones extensas en unidades pequeñas y recuperables.
  4. Incorporar procesamiento por lotes (`batch processing`).
  5. Guardar el avance y puntero de cada trabajo diferido.
  6. Permitir reanudar trabajos interrumpidos por límites de cuota de tiempo.
  7. Establecer límites de procesamiento por ejecución para mantenerse bajo los 6 minutos.
  8. Priorizar operaciones institucionales críticas sobre tareas accesorias.
  9. Evitar que tareas de larga duración bloqueen la respuesta al usuario en el navegador.
  10. Permitir consultar el estado de ejecución de los trabajos asíncronos.
  11. Gestionar errores y reintentos para tareas secundarias fallidas.
  12. Utilizar procesamiento síncrono solamente cuando sea indispensable para garantizar la consistencia inmediata de la operación.
- **Comportamiento Esperado:**
  La aprobación de un trámite debe poder confirmarse sin esperar a que terminen todas las operaciones secundarias, siempre que el contrato del proceso permita ese desacoplamiento.
  Las acciones posteriores deberán quedar registradas y ejecutarse de manera controlada.
- **Criterios de Aceptación:**
  - [ ] Aprobar una operación que genere varias acciones secundarias y comprobar que la respuesta HTTP es inmediata.
  - [ ] Interrumpir deliberadamente un trabajo en ejecución y verificar su reanudación correcta.
  - [ ] Verificar que no se repitan acciones secundarias ya completadas.
  - [ ] Simular una operación que exceda el tiempo de ejecución y comprobar que el estado general refleja el avance pendiente.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9171-9230; clave TASK-233; asignación única: Otros -->

---

<!-- ID: TASK-231 | Fuentes: Pendientes.md -->
### [ ] [TASK-231] BLOQUE 1. Integridad, normalización y acceso a la información


---

<!-- ID: TASK-232 | Fuentes: Pendientes.md -->
### [ ] [TASK-232] BLOQUE 2. Rendimiento, agregación y explotación histórica


---

<!-- ID: TASK-233 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-233] [P1] [Rendimiento y Almacenamiento - DataMart Institucional y Motor de Agregaciones Históricas]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Diccionario semántico (`F24-Task02`), estandarización de fuentes (`F24-Task04`), límites y rendimiento (`F24-Task06`).
- **Capacidades Relacionadas:** F24-016, F24-017, F24-024.
- **Problema Detectado:**
  Los cálculos actuales recorren hojas transaccionales completas en tiempo real. Esto aumenta los tiempos de consulta y el consumo de cuotas de Google Apps Script. La auditoría identifica la necesidad de incorporar estructuras de agregación que permitan consultar indicadores históricos sin recalcular todos los registros en cada solicitud.
- **Requisitos Funcionales:**
  1. Crear una estructura de almacenamiento de agregados institucionales (`ResumenesIndicadoresHistoricos`).
  2. Incorporar agregaciones para:
     - Matrícula por día, período, grado y sección.
     - Rendimiento por período, asignatura, grado y sección.
     - Aprobación y reprobación.
     - Asistencia y ausentismo.
     - Ocupación de secciones.
     - Ingresos y egresos por período y categoría.
     - Cartera pendiente y recuperada.
     - Ejecución presupuestaria.
     - Indicadores administrativos y operativos.
  3. Incorporar agregaciones diarias y periódicas según la naturaleza del indicador.
  4. Permitir consultar acumulados mensuales, trimestrales, semestrales y anuales utilizando los datos agregados.
  5. Mantener relación entre cada agregado y:
     - Indicador.
     - Período.
     - Fuente.
     - Dimensiones.
     - Versión de fórmula.
     - Fecha de cálculo.
  6. Implementar actualización incremental cuando cambien los registros fuente.
