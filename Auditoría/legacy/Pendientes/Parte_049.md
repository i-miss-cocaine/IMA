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

---
---
### [TASK-242] BLOQUE 5. Analítica institucional avanzada

---
### [TASK-243] BLOQUE 6. Validación, regresión y conservación de capacidades existentes

---
### [TASK-244] P1 — PRIORIDAD ALTA

---
### [TASK-245] [F25-Task04] [P1] [Pasarelas de Pago - Recepción Autenticada de Webhooks de Pasarelas de Pago]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - Hojas `IntegracionesPasarelas`, `EventosWebhooksPasarelas`, `MovimientosCajaBancos`, `CargosEstudiante`
- **Estado de Partida:** Implementación parcial.
- **Dependencias Expuestas:** Configuración de pasarelas existente (`configureGatewayIntegration`), seguridad HMAC, contratos API y modelo de cuentas por cobrar.
- **Capacidades Relacionadas:** F25-011, F25-015, F25-016.
- **Problema que Resuelve:**
  La plataforma permite configurar pasarelas y realizar pruebas sintéticas de conexión, pero no dispone de un mecanismo completo para recibir y procesar notificaciones asíncronas de los proveedores. Sin esta capacidad, una transacción puede completarse en el proveedor externo sin que la plataforma reciba y procese automáticamente su resultado.
- **Requisitos Funcionales:**
  1. Implementar un receptor de eventos externos (`handlePaymentGatewayWebhook`) para procesar notificaciones de las pasarelas configuradas.
  2. Adaptador específico por proveedor (tarjetas, transferencias bancarias, pasarelas locales e internacionales).
  3. Recepción de eventos:
     - Recibir solicitudes HTTP POST del proveedor externo.
     - Identificar la pasarela de origen mediante endpoint o payload.
     - Identificar el tipo de evento (`payment.succeeded`, `payment.failed`, `charge.refunded`).
     - Identificar la transacción externa única.
     - Validar la autenticidad del mensaje.
     - Interpretar su contenido y registrar la recepción.
     - Determinar si el evento ya fue procesado previamente.
     - Enviar el evento a procesamiento financiero seguro.
  4. Validación de autenticidad:
     - Verificar firmas criptográficas (HMAC-SHA256 / RSA) según especificación del proveedor.
     - Validar secretos o tokens de autenticación compartidos.
     - Comprobar los encabezados requeridos (Timestamp, Signature).
     - Validar la integridad del contenido recibido.
     - Verificar correspondencia con la integración registrada en `IntegracionesPasarelas`.
     - No utilizar una simple comparación de parámetros del cliente como confirmación de pago.
  5. Idempotencia obligatoria:
     - Cada evento debe tener una referencia externa única o clave de idempotencia.
     - Evitar doble registro de pago, doble aplicación a cuentas por cobrar, doble actualización de saldo, doble notificación o doble asiento contable.
  6. Procesamiento financiero:
     - Relacionar transacción externa con referencia de pago interna y estudiante/responsable.
     - Validar importe, moneda y fecha efectiva.
     - Distinguir estados: `Pendiente`, `Confirmado`, `Rechazado`, `Cancelado`, `Reembolsado`, `En disputa`, `Pendiente de conciliación`.
     - No considerar pago confirmado hasta superar validaciones de autenticidad, importe y estado.
  7. Reintentos y eventos fuera de orden:
     - Manejar reenvíos del proveedor sin duplicar operaciones.
     - Manejar eventos recibidos fuera de orden o incompletos.
     - Conservar todos los eventos recibidos en `EventosWebhooksPasarelas` para auditoría y recuperación.
- **Cambios Necesarios:**
  1. Incorporar la recepción de webhooks en `doPost` de `accounting-service`.
  2. Implementar un adaptador para cada proveedor soportado.
  3. Incorporar verificación de firmas criptográficas.
  4. Crear hoja `EventosWebhooksPasarelas` para persistir eventos crudos.
  5. Implementar control de idempotencia estricto por `transaccionExternaId`.
  6. Relacionar eventos con cargos en `CargosEstudiante`.
  7. Incorporar validación de importe, moneda y referencia antes de liquidar.
  8. Registrar movimientos financieros confirmados en `MovimientosCajaBancos`.
  9. Incorporar estados de procesamiento y cola de recuperación.
  10. Integrar el resultado con las herramientas de conciliación bancaria existentes.
- **Comportamiento Esperado:**
  Cuando una pasarela confirme una transacción, la plataforma debe recibir el evento, verificarlo, identificar la operación interna y actualizar su estado de manera controlada.
  Si la notificación no puede verificarse o no coincide con la transacción esperada, debe quedar pendiente de revisión y no modificar los saldos financieros.
- **Criterios de Aceptación:**
  - [ ] Recibir un evento válido desde un entorno de pruebas de pasarela y procesarlo exitosamente.
  - [ ] Rechazar inmediatamente peticiones con firma inválida o adulterada (401/403).
  - [ ] Rechazar eventos correspondientes a una integración desconocida o deshabilitada.
  - [ ] Repetir el mismo evento y comprobar que no se duplica el pago ni la liquidación de saldos.
  - [ ] Probar importes y monedas diferentes a los registrados y verificar marcación como conflicto.
  - [ ] Probar referencias inexistentes y comprobar encolamiento para revisión manual.
  - [ ] Probar eventos de pago rechazado, cancelado y reembolsado actualizando el estado correspondiente.
  - [ ] Probar eventos recibidos fuera de orden sin corromper la máquina de estados financiera.
  - [ ] Interrumpir el procesamiento y verificar que el evento puede recuperarse desde la bitácora.
  - [ ] Comprobar que la recepción no modifica saldos antes de validar íntegramente la transacción.
  - [ ] Verificar que cada evento queda asociado a su transacción interna y comprobante.
  - [ ] Comprobar que las operaciones financieras resultantes mantienen su trazabilidad contable.
