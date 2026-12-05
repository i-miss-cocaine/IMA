# IMA — Norma de Desarrollo Ágil, Seguro y Continuo (NDASC)

**Versión:** 1.10  
**Vigencia:** 2026-12-05  
**Repositorio:** `i-miss-cocaine/IMA`  
**Rama exclusiva de trabajo:** `NG_beta_0.0.0.1_work`  
**Rama base:** `NG_beta_0.0.0.1` (solo lectura)

## 1. Autoridad normativa
Este archivo es la única fuente normativa operativa y de gobierno del proyecto. Las reglas de proceso que antes estaban repetidas en metodología, instrucciones, auditorías y anexos quedan subordinadas a este documento; no se mantienen reglamentos paralelos. Los anexos históricos de Auditoría/legacy son evidencia de procedencia, no documentos normativos operativos independientes. Si existe contradicción, prevalece esta versión 1.10.

## 2. Ciclo obligatorio de implementación por tarea
El orden es obligatorio y no puede invertirse ni omitirse:
1. **Entender la tarea:** leer la tarea completa en el Plan Maestro, sus requisitos técnicos y funcionales originales, criterios de aceptación, restricciones, dependencias y antecedentes necesarios. No trabajar desde un resumen que omita requisitos.
2. **Verificar el estado real:** confirmar rama autorizada, HEAD, cambios existentes, código, consumidores y pruebas relacionadas. Reutilizar evidencia vigente; no repetir trabajo ya correcto.
3. **Investigar referencias funcionales:** estudiar plataformas reales que resuelvan funciones equivalentes. Identificar cómo se comportan los flujos, estados, permisos, roles, datos, errores, notificaciones, reportes e integraciones; revisar documentación técnica oficial y opiniones de usuarios. La investigación orienta el comportamiento esperado, nunca autoriza copiar código, diseños protegidos, marcas ni datos privados.
4. **Auditoría integrada única:** comparar requisitos + investigación + código actual en una sola revisión focalizada. Identificar brechas comprobadas, riesgos, duplicidades, dependencias y criterios de aceptación. No abrir auditorías sucesivas del mismo alcance.
5. **Registrar hallazgos y plan en el Plan Maestro:** convertir cada hallazgo accionable en una acción concreta dentro de la tarea oficial correspondiente; registrar evidencia y mapear requisito → hallazgo → cambio → prueba. No dejar tareas ejecutables únicamente en documentos de auditoría ni crear un backlog paralelo.
6. **Implementar inmediatamente:** iniciar los cambios al terminar el plan. No esperar confirmaciones para decisiones técnicas ordinarias dentro del alcance autorizado. Completar todos los requisitos de la tarea y no detenerse después de documentar el diagnóstico.
7. **Verificar y corregir:** ejecutar pruebas locales pertinentes, contratos, sintaxis, concurrencia, seguridad, regresión y revisión de diff. Corregir fallos y repetir las pruebas afectadas.
8. **Cerrar solo con evidencia:** marcar la tarea como completada únicamente cuando todos los criterios técnicos aplicables estén satisfechos y las pruebas locales ejecutables pertinentes hayan pasado. Los escenarios que por naturaleza requieran despliegue real se mantienen como Pendiente beta y no se presentan como PASS.
9. **Checkpoint, commit y continuidad:** registrar evidencia, estado, commit y checkpoint; verificar el HEAD; comenzar automáticamente la siguiente tarea elegible en la misma iteración, sin esperar una nueva instrucción del usuario.

### 2.1 Investigación comparativa obligatoria por tarea
- La ficha de investigación forma parte de la tarea del Plan Maestro, no de un expediente aislado. Registrar fecha de consulta, producto/versión/mercado, URL, función comparada, comportamiento observado, detalle técnico documentado, límites/licencias, fortalezas, problemas reportados, respuesta del proveedor, sugerencias recurrentes y decisión aplicable a IMA.
- Priorizar documentación oficial, guías de administración, API, esquemas de datos, permisos/OAuth, límites, webhooks/eventos, importación/exportación, seguridad, auditoría y notas de versión.
- Contrastar con reseñas verificables y conversaciones de usuarios (por ejemplo Capterra, G2, foros oficiales y Reddit cuando exista discusión relevante). Distinguir opinión anecdótica de tendencia repetida; indicar muestra, fecha y sesgos. No presentar reseñas como prueba técnica.
- Para funciones académicas, considerar según pertinencia Google Classroom, Moodle, Canvas, Schoology/PowerSchool y otras plataformas de gestión estudiantil. Edmodo solo se usa como referencia histórica: su servicio gratuito B2C cerró en 2022.
- Para contabilidad, considerar QuickBooks Online, Xero, Zoho Books, Sage y otras soluciones comparables. Analizar, cuando corresponda, catálogo de cuentas, asientos, diarios, cuentas por cobrar/pagar, facturación, pagos, conciliación bancaria, impuestos, nómina, inventario, cierres, reportes, permisos, API y trazabilidad.
- No asumir que una función existe porque el marketing la mencione. Confirmar comportamiento y disponibilidad por plan, país, licencia o rol. Si no puede verificarse, marcarlo como no confirmado.
- La investigación no debe retrasar cambios independientes: realizar el muestreo suficiente para la tarea actual, registrar vacíos concretos y continuar la implementación.

### 2.2 Prohibición de auditorías repetitivas y prioridad de avance
- Una auditoría integrada por tarea es suficiente. Al cerrar investigación, auditoría y plan, la siguiente acción obligatoria es implementar.
- Solo se permite una revisión adicional, acotada a evidencia nueva, si aparece un riesgo material no identificado para seguridad, privacidad, integridad, autorización o regresión grave.
- Un fallo de prueba no autoriza otra auditoría general; se corrige la causa y se repiten las pruebas afectadas.
- La falta de acceso a un entorno se registra como BLOCKED/NOT RUN y no detiene trabajo independiente ejecutable.
- La prioridad es terminar tareas mediante cambios y pruebas; la documentación es soporte de la implementación, nunca su sustituto.
## 3. Preservación de requisitos
La auditoría, el plan, la optimización o la migración documental nunca pueden eliminar, omitir, simplificar ni debilitar requisitos técnicos, funcionales, seguridad, privacidad, integridad, compatibilidad, accesibilidad o aceptación. Si un requisito no está claro, se registra como pendiente; no se reemplaza por una suposición.

