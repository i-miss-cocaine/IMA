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

---
---
### [TASK-236] BLOQUE 3. Informes exportables, personalizados y programados

---
### [TASK-237] [F24-Task08] [P1] [Exportación Universal - Exportador Universal de Informes CSV y XLSX con Seguridad Anti-Inyección]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Catálogo de informes (`F24-Task01`), permisos existentes, consultas optimizadas (`F24-Task06`).
- **Capacidades Relacionadas:** F24-013, F24-010.
- **Problema Detectado:**
  La exportación actual depende principalmente de la impresión del navegador mediante `window.print()`. Esto no proporciona archivos estructurados adecuados para análisis, procesamiento y reutilización de datos.
- **Requisitos Funcionales:**
  1. Incorporar exportación directa desde el servicio de informes en backend.
  2. Implementar como mínimo:
     - CSV estructurado con codificación UTF-8 y BOM para compatibilidad con Excel.
     - XLSX nativo generado en servidor o binario compatible.
  3. Mantener la impresión o generación PDF existente como opción complementaria.
  4. Exportar los datos resultantes de la consulta autorizada, conservando:
     - Filtros aplicados.
     - Período de referencia.
     - Encabezados descriptivos.
     - Ordenamiento vigente en pantalla.
     - Agrupaciones y jerarquías.
     - Totales y subtotales calculados.
     - Unidades de medida asociadas.
  5. Incorporar nombres de archivo estandarizados y descriptivos (ej. `Informe_Rendimiento_7mo_2026_2026-05-10.csv`).
  6. Permitir exportar informes completos o filtrados según selección del usuario.
  7. Gestionar grandes volúmenes mediante generación por lotes para evitar timeouts.
  8. Incorporar metadatos de generación:
     - Nombre del informe.
     - Fecha y hora de generación ISO.
     - Período consultado.
     - Filtros aplicados.
     - Usuario generador y rol operativo.
  9. Mantener los formatos numéricos y las fechas en estándares internacionales.
  10. Proteger la exportación contra fórmulas maliciosas en archivos CSV y XLSX (sanitización de prefijos `=`, `+`, `-`, `@` para prevenir CSV Injection).
  11. Evitar que se incluyan campos restringidos o confidenciales no autorizados.
  12. Registrar las exportaciones relevantes en la bitácora de auditoría institucional.
- **Cambios Necesarios:**
  - Incorporar un servicio de exportación reutilizable (`exportInstitutionalReportToFile`).
  - Adaptar los informes existentes para producir una estructura de datos exportable normalizada.
  - Implementar generación CSV con escapado seguro y XLSX.
  - Integrar botones de descarga directa en el visor modal actual (`modal-report-viewer`).
  - Incorporar controles de autorización estrictos en el servidor antes de generar archivos.
  - Implementar manejo de archivos temporales y limpieza periódica en Google Drive cuando corresponda.
- **Comportamiento Esperado:**
  El usuario podrá consultar un informe y descargar sus resultados en un formato adecuado para su uso posterior, sin depender de copiar tablas desde el navegador.
  Los archivos deben representar exactamente los datos que el usuario está autorizado a consultar.
- **Criterios de Aceptación:**
  - [ ] Los archivos CSV y XLSX contienen exactamente los mismos registros que la consulta original en pantalla.
  - [ ] Los filtros aplicados en pantalla se conservan reflejados en el archivo exportado.
  - [ ] Los encabezados, totales y subtotales se exportan correctamente.
  - [ ] Los caracteres especiales (tildes, eñes) se conservan intactos en UTF-8.
  - [ ] Los valores numéricos no se convierten incorrectamente en fechas o cadenas corruptas.
  - [ ] Las fórmulas potencialmente peligrosas en campos de texto se neutralizan ante inyección CSV.
  - [ ] Un usuario sin permiso de exportación no puede generar el archivo mediante una petición directa al backend.
  - [ ] La exportación no incluye información fuera del ámbito autorizado del usuario.
  - [ ] Los archivos grandes se generan mediante procesamiento controlado sin timeouts.
  - [ ] Los archivos generados pueden abrirse correctamente con Excel, LibreOffice y herramientas compatibles.