- **Estado:** [ ] Pendiente

---
---
### [TASK-246] [F25-Task05] [P1] [Rendimiento y Volumen - Procesamiento Fraccionado de Importaciones Masivas]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - Hojas `AuditoriaMigraciones`, `BloquesImportacionLotes`
  - Servicios de Google Apps Script
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Expuestas:** F25-002, F25-003, F25-004, F25-005 y F25-015.
- **Capacidades Relacionadas:** F25-019, F25-002, F25-005.
- **Problema que Resuelve:**
  Las importaciones se ejecutan dentro de una solicitud `doPost`. Los archivos con más de 1,000 registros pueden acercarse al límite de tiempo de ejecución de Apps Script (6 minutos), provocar interrupciones y dejar operaciones incompletas. La solución no debe limitarse a reducir la cantidad de filas admitidas, sino permitir procesar grandes importaciones mediante bloques controlados, con persistencia del avance y recuperación.
- **Requisitos Funcionales:**
  1. Implementar un mecanismo de procesamiento por lotes (`batch processing`).
  2. Creación de la importación:
     - Generar un identificador único de importación (`importacionId`).
     - Registrar el archivo y su origen.
     - Guardar el perfil de mapeo utilizado.
     - Registrar la cantidad de registros detectados.
     - Ejecutar la validación previa.
     - Crear un resumen de registros válidos, inválidos y duplicados.
     - Preparar los bloques de procesamiento.
     - Conservar una referencia al archivo original o representación persistente para reanudar.
  3. Procesamiento por bloques:
     - Utilizar bloques configurables, con un tamaño inicial de referencia de 200 registros.
     - El tamaño debe poder ajustarse según el tiempo real de procesamiento y límites de cuota.
     - Cada bloque debe registrar: `importacionId`, número de bloque, rango de registros, cantidad procesada, cantidad correcta, cantidad fallida, fecha de inicio/fin, estado y último registro confirmado.
  4. Continuación y recuperación:
     - Si la ejecución termina por tiempo, cuota o fallo temporal, conservar el avance confirmado.
     - Identificar los bloques pendientes.
     - Reanudar desde el último punto seguro sin duplicar registros ya aplicados.
     - Registrar el motivo de la interrupción.
     - Permitir consultar el estado y avance de la importación.
     - Evitar que dos ejecuciones procesen simultáneamente el mismo bloque con `LockService`.
  5. Estados de importación:
     - `Preparada`
     - `Validando`
     - `Pendiente de procesamiento`
     - `En ejecución`
     - `Completada`
     - `Completada con errores`
     - `Interrumpida`
     - `Fallida`
     - `Cancelada`
- **Cambios Necesarios:**
  1. Separar la preparación de una importación de su procesamiento definitivo en el backend.
  2. Implementar almacenamiento persistente del estado de cada importación en `BloquesImportacionLotes`.
  3. Dividir los registros en bloques de tamaño configurable.
  4. Incorporar procesamiento reanudable mediante llamadas secuenciales o triggers.
  5. Implementar protección frente a ejecuciones simultáneas con candados atómicos.
  6. Incorporar control de idempotencia por registro individual.
  7. Integrar el avance con `AuditoriaMigraciones`.
  8. Incorporar endpoint de consulta de progreso (`getImportProgress`).
  9. Permitir identificar y recuperar bloques fallidos.
  10. Optimizar las operaciones de lectura y escritura para utilizar procesamiento por lotes.
- **Comportamiento Esperado:**
  Una importación grande debe poder continuar a través de varias ejecuciones sin exigir que todo el procesamiento termine dentro de una sola solicitud.
  El usuario debe poder consultar el progreso y conocer cuántos registros se han procesado, cuántos faltan y cuántos presentan errores.
  Una interrupción no debe provocar duplicación de registros ni pérdida del avance confirmado.
- **Criterios de Aceptación:**
  - [ ] Procesar exitosamente un archivo de 100 registros en un solo bloque.
  - [ ] Procesar exitosamente un archivo de 1,000 registros fraccionado en bloques de 200.
  - [ ] Procesar archivos de mayor volumen en un entorno controlado verificando estabilidad.
  - [ ] Comprobar que los bloques se ejecutan en el orden secuencial esperado.
  - [ ] Interrumpir deliberadamente una importación y verificar que puede reanudarse desde el último bloque completado.
  - [ ] Repetir una solicitud de continuación y comprobar que no duplica registros ya importados.
  - [ ] Intentar ejecutar dos procesos concurrentes sobre el mismo bloque y verificar la protección de exclusión mutua.
  - [ ] Comprobar que los bloques completados conservan su estado inalterado.
  - [ ] Verificar que los errores de un bloque no ocultan ni invalidan los resultados de los bloques exitosos.
  - [ ] Comprobar que la importación termina con un resumen coherente de totales.
  - [ ] Medir tiempos de ejecución y uso de cuotas confirmando márgenes de seguridad.
  - [ ] Verificar que las operaciones no exceden los límites de ejecución sin una estrategia de continuación.
  - [ ] Comprobar que una importación cancelada no continúa ejecutándose automáticamente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-247] [F25-Task06] [P1] [Sincronización - Sincronización y Reconciliación de Información entre Sistemas]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - Hojas `AuditoriaMigraciones`, `CatalogoSpreadsheets`, `SincronizacionFuentesLogs`
- **Estado de Partida:** Implementación parcial.