## 4. Sesión, seguridad proporcional y economía de llamadas
- Verificar identidad y autorización en el límite de la acción. Reutilizar el actor/contexto autenticado durante la misma operación.
- No revalidar sesión, identidad ni permiso en cada helper, subfunción o dentro del lock de una misma operación, salvo requisito técnico explícito y verificable.
- Mantener las comprobaciones necesarias para acciones distintas y los controles mínimos de autenticación, autorización, aislamiento institucional, privacidad e integridad.
- Reutilizar resultados y objetos de servicio; agrupar lecturas/escrituras compatibles y evitar consultas, aperturas y llamadas interservicio duplicadas.
- No introducir protocolos personalizados, rondas adicionales ni capas avanzadas sin amenaza concreta, obligación normativa o requisito verificable.

## 5. Límite documental obligatorio
Ningún archivo de documentación, tareas, auditoría o checkpoint puede superar **20,000 caracteres Unicode**, incluidos los archivos de `legacy`. **Excepción única:** este archivo Normas_Desarollo.md es el documento normativo unificado y puede superar 20,000 caracteres hasta un máximo de 60,000; ningún otro reglamento paralelo puede crearse. El conteo es por puntos de código Unicode, no por bytes. El objetivo de rollover es 16,000 caracteres.

Cuando un documento se aproxime al límite, detener el append y crear la siguiente parte numerada en un límite semántico. Al reemplazar un monolito, mantener su ruta original como índice compacto y trasladar el contenido anterior a `legacy` en partes de máximo 20,000 caracteres. No truncar, resumir ni cambiar estados de tareas por el mero traslado. Los índices deben enlazar todas las partes y conservar orden y trazabilidad.

La política detallada se encuentra en `Auditoría/POLITICA_TAMANO_DOCUMENTAL_Y_CHECKPOINTS.md` y forma parte de esta norma.

## 6. Política de checkpoints
Cada tarea o unidad funcional cerrada debe tener checkpoint antes de pasar a la siguiente. Debe incluir ID/fecha, repositorio/rama, HEAD de entrada y salida, tarea/alcance, auditoría, plan, archivos, pruebas con evidencia y estado PASS/FAIL/BLOCKED/NOT RUN, limitaciones beta/despliegue, commit funcional y siguiente tarea elegible.

Cada archivo de checkpoints debe permanecer en 20,000 caracteres o menos; crear una parte nueva antes del límite y actualizar el índice. El índice operativo mantiene los diez checkpoints más recientes; los anteriores se trasladan a histórico/legacy segmentados, sin borrar el historial Git ni perder contenido.

## 7. Rama y commits
Trabajar exclusivamente en `NG_beta_0.0.0.1_work`. La rama `NG_beta_0.0.0.1` es solo lectura. Cada unidad coherente debe terminar con revisión, pruebas, checkpoint y commit; nunca declarar una prueba ejecutada si no existe evidencia.

## 8. Estándares técnicos integrados y precedencia
Este archivo es la única norma y reglamento consolidado de IMA. Se integran a continuación los estándares institucionales de presentaciones y diseño de reactivos, conservando sus requisitos técnicos. Las reglas de proceso de estos estándares se interpretan conforme al ciclo NDASC: sus listas de control son criterios de calidad del producto, no autorización para repetir auditorías generales ni crear fases documentales paralelas.
Los antiguos anexos de Normas_Desarollo bajo Auditoría/legacy quedan exclusivamente como respaldo histórico de procedencia. No se consultan como fuentes normativas activas ni se modifican para crear reglamentos paralelos.

### 8.1 Migración de reglamentos y registros
- Consolidar en este archivo todas las reglas de proceso que sigan vigentes en documentos normativos, metodologías, instrucciones y auditorías.
- Los documentos especializados se clasifican como especificación técnica/funcional, no como reglamento independiente.
- Antes de retirar archivos de auditoría, trasladar al Plan Maestro todas las tareas abiertas, hallazgos accionables, dependencias y criterios que no estén ya allí; reconciliar IDs y duplicados; preservar evidencia útil y verificar que ningún requisito se pierda.
- La eliminación de artefactos se ejecuta después de la migración y verificación, en commits acotados. No borrar historia Git ni evidencia única que no haya sido incorporada o referenciada.


---

# ANEXO NORMATIVO A — ESTÁNDARES DE PRESENTACIONES INSTITUCIONALES

**Procedencia:** Normas_Presentaciones.md, versión V2, contenido incorporado íntegramente el 2026-12-05. Se conserva el texto fuente sin corregir inconsistencias internas; las discrepancias se registran como tareas de reconciliación del Plan Maestro y no se resuelven por suposición.

# Normas de Estandarización de Presentaciones IMA (V2)

## Propósito
Este documento define las reglas técnicas, visuales, pedagógicas y de compatibilidad obligatorias para todas las presentaciones HTML del ecosistema educativo IMA. 

Ninguna presentación será válida si no cumple el 100% de estas normas. Es de carácter **obligatorio** tomar el archivo de la presentación aprobada para plantilla. (`Imperativos_Procedurales.html`) debe de ser la **plantilla base** de desarrollo para clonar su estructura de scripts, maquetación y estilos CSS subyacentes. NO EL CONTENIDO ACADEMICO.

---

# 1. Estructura Académica Obligatoria (14 diapositivas exactas)

Toda presentación que se construya a partir de la plantilla debe contener **EXACTAMENTE 16 diapositivas** indexadas de forma nativa (visualizadas como `1 / 16` hasta `16 / 16`).

No se permite:
- Menos de 16 diapositivas.
- Más de 16 diapositivas.
- Reordenamiento o alteración de la secuencia pedagógica establecida.

---

## Diapositiva 1 — Portada Institucional y del Curso 
Elementos obligatorios configurados en el contenedor central la plantilla base ("Imperativos_Procedurales.html") ya contiene esta estructura, solo modificar el nombre del tema y la fecha, verificar el parcial es el correcto y la asignatura:
La presentacion tomada como plantilla debe de contener lo siguiente:
- Logo institucional centrado con tamaño responsivo (`width: 250px;` en escritorio / `width: 100px;` en móviles con margen inferior adaptativo).
- Título principal del tema estructurado con la etiqueta `<h2>`.
- Bloque de metadatos académicos en un contenedor de texto de tamaño grande (`text-lg`) y color gris (`text-gray-500`) que especifique de forma estricta:
  - Asignatura y Unidad correspondiente.
  - Grado, Carrera de Bachillerato Técnico Profesional y Sección.
  - Nombre completo del docente antecedido por su título académico.
  - Fecha exacta de la sesión en formato natural.

