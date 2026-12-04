     - Descargar listas de estudiantes, asignaturas autorizadas, horarios y reglas de evaluación para la sesión de trabajo.
  3. Almacenamiento local persistente y seguro:
     - Guardar en almacenamiento estructurado del navegador (`IndexedDB` / `localStorage` cifrado) con metadatos: `operacionLocalId`, `userId`, tipo operación, timestamp de captura local, versión de datos y estado.
     - No depender de variables volátiles en memoria; resistir el cierre o recarga de la página.
  4. Estados de sincronización transparentes en UI:
     - `Guardado local`, `Pendiente de sincronización`, `En proceso`, `Sincronizado`, `Rechazado`, `En conflicto`.
     - Nunca presentar un dato guardado localmente como registrado oficialmente en el sistema hasta recibir confirmación del backend.
  5. Sincronización automática y manual:
     - Detección de recuperación de conectividad (`navigator.onLine` / eventos de red) y disparo de sincronización por lotes.
     - Botón de sincronización manual con indicador de cantidad de operaciones pendientes.
  6. Idempotencia y protección contra duplicados:
     - Cada operación local conserva su identificador único; reintentos no deben crear filas duplicadas en `RegistrosAsistencia` ni en calificaciones.
  7. Validación estricta en servidor antes de aplicar:
     - Validar permisos docentes, correspondencia de grado/sección, estados de períodos (rechazar si el período se cerró mientras estaba desconectado) y rangos numéricos.
     - Conservar por separado la fecha real de captura en aula y la fecha de recepción en servidor.
  8. Detección y resolución de conflictos:
     - Detectar colisiones si otro usuario o proceso modificó la calificación en el servidor durante la desconexión.
     - No aplicar política ciega de "el último gana"; presentar diferencias y solicitar confirmación al docente autorizado.
  9. Aislamiento y seguridad local:
     - Limpiar datos locales al cerrar sesión formal para evitar que otro usuario del mismo dispositivo acceda a información de alumnos ajenos.
- **Cambios Necesarios:**
  - Implementar módulo `OfflineSyncManager` en `js/api.js`.
  - Adaptar formularios de asistencia en `js/teacher.js` para operar en modo offline-first con indicador visual de conectividad.
  - Implementar endpoint en backend `syncOfflineAttendanceAndGrades` con validaciones de período y candados atómicos.
  - Registrar eventos de sincronización diferida en auditoría.
- **Comportamiento Esperado:**
  Un docente puede preparar sus listas y capturar asistencias o borradores de calificaciones sin conexión a internet. Al restablecerse la red, la plataforma sincroniza las operaciones válidas, detecta conflictos y actualiza los registros oficiales sin duplicaciones.
- **Criterios de Aceptación:**
  - [ ] El docente puede consultar listas de alumnos previamente descargadas estando sin conexión a internet.
  - [ ] Es posible registrar asistencias completas de un grupo en modo fuera de línea.
  - [ ] Es posible capturar calificaciones parciales como borradores locales en modo fuera de línea.
  - [ ] Las operaciones pendientes se conservan íntegras tras cerrar y volver a abrir el navegador.
  - [ ] La interfaz gráfica distingue claramente entre datos guardados localmente y registros confirmados oficialmente por el servidor.
  - [ ] Al detectar conexión, el sistema inicia automáticamente la sincronización de tareas pendientes.
  - [ ] La interfaz proporciona un botón funcional para sincronización manual inmediata.
  - [ ] Una operación sincronizada no se duplica en la base de datos ante reintentos de red.
  - [ ] El servidor valida rigurosamente los permisos docentes y períodos académicos antes de persistir.
  - [ ] Una operación capturada para un período que fue cerrado durante la desconexión es rechazada con aviso claro.
  - [ ] Las modificaciones concurrentes entre local y servidor se detectan y presentan como conflicto para revisión.
  - [ ] Se conservan en auditoría la fecha/hora original de captura en el aula y la fecha de sincronización en el servidor.
  - [ ] Una sincronización interrumpida a la mitad puede reanudarse sin pérdida ni duplicación de registros.
  - [ ] Cerrar sesión limpia de forma segura el almacenamiento local para prevenir exposición de datos a terceros.
- **Estado:** [ ] Pendiente

---
## FASE 28 — ACCESIBILIDAD, MOVILIDAD Y CONTINUIDAD DE TRABAJO
---
### [TASK-425] P2 — PRIORIDAD MEDIA

