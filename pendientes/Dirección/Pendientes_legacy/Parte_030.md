     - Evolución de promedios académicos generales y por área.
     - Evolución de asistencia y ausentismo.
     - Evolución de ingresos y egresos comparativos.
     - Evolución de morosidad institucional.
     - Evolución de volumen de trámites y tiempos promedio de resolución.
  3. Permitir comparar períodos equivalentes (ej. primer trimestre 2024 vs primer trimestre 2025).
  4. Mostrar variaciones absolutas y porcentuales relativas.
  5. Identificar máximos, mínimos y promedios en la serie.
  6. Permitir agrupar por mes, trimestre, semestre y año, cuando corresponda.
  7. Diferenciar períodos completos e incompletos con marcas visibles.
  8. Permitir visualizar valores en gráficos interactivos y tablas numéricas estructuradas.
  9. Mantener la definición histórica del indicador según su versión en la fecha evaluada.
  10. Incorporar acceso al detalle de los datos que componen un punto de la serie cuando los permisos lo permitan.
- **Cambios Necesarios:**
  - Integrar los indicadores analíticos con las estructuras del DataMart.
  - Incorporar endpoints de consulta de series temporales (`getTimeSeriesAnalytics`).
  - Extender la comparación existente para que pueda utilizarse también en indicadores académicos y administrativos.
  - Incorporar visualizaciones gráficas y selectores de período en los paneles de control.
- **Comportamiento Esperado:**
  El usuario podrá seleccionar un indicador y consultar cómo ha evolucionado a través de distintos períodos. Podrá identificar cambios, comparar años lectivos y examinar los valores que componen cada resultado.
- **Criterios de Aceptación:**
  - [ ] Los valores de la serie temporal coinciden con los informes individuales de cada período.
  - [ ] Los períodos aparecen presentados en estricto orden cronológico.
  - [ ] Los períodos sin datos se identifican claramente y no se convierten arbitrariamente en ceros.
  - [ ] Los cambios de fórmula se identifican en la serie histórica.
  - [ ] Los porcentajes de variación utilizan una base matemática válida sin errores por división por cero.
  - [ ] Los valores representados en gráficos coinciden exactamente con los datos tabulares.
  - [ ] La comparación de períodos incompletos presenta una advertencia clara al usuario.
- **Estado:** [ ] Pendiente

- Incluir series académicas por parcial, año lectivo, área, asignatura, grado, sección, programa e idioma cuando la dimensión sea válida.
- Comparar solo períodos equivalentes; marcar períodos incompletos y no convertir ausencia de datos en cero.
- Los promedios por área/programa deben usar la definición y versión del indicador vigente para cada período y coincidir con el informe individual.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9390-9448; clave TASK-238; asignación única: Dirección -->

---

<!-- ID: TASK-236 | Fuentes: Pendientes.md -->
### [ ] [TASK-236] BLOQUE 3. Informes exportables, personalizados y programados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.


---

<!-- ID: TASK-238 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-238] [P1] [Automatización - Programador Automático de Generación de Informes Calendarizados]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Catálogo (`F24-Task01`), permisos, exportador (`F24-Task08`), distribución (`F24-Task11`).
- **Capacidades Relacionadas:** F24-014, F24-018.
- **Problema Detectado:**
  No existe un mecanismo para calendarizar la generación automática de informes mediante procesos programados.
- **Requisitos Funcionales:**
  1. Permitir programar informes periódicos:
     - Diarios.
     - Semanales (día específico de la semana).
     - Mensuales (día del mes o primer/último día).
     - Trimestrales.
     - Semestrales.
     - Anuales (cierre de ciclo lectivo o fiscal).
  2. Configurar en cada programación:
     - Informe seleccionado.
     - Filtros aplicables.
     - Período dinámico de datos (ej. "mes anterior", "ciclo actual").
     - Frecuencia de ejecución.
     - Hora planificada.
     - Zona horaria de la institución.
     - Fecha de inicio de vigencia.
     - Fecha de finalización.
     - Formato de salida (PDF, CSV, XLSX).
     - Destinatarios autorizados.
  3. Permitir pausar, reanudar, modificar y cancelar programaciones activas.
  4. Mantener un historial completo de ejecuciones programadas en hoja `HistorialInformesProgramados`.
  5. Registrar resultados satisfactorios, tiempos y volumen generado.
  6. Incorporar reintentos controlados con retroceso exponencial ante fallos temporales.
  7. Evitar ejecuciones duplicadas mediante marcas de exclusión mutua.
  8. Permitir programaciones institucionales y personales según los permisos asignados.
  9. Revalidar los permisos del destinatario y del creador antes de generar cada informe.
  10. Gestionar cambios en los permisos del creador o de los destinatarios (desactivar si el creador pierde privilegios).
  11. Permitir programaciones de informes personalizados cuando estén formalmente autorizadas.