---

## Diapositivas 2 a 12 — Desarrollo del Contenido Temático y Práctico
Algunas presentaciones mostraran dos temas, en ese caso las 11 diapositivas deberan dividirse de manera segun la cantidad de contenido de los temas, si es un tema mas extenso necesitara mas diapositivas. las secciones deben ir antes del Quiz.
Secuencia dedicada a la exposición progresiva de conceptos teóricos y aplicaciones:
- **Títulos de Diapositiva:** Deben maquetarse utilizando la etiqueta `<h3>` para preservar la jerarquía visual de la proyección.
- **Cajas de Concepto Clave (`.concept-box`):** Todo concepto central, definición modular o diferenciación de arquitecturas debe encapsularse en bloques de diseño con alineación a la izquierda, fondo sutil (`#f9fafb`) y un borde lateral izquierdo sólido de 8px (grosor adaptable a 4px en móviles). Los colores de borde pueden variar de acuerdo con el contexto pedagógico (azul estándar, azul claro, amarillo de advertencia, verde de éxito o gris neutro).
- **Listas y Elementos Secuenciales:** Se prohíbe el uso de párrafos extensos y saturados sin separación. Las series de pasos lógicos o las descripciones de arquitecturas físicas de hardware/software deben organizarse en listas ordenadas (`<ol>`) o desordenadas (`<ul>`) con tipografía espaciada y legible.
- **Diapositiva 12 (Ejercicio Guiado de ejemplo):** Esta diapositiva se destina al planteamiento de un problema técnico o cotidiano, desglosando una guía ordenada paso a paso para la resolución del mismo, el ejercicio debe ser basico y no ser repedito por algun ejemplo anterior de la presentacion o de otro tema anterior o posterior de la misma asignatura

---

## Diapositiva 13 — Actividad Práctica y Asignación
Sección de aplicación individual autónoma titulada obligatoriamente como **"Actividad en clase"**. Debe contener de forma explícita:
- Las instrucciones detalladas de la actividad técnica a realizar por el alumno.
- El objetivo conceptual de la tarea (vincular el procesamiento matemático, uso de memoria o lógica imperativa estudiada).
- Nota aclaratoria o recordatorio en formato itálico y fuente reducida sobre los criterios específicos de la arquitectura que se evaluará en los apuntes del cuaderno o su trabajo en la computadora segun la clase, para su posterior revisión en la clase práctica.
- la actividad guiada debe ser ejercicio debe ser basico y no ser repedito por algun ejercicio o ejemplo de ejercicio anterior de la presentacion o de otro tema anterior o posterior de la misma asignatura

---

## Diapositivas 15 — Cuestionario Automatizados de Evaluación
Bloque interactivo controlado dinámicamente por la matriz de datos de la aplicación (`quizData`),debe de contener las 10 preguntas en la misma diapositiva:
- **Diapositiva 15:** Cuestionario de Evaluación (Preguntas 1 a 10).

Reglas críticas de los cuestionarios:
- El examen consta de **10 preguntas de opción múltiple en total**, distribuidas exactamente a razón de **10 preguntas por diapositiva**.
- Cada pregunta contará con cuatro opciones en forma de botones dinámicos (`.quiz-option`). Solo una opción será matemáticamente correcta.
- Las opciones incorrectas deben operar como distractores académicos plausibles basados fielmente en los textos técnicos estudiados; quedan prohibidas las respuestas de descarte obvio.
- Al interactuar con las opciones, el script bloqueará los botones y renderizará una respuesta visual inmediata cambiando los estilos del botón presionado (Verde `#d1fae5` para aciertos / Rojo `#fee2e2` para fallos) junto con un mensaje explícito de retroalimentación en la parte inferior antes de avanzar automáticamente tras 2 segundos al siguiente reactivo.

---

## Diapositiva 16 — Cierre Institucional de la Presentación
Diapositiva final titulada obligatoriamente **"¡Fin del Tema!"**. Debe incluir de forma indispensable:
- Un bloque conceptual destacado (`.concept-box`) con borde azul que invite a un espacio de preguntas abiertas sobre el enfoque estudiado.
- Instrucciones finales para que los estudiantes preparen sus apuntes, libretas y ejercicios prácticos de cara a las revisiones del taller presencial.

---

# Restricciones de Contenido e Integridad Académica

* **Fuentes Autorizadas:** Únicamente se permite extraer información teórica y técnica de los PDFs oficiales proporcionados en la carpeta de la asignatura correspondiente.
* **Análisis de Planes de Clase:** Es obligatorio identificar el tema correspondiente a la fecha exacta mediante el Plan de Clases oficial del instituto.
* **Coherencia Temporal:** Revisar el tema anterior y el posterior para evitar saltos lógicos o repeticiones innecesarias.
* **Temas Secundarios:** Solo se permite complementar información externa (como ejercicios de PSeInt, sintaxis complementaria o estructuras de control) si están explícitamente mencionados en el plan de clases.
* **Metadatos de Preguntas (CRÍTICO):** Toda pregunta inyectada en el código debe incluir de manera obligatoria un objeto estructurado con las claves exactas: `{ question, options, answer, tema, asignatura, grado, nivel }`. Queda estrictamente **PROHIBIDO** el uso de la palabra `"General"` como comodín en el campo de tema, así como las clasificaciones automáticas por palabras clave o inferencias no académicas. La clasificación se realiza exclusivamente desde el origen de la presentación.

---

# 2. Diseño e Identidad Visual Institucional

## Tipografía Obligatoria (Proyectable y Legible)
Las fuentes se importan desde Google Fonts y se configuran bajo las siguientes reglas de estilo y tamaños responsivos:
- **Títulos de Portada (`<h2>`):** Fuente **Poppins** (peso 800), con un tamaño de visualización proyectable de **3rem** en escritorio y **1.75rem** en dispositivos móviles. Color azul institucional (`#0d6efd`).
- **Títulos de Contenido (`<h3>`):** Fuente **Poppins** (peso 700), con un tamaño de **2.25rem** en escritorio y **1.4rem** en móviles. Color gris oscuro neutro (`#1f2937`) para garantizar un alto contraste.
- **Cuerpo de Texto y Listas (`p`, `li`, `.quiz-option`):** Fuente **Inter** (peso 400/600), con un tamaño de **1.5rem** con interlineado de `1.6` en pantallas de escritorio, adaptándose automáticamente a **1rem** con interlineado de `1.4` en pantallas móviles. El color del texto base debe ser `#4b5563` o `#1f2937`.
- **Bloques de Código y Consolas:** Fuente **Console / monospace** (estilo PSeInt o Code Studio). Se debe mantener una indentación estricta, usar tipografía limpia y no aplicar estilos decorativos distractores.