- **Estado:** [ ] Pendiente

---
---
### [TASK-238] [F24-Task10] [P1] [Automatización - Programador Automático de Generación de Informes Calendarizados]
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

---
---
### [TASK-239] [F24-Task11] [P1] [Distribución y Seguridad - Distribución Segura y Compartición de Informes Institucionales]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Programador (`F24-Task10`), exportador (`F24-Task08`), catálogo y permisos (`F24-Task01`).
- **Capacidades Relacionadas:** F24-015, F24-010.
- **Problema Detectado:**
  No existe un mecanismo institucional para enviar informes automáticamente por correo electrónico ni para compartirlos mediante enlaces temporales protegidos.
- **Requisitos Funcionales:**
  1. Permitir distribuir informes generados a destinatarios autorizados de forma segura.
  2. Incorporar despacho por correo electrónico institucional (`MailApp` / notificaciones multicanal).
  3. Permitir seleccionar destinatarios individuales y grupos o departamentos institucionales.
  4. Permitir adjuntar archivos estructurados o enviar enlaces temporales protegidos.
  5. Incorporar enlaces de acceso seguro con:
     - Identificador criptográfico único.
     - Fecha y hora de vencimiento.
     - Estado activo o revocado.
     - Lista de destinatarios autorizados por email/userId.
     - Permisos de solo consulta sin reenvío no autorizado.
  6. Evitar enlaces públicos o URLs abiertas que permitan acceder a información institucional restringida sin autenticación.
  7. Revalidar los permisos institucionales al momento en que el usuario abre un enlace compartido.
  8. Permitir revocar anticipadamente el acceso a un enlace distribuido.
  9. Registrar fecha, usuario emisor, informe, destinatarios y aperturas en bitácora de distribución.
  10. Integrar la distribución con las programaciones automáticas de informes.
  11. Permitir notificar inmediatamente a los administradores ante fallos de entrega.
  12. Evitar envíos duplicados mediante claves de idempotencia en la distribución.
- **Cambios Necesarios:**
  - Incorporar un servicio de distribución institucional (`distributeInstitutionalReport`).
  - Integrar el envío con el programador de tareas y el exportador de archivos.
  - Implementar control de acceso y verificación de identidad en enlaces temporales.
  - Incorporar registro de entregas en hoja `DistribucionInformesLogs`.
  - Implementar plantillas de correo institucionales formales con advertencias de confidencialidad.
  - Añadir controles de validación de destinatarios y permisos antes del despacho.
- **Comportamiento Esperado:**
  Un informe podrá enviarse automáticamente a los responsables autorizados. Si se utiliza un enlace, el acceso estará sujeto a identidad, permisos y vigencia.
  El archivo enviado no debe contener información que el destinatario no tenga derecho a consultar.
- **Criterios de Aceptación:**
  - [ ] Un informe puede enviarse exitosamente a un destinatario institucional autorizado.
  - [ ] Un intento de envío a un destinatario no autorizado es bloqueado por el servidor.
  - [ ] Un enlace temporal vencido o revocado impide el acceso al informe.
  - [ ] La modificación o revocación de permisos se refleja inmediatamente en el siguiente intento de acceso.
  - [ ] Todos los envíos de informes quedan debidamente registrados en la bitácora de auditoría.
  - [ ] Un fallo de entrega de correo no se registra falsamente como envío satisfactorio.
  - [ ] Los reintentos controlados no generan envíos duplicados hacia los destinatarios.
  - [ ] La distribución automática conserva fielmente los filtros y el período de datos configurados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-240] BLOQUE 4. Gestión institucional, objetivos y alertas

---
### [TASK-241] [F24-Task13] [P1] [Cuadros de Mando - Integración y Ampliación de Paneles Institucionales por Rol]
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
