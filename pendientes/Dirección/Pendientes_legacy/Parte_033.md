     - Por identificador de ejecución.
     - Por proveedor externo.
     - Por tipo de error.
  3. Detalle de ejecución: qué se intentó ejecutar, qué datos fueron procesados, qué registros fallaron y qué reintentos se realizaron.
  4. Seguridad: no almacenar contraseñas, tokens, números de tarjetas ni información personal sensible innecesaria en los registros de auditoría.
- **Cambios Necesarios:**
  1. Extender el esquema de registro para operaciones externas no cubiertas previamente.
  2. Relacionar todas las operaciones con `CatalogoIntegracionesExternas`.
  3. Incorporar referencias a perfiles de mapeo, plantillas y versiones de contrato.
  4. Unificar la consulta de historial (`getIntegrationOperationLogs`) sin eliminar los registros de `AuditoriaMigraciones`.
  5. Incorporar filtros de búsqueda y vista de detalle en la interfaz gráfica.
  6. Incorporar métricas de duración y tasas de éxito.
  7. Mantener el acceso restringido según rol operativo (RBAC).
- **Comportamiento Esperado:**
  Los administradores y auditores podrán consultar el historial unificado de intercambios de datos, identificar qué operaciones fallaron, por qué fallaron y qué reintentos se ejecutaron.
- **Criterios de Aceptación:**
  - [ ] Consultar una importación anterior y visualizar su detalle de filas y errores.
  - [ ] Consultar una exportación de datos y verificar metadatos registrados.
  - [ ] Consultar un webhook recibido verificando la transacción externa asociada.
  - [ ] Consultar una sincronización de datos con sus diferencias detectadas.
  - [ ] Filtrar operaciones por integración, estado y rango de fechas de forma fluida.
  - [ ] Identificar con precisión el usuario o proceso que inició cada operación.
  - [ ] Consultar los errores específicos de una ejecución sin ambigüedades.
  - [ ] Comprobar que los reintentos quedan debidamente vinculados a la operación original.
  - [ ] Verificar que los registros no exponen credenciales, tokens ni datos personales sensibles.
  - [ ] Comprobar que los registros históricos preexistentes siguen estando disponibles.
  - [ ] Verificar que los permisos RBAC limitan la consulta del historial exclusivamente a usuarios autorizados.
  - [ ] Comprobar que los resultados mostrados en el historial coinciden con las operaciones reales ejecutadas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15235-15290; clave TASK-419; asignación única: Dirección -->

---

<!-- ID: TASK-419 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-419] [P2] [Supervisión - Mejoras de Administración y Supervisión Centralizada de Integraciones]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `js/ui-common.js`
- **Estado de Partida:** Mejora sobre catálogo y trazabilidad existentes.
- **Dependencias Expuestas:** F25-001, F25-015 y F25-018.
- **Capacidades Relacionadas:** F25-018, F25-001, F25-015.
- **Problema que Resuelve:**
  La plataforma cuenta con registros de migración y eventos, pero necesita una experiencia unificada para supervisar la salud de las conexiones y detectar operaciones que requieren intervención.
- **Requisitos Funcionales:**
  1. Incorporar un panel de control y supervisión de integraciones externas con indicadores clave:
     - Total de integraciones registradas en el catálogo.
     - Cantidad de integraciones activas y en línea.
     - Cantidad de integraciones desconectadas o suspendidas.
     - Cantidad de integraciones con errores recurrentes.
     - Operaciones pendientes de procesamiento en colas.
     - Operaciones completadas satisfactoriamente en el día.
     - Operaciones fallidas que requieren atención.
     - Fecha y hora de la última ejecución global.
     - Fecha y hora de la última ejecución satisfactoria.
     - Errores más frecuentes categorizados.
     - Tiempo promedio de ejecución por conector.
     - Volumen total de registros procesados en el período.
  2. Acceso directo al detalle de cada integración y a sus bitácoras de auditoría.
  3. Alertas operativas estructuradas ante:
     - Credenciales de pasarelas o servicios a punto de vencer.
     - Autorización o token revocado por servicio externo.
     - Fallos repetidos de conexión o timeouts de red.
     - Importaciones masivas interrumpidas sin reanudar.
     - Webhooks de pago recibidos y no procesados.
     - Sincronizaciones con desfase superior al umbral configurado.
     - Plantillas o esquemas detectados como incompatibles.
     - Consumo cercano a límites de cuotas de Apps Script / Google APIs.
     - Operaciones marcadas para revisión manual obligatoria.
  4. Diferenciar alertas críticas de advertencias meramente informativas.
- **Cambios Necesarios:**
  1. Implementar servicio de métricas de integraciones en `developer-service` (`getIntegrationsHealthMetrics`).
  2. Integrar datos de `CatalogoIntegracionesExternas`, `AuditoriaMigraciones` y `RegistroEventos`.
  3. Crear vista de supervisión en el panel de administración institucional.
  4. Incorporar evaluador de alertas de salud de integraciones.
  5. Implementar filtros por conector, severidad y estado operativo.