## Paleta de Colores Institucional
El entorno visual se limita de manera estricta a los siguientes colores base:
- **Azul Principal (`#0d6efd` / `#0b5ed7`):** Utilizado para títulos de portada, bordes de enfoque y botones de navegación activa.
- **Gris de Fondo y Contornos (`#f3f4f6` / `#e5e7eb` / `#9ca3af`):** Empleado en la estructura del canvas de fondo, bordes de opciones de cuestionarios y contadores de navegación.
- **Blanco Puro (`#ffffff`):** Color exclusivo del contenedor central de las diapositivas (`#presentation-container`) para asegurar la máxima nitidez ante proyectores escolares.

---

# 3. Encabezado y Pie de Página Global

La presentación debe integrar los elementos globales de identidad de la plataforma educativa de forma idéntica a la página principal (`index.html`):
- **Encabezado (`<header id="page-header">`):** Fondo blanco con una sombra ligera (`shadow-sm`), alineación flexible que ubica a la izquierda el logo de la institución (`style="width: 150px; height: auto;"` en escritorio / `width: 100px;` en móviles) junto al título de la asignatura; y a la derecha un enlace para "Volver al Inicio" apuntando a `../../index.html`.
- **Pie de Página (`<footer id="page-footer">`):** Bloque de fondo gris oscuro (`bg-gray-900`) y texto blanco centrado que muestra de forma obligatoria la imagen de la bandera de Honduras (`width="60"`) alineada horizontalmente junto al texto de derechos reservados del Instituto María Auxiliadora - Área de Informática.

---

# 4. Sistema de Navegación Global Multidispositivo

El script debe interceptar y procesar las interacciones de los usuarios en entornos de escritorio y móviles bajo las siguientes reglas:

## Dispositivos de Escritorio (Teclado y Ratón)
- **Flecha Derecha o Barra Espaciadora:** Avanzar inmediatamente a la siguiente diapositiva. Para la barra espaciadora, se debe prevenir el comportamiento por defecto del navegador (`e.preventDefault()`).
- **Flecha Izquierda:** Retroceder a la diapositiva anterior.
- **Clic de Ratón Continuo:** Un clic simple en cualquier región libre del contenedor (`#presentation-container`) provocará el avance a la siguiente diapositiva, excepto cuando se interactúe con funciones como el doble clic en la portada de la presentacion para activar el modo pantalla completa o elementos interactivos como  hipervínculos, cajas de texto (`.concept-box`) o botones de cuestionarios (`.quiz-option`).
- **Botones Manuales de Control:** Un contenedor de botones inferior (`#controls-wrapper`) proporciona controles gráficos de *"Anterior"* y *"Siguiente"*. El botón anterior se deshabilita automáticamente en la diapositiva 1, y el botón siguiente hace lo propio al alcanzar la diapositiva 14, en modo panatalla completa deben de ocultarse permitiendo la navegacion con el teclado, gestor y clics, 

## Dispositivos Móviles (Gestos Táctiles y Zonas de Toque)
- **Zonas de Toque Simples:** Al registrarse un toque en una pantalla móvil ($\le$ 768px), el script evaluará la coordenada horizontal del impacto en relación con el ancho total del contenedor. Si el toque ocurre dentro del primer **30% de la pantalla (lado izquierdo)**, la presentación retrocederá. Si ocurre en el **70% restante (lado derecho)**, la presentación avanzará.
- **Gestos de Desplazamiento (Swipe):** El sistema registrará los vectores de movimiento en los ejes $X$ e $Y$. Si el desplazamiento horizontal es predominante y la distancia del deslizamiento supera un umbral estricto de **50 píxeles**, se ejecutará la navegación:
  - **Swipe de derecha a izquierda (Desplazamiento a la izquierda):** Avanzar diapositiva.
  - **Swipe de izquierda a derecha (Desplazamiento a la derecha):** Retroceder diapositiva.

---

# 5. Modo de Pantalla Completa y Control de Zoom Híbrido

## Activación y Comportamiento Base
El modo de pantalla completa nativo se dispara al registrarse un **doble clic** o un **doble toque** continuado sobre cualquier área libre de la portada en la presentación (utilizando la API `requestFullscreen()`).

Al conmutarse el estado de pantalla completa, la interfaz ejecutará las siguientes transformaciones de estado visual mediante la adición de la clase CSS `.hide-element`:
- Ocultar por completo el encabezado institucional (`#page-header`).
- Ocultar por completo el pie de página global (`#page-footer`).
- Ocultar por completo el wrapper de los botones de navegación manual (`#controls-wrapper`).
- Mantener activo el contador de diapositivas (`#slide-counter`), la navegación por teclado y los gestos táctiles.

## Resiliencia y Control del Zoom del Navegador (CRÍTICO)
Debido a que los niveles de zoom del navegador pueden alterarse de forma manual durante una proyección o clase en vivo, el sistema de auditoría de métricas visuales del script (`checkFullscreenMetrics`) está obligado a validar el estado de la interfaz de forma híbrida:

> ### Regla de Control de Redimensión por Zoom:
> La función encargada de vigilar los cambios de escala y dimensiones de la pantalla (`window.addEventListener('resize')`) debe programarse con un retraso de ejecución asíncrono (*debouncing* de 100ms) para recalcular las métricas del visor. 
> 
> Si el script detecta que la ventana del navegador ha alcanzado las dimensiones máximas del monitor producto de una maximización forzada, un cambio de escala o la activación del modo de presentación (evaluando si la altura de la ventana es mayor o igual a la altura física de la pantalla menos un umbral de tolerancia: `window.innerHeight >= (screen.height - 15)`), se forzará la **auto-ocultación absoluta** del encabezado y el pie de página. 
> 
> Esta función tiene como propósito **impedir bajo cualquier circunstancia que el encabezado y el pie de página vuelvan a renderizarse o a desbordarse en la pantalla como consecuencia de aplicar zoom** mientras la presentación se encuentra en modo fullscreen, manteniendo la interfaz limpia y libre de elementos distractores.

