# Investigación comparativa de plataformas de referencia — IMA

**Tipo:** documento técnico de referencia para el Plan Maestro (no sustituye requisitos IMA).  
**Versión:** 1.0 · **Fecha de corte:** 2026-12-05  
**Regla:** observar funcionamiento, modelos y lecciones de producto; no copiar código, activos, marcas ni diseños protegidos.

## 1. Método obligatorio por tarea

Para cada tarea del Plan Maestro, añadir una ficha breve y verificable con:
1. Función IMA y requisitos/criterios originales que se investigan.
2. Productos comparados y justificación de pertinencia.
3. Flujo de usuario observado, estados, roles, permisos, reglas de datos, errores, notificaciones, reportes y comportamiento móvil.
4. Arquitectura publicada: entidades, relaciones, API/SDK, OAuth/scopes, webhooks/eventos, límites, importación/exportación, auditoría, seguridad, disponibilidad por plan/país/licencia.
5. Opiniones de usuarios: fuente, fecha, tamaño de muestra cuando esté publicado, fortalezas, fricciones recurrentes y sugerencias. Separar evidencia verificada, opinión anecdótica e inferencia.
6. Respuesta del proveedor: mejoras de versión, documentación, soporte, configuración o limitaciones reconocidas. No atribuir una solución sin fuente.
7. Decisión IMA: qué comportamiento adoptar como principio, qué evitar, requisitos que se añaden/precisan, pruebas necesarias y riesgos.
8. Fuentes con fecha de consulta. Las reseñas no prueban el comportamiento técnico; la documentación de proveedor no prueba satisfacción del usuario.

## 2. Referencias académicas iniciales

### 2.1 Google Classroom

**Funcionamiento técnico documentado**
- API de Classroom para administrar cursos, matrículas/rosters, tutores/guardianes, anuncios, materiales, tareas y entregas; también permite asignar calificaciones y modificar configuración de evaluación.
- Los recursos principales incluyen Courses, Students, Teachers, CourseWork, StudentSubmissions, Announcements, CourseWorkMaterials y Topics.
- Las integraciones CourseWork permiten crear/gestionar anuncios, materiales, tareas y entregas; se usan para distribuir y calificar actividades integradas con recursos externos.
- Las notificaciones push se registran por feed y se entregan mediante Cloud Pub/Sub; el evento transporta colección, tipo de evento e identificadores para recuperar el recurso actualizado. Existen limitaciones documentadas para algunos feeds/dominios.
- Los permisos se expresan mediante scopes OAuth distintos para cursos, rosters, materiales, guardianes, entregas y notificaciones. No se debe solicitar acceso global si la función requiere un scope más acotado.

**Opiniones y problemas observados**
- Capterra muestra una valoración general alta y destaca facilidad de uso, distribución/recepción de tareas, integración con Docs/Drive/Slides y centralización de anuncios y materiales.
- Problemas que se repiten en reseñas consultadas: organización de publicaciones antiguas, notificaciones saturadas, reportes/analítica limitados, personalización y gradebook menos robustos que LMS completos; algunos usuarios describen lentitud, glitches o dificultad para localizar material.
- Las opiniones son muestras de usuarios de Capterra, no una medición universal ni una confirmación de defectos actuales en todas las cuentas.

**Lecciones para IMA**
- Separar curso, matrícula, actividad, entrega, calificación y notificación como recursos relacionados; mantener IDs estables y ownership explícito.
- Organizar contenido por temas/unidades y ofrecer búsqueda, filtros y vistas de pendientes para evitar que un flujo cronológico se vuelva inmanejable.
- Diferenciar gradebook operativo, analítica y reportes exportables; diseñar reportes avanzados sin recargar la interfaz docente.
- Mantener notificaciones configurables, agrupadas y vinculadas al recurso fuente; no depender solo del stream.
- Autorizar por scopes/acciones y ámbito de institución/curso/estudiante; registrar eventos y recuperar el estado actual desde la fuente.
- Validar por plan/licencia las funciones que dependen de Google Workspace for Education.

Fuentes:
- Google Classroom API overview: https://developers.google.com/workspace/classroom/guides/get-started
- CourseWork integration: https://developers.google.com/workspace/classroom/guides/coursework-integration
- API resource model: https://developers.google.com/workspace/classroom/guides/key-concepts/api-structure
- REST reference: https://developers.google.com/workspace/classroom/reference/rest
- OAuth scopes: https://developers.google.com/workspace/classroom/guides/auth
- Push notifications: https://developers.google.com/workspace/classroom/best-practices/push-notifications
- Capterra reviews: https://www.capterra.com/p/186631/Google-Classroom/reviews/