- **Cambios Necesarios:**
  - Incorporar almacenamiento de programaciones en hoja `ProgramacionInformes`.
  - Implementar un mecanismo de ejecución mediante activadores temporales Apps Script (`Time-driven triggers`).
  - Integrar el programador con los servicios de generación y exportación de informes.
  - Incorporar control de estados de ejecución y política de reintentos.
  - Registrar cada ejecución en las bitácoras de auditoría institucional.
  - Evitar depender de una única ejecución prolongada fraccionando envíos en colas asíncronas.
- **Comportamiento Esperado:**
  Una programación activa generará el informe en la fecha y frecuencia configuradas. Si falla, quedará registrada y podrá reintentarse sin producir duplicaciones.
  Las programaciones deben continuar funcionando de manera controlada aunque el usuario creador deje de tener acceso.
- **Criterios de Aceptación:**
  - [ ] Una programación válida ejecuta y genera el informe en la frecuencia configurada.
  - [ ] La zona horaria institucional se respeta estrictamente en los disparos.
  - [ ] Pausar o cancelar una programación impide inmediatamente nuevas ejecuciones.
  - [ ] Las ejecuciones fallidas quedan registradas con causa detallada y alerta.
  - [ ] Los reintentos automáticos no duplican informes ni envían correos repetidos.
  - [ ] Los permisos de acceso a los datos se comprueban nuevamente en cada ejecución calendarizada.
  - [ ] Una programación no distribuye datos a destinatarios que hayan perdido autorización.
  - [ ] El historial permite identificar cada ejecución histórica, fecha y estado final.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9500-9562; clave TASK-241; asignación única: Dirección -->

---

<!-- ID: TASK-241 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-241] [P1] [Cuadros de Mando - Integración y Ampliación de Paneles Institucionales por Rol]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `js/ui-common.js`
  - `app/html/dashboards/dynamic-dashboard.html`
- **Dependencias Expuestas:** Catálogo (`F24-Task01`), diccionario (`F24-Task02`), filtros (`F24-Task03`), series históricas (`F24-Task07`), metas (`F24-Task12`).
- **Capacidades Relacionadas:** F24-009, F24-010, F24-023.
- **Problema Detectado:**
  Existen paneles y servicios analíticos por área, pero falta una integración gráfica global que permita consultar los indicadores de manera coherente desde un espacio institucional unificado.
- **Requisitos Funcionales:**
  1. Integrar los paneles existentes en una experiencia de usuario institucional unificada.
  2. Mantener vistas diferenciadas según el perfil operativo:
     - Dirección y Rectoría.
     - Coordinación Académica.
     - Administración y Contabilidad.
     - Secretaría General.
     - Docentes.
  3. Permitir que cada panel departamental presente:
     - Indicadores principales en tarjetas de resumen (KPI cards).
     - Comparaciones temporales y variaciones.
     - Gráficos de tendencias históricas.
     - Seguimiento de metas institucionales.
     - Alertas tempranas activas.
     - Enlaces directos hacia los informes detallados correspondientes.
  4. Permitir configurar los widgets visibles cuando el usuario tenga autorización administrativa.
  5. Permitir organizar y ordenar los widgets sin alterar las definiciones semánticas de los indicadores.
  6. Conservar las preferencias individuales de visualización por usuario en almacenamiento local.
  7. Permitir filtros globales en el panel (por período, grado, sección) que se apliquen simultáneamente a los widgets compatibles.
  8. Permitir abrir el detalle de cualquier indicador haciendo clic sobre su tarjeta o gráfico.
  9. Mantener los filtros activos al navegar desde un widget hacia su informe detallado correspondiente.
  10. Mostrar visiblemente la fecha y hora de la última actualización de datos en cada indicador.
  11. Gestionar estados de carga, ausencia de datos y errores por widget de forma aislada e independiente.
  12. Mantener un diseño totalmente adaptable a dispositivos móviles y pantallas táctiles (Tailwind CSS responsivo).
- **Requisitos Específicos por Perfil:**
  - **Dirección / Rectoría:** Matrícula total y evolución, retención y permanencia, rendimiento académico general, tasa de asistencia institucional, ingresos y egresos consolidados, ejecución presupuestaria global, cumplimiento de metas institucionales y alertas críticas.
  - **Coordinación Académica:** Tasas de aprobación y reprobación, promedios por grado y sección, ausentismo recurrente, asignaturas con bajo rendimiento relativo, alertas tempranas pedagógicas y avance de planificaciones docentes.
  - **Contabilidad / Administración:** Ingresos confirmados por caja y bancos, egresos devengados, cuentas por cobrar y por pagar, índice de morosidad, antigüedad de saldos, flujo de caja proyectado y ejecución presupuestaria por categoría.
  - **Secretaría:** Matrícula por ciclo lectivo, estado de expedientes de estudiantes, trámites y solicitudes pendientes, trámites resueltos, tiempos promedio de atención y movimientos de matrícula (traslados y reincorporaciones).
  - **Docentes:** Promedios de sus asignaturas asignadas, distribución de calificaciones en sus secciones, asistencia de sus alumnos, estudiantes en riesgo pedagógico y evaluaciones pendientes de calificación.