---

# 6. Gestión de Componentes Gráficos y Visuales

- **Imágenes Externas:** Toda imagen incorporada en las diapositivas (`<img>`) debe contar con el atributo alternativo (`alt`) obligatorio por motivos de accesibilidad y validación. Deben configurarse con propiedades fluidas para garantizar que sean completamente responsivas y no desborden los límites físicos de la diapositiva.
- **Iconografía Contextual:** En caso de no contar con imágenes externas para un bloque conceptual, se deberá utilizar iconografía vectorial que corresponda directamente al contexto temático de la asignatura.
- **Gráficos y Diagramas Nativos (HTML/CSS/JS):** Si no se dispone de recursos de imágenes externas para ilustrar conceptos complejos o de reforzar el contenido pedagógico, es obligatorio **generar los elementos visuales de forma nativa**. Esto implica construir gráficos, diagramas de flujo, esquemas de memoria y figuras utilizando código estructurado (contenedores HTML, utilidades de Tailwind CSS y lógica en JavaScript) incrustado directamente dentro del cuerpo de las diapositivas de la presentación, priorizando el renderizado limpio sobre los recursos externos.

---

# 7. Protocolo de Auditoría Técnica Obligatoria

Ninguna presentación de la asignatura de informática será empaquetada ni dada por aprobada en el portal IMA si no supera de forma exitosa los siguientes puntos de control de calidad en el entorno local antes de su despliegue:
1. **Validación Numérica Estricta:** Comprobar que el contador registre exactamente 14 diapositivas en total y que la navegación secuencial no salte ningún índice.
2. **Auditoría de Navegación Multidispositivo:** Verificar que los eventos de teclado (Flechas/Espacio), clics zonales en escritorio, toques y gestos de deslizamiento (*swipe*) en móviles funcionen de manera fluida y sin bloqueos de interfaz.
3. **Control de Cuestionarios:** Validar que los dos bloques de preguntas inyecten los textos de forma correcta, que evalúen la lógica de acierto/error según las hojas de respuestas del PDF y que realicen la transición automática de diapositivas al cumplir el ciclo de 5 preguntas.
4. **Prueba de Resistencia de Pantalla Completa y Zoom:** Activar el modo fullscreen por doble clic, modificar repetidamente el zoom del navegador (escalar a 110%, 125%, 150% y viceversa) y certificar que el encabezado y el pie de página permanezcan completamente ocultos sin corromper la alineación vertical centrada de los contenidos académicos.


---

# ANEXO NORMATIVO B — ESTÁNDARES PSICOMÉTRICOS Y DISEÑO DE REACTIVOS

**Procedencia:** js/Banco_Preguntas/legacy/NORMAS_Y_DISENO_REACTIVOS/Parte_01.md + Parte_02.md, concatenados en orden y sin separadores añadidos. Contenido incorporado íntegramente el 2026-12-05. Las inspecciones por reactivo y criterios psicométricos son controles de calidad del contenido, no auditorías generales repetitivas del desarrollo.

--------------------------------------------------NO AGREGAR MODIFICAR O ELIMAR TEXTO ANTES Y DESPUÉS DE ESTA LINEA---------------------------------
# Manual de Estándares Psicométricos y Especificación Técnica de Reactivos (QuizPro v6.1)

Este documento define de manera estricta los principios pedagógicos, restricciones geométricas de longitud, simetría semántica y estructuras sintácticas de objetos lógicos que deben cumplir todos los archivos distribuidos `.json` dentro del ecosistema de evaluación local de QuizPro. 

Su aplicación es obligatoria para neutralizar la vulneración de las métricas avanzadas (Índice de Confianza de Respuesta [ICR] e Índice de Adivinación) causada por el descarte visual o la asimetría de los distractores.

---

## 1. PROPÓSITO NORMATIVO

Este documento establece los principios pedagógicos, psicométricos y de diseño cognitivo obligatorios para la construcción de reactivos dentro del ecosistema QuizPro.

Su objetivo es garantizar que las respuestas obtenidas reflejen conocimiento real, comprensión conceptual y capacidad de aplicación, evitando que el estudiante obtenga resultados positivos mediante:
* Adivinación aleatoria.
* Descarte visual.
* Identificación de patrones de redacción.
* Reconocimiento de palabras clave.
* Diferencias de longitud.
* Distractores absurdos o fuera de contexto.

El cumplimiento de estas normas es obligatorio para preservar la validez de:
* Índice de Confianza de Respuesta (ICR).
* Índice de Adivinación (IA).
* Nivel de Dominio.
* Analítica de Aprendizaje.
* Recomendaciones Adaptativas.
* Evaluación de Competencias.

---

## 2. PRINCIPIO DE EVALUACIÓN DEL APRENDIZAJE

Todo reactivo debe evaluar conocimiento, comprensión o aplicación. Queda prohibida la construcción de preguntas cuya respuesta pueda deducirse únicamente por:
* Patrones visuales.
* Diferencias gramaticales.
* Longitud de las opciones.
* Uso de palabras técnicas exclusivas.
* Eliminación obvia de distractores absurdos.

Un estudiante debe responder correctamente porque comprende el contenido y no porque detectó una pista involuntaria.

---

## 3. REGLA DE ORO DE LONGITUD Y SIMETRÍA VISUAL

### Restricciones Obligatorias

#### Simetría de caracteres
La diferencia en la longitud total de caracteres entre la opción más larga y la más corta dentro de un mismo reactivo no debe superar el **15%**. Esto neutraliza el sesgo de "extensión equivalente a veracidad".

#### Simetría semántica
Todas las opciones deben presentar un nivel de detalle equivalente.
* **Incorrecto:** * Opción A: Definición técnica completa y detallada con ejemplos contextuales.
  * Opción B: Frase breve.
  * Opción C: Palabra aislada.
  * Opción D: Oración incompleta.
* **Correcto:** Todas las opciones poseen una profundidad conceptual homogénea.