### 2.2 Moodle

**Funcionamiento técnico y enfoque**
- Moodle es una plataforma LMS extensible y configurable, con estructura de cursos, actividades, recursos, participantes, calificaciones y extensiones. La flexibilidad permite adaptar roles, flujos y reportes, pero exige administración y configuración competente.
- La ficha específica de cada función IMA deberá contrastarse con documentación oficial Moodle (roles/capabilities, gradebook, assignments, quiz, enrolments, web services y plugins); no inferir detalles de API o permisos sin abrir la documentación concreta para esa tarea.

**Opiniones y problemas observados**
- Capterra destaca organización de cursos, materiales, actividades, entregas y calificaciones en un mismo lugar; también valora la flexibilidad.
- Quejas recurrentes en la muestra consultada: navegación confusa, interfaz percibida como antigua, demasiados pasos para encontrar tareas, notificaciones poco fiables y configuración inicial compleja. Algunas opiniones solicitan mejores reportes y visibilidad de interacciones.
- Son percepciones de usuarios; la configuración, tema visual y plugins instalados pueden cambiar sustancialmente la experiencia.

**Lecciones para IMA**
- No confundir extensibilidad con facilidad de uso: las opciones avanzadas deben estar ocultas detrás de flujos simples y roles claros.
- Medir la encontrabilidad de cursos/tareas, consistencia de notificaciones y facilidad de administración, no solo cantidad de funciones.
- Ofrecer configuración por institución sin permitir que plugins o personalizaciones rompan aislamiento, trazabilidad o compatibilidad.

Fuente de opiniones:
- Capterra Moodle reviews: https://www.capterra.com/p/80691/Moodle/reviews/

### 2.3 Edmodo — referencia histórica, no producto activo

- Edmodo anunció el cierre de su versión gratuita B2C con efecto desde el 22 de septiembre de 2022 y la reorientación hacia oportunidades B2G por país.
- Por tanto, puede servir para estudiar patrones históricos de comunidad, comunicación y tareas, pero no debe considerarse una plataforma B2C vigente ni una referencia de disponibilidad actual.
- Lección de continuidad: planificar exportación de datos, portabilidad de materiales, comunicación de cierre, retención/eliminación de datos y transición a otro proveedor.

Fuentes:
- Comunicado de NetDragon: https://www.prnewswire.com/news-releases/edmodo-announced-closure-of-its-b2c-version-to-focus-on-country-rollout-opportunities-301608283.html
- Cobertura del cierre y eliminación de cuentas/datos: https://newsinfo.inquirer.net/1647517/online-education-platform-edmodo-shutting-down

## 3. Referencias de contabilidad iniciales

### 3.1 QuickBooks Online

**Funcionamiento/funciones observadas**
- Producto contable en la nube con facturación, seguimiento/categorización de gastos, conciliación bancaria, pagos, reportes y acceso remoto; el catálogo y alcance cambian por plan y país.
- La documentación de producto consultada describe mejoras en banca, categorización, reportes, inicio de sesión, pago de facturas y conciliación; las funciones de automatización asistida deben requerir revisión humana antes de contabilizar.
- Antes de implementar una integración, revisar la documentación oficial de QuickBooks Online Accounting API para entidades, operaciones, autenticación OAuth, límites, webhooks y errores. Esta ficha no afirma que una API o función esté habilitada en el plan/país de IMA.

**Opiniones y problemas observados**
- Capterra reporta valoraciones positivas por facilidad de uso, acceso remoto, facturación y centralización contable.
- Quejas repetidas en la muestra consultada: aumentos de precio y complementos, fallos/cargas lentas, desconexiones, soporte inconsistente, cambios de interfaz/actualizaciones que interrumpen flujos y problemas de conciliación o personalización.
- También aparecen opiniones contrapuestas sobre soporte y valor; no convertir casos aislados en una afirmación universal.

**Lecciones para IMA**
- Separar transacción, asiento, cuenta, contacto, factura, pago, conciliación y reporte; mantener trazabilidad desde documento fuente hasta asiento y cierre.
- Las reglas automáticas de categorización deben explicar su sugerencia y permitir revisión/corrección; conservar el usuario, fecha y motivo de cada cambio.
- No aplicar cambios de interfaz o automatizaciones contables sin pruebas de regresión sobre conciliación, facturación, pagos y reportes.
- Hacer explícitos los planes/países, costos de integración y dependencias externas; no atar funciones esenciales a una API externa no disponible.
- Diseñar acceso remoto sin sacrificar controles de sesión, permisos, auditoría y aislamiento institucional.

