  Un usuario autorizado puede personalizar un reporte, guardar la vista y volver a ejecutarla posteriormente. La configuración permanece disponible sin modificar el reporte institucional original ni ampliar los permisos del usuario.
- **Criterios de Aceptación:**
  - [ ] Crear una vista con columnas, filtros y ordenamientos personalizados.
  - [ ] Guardarla y volver a cargarla posteriormente desde la lista de vistas guardadas.
  - [ ] Ejecutar nuevamente el reporte y comprobar que conserva todos los criterios configurados.
  - [ ] Modificar una vista sin afectar otras vistas guardadas ni el reporte institucional original.
  - [ ] Duplicar y eliminar una vista verificando la correcta actualización del catálogo.
  - [ ] Comprobar que las vistas personales no son visibles para usuarios no autorizados.
  - [ ] Compartir una vista y comprobar que los destinatarios conservan sus propias restricciones de datos (RBAC).
  - [ ] Retirar el permiso de un campo y verificar que una vista que lo utiliza no expone información confidencial.
  - [ ] Modificar el esquema de un reporte y comprobar que las vistas incompatibles muestran una advertencia amigable.
  - [ ] Ejecutar reportes con muchos registros y comprobar que se aplican filtros y paginación correctamente.
  - [ ] Exportar una vista personalizada y comprobar que el resultado coincide exactamente con los filtros y columnas seleccionados.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10512-10538; clave TASK-275; asignación única: Dirección -->

---

<!-- ID: TASK-396 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-396] [P2] [Distribución de Carga - Asignación Automática y Reparto Equilibrado de Trabajo]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task09`, `F23-Task11`.
- **Capacidades Relacionadas:** F23-022, F23-030, F23-004.
- **Problema Detectado:**
  La asignación de responsables depende de mecanismos manuales y no existe un sistema de distribución equilibrada de tareas.
- **Requisitos Funcionales:**
  1. Permitir definir grupos de responsables elegibles por departamento o rol.
  2. Distribuir tareas automáticamente mediante algoritmo Round-Robin.
  3. Incorporar criterios de carga de trabajo basados en tareas activas por usuario.
  4. Considerar tareas pendientes, vencidas y niveles de prioridad al balancear.
  5. Permitir establecer límites de tareas activas concurrentes por responsable.
  6. Excluir automáticamente a usuarios ausentes, con licencias, inactivos o sin permisos vigentes.
  7. Permitir establecer especialidades o áreas de competencia dentro del grupo.
  8. Permitir ponderar la carga según la complejidad del tipo de trámite.
  9. Registrar el criterio y algoritmo que determinó cada asignación en la bitácora.
  10. Permitir reasignaciones autorizadas por supervisores.
  11. Evitar que dos asignaciones simultáneas excedan los límites máximos de carga.
  12. Permitir que un supervisor modifique la asignación cuando exista una causa justificada.
- **Comportamiento Esperado:**
  Las tareas podrán asignarse automáticamente al responsable elegible con menor carga o siguiendo el criterio de distribución configurado.
- **Criterios de Aceptación:**
  - [ ] Distribuir varias tareas consecutivas mediante Round-Robin y verificar rotación equitativa.
  - [ ] Distribuir tareas considerando la carga actual de trabajo de los revisores.
  - [ ] Excluir de la asignación a un usuario marcado con licencia o inactivo.
  - [ ] Comprobar que se respetan los límites máximos de asignación concurrente.
  - [ ] Ejecutar asignaciones concurrentes y verificar que no se produzcan sobrecargas.
  - [ ] Consultar el registro de auditoría de asignación automática.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14206-14242; clave TASK-397; asignación única: Dirección -->

---

<!-- ID: TASK-397 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-397] [P2] [Analítica - Métricas, Analítica y Supervisión del Rendimiento de Procesos]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task11`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-027, F23-030, F23-012.
- **Problema Detectado:**
  No existe una herramienta suficientemente desarrollada para identificar cuellos de botella, medir tiempos de resolución y supervisar el rendimiento de los departamentos.
- **Requisitos Funcionales:**
  1. Calcular tiempo total de resolución de inicio a fin del trámite.
  2. Calcular tiempo promedio de atención por etapa.
  3. Calcular tiempos de espera en cola antes de ser tomado por el revisor.
  4. Calcular tiempos efectivos de atención activa.
  5. Medir porcentajes de cumplimiento de SLA por departamento y trámite.
  6. Identificar etapas y transiciones que concentran los mayores retrasos (cuellos de botella).
  7. Identificar responsables o departamentos con cargas excesivas o demoras recurrentes.
  8. Medir volúmenes de solicitudes recibidas, aprobadas, rechazadas, devueltas y pendientes.
  9. Permitir filtrar métricas por departamento, ciclo lectivo, tipo de operación y revisor.
  10. Mostrar tendencias históricas y evolución de tiempos de respuesta.
  11. Permitir comparar periodos académicos o meses de gestión.
  12. Identificar procesos que permanecen estancados o bloqueados por dependencias externas.
  13. Exportar resultados en formatos estructurados (CSV/JSON/PDF).
  14. Separar las métricas operativas de datos personales innecesarios para privacidad.
  15. Permitir configurar umbrales de alerta temprana por acumulación de trabajo.