#### Simetría gramatical
Se debe mantener estricta consistencia en la morfología de las respuestas:
* Si la respuesta correcta inicia con un **sustantivo**, todos los distractores deben iniciar con un sustantivo.
* Si la respuesta correcta inicia con un **verbo en infinitivo**, todos los distractores deben iniciar con un verbo en infinitivo.
* Si la respuesta correcta describe una **definición**, todas las opciones deben estructurarse de la misma forma.

---

## 4. PROHIBICIÓN DE PALABRAS CLAVE EXCLUSIVAS

Queda estrictamente prohibido que la respuesta correcta sea la única en incorporar terminología técnica avanzada, acrónimos especializados o nombres de algoritmos presentes literalmente en las guías de estudio, mientras los distractores utilizan lenguaje coloquial.

* **Ejemplo Incorrecto (Evaluación de Encapsulamiento):**
  * A) Ocultar datos mediante modificadores de acceso de tipo private. *(Pista obvia)*
  * B) Crear variables dentro del programa.
  * C) Ejecutar ciclos repetitivos.
  * D) Mostrar mensajes en la consola.
* **Modificación Obligatoria:** Todas las opciones del reactivo deben poseer una complejidad léxica e informática similar para forzar la discriminación conceptual.

---

## 5. REGLA DE CONTEXTUALIZACIÓN HOMOGÉNEA

### Distractores dentro del mismo dominio
Todos los distractores utilizados en una pregunta deben pertenecer estrictamente a la **misma asignatura, al mismo tema y al mismo nivel de abstracción tecnológica**.

* **Prohibido:** En un reactivo de Programación Orientada a Objetos, introducir distractores cruzados que hagan referencia a hardware (impresoras, memorias RAM) o suites de Ofimática para rellenar los índices del array.
* **Permitido:** Si el tema del reactivo es *Relaciones entre Objetos*, todos los distractores deben ser componentes legítimos del mismo dominio: Herencia, Asociación, Composición, Encapsulamiento, Polimorfismo o Instanciación.

---

## 6. CRITERIO DE CONFUSIÓN TÉCNICA (ERRORES PLAUSIBLES)

Los distractores no deben ser opciones disparatadas; deben representar concepciones erróneas comunes o interpretaciones parciales del estudiante. Si un distractor es absurdo, se invalida el peso psicométrico del reactivo.

### Escala de Complejidad por Niveles Académicos

* **Nivel Básico:** Distractores conceptualmente relacionados con el área general pero con diferencias operacionales claras.
* **Nivel Intermedio:** Distractores conceptualmente cercanos que exigen al estudiante comprender la implementación práctica del elemento.
* **Nivel Avanzado:** Distractores pertenecientes al mismo marco conceptual específico, diseñados para evaluar la capacidad de diferenciar términos que se confunden frecuentemente entre sí (ej. *Asociación* frente a *Agregación*).

---

## 7. PROHIBICIÓN DE PATRONES DE POSICIÓN

La respuesta correcta no debe concentrarse de forma sistemática en un índice específico del array de opciones. La distribución estadística en la base de datos debe aproximarse a:
* **Opción A:** 25% | **Opción B:** 25% | **Opción C:** 25% | **Opción D:** 25%
* **Margen de tolerancia máximo admitido:** ±5% de desviación global.

---

## 8. PROHIBICIÓN DE ABSOLUTOS COMO PISTAS

Salvo que la definición del estándar de ingeniería lo exija textualmente, queda prohibido el uso de determinantes absolutos en las opciones de respuesta, tales como:
* `Siempre`, `Nunca`, `Todos`, `Ninguno`, `Únicamente`, `Exclusivamente`.

Estadísticamente, los estudiantes identifican estas palabras como indicadores directos de opciones falsas por simple intuición gramatical.

---

## 9. PROHIBICIÓN DE OPCIONES EVIDENTEMENTE DIFERENTES

Ninguna opción dentro del payload debe resaltar frente a las demás por alteraciones intencionadas o descuidadas en su formato: uso asimétrico de mayúsculas, inclusión aislada de símbolos especiales, números o términos extremadamente avanzados. Visualmente, las cuatro opciones deben ofrecer la misma plausibilidad de elección.

---

## 10. REGLA DE UNA SOLA RESPUESTA CORRECTA

Debe existir única y exclusivamente una respuesta objetivamente correcta y verificable para el enunciado planteado. Las opciones incorrectas (distractores) deben ser técnicamente válidas y coherentes dentro de la informática, pero claramente erróneas o insuficientes para responder a la necesidad específica del enunciado.

---

## 11. REGLA DE EVALUACIÓN DEL DESEMPEÑO (VALIDEZ DE LA ANALÍTICA)

Las preguntas deben diseñarse estructuralmente para que las métricas lógicas de QuizPro puedan aislar y categorizar el estado cognitivo del alumno:
* **Conocimiento sólido:** Selección rápida de la opción simétrica correcta.
* **Conocimiento parcial:** Dudas y oscilación entre distractores plausibles del mismo dominio.
* **Adivinación:** Patrón de respuesta que altera negativamente el Índice de Adivinación al fallar reactivos con simetría homogénea.

Un reactivo que viole la simetría distorsiona los tiempos de respuesta físicos y altera el ICR, destruyendo la fiabilidad de las recomendaciones adaptativas del tablero docente.

---

## 12. RESTRICCIONES DE INTEGRIDAD TÉCNICA Y ANTICORRUPCIÓN DE DATOS

Para preservar la calidad del banco y el respeto al nivel académico de la institución, se establecen tres prohibiciones tecnológicas absolutas sobre los archivos fuentes:

### A. Prohibición de Marcadores de Posición (*Zero Placeholder Policy*)
Queda estrictamente prohibido el uso de cadenas de texto genéricas, vacías o de prueba automatizada para rellenar los índices de preguntas u opciones (ej. *"Pregunta de validación técnica avanzada 49"*, *"Opción Correcta"*, *"Distractor 1"*, o *"Nulo"*). 
* Todo reactivo guardado en el JSON local debe contener un enunciado científico real, coherente con la currícula, e incorporar distractores técnicos auténticos y funcionales. El uso de *placeholders* se considerará una falta grave a la integridad del sistema.

### B. Prohibición Absoluta de Scripts de Automatización de Datos
Está prohibido el uso de scripts, utilidades de conversión automática de archivos (*bulk-parsers*) o algoritmos de inteligencia artificial que realicen cargas masivas sin supervisión humana. 
* El traspaso de reactivos exige una auditoría obligatoria individual, línea por línea. Sin inspección visual humana, es imposible certificar el cumplimiento semántico, corregir ambigüedades o validar el contexto pedagógico exacto del reactivo.