---
### [TASK-426] [F28-T06] [P2] Sistema de Preferencias Individuales de Visualización y Personalización de Accesibilidad
- **Tipo:** Optimización Funcional y Personalización.
- **Componentes Afectados:**
  - `js/ui-common.js` (gestor de temas y preferencias de accesibilidad)
  - `dashboard-*.html` (modal/panel de ajustes de accesibilidad)
  - Backend `user-service` (persistencia de preferencias en perfil de usuario)
- **Subcapacidades Relacionadas:** A01, A04, A05, P01.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias:** [F28-T05], perfil de usuario y almacenamiento local.
- **Problema Detectado y Riesgos:**
  Actualmente, las configuraciones visuales (como modo oscuro) se almacenan de manera local y básica. No existe un panel integral donde usuarios con diversas capacidades visuales o cognitivas puedan ajustar de forma persistente y personalizada la visualización del sistema a sus necesidades específicas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Panel Integral de Accesibilidad y Preferencias Visuales:*
     - Incorporar selector accesible en la barra superior o menú de usuario para configurar:
       - *Tamaño de Fuente Relativo:* Normal (100%), Grande (115%), Muy Grande (130%) aplicado mediante clases dinámicas sobre la raíz `html` sin romper las cuadrículas ni truncar textos.
       - *Contraste de Interfaz:* Estándar, Alto Contraste (bordes reforzados y fondos de máxima distinción), o Escala de Grises.
       - *Reducción de Movimiento:* Forzar desactivación de animaciones.
       - *Densidad de Información:* Compacta (para secretaría y contabilidad con tablas densas) o Cómoda/Espaciada (para lectura relajada o dispositivos táctiles).
       - *Tema Visual:* Claro, Oscuro, o Sincronizado con el Sistema Operativo.
       - *Tipografía de Fácil Lectura:* Opción para activar tipografía con mayor espaciado o apta para dislexia (ej. OpenDyslexic / Atkinson Hyperlegible).
  2. *Persistencia y Sincronización Multi-Dispositivo:*
     - Almacenar las preferencias en `localStorage` para aplicación instantánea durante el arranque del shell.
     - Sincronizar automáticamente las preferencias con el backend (`user-service` en la hoja `UsuariosConfiguracion`) cuando haya conexión, permitiendo que un docente o alumno mantenga su configuración visual al cambiar de equipo.
  3. *Restablecimiento y Aislamiento:*
     - Disponer de botón "Restablecer valores predeterminados".
     - Las preferencias de un usuario no deben afectar la sesión de otros usuarios en el mismo equipo.
- **Criterios de Aceptación:**
  - [ ] Las preferencias se aplican en tiempo real al modificarse en el panel sin requerir recarga completa de la página.
  - [ ] El escalado de fuentes no trunca textos ni solapa botones en ningún dashboard.
  - [ ] Las preferencias se conservan entre sesiones y se sincronizan en la nube para el usuario autenticado.
- **Estado:** [ ] Pendiente

---
---
### [TASK-427] [F28-T07] [P2] Optimización de Paneles Departamentales, Flujos de Trabajo y Accesos Rápidos Personalizados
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

---
---
### [TASK-428] [F28-T08] [P2] Compresión Inteligente de Imágenes, Optimización Multimedia y Carga Diferida (Lazy Loading)
- **Tipo:** Optimización Técnica y Reducción de Consumo de Datos.
- **Componentes Afectados:**
  - `js/ui-common.js` (procesador de medios en cliente)
  - `js/teacher.js`, `js/accounting.js` (módulos de carga de fotografías de expedientes y comprobantes bancarios)
  - Vistas con listados de alumnos y fotografías