- **Comportamiento Esperado:**
  La dirección y los responsables departamentales podrán identificar qué procesos tardan más, dónde se acumulan las tareas y qué áreas necesitan redistribución de responsabilidades.
- **Criterios de Aceptación:**
  - [ ] Generar procesos de prueba con diferentes tiempos de resolución.
  - [ ] Consultar el cuadro de mando de analítica de procesos y verificar la exactitud de los tiempos calculados.
  - [ ] Comparar rendimiento entre departamentos o etapas.
  - [ ] Filtrar indicadores por ciclo lectivo y tipo de trámite.
  - [ ] Identificar correctamente una etapa con cuello de botella simulado.
  - [ ] Exportar las métricas y comprobar su consistencia con los datos reales.
  - [ ] Verificar los controles RBAC sobre la visualización de analíticas departamentales.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14340-14370; clave TASK-401; asignación única: Dirección -->

---

<!-- ID: TASK-401 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-401] [P2] [Gobernanza - Mejora del Versionamiento y Compatibilidad de Definiciones de Workflow]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `FlujosAprobacion`, `F23-Task08`.
- **Capacidades Relacionadas:** F23-001, F23-031.
- **Problema Detectado:**
  El versionamiento secuencial de definiciones ya está implementado y verificado, pero necesita una administración más completa para soportar modificaciones estructurales y procesos en ejecución.
- **Requisitos Funcionales:**
  1. Conservar todas las versiones históricas publicadas de las definiciones de flujo.
  2. Permitir la comparación visual y estructural entre dos versiones de un mismo flujo (Diff de etapas y reglas).
  3. Identificar claramente adiciones, modificaciones y eliminaciones de etapas, responsables y compuertas.
  4. Permitir crear borradores de trabajo (`Borrador`) sin alterar el flujo activo en producción (`Publicado`).
  5. Ejecutar validaciones estructurales completas antes de autorizar la publicación de una nueva versión.
  6. Definir qué versión rige para las nuevas solicitudes iniciadas.
  7. Mantener vinculadas las instancias de trámites en curso a la versión exacta con la que fueron creadas.
  8. Permitir migraciones controladas de instancias activas hacia la nueva versión mediante procedimiento administrativo explícito.
  9. Registrar autor, fecha, hora y justificación de cada cambio de versión.
  10. Impedir que una actualización de configuración altere silenciosamente las reglas de trámites activos.
- **Comportamiento Esperado:**
  Las definiciones podrán evolucionar sin alterar las reglas que gobiernan las instancias que ya están en ejecución.
- **Criterios de Aceptación:**
  - [ ] Publicar una versión 1.0 de un flujo institucional.
  - [ ] Crear un borrador, modificar etapas y publicar la versión 2.0.
  - [ ] Comparar estructuralmente la versión 1.0 con la 2.0 e identificar diferencias.
  - [ ] Iniciar un trámite en v1.0 y otro en v2.0 y verificar que cada uno sigue su propia definición.
  - [ ] Comprobar que los trámites en curso en v1.0 no se ven afectados por la publicación de v2.0.
  - [ ] Ejecutar una migración controlada de prueba con autorización y verificar la actualización del puntero de versión.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14371-14426; clave TASK-402; asignación única: Dirección -->

---

<!-- ID: TASK-402 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-402] [P2] [Informes Personalizados - Constructor de Informes Personalizados y Plantillas Reutilizables]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Catálogo de informes (`F24-Task01`), diccionario semántico (`F24-Task02`), filtros normalizados (`F24-Task03`), exportador (`F24-Task08`).
- **Capacidades Relacionadas:** F24-020, F24-001.
- **Problema Detectado:**
  No existe una interfaz que permita a los usuarios autorizados adaptar informes seleccionando columnas, agrupaciones y criterios de consulta.