### C. Erradicación de Respuestas Acopladas (*Anti-Hardcoding Rule*)
Se prohíbe el uso de la estructura del formato heredado (*legacy*) donde la respuesta correcta se deducía a través del índice posicional rígido del array. 
* El sistema actual exige la sanitización absoluta del campo `respuesta_correcta_literal`. El valor de este string debe corresponder con exactitud matemática a una de las opciones listadas en el objeto, permitiendo que el motor frontend baraje (*shuffle*) dinámicamente las opciones sin corromper la validación del intento del alumno.

---

## 13. ESPECIFICACIÓN SINTÁCTICA Y COMPOSICIÓN DE OBJETOS (.json)

Todos los reactivos deben estructurarse de forma estricta según el tipo de pregunta, inyectando las etiquetas HTML de formato permitidas y respetando la homogeneidad geométrica de las opciones.

### A. Tipo: Funcionalidad (`funcionalidad`)
Evaluación avanzada de conceptos cruzados homogéneos con restricción de longitud ($< 15\%$ de varianza en caracteres).

```json
{
  "id": "Q-12-POO-AV-001",
  "grado": "Duodecimo",
  "asignatura": "Programacion_Orientada_a_Objetos",
  "tema": "Relaciones entre Objetos",
  "tipo_pregunta": "funcionalidad",
  "enunciado": "¿Qué representa la asociación en la programación orientada a objetos?",
  "opciones": [
    "Una relación donde un objeto puede interactuar o utilizar otro objeto.",
    "Una técnica para heredar atributos y métodos de otra clase externa.",
    "Un mecanismo para ocultar datos lógicos mediante encapsulamiento.",
    "Un proceso para crear múltiples objetos a partir de una misma clase."
  ],
  "respuesta_correcta_literal": "Una relación donde un objeto puede interactuar o utilizar otro objeto."
}

```
### B. Tipo: Completación (completacion)
Inyección segura de componentes de código empleando la etiqueta <code> para aislar la sintaxis real.
```json
{
  "id": "Q-12-PRG2-BAS-015",
  "grado": "Duodecimo",
  "asignatura": "Programacion_2",
  "tema": "Sintaxis",
  "tipo_pregunta": "completacion",
  "enunciado": "En lenguajes estructurados de la familia C, el operador empleado para realizar el incremento compacto en una unidad de una variable numérica se codifica como <code>________</code>.",
  "opciones_visibles": ["++", "+=", "==", "&&"],
  "respuesta_correcta_literal": "++"
}

```
### C. Tipo: Verdadero o Falso (verdadero_falso)
Estructura binaria simétrica para la validación de postulados de arquitectura de sistemas.
```json
{
  "id": "Q-10-INF-INT-022",
  "grado": "Decimo",
  "asignatura": "Informatica",
  "tema": "Hardware",
  "tipo_pregunta": "verdadero_falso",
  "enunciado": "La memoria volatil de acceso aleatorio (RAM) conserva los datos de ejecucion y las instrucciones del sistema operativo de forma permanente tras interrumpirse el flujo electrico.",
  "opciones": ["Verdadero", "Falso"],
  "respuesta_correcta_literal": "Falso"
}

```
## 14. MAPA CURRICULAR Y DISTRIBUCIÓN DE TEMAS OBLIGATORIOS
### 10.° GRADO — Asignatura: Informática
 * **Nivel Básico:** Historia y evolución de la computación; arquitectura básica del ordenador (Hardware y Software); clasificación y funciones de periféricos (Entrada, Salida y Almacenamiento).
 * **Nivel Intermedio:** Fundamentos de Internet, redes de datos y protocolos; introducción al Internet de las Cosas (IoT); operación de hardware de interfaz humana; unidades de memoria volátil y no volátil (RAM, ROM, HDD, SSD); componentes internos (CPU, Placa Base, Tarjeta de Red).
 * **Nivel Avanzado:** Taxonomía del Software (Sistema, Aplicación, Programación); Seguridad Informática (Tipos de malware, software antivirus y protección); Sistemas Operativos (Windows, Linux, macOS, Android).
### 11.° GRADO — Asignatura: Informática Aplicada
 * **Nivel Básico:** Arqueología tecnológica (Tubos al vacío, transistores, circuitos integrados); evolución de medios de almacenamiento magnéticos y ópticos; cronología y evolución de Sistemas Operativos; orígenes de Internet (ARPANET a la WWW).
 * **Nivel Intermedio:** Sistemas de numeración (Binario, Hexadecimal y conversión); codificación ASCII; entornos de Interfaz Gráfica de Usuario (GUI) y operaciones del sistema de archivos; formatos multimedia y de documentos; gestión de entornos (instalación y desinstalación); higiene digital y descarga segura.
 * **Nivel Avanzado:** Entornos de Interfaz de Línea de Comandos (CLI); sintaxis de comandos de administración de directorios; automatización mediante scripts por lotes (.bat); configuración de firmware (BIOS/UEFI); procesos de mantenimiento (formateo lógico, bootloaders e instalación limpia).
### 11.° GRADO — Asignatura: Ofimática
 * **Nivel Básico:** Fundamentos de la automatización de oficinas; ergonomía y técnicas de mecanografía; métodos abreviados de teclado globales; procesadores de texto (interfaz, formato y persistencia); hojas de cálculo básicas (celdas, filas, columnas y fórmulas aritméticas); editores de presentaciones.
 * **Nivel Intermedio:** Maquetación avanzada en procesadores de texto (tablas de contenido, encabezados, marcas de agua); análisis profundo en hojas de cálculo (tablas dinámicas, funciones lógicas/matemáticas complejas, formato condicional).
 * **Avanzado:** Modelado de datos relacionales (*Power Pivot*); establecimiento de cardinalidad y relaciones lógicas entre tablas; automatización mediante Macros (grabación, edición y depuración de instrucciones estructuradas).