Fuentes:
- Novedades oficiales QuickBooks Online: https://quickbooks.intuit.com/learn-support/en-us/help-article/intuit-subscriptions/new-quickbooks-online/L66q5XLC5_US_en_US
- Capterra producto y pros/contras: https://www.capterra.com/p/190778/QuickBooks-Online/
- Reseñas recientes Capterra: https://www.capterra.com/p/190778/QuickBooks-Online/reviews/

### 3.2 Xero

**Funcionamiento técnico documentado**
- La Accounting API expone recursos de facturas de venta y bills de compra; permite consultar, crear, actualizar borradores/enviados, anular documentos aprobados bajo restricciones, adjuntar archivos, enviar por correo y consultar historial/notas.
- La API de Bank Transactions contempla movimientos de gasto/ingreso, anticipos y pagos en exceso; permite consultar/crear/actualizar transacciones y consultar historial. No equivale a acceso a estados de cuenta ni a feeds bancarios.
- El modelo documentado incluye contacto, fecha, vencimiento, estado, líneas, subtotal, impuestos, total, moneda y cuenta bancaria; hay reglas de estado y paginación.

**Lecciones para IMA**
- Distinguir facturas de venta, bills de compra, movimientos bancarios, pagos aplicados, transferencias, anticipos y conciliaciones: no colapsarlos en un registro genérico.
- Modelar estados válidos y transiciones; bloquear edición/borrado cuando el estado contable lo prohíba.
- Separar transacciones bancarias importadas de pagos ya aplicados a facturas y de transferencias entre cuentas.
- Mantener moneda y precisión decimal explícitas; reportes deben identificar moneda base y moneda de transacción.

Fuentes:
- Xero Accounting API — Invoices: https://developer.xero.com/documentation/api/accounting/invoices
- Xero Accounting API — Bank Transactions: https://developer.xero.com/documentation/api/accounting/banktransactions

## 4. Matriz inicial de problemas y decisiones de producto

| Tema | Señal en plataformas/reseñas | Regla de diseño para IMA | Prueba exigible |
|---|---|---|---|
| Navegación académica | Material antiguo difícil de encontrar; interfaz con demasiados pasos | Temas, filtros, búsqueda y vistas por rol/curso | Encontrar actividad con histórico extenso |
| Gradebook/reportes | Usuarios piden mejores calificaciones y analítica | Separar libro de notas, indicadores y reportes exportables | Cálculo, permisos y consistencia de notas |
| Notificaciones | Sobrecarga o avisos perdidos | Preferencias, agrupación, deduplicación y enlace al recurso | Reintentos, duplicados y preferencias |
| Extensibilidad | Moodle flexible pero complejo | Configuración progresiva y defaults seguros | Configuración inicial por rol/institución |
| Conciliación | Usuarios reportan errores o cambios que rompen flujo | Conciliación explicable, idempotente y reversible con trazabilidad | Duplicados, diferencias, reversos y concurrencia |
| Automatización contable | Automatización útil pero no infalible | Propuesta + confirmación humana en decisiones materiales | No contabilizar silenciosamente |
| Actualizaciones | Quejas por cambios inesperados y regresiones | Versionado, changelog y pruebas de regresión de workflows críticos | Facturas, pagos, reportes y conciliación tras actualización |
| Continuidad del proveedor | Cierre de Edmodo B2C | Exportación y plan de salida/portabilidad | Exportar datos y verificar integridad |

## 5. Investigación pendiente — ampliación obligatoria

Esta investigación inicial no sustituye la investigación específica de cada tarea. Se ampliará, según la función IMA que se vaya a implementar, con:
- Canvas LMS, Schoology/PowerSchool y otros SIS/LMS pertinentes; flujos de asistencia, matrícula, tutoría, disciplina, comunicación familiar, reportes y APIs.
- Zoho Books, Sage y otras plataformas contables; catálogo, diarios, cuentas por cobrar/pagar, compras, inventario, impuestos, nómina, cierres y reportes.
- Opiniones de usuarios en más de una fuente cuando existan datos suficientes; separar país/plan/versión y registrar tendencias recurrentes.
- Evidencia oficial de cómo cada proveedor responde a problemas reportados mediante versiones, soporte, controles, configuración o documentación.

**Estado:** investigación base incorporada; investigación específica de C3.089 y siguientes debe adjuntarse a cada tarea antes de su auditoría integrada y ejecución.


## 6. Investigación ampliada
- [Parte 2 — Califik, SACE, Canvas, PowerSchool, Zoho Books y Sage](PLATAFORMAS_REFERENCIA_FUNCIONAL_PARTE_002.md) — investigación técnica, opiniones de usuarios y límites de evidencia.