- **Comportamiento Esperado:**
  Los administradores podrán conocer de un vistazo el estado de salud de todas las conexiones institucionales, anticiparse a caídas de servicio y atender operaciones con fallos sin demoras.
- **Criterios de Aceptación:**
  - [ ] Consultar el estado general de las integraciones en el panel de supervisión.
  - [ ] Verificar que los indicadores de salud proceden de operaciones reales registradas.
  - [ ] Identificar de forma inmediata integraciones con errores o desconectadas mediante alertas visuales.
  - [ ] Consultar el detalle de errores específicos de una conexión con un solo clic.
  - [ ] Verificar que las alertas operativas corresponden a condiciones reales y no espurias.
  - [ ] Comprobar que una integración inactiva no se presenta falsamente como operativa.
  - [ ] Verificar que los usuarios solo consultan información y métricas acordes a su perfil RBAC.
  - [ ] Comprobar que los indicadores de salud se actualizan inmediatamente después de cada ejecución.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15296-15348; clave TASK-421; asignación única: Dirección -->

---

<!-- ID: TASK-421 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-421] [P2] [Historial y Recuperación - Centro de Historial, Comparación y Restauración de Configuraciones Críticas]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - Hojas `ConfiguracionSistema`, `RegistroEventos`, `HistorialVersionesConfiguracion`
  - `js/ui-common.js`
- **Subcapacidades Relacionadas:** F26-011, F26-012.
- **Estado de Partida:** Protección e historial completos y verificados; falta la herramienta de restauración identificada en el backlog.
- **Dependencias Expuestas:** Versionado actual de `ConfiguracionSistema`, `RegistroEventos`, roles y permisos, motor de precedencia (`F26-Task01`) e invalidación reactiva (`F26-Task05`).
- **Problema que Resuelve:**
  La plataforma ya restringe la modificación de configuraciones globales, mantiene versiones y registra eventos. Sin embargo, no dispone de un procedimiento funcional completo para restaurar una versión anterior de un parámetro modificado erróneamente. Se requiere ampliar la trazabilidad existente para ofrecer recuperación controlada, sin sustituir el sistema de auditoría ni eliminar su historial.
- **Requisitos Funcionales:**
  1. Consulta del historial de configuraciones:
     - Vista administrativa filtrable por parámetro, categoría, ámbito, departamento, usuario, fecha y versión.
     - Mostrar valor anterior, valor nuevo, usuario responsable, fecha/hora, motivo de cambio y versión resultante.
  2. Comparación visual y estructural de versiones (Diff):
     - Seleccionar dos versiones históricas y visualizar diferencias: valores anteriores vs nuevos, cambios de tipo, cambios de ámbito, parámetros agregados o desactivados y dependencias afectadas.
     - Proteger y enmascarar valores sensibles (claves API, credenciales).
  3. Restauración controlada de versiones (`rollbackSystemConfiguration`):
     - Restaurar una versión anterior creando una nueva versión secuencial basada en el valor histórico seleccionado.
     - Conservar la versión actual en el historial sin eliminar versiones intermedias ni reescribir la auditoría.
     - Registrar quién solicitó y ejecutó la restauración, valor anterior y restaurado, fecha y justificación.
     - Validar permisos elevados (`Administrador`/`Director`) y dependencias antes de confirmar.
     - Mostrar advertencia de impacto y solicitar confirmación explícita.
  4. Restauración selectiva:
     - Permitir restaurar parámetros individuales o conjuntos relacionados validando compatibilidad entre valores.
  5. Protección de información histórica:
     - La restauración de una configuración no debe modificar retroactivamente registros académicos, financieros o administrativos creados bajo la configuración previa.
  6. Integración con permisos y caché:
     - Invalidar reactivamente cachés tras la restauración (`F26-Task05`) y registrar eventos estructurados en `RegistroEventos`.
- **Cambios Necesarios:**
  - Incorporar almacenamiento de historial detallado en `HistorialVersionesConfiguracion`.
  - Implementar endpoint en backend `rollbackSystemConfiguration`.
  - Crear interfaz de usuario para consulta, comparación visual y botón de restauración con modal de confirmación.
  - Integrar la restauración con el motor de precedencia e invalidación de caché.
- **Comportamiento Esperado:**
  Un administrador autorizado puede consultar versiones anteriores, comparar sus diferencias y restaurar una configuración seleccionada. La restauración genera una nueva versión y deja evidencia completa, sin borrar el historial ni alterar registros académicos o financieros existentes.