### 11.° GRADO — Asignatura: Programación
 * **Nivel Básico:** Fundamentos del desarrollo de software e historia de la programación (Alan Turing y bases teóricas); diseño de instrucciones (algoritmos y lógica); álgebra de Boole y evaluación de expresiones lógicas/aritméticas; técnicas de representación (diagramas de flujo, lenguaje natural); clasificación de lenguajes por nivel de abstracción.
 * **Nivel Intermedio:** Representación mediante Pseudocódigo; gestión de estados (declaración de variables, tipos de datos, entrada/salida); sintaxis y palabras reservadas; estructuras de control de flujo (condicionales y bucles); paradigmas de programación; fundamentos de persistencia (modelos relacionales básicos).
 * **Nivel Avanzado:** Estructuras de datos lineales homogéneas (vectores y matrices); modularización (funciones, subrutinas y paso de parámetros); sistemas empotrados o embebidos; análisis comparativo de sintaxis de alto nivel; transición al paradigma orientado a objetos.
### 11.° GRADO — Asignatura: Análisis y Diseño de Sistemas
 * **Nivel Básico:** Fundamentos de los Sistemas de Información y ciclo de vida del software (SDLC); ingeniería de requerimientos (funcionales y no funcionales); modelado de negocios (DFD contextual y descomposición).
 * **Nivel Intermedio:** Análisis estructurado y orientado a objetos (UML); construcción de diagramas estáticos y dinámicos (casos de uso, actividades); diseño de interfaces de usuario (UI/UX) y prototipado de baja fidelidad (*wireframes*).
 * **Nivel Avanzado:** Diseño de arquitectura de software (capas, cliente-servidor); diseño de datos detallado (transformación al modelo lógico y reglas de normalización: 1FN, 2FN, 3FN); estrategias de validación (pruebas de caja blanca/negra, unitarias, integración) y metodologías de despliegue.
### 12.° GRADO — Asignatura: Diseño Web
 * **Nivel Básico:** Arquitectura frontend cliente-servidor y ciclo HTTP/HTTPS; semántica estructural con HTML5 y validación de marcado; estilos de presentación con CSS3, cascada, herencia y el modelo de caja.
 * **Nivel Intermedio:** Diseño web adaptable (Media Queries, Flexbox, CSS Grid); interactividad nativa mediante JavaScript y manipulación estructurada de eventos del DOM; optimización de recursos web (WebP, SVG, compresión y rendimiento).
 * **Nivel Avanzado:** Despliegue y control de versiones (Git, flujos de desarrollo y alojamiento estático en GitHub Pages); programación asíncrona y consumo de APIs (fetch y flujos JSON); arquitectura PWA (Service Workers, manifiestos y ejecución offline).
### 12.° GRADO — Asignatura: Programación II
 * **Nivel Básico:** Transición de entornos lógicos a código real; sintaxis estricta de lenguajes compilados de la familia C (C, C++ o C#); configuración e interfaz de IDEs escolares (Dev-C++, Code::Blocks); estructura fundamental de un programa (librerías, #include, main y uso del ;); tipado de datos rígido nativo.
 * **Nivel Intermedio:** Implementación en código de estructuras condicionales avanzadas (if, else if, switch); bucles e iteraciones dinámicas (for, while, do-while, contadores); captura y formateo de datos por terminal (cin/cout, scanf/printf); operadores avanzados de asignación compuesta e incremento/decremento.
 * **Nivel Avanzado:** Declaración, llenado y lectura de arreglos unidimensionales (vectores) y bidimensionales (matrices) en código compilado; modularización práctica mediante funciones con retorno y paso de parámetros; introducción a la sintaxis limpia y tipado dinámico en Python; depuración manual de errores de sintaxis y lógica en consola.
### 12.° GRADO — Asignatura: Programación Orientada a Objetos (POO)
 * **Nivel Básico:** El paradigma orientado a objetos y abstracción del mundo real; anatomía de componentes (Clases, Objetos, Atributos y Métodos); ciclo de vida de instancias (constructores parametrizados y destructores); principio de encapsulamiento y modificadores de acceso (Público, Privado, Protegido) con métodos *Getters* y *Setters*.
 * **Nivel Intermedio:** El pilar de la Herencia (jerarquías, reutilización y uso de super/base); el pilar del Polimorfismo (sobrecarga en compilación y sobreescritura en ejecución); clases abstractas e interfaces como contratos estrictos de comportamiento.
 * **Nivel Avanzado:** Relaciones complejas de objetos en memoria (Asociación, Agregación y Composición); aplicación práctica de los principios de diseño SOLID; introducción al uso de patrones de diseño creacionales y estructurales básicos (Singleton, Factory Method).
## 15. CHECKLIST DE VALIDACIÓN OBLIGATORIA (FILTRO DE CALIDAD)
Antes de aprobar e integrar cualquier reactivo en los archivos de almacenamiento local, el auditor debe verificar manualmente el cumplimiento de los siguientes indicadores:
 * [ ] **Criterio de Unicidad:** Existe única y exclusivamente una respuesta correcta y objetiva para el enunciado.
 * [ ] **Homogeneidad de Dominio:** Todas las opciones pertenecen estrictamente al mismo campo conceptual y asignatura.
 * [ ] **Simetría Geométrica:** La variación de caracteres entre la opción más extensa y la más corta es estrictamente menor al 15%.
 * [ ] **Simetría Morfológica:** Todas las opciones presentan la misma estructura gramatical (coherencia en verbos, sustantivos o definiciones).
 * [ ] **Ausencia de Absurdos:** No existen distractores burdos, obsoletos o ajenos a la tecnología evaluada.
 * [ ] **Léxico Equivalente:** Ninguna opción destaca visualmente por incorporar palabras clave o términos técnicos de forma exclusiva.
 * [ ] **Plausibilidad de Fallo:** Los distractores representan errores lógicos reales realizables por un alumno con conocimiento incompleto.
 * [ ] **Alineación de Nivel:** La complejidad del reactivo se corresponde estrictamente con el grado y corte temático establecido en la malla.
 * [ ] **Ausencia de Placeholders:** El reactivo está libre de textos genéricos de relleno o datos nulos de simulación.
 * [ ] **Desacoplamiento Posicional:** La validación se realiza exclusivamente por respuesta_correcta_literal, erradicando índices *hardcoded*.
*Si el reactivo falla en cualquiera de los puntos anteriores, es rechazado inmediatamente para su reestructuración manual.*
```
---

El documento técnico ha sido actualizado y se encuentra blindado bajo los rigurosos estándares metodológicos requeridos por la institución.
---
```
------------------------------------------------NO AGREGAR, MODIFICAR O ELIMINAR TEXTO ANTES DE ESTA LINEA--------------------------------------
