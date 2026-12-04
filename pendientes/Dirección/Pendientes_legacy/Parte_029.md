- **CI transversal:** Department Scope run 44078085205 FAILURE en Run Phase 22 document management suite contract; el mismo paso falla en el run anterior 44077873593. No corresponde a los cambios de configuración y no se modificó Phase 22 para ocultar el fallo.
- **Beta:** BETA-FUNC-116 pendiente para validar los despliegues reales USER/ACADEMIC/ACCOUNTING, la propiedad IMA_USER_SERVICE_URL, Apps Script, Sheets, roles, membresías, departamentos y concurrencia. Los contratos Node no sustituyen esta comprobación.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3440-3489; clave TASK-068; asignación única: Dirección -->

---

<!-- ID: TASK-219 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-219] [P1] [Motor de Workflows - Reglas Configurables, Condiciones y Enrutamiento de Procesos]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `FlujosAprobacion`, `F23-Task01`, `F23-Task10`.
- **Capacidades Relacionadas:** F23-001, F23-005, F23-014.
- **Problema Detectado:**
  Los flujos utilizan estructuras JSON y transiciones predominantemente lineales. La selección de responsables y etapas depende parcialmente de parámetros enviados por el frontend y de lógica de negocio dispersa.
- **Requisitos Funcionales:**
  1. Ampliar la definición de flujos para admitir condiciones evaluables.
  2. Definir reglas mediante operadores controlados:
     - Igualdad y desigualdad.
     - Comparaciones numéricas (mayor, menor, rangos).
     - Comparaciones de fechas.
     - Existencia o ausencia de valores.
     - Condiciones AND y OR compuestas.
     - Combinaciones de condiciones y pertenencia a categorías.
  3. Permitir reglas basadas en datos del trámite, departamento, tipo de operación, monto, ciclo lectivo y rol.
  4. Definir destinos de transición según el resultado de las condiciones.
  5. Permitir establecer aprobadores adicionales según umbrales económicos o de riesgo.
  6. Permitir rutas alternativas por departamento o categoría.
  7. Validar las expresiones antes de guardar el flujo.
  8. Impedir la ejecución de código arbitrario introducido en las condiciones.
  9. Ejecutar la evaluación estrictamente en el servidor.
  10. Registrar qué regla se evaluó y qué resultado produjo en la bitácora.
  11. Definir un comportamiento explícito cuando ninguna condición coincide.
  12. Permitir establecer rutas predeterminadas (fallback routes).
  13. Versionar las reglas junto con la definición del flujo.
- **Comportamiento Esperado:**
  Una operación debe avanzar por la ruta correspondiente a sus datos reales, sin depender de instrucciones manipulables desde el cliente.
  Ejemplo: una requisición que supere un umbral económico deberá incorporar el nivel de aprobación adicional establecido en su configuración.
- **Criterios de Aceptación:**
  - [ ] Crear una regla basada en un monto numérico.
  - [ ] Probar valores inferiores, iguales y superiores al umbral verificando las ramas resultantes.
  - [ ] Crear una regla con compuertas AND y otra con OR.
  - [ ] Comprobar rutas alternativas válidas.
  - [ ] Introducir una condición sintácticamente inválida y verificar su rechazo.
  - [ ] Intentar introducir una expresión ejecutable arbitraria y verificar que es sanitizada.
  - [ ] Modificar los parámetros enviados por el frontend y comprobar que la decisión final depende de las reglas del servidor.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8760-8801; clave TASK-220; asignación única: Dirección -->

---

<!-- ID: TASK-220 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-220] [P1] [Motor de Workflows - Diseñador Configurable de Flujos y Validación de Estructuras]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `js/api.js`
- **Dependencias Expuestas:** `FlujosAprobacion`, `F23-Task07`, `F23-Task10`.
- **Capacidades Relacionadas:** F23-001, F23-005, F23-021, F23-031.
- **Problema Detectado:**
  Las definiciones de workflow se almacenan como JSON plano en `PasosEtapasJSON`, sin una herramienta visual suficientemente completa para construir y validar procesos complejos.
- **Requisitos Funcionales:**
  1. Proporcionar una interfaz administrativa para configurar procesos sin editar directamente JSON.
  2. Permitir agregar, modificar, eliminar y ordenar etapas.
  3. Definir responsables individuales, roles y departamentos.
  4. Definir estados iniciales, intermedios y terminales.
  5. Configurar transiciones permitidas.
  6. Configurar condiciones y rutas alternativas.
  7. Configurar pasos paralelos.
  8. Configurar tiempos límite y reglas de escalamiento.
  9. Mostrar visualmente el recorrido del proceso.
  10. Validar que todas las rutas tengan un destino válido.
  11. Detectar etapas sin responsables asignados.
  12. Detectar rutas sin salida y ciclos involuntarios.
  13. Detectar estados terminales inaccesibles.
  14. Permitir guardar borradores sin activar inmediatamente el flujo.
  15. Proporcionar una vista previa de ejecución con datos de prueba.
  16. Generar una definición estructurada compatible con el motor de ejecución.
  17. Mantener compatibilidad con los workflows existentes.
  18. Permitir consultar y comparar versiones anteriores.