- **Subcapacidades Relacionadas:** R01, R04, M03.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias:** [F28-T04], HTML5 Canvas API, File API.
- **Problema Detectado y Riesgos:**
  Al subir fotografías tomadas con teléfonos modernos para el expediente del alumno o comprobantes de transferencia bancaria, los archivos pueden pesar entre 4MB y 12MB. En conexiones móviles 3G/4G o en zonas con ancho de banda limitado, subir estos archivos satura la red, provoca timeouts en Apps Script y agota rápidamente las cuotas de almacenamiento en Google Drive.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Compresión en Cliente Antes de la Subida:*
     - Implementar función reutilizable `compressImageBeforeUpload(file, options)` utilizando HTML5 Canvas:
       - *Fotografías de Perfil / Carnet:* Redimensionar a máximo 800x800 píxeles, calidad JPEG/WebP 0.82 (reducción superior al 85% del peso original, < 250 KB).
       - *Comprobantes Bancarios y Documentos Escaneados:* Redimensionar a máximo 1600x1600 píxeles, calidad 0.85, aplicando filtros de nitidez para garantizar la absoluta legibilidad de montos, sellos, fechas y números de referencia bancaria.
       - *Protección de Integridad:* Prohibir la compresión destructiva en archivos PDF o documentos con firma digital o valor probatorio oficial.
     - Preservar la orientación correcta de la fotografía mediante la lectura de metadatos EXIF.
  2. *Generación Automática de Miniaturas (Thumbnails):*
     - Generar miniaturas ligeras (120x120 píxeles, < 25 KB) para vistas previas instantáneas en tablas y nóminas de alumnos.
  3. *Carga Diferida Estricta (`loading="lazy"`):*
     - Añadir atributo nativo `loading="lazy"` y `decoding="async"` en todas las etiquetas `<img>` de listados masivos.
     - Mostrar skeleton loader o placeholder neutro mientras la imagen se descarga.
  4. *Gestión de Conexiones Lentas y Resiliencia:*
     - Mostrar barra de progreso real durante la subida del archivo.
     - Permitir cancelar la subida en cualquier momento y reintentar si se interrumpe la conexión.
- **Criterios de Aceptación:**
  - [ ] Una fotografía de 6MB tomada desde un teléfono móvil se comprime en el cliente a menos de 300KB antes de transmitirse por red.
  - [ ] Los comprobantes bancarios comprimidos conservan nitidez y legibilidad total en referencias y cifras.
  - [ ] Las imágenes en tablas extensas no se descargan hasta que el usuario se desplaza cerca de ellas en pantalla.
  - [ ] Se comprueba una reducción mínima del 75% en el uso de ancho de banda en la carga de imágenes respecto a la línea base.
- **Estado:** [ ] Pendiente

---
---
### [TASK-429] [F28-T09] [P2] Optimización Avanzada de Tablas, Listados Masivos y Generación Eficiente de Reportes
- **Tipo:** Optimización Técnica y Escalabilidad.
- **Componentes Afectados:**
  - `js/ui-common.js` (componente reutilizable de tabla de datos y paginación)
  - `dashboards/` y vistas de gestión con grandes volúmenes de datos
  - Módulos de exportación (PDF, Excel, CSV)
- **Subcapacidades Relacionadas:** R01, R02, M03, M04.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias:** Componentes de tablas existentes, modal de reportes (`displayReportModal`), backend services.
- **Problema Detectado y Riesgos:**
  Al consultar matrículas institucionales completas, nóminas de miles de alumnos o historiales contables anuales, renderizar cientos de filas en el DOM bloquea el hilo principal de JavaScript en computadoras modestas o teléfonos móviles, generando congelamiento de interfaz (*UI freeze*) y desplazamientos toscos (*jank*).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Paginación Dinámica y Tamaño de Página Configurable:*
     - Paginación estandarizada con selector de registros por página: 10, 25, 50, 100 registros.
     - Mostrar indicador de estado claro: "Mostrando 1-25 de 480 registros".
     - Conservar la página activa y el estado de paginación al navegar a un detalle y regresar a la lista.
  2. *Filtrado y Búsqueda en Memoria / Servidor:*
     - Búsqueda en tiempo real con *debounce* (300ms) para evitar recalcular con cada pulsación de tecla.
     - Filtros combinados por grado, sección, estado y fecha.
     - Ordenamiento por columnas en orden ascendente y descendente con indicadores accesibles (`aria-sort`).
  3. *Modo Tarjetas Adaptable en Dispositivos Móviles:*
     - En pantallas con ancho menor a 768px, transformar automáticamente la visualización de tabla en un listado de tarjetas colapsables/expandibles con jerarquía clara de información, evitando el desplazamiento horizontal incómodo sin amputar datos relevantes.
  4. *Generación No Bloqueante de Reportes Extensos y Exportaciones:*
     - La exportación a CSV o PDF de listados extensos debe procesarse de manera asíncrona mediante Web Workers o fragmentación con `setTimeout`/`requestIdleCallback`, mostrando barra de progreso para no congelar la pantalla.
     - Validar que las exportaciones contengan la totalidad de los datos filtrados y mantengan encabezados institucionales, totales y formatos numéricos exactos.
- **Criterios de Aceptación:**
  - [ ] Las tablas con más de 1,000 registros cambian de página y filtran en menos de 100ms sin congelar la interfaz.