- **Requisitos Funcionales:**
  1. Incorporar un constructor visual de informes para usuarios con privilegios analíticos.
  2. Permitir seleccionar:
     - Informe o fuente de datos de origen.
     - Columnas visibles disponibles.
     - Orden de las columnas en la tabla.
     - Filtros aplicables por defecto.
     - Criterios de agrupación (por grado, por departamento, por cuenta).
     - Criterios de ordenamiento ascendente o descendente.
     - Cálculo de totales y subtotales.
     - Campos de resumen e indicadores clave.
     - Formato de visualización tabular o gráfica.
  3. Permitir guardar configuraciones como informes personalizados persistentes.
  4. Permitir duplicar una configuración existente como punto de partida.
  5. Permitir editar, renombrar y eliminar configuraciones propias.
  6. Permitir compartir informes configurados con otros usuarios o roles autorizados.
  7. Diferenciar:
     - Informes personales (visibles solo al creador).
     - Informes compartidos departamentales.
     - Plantillas institucionales oficiales.
  8. Permitir configurar permisos específicos de consulta, edición, exportación y programación.
  9. Restringir los campos disponibles en el constructor según el perfil del usuario autenticado.
  10. Utilizar el diccionario semántico para seleccionar indicadores existentes, evitando duplicar fórmulas.
  11. Incorporar vista previa interactiva antes de guardar la plantilla.
  12. Permitir que una plantilla guardada vuelva a ejecutarse en cualquier momento con datos actualizados.
- **Cambios Necesarios:**
  - Incorporar una estructura persistente para guardar configuraciones de informes en hoja `InformesPersonalizadosConfig`.
  - Crear la interfaz de construcción y edición de informes en el frontend.
  - Implementar validación de campos y combinaciones permitidas en el servidor.
  - Integrar el constructor con el catálogo general y las definiciones de indicadores.
  - Incorporar permisos específicos para administración de informes personalizados.
- **Comportamiento Esperado:**
  Un usuario autorizado podrá adaptar un informe a sus necesidades sin solicitar una modificación del código. Podrá guardar su configuración y volver a utilizarla con nuevos períodos o filtros.
  El constructor no deberá permitir ejecutar consultas arbitrarias ni acceder a campos restringidos.
- **Criterios de Aceptación:**
  - [ ] Un usuario autorizado puede crear y guardar una configuración personalizada de informe.
  - [ ] La configuración se conserva íntegra al cerrar sesión y volver a abrir el informe.
  - [ ] Los filtros y columnas guardados se aplican correctamente en la consulta.
  - [ ] Los usuarios sin permisos de edición no pueden modificar plantillas institucionales oficiales.
  - [ ] Los campos restringidos o confidenciales no aparecen disponibles en el constructor.
  - [ ] Una configuración personalizada utiliza estrictamente las fórmulas centrales de los indicadores.
  - [ ] Duplicar un informe crea una copia independiente sin alterar el original.
  - [ ] Eliminar una configuración personal no afecta los datos fuente ni otros informes institucionales.
  - [ ] Los informes compartidos respetan los permisos de acceso asignados.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14427-14486; clave TASK-403; asignación única: Dirección -->

---

<!-- ID: TASK-403 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-403] [P2] [Gobierno Institucional - Sistema Institucional de Metas, Objetivos y Cumplimiento de Indicadores]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Diccionario semántico (`F24-Task02`), series históricas (`F24-Task07`), paneles por rol (`F24-Task13`).
- **Capacidades Relacionadas:** F24-021, F24-008.
- **Problema Detectado:**
  No existe una estructura para registrar metas institucionales y comparar los resultados reales con los objetivos establecidos.
- **Requisitos Funcionales:**
  1. Incorporar un registro central de metas institucionales en hoja `MetasIndicadoresInstitucionales`.
  2. Permitir asociar cada meta con un indicador del diccionario semántico centralizado.
  3. Configurar en cada meta:
     - Nombre de la meta.
     - Descripción y justificación estratégica.
     - Indicador asociado (`indicadorId`).
     - Valor objetivo cuantitativo.
     - Unidad de medida correspondiente.
     - Período de evaluación (año lectivo, semestre, mes).
     - Área responsable (Académica, Financiera, Administrativa).
     - Departamento específico.
     - Usuario responsable asignado.
     - Fecha de inicio.
     - Fecha de finalización.
     - Estado (`Planificada`, `EnSeguimiento`, `Cumplida`, `NoCumplida`, `Cancelada`).
  4. Permitir definir metas institucionales globales, departamentales y académicas por grado/sección.
  5. Incorporar metas financieras cuando existan datos presupuestarios compatibles.
  6. Permitir consultar en tiempo real:
     - Valor objetivo planeado.
     - Valor actual alcanzado.
     - Diferencia absoluta y desvío.
     - Porcentaje de cumplimiento alcanzado.
     - Evolución del cumplimiento a lo largo del período.
  7. Mantener historial de modificaciones de metas y reajustes aprobados.