- **Comportamiento Esperado:**
  El administrador podrá configurar un proceso desde una interfaz visual, validarlo y publicarlo sin tener que modificar código fuente.
  La definición resultante deberá ser interpretada por el mismo motor común, no por un ejecutor independiente.
- **Criterios de Aceptación:**
  - [ ] Crear un flujo completo desde la interfaz.
  - [ ] Agregar y reorganizar etapas secuenciales y condicionales.
  - [ ] Configurar responsables y condiciones evaluables.
  - [ ] Intentar publicar una ruta incompleta y verificar advertencias de validación.
  - [ ] Visualizar el recorrido del diagrama de flujo.
  - [ ] Ejecutar una prueba de simulación con datos de prueba.
  - [ ] Publicar una nueva versión y comprobar que las instancias anteriores conservan su definición original.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8855-8886; clave TASK-222; asignación única: Dirección -->

---

<!-- ID: TASK-222 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-222] [P1] [Motor de Workflows - Procesos Paralelos y Compuertas de Convergencia (Fork / Join)]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `FlujosAprobacion`, `F23-Task07`, `F23-Task08`.
- **Capacidades Relacionadas:** F23-021, F23-001, F23-005.
- **Problema Detectado:**
  El motor actual utiliza secuencias lineales. No puede representar adecuadamente operaciones que necesitan revisiones simultáneas de varios departamentos.
- **Requisitos Funcionales:**
  1. Permitir dividir un proceso en varias ramas independientes (Fork).
  2. Crear pasos paralelos que puedan ejecutarse simultáneamente por diferentes revisores.
  3. Establecer si se requiere la finalización de todas las ramas o de una cantidad determinada (Join).
  4. Permitir definir reglas AND (todas las ramas aprobadas) y OR (primera rama aprobada).
  5. Registrar el estado individual de cada rama independiente.
  6. Impedir que el proceso principal avance antes de cumplir las condiciones de convergencia.
  7. Permitir que una rama sea rechazada sin perder el historial de las demás.
  8. Definir qué ocurre cuando una rama queda bloqueada o vence.
  9. Permitir que las ramas tengan responsables y departamentos diferentes.
  10. Conservar la relación entre las tareas paralelas y el proceso principal.
- **Comportamiento Esperado:**
  Una solicitud puede enviarse simultáneamente a dos departamentos (ej. Dirección y Administración). El proceso continuará cuando se cumpla la condición configurada.
- **Criterios de Aceptación:**
  - [ ] Crear dos ramas paralelas sobre un mismo trámite.
  - [ ] Completar solamente una rama y comprobar que el proceso no avanza cuando se requiere compuerta AND.
  - [ ] Completar ambas ramas y comprobar la convergencia y avance al siguiente estado.
  - [ ] Probar una condición de convergencia OR.
  - [ ] Rechazar una rama y comprobar la propagación del rechazo según las reglas del flujo.
  - [ ] Simular una rama bloqueada y verificar aislamiento.
  - [ ] Comprobar que no se dupliquen las etapas posteriores a la convergencia.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8887-8921; clave TASK-223; asignación única: Dirección -->

---

<!-- ID: TASK-223 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-223] [P1] [Operaciones y SLA - Gestión de SLA, Vencimientos y Escalamiento Automático]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `SolicitudesTramites`, `F23-Task09`, `F23-Task15`.
- **Capacidades Relacionadas:** F23-006, F23-012, F23-027, F23-030.
- **Problema Detectado:**
  No existe un mecanismo completo para controlar los tiempos de respuesta de las etapas ni para escalar automáticamente los trámites estancados.
- **Requisitos Funcionales:**
  1. Configurar tiempos máximos por tipo de trámite y etapa (SLA en horas o días hábiles).
  2. Permitir establecer plazos por departamento y nivel de prioridad.
  3. Definir calendarios y horarios laborales cuando sean necesarios.
  4. Establecer anticipación de recordatorios antes del vencimiento.
  5. Configurar escalamiento por incumplimiento hacia el supervisor jerárquico.
  6. Notificar al responsable antes del vencimiento.
  7. Notificar al supervisor cuando se incumpla el SLA.
  8. Permitir reasignación automática cuando exista una regla autorizada.
  9. Registrar el momento en que comienza y termina cada etapa.
  10. Calcular tiempos de espera y tiempos efectivos de atención.
  11. Excluir periodos suspendidos cuando la política lo permita.
  12. Evitar que tareas finalizadas continúen generando alertas.
  13. Controlar la ejecución repetida de los procesos de revisión de vencimientos mediante temporizadores GAS.