- **Criterios de Aceptación:**
  - [ ] Modificar un parámetro y comprobar que se registra la versión anterior y la nueva en el historial.
  - [ ] Consultar el historial y localizar la modificación con sus metadatos completos.
  - [ ] Comparar dos versiones y verificar que se muestran sus diferencias con claridad.
  - [ ] Restaurar una versión anterior y comprobar que el valor efectivo cambia de inmediato.
  - [ ] Verificar que la restauración crea una nueva versión secuencial y no elimina las posteriores.
  - [ ] Intentar restaurar con un usuario sin permisos y comprobar que la operación se rechaza.
  - [ ] Restaurar un parámetro departamental y comprobar que no afecta a otros departamentos.
  - [ ] Restaurar varios parámetros relacionados y comprobar que se validan sus dependencias antes de aplicar.
  - [ ] Simular una restauración incompatible y comprobar que se bloquea sin dejar cambios parciales.
  - [ ] Comprobar que los registros históricos académicos y financieros no se modifican retroactivamente.
  - [ ] Verificar que la restauración invalida las cachés afectadas de forma reactiva.
  - [ ] Comprobar que el historial identifica tanto la versión de origen como la nueva versión restaurada.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15502-15533; clave TASK-427; asignación única: Dirección -->

---

<!-- ID: TASK-427 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-427] [F28-T07] [P2] Optimización de Paneles Departamentales, Flujos de Trabajo y Accesos Rápidos Personalizados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Tipo:** Optimización Funcional y Productividad Operativa.
- **Componentes Afectados:**
  - `dashboards/` (`dashboard-docente.html`, `dashboard-estudiante.html`, `dashboard-contabilidad.html`, etc.)
  - `js/teacher.js`, `js/accounting.js`, `js/student.js`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** P01, P02, P03, P04, M04.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias:** Sistema RBAC/ABAC de roles, paneles departamentales existentes.
- **Problema Detectado y Riesgos:**
  Aunque cada rol posee su panel respectivo, los usuarios deben navegar múltiples menús para realizar acciones repetitivas cotidianas (ej. pasar lista de la primera hora, registrar pagos de matrícula o consultar notas). No se trata de crear dashboards separados, sino de enriquecer los existentes con accesos rápidos personalizables y memoria de contexto de navegación.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Barra de Accesos Rápidos y Favoritos por Usuario:*
     - Permitir a cada usuario marcar secciones o formularios frecuentes como "Favorito" (icono de estrella accesible).
     - Presentar widget de accesos rápidos prioritarios en la cabecera del dashboard.
  2. *Priorización Inteligente por Departamento y Rol:*
     - *Docente:* Acceso rápido con un clic a "Pasar Asistencia del Día", "Ingreso Rápido de Calificaciones" y "Alertas de Rendimiento".
     - *Secretaría / Administración:* Acceso rápido a "Nuevo Expediente", "Emisión de Certificados CUV" y "Búsqueda Rápida de Alumnos".
     - *Dirección:* Acceso directo a "Indicadores de Asistencia Global", "Semáforo Financiero" y "Supervisión Docente".
     - *Contabilidad:* Acceso prioritario a "Registro de Cobro Rápido", "Aprobación de Comprobantes" y "Cierre de Caja".
     - *Estudiante / Familia:* Acceso inmediato a "Estado de Cuenta", "Boleta de Calificaciones" y "Tareas Pendientes".
  3. *Conservación de Contexto de Navegación:*
     - Recordar la última sección activa y filtros seleccionados (ej. grado, sección y período evaluativo) para que al recargar o regresar de un formulario, el usuario vuelva exactamente al contexto donde estaba trabajando.
  4. *Seguridad Estricta en Accesos:*
     - Los accesos rápidos o enlaces directos deben revalidar obligatoriamente los permisos y alcances del usuario en el servidor antes de renderizar la información, previniendo accesos indebidos por manipulación de parámetros.
- **Criterios de Aceptación:**
  - [ ] Los usuarios pueden agregar y eliminar accesos favoritos fácilmente.
  - [ ] Los accesos directos respetan en un 100% las restricciones de rol y departamento.
  - [ ] El contexto de búsqueda y filtros seleccionados se preserva durante la sesión de trabajo.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15602-15635; clave TASK-430; asignación única: Dirección -->

---

<!-- ID: TASK-471 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-471] [P3] [Consultas y Trazabilidad - Optimización de Consultas y Visualización del Historial de Procesos]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `RevisionesDecisionesTramite`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-003, F23-020.
- **Problema Detectado:**
  El historial está completo y verificado, pero necesita optimización para consultas extensas y expedientes con numerosos eventos.
- **Requisitos Funcionales:**
  1. Implementar paginación en la consulta de historial de trámites (`getWorkflowHistory`).
  2. Permitir filtrar el historial por etapa, revisor, rango de fechas y tipo de decisión.
  3. Consultar y reconstruir el historial completo de un trámite distribuido entre múltiples particiones.