- **Cambios Necesarios:**
  - Integrar los servicios analíticos existentes en endpoints de dashboards consolidados.
  - Adaptar el motor de dashboard dinámico (`dynamic-dashboard.html`) para consumir el catálogo de indicadores.
  - Incorporar configuración de widgets por perfil en metadatos del sistema.
  - Integrar barra de filtros globales de panel.
  - Implementar navegación contextual desde widgets hacia el visor modal de informes (`displayReportModal`).
  - Conservar y reforzar los controles de ámbito y permisos RBAC/ABAC existentes en el backend.
- **Comportamiento Esperado:**
  Cada usuario accederá a un panel adaptado a sus responsabilidades. Los indicadores serán coherentes con los informes y permitirán profundizar en los resultados sin perder el contexto.
- **Criterios de Aceptación:**
  - [ ] Cada perfil institucional visualiza únicamente los widgets e indicadores correspondientes a sus permisos.
  - [ ] Los valores numéricos de los indicadores en el panel coinciden exactamente con sus informes correspondientes.
  - [ ] Los filtros globales del panel actualizan simultáneamente todos los widgets compatibles.
  - [ ] Los enlaces hacia detalles de indicadores conservan íntegros los filtros aplicados en el panel.
  - [ ] Los widgets que experimenten un error de datos no bloquean ni afectan a los demás widgets independientes.
  - [ ] La fecha y hora de actualización es claramente visible para el usuario en cada tarjeta.
  - [ ] Las preferencias individuales de ordenamiento no modifican las vistas de otros usuarios.
  - [ ] Los usuarios no pueden agregar ni visualizar widgets que expongan información fuera de su ámbito autorizado.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9851-9903; clave TASK-249; asignación única: Dirección -->

---

<!-- ID: TASK-249 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-249] [P1] [Reportes Personalizados - Implementar Persistencia de Vistas y Configuraciones Personalizadas de Reportes]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - Hoja `VistasPersonalizadasReportes`
  - `js/ui-common.js`
- **Subcapacidad Relacionada:** F26-008.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** Reportes institucionales existentes, permisos, catálogos de campos y almacenamiento de preferencias.
- **Problema Detectado:**
  Existen definiciones de reportes institucionales, pero falta persistencia de vistas personalizadas por usuario. Los usuarios necesitan conservar sus configuraciones de consulta sin tener que reconstruir filtros, columnas, ordenamientos y agrupaciones cada vez que acceden a un reporte.
- **Requisitos Funcionales:**
  1. Configuración de vistas analíticas:
     - Permitir personalizar reportes mediante: selección de columnas visibles, orden de columnas, filtros aplicados, ordenamiento ascendente/descendente, agrupaciones por categorías, totales y subtotales, períodos de consulta, criterios de búsqueda y opciones de exportación.
  2. Guardado y reutilización:
     - Guardar vistas personalizadas con nombre descriptivo y notas.
     - Modificar, duplicar, establecer como predeterminada (`defaultView`) o eliminar vistas propias.
     - Recuperar la configuración predeterminada institucional con un clic.
     - Compartir vistas con usuarios o roles autorizados.
     - Diferenciar formalmente: vistas personales, vistas compartidas departamentales y plantillas institucionales oficiales.
  3. Permisos y seguridad estricta:
     - Una vista guardada no debe ampliar jamás los permisos del usuario.
     - El servidor debe validar en cada ejecución: acceso al reporte, acceso a cada campo incluido, ámbito del usuario (grado/sección/departamento) y permisos de exportación.
     - Si un usuario pierde acceso a un campo utilizado en una vista guardada, advertir y omitir el campo sin exponer datos restringidos.
  4. Compatibilidad ante modificaciones de esquema:
     - Si un campo del reporte original cambia o se elimina, no ejecutar consultas fallidas silenciosas; advertir al usuario y permitir adaptar la vista guardada.
  5. Rendimiento y presentación:
     - Aplicar filtros y ordenamientos en servidor; mantener paginación y mostrar estados de carga sin bloquear la interfaz.
- **Cambios Necesarios:**
  - Crear hoja `VistasPersonalizadasReportes` en backend.
  - Implementar endpoints en backend (`saveReportView`, `getReportViews`, `deleteReportView`).
  - Asociar vistas con `userId`, `rol` y ámbito departamental.
  - Integrar validaciones de permisos sobre campos guardados en las consultas de reportes.
  - Adaptar el visor modal de reportes (`modal-report-viewer`) para permitir seleccionar y guardar vistas.
- **Comportamiento Esperado:**