- **Comportamiento Esperado:**
  Los procesos deben poder supervisarse mediante plazos configurables. Una tarea vencida debe identificarse y generar las acciones de escalamiento establecidas.
  Los temporizadores deben tolerar retrasos de ejecución propios de los activadores y no asumir que una tarea programada se ejecuta exactamente en el segundo previsto.
- **Criterios de Aceptación:**
  - [ ] Configurar un SLA para una etapa de trámite.
  - [ ] Crear una tarea con vencimiento asignado.
  - [ ] Comprobar emisión de recordatorios preventivos.
  - [ ] Simular vencimiento de plazo y verificar escalamiento automático.
  - [ ] Completar la tarea antes del vencimiento y verificar que no se generen alertas posteriores.
  - [ ] Ejecutar dos veces el proceso de revisión periódica y comprobar que no se duplican los escalamientos.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9072-9103; clave TASK-228; asignación única: Dirección -->

---

<!-- ID: TASK-228 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-228] [P1] [Seguridad y Roles - Delegación Temporal de Aprobaciones Integrada con los Workflows]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task01`, `F23-Task09`.
- **Capacidades Relacionadas:** F23-007.
- **Problema Detectado:**
  Existe una implementación parcial de delegación, pero no se ha integrado de manera completa con las asignaciones y etapas activas de los procesos.
- **Requisitos Funcionales:**
  1. Permitir delegar temporalmente responsabilidades de aprobación por ausencia o vacaciones.
  2. Definir fecha y hora de inicio y finalización de la delegación.
  3. Permitir establecer el alcance por tipo de operación, monto o departamento.
  4. Identificar al responsable titular original y al usuario delegado.
  5. Validar que el delegado tenga los permisos institucionales necesarios para asumir la responsabilidad.
  6. Aplicar la delegación a las etapas pendientes correspondientes en la bandeja unificada.
  7. Registrar las decisiones tomadas por el delegado diferenciando claramente su identidad de la responsabilidad titular.
  8. Permitir revocar anticipadamente una delegación activa.
  9. Impedir que una delegación vencida continúe autorizando decisiones.
  10. Evitar delegaciones circulares o en cascada no autorizadas.
  11. Permitir configurar si la delegación incluye tareas ya asignadas o solamente tareas nuevas.
- **Comportamiento Esperado:**
  Durante una ausencia autorizada, las aprobaciones podrán continuar sin necesidad de modificar manualmente cada proceso configurado.
- **Criterios de Aceptación:**
  - [ ] Crear una delegación temporal con rango de fechas.
  - [ ] Comprobar la transferencia de autorizaciones a la bandeja del delegado.
  - [ ] Intentar delegar a un usuario sin privilegios suficientes y verificar el rechazo.
  - [ ] Revocar anticipadamente la delegación y comprobar el cese inmediato de privilegios.
  - [ ] Verificar que tras expirar la fecha fin, el delegado ya no puede autorizar trámites.
  - [ ] Consultar el historial de decisiones y comprobar que se identifican tanto el titular como el delegado.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9279-9324; clave TASK-235; asignación única: Dirección -->

---

<!-- ID: TASK-235 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-17.md ; Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-235] [P1] [Analítica Histórica - Motor de Tendencias y Series Históricas Académicas y Administrativas]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- Construir series por parcial, periodo y año lectivo desde calificaciones publicadas y atribuidas a dimensiones verificadas.
- Mantener comparabilidad de cohortes, escalas y planes curriculares; registrar cambios de fórmula o catálogo que afecten una serie.
- No rellenar puntos ausentes con cero ni conectar periodos no comparables; indicar huecos y tamaños de muestra.
- Habilitar comparativas por grado/sección/programa/idioma solo cuando el catálogo y las relaciones acrediten equivalencia.
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Diccionario de indicadores (`F24-Task02`), DataMart (`F24-Task05`), comparación financiera existente.
- **Capacidades Relacionadas:** F24-011, F24-012.
- **Problema Detectado:**
  Existe una proyección financiera semestral, pero faltan mecanismos equivalentes para analizar la evolución histórica de matrícula, calificaciones y otros indicadores institucionales.
- **Requisitos Funcionales:**
  1. Incorporar series temporales para indicadores académicos, financieros, administrativos y operativos.
  2. Permitir consultar:
     - Evolución de matrícula por ciclo lectivo y mes.
     - Evolución de tasas de aprobación y reprobación.
