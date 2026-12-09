# Plan Maestro IMA — Ciclo 4, parte activa 124

**Tarea:** C4-005 — Reconciliación de estándares de presentaciones.  
**Sesión:** IMA-ITER-20261208-010.  
**Estado:** Las 14 presentaciones HTML de Programación están alineadas en fuente con 16 diapositivas y motor común; verificación manual beta pendiente. No cerrar todavía.

## Evidencia comparativa

- `Normas_Desarollo.md`, Anexo Normativo A: el cuerpo exige 16 diapositivas, ubica el cuestionario en la 15 y el cierre en la 16; el encabezado decía 14 y el checklist volvía a exigir 14.
- `II_BTP_A/Programacion/Imperativa_vs_POO.html`: 16 diapositivas, transición en 14, cuestionario en 15, cierre en 16; integra `js/presentation-engine.js`.
- `II_BTP_A/Programacion/Imperativos_Procedurales.html` antes del cambio: 14 diapositivas, cuestionario partido en dos bloques de cinco y lógica inline que no utilizaba el motor común.
- El motor ya seleccionaba el índice 14 (diapositiva 15) y cargaba preguntas por XHR; sin embargo, si el usuario llegaba a la evaluación antes de finalizar la carga, permanecía el mensaje de carga porque no se volvía a renderizar al completar la última respuesta.

## Decisión de estructura

Se establece una sola secuencia de 16 diapositivas:

1. Portada institucional.
2–12. Desarrollo temático y ejercicio guiado.
13. Actividad en clase.
14. Transición a la evaluación.
15. Cuestionario secuencial de 10 preguntas en una sola diapositiva.
16. Cierre institucional.

La elección se apoya en el cuerpo del Anexo A y en la plantilla de 16 diapositivas que ya utiliza el motor. El encabezado de 14 y el protocolo de validación de 14 eran las contradicciones; el reparto de 5+5 de la plantilla antigua se reemplazó por los diez reactivos secuenciales requeridos.

## Implementación realizada

- La plantilla de Imperativos/Procedurales pasa de 14 a 16 diapositivas.
- El contenido existente de variables/memoria se separó en dos diapositivas; el ejercicio de promedio se separó en planteamiento y resolución. No se añadió contenido académico externo.
- Se incorporó la diapositiva 14 de transición siguiendo el patrón ya presente en `Imperativa_vs_POO.html`.
- Se consolidó el cuestionario en la diapositiva 15. Los diez reactivos conservan sus textos, opciones y respuestas, ahora con exactamente las siete claves obligatorias.
- La plantilla utiliza el motor común y sus selectores de pregunta, opciones y retroalimentación.
- El motor normaliza preguntas incrustadas y el esquema heredado del banco a `question/options/answer/tema/asignatura/grado/nivel`; valida tema, asignatura, grado, nivel, cuatro opciones y respuesta incluida.
- La evaluación falla cerrada si no hay exactamente diez reactivos válidos. Al completar la carga asíncrona, el motor vuelve a renderizar si el estudiante ya está en la diapositiva 15, evitando el estado de carga permanente.
- Se conserva compatibilidad con la plantilla `Imperativa_vs_POO.html` y su banco actual.
- Se corrigió la selección de encabezado y pie para reconocer tanto `main-header/main-footer` como los IDs normativos `page-header/page-footer`.
- El Anexo A ahora declara 16 diapositivas, transición 14, evaluación 15, cierre 16 y checklist de 16.

## Archivos modificados

- `Normas_Desarollo.md`
- `II_BTP_A/Programacion/Imperativos_Procedurales.html`
- `js/presentation-engine.js`
- `tests/contracts/presentation-structure.contract.test.js`

## Verificación y límites

- Verificación estática de la fuente después de la implementación: 16 bloques `.slide`, 10 objetos de pregunta, claves exactas en los objetos generados, IDs de cuestionario únicos y ausencia de los dos encabezados de cuestionario anteriores.
- El motor mantiene el punto de entrada de evaluación en el índice cero-based 14 y la navegación se calcula por el número real de diapositivas.
- Se añadió una prueba de contrato para estructura, metadatos, compatibilidad del banco y alineación normativa.
- No se ejecutaron Node.js, CLI ni GitHub Actions, por la restricción de `Normas_Desarollo.md` §2.3. La prueba añadida es fuente de verificación, no evidencia de ejecución.
- Pendiente: abrir la plantilla en navegador y verificar navegación 1–16, diez respuestas, retroalimentación, avance de 2 segundos, fullscreen y carga real de scripts.
- Inventario observado antes de la migración: en Programación permanecían páginas de 14 y 17 diapositivas además de las de 16. No se declaran conformes; requieren revisión individual para evitar agregar/eliminar contenido académico sin su PDF/plan fuente.

## Referencias técnicas consultadas

- MDN, `XMLHttpRequest.readyState`: el estado 4 corresponde a `DONE`, cuando la operación terminó. https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/readyState
- MDN, evento `DOMContentLoaded`: ocurre después de parsear el documento y ejecutar scripts clásicos/deferidos en orden. https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event
- MDN, `Element.requestFullscreen()`: es una solicitud asíncrona que puede rechazarse y emite `fullscreenchange` al concederse. https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen

## Commits

- Implementación: `47472946aa68f6f01b72d47908f4b79be3754de9`.
- Corrección de cierre y normalización ES5: `8bbfa4befcc3a8c937ae91681fa6d28bbc7e7652`.

## Continuidad técnica — gesto táctil de navegación

**Sesión:** IMA-ITER-20261209-001.  
**Hallazgo:** el listener touchend comparaba únicamente diffX. Un desplazamiento diagonal o predominantemente vertical con componente horizontal superior a 50 px podía cambiar de diapositiva, contradiciendo el Anexo A, que exige comparar los vectores X/Y y que predomine el desplazamiento horizontal.

**Investigación de referencia:** MDN, *Using Touch Events* (https://developer.mozilla.org/en-US/docs/Web/API/Touch_events/Using_Touch_Events), documenta que la semántica de un gesto se determina a partir de los puntos de contacto y su movimiento; MDN *Touch.clientX* (https://developer.mozilla.org/en-US/docs/Web/API/Touch/clientX) muestra el cálculo de deltas X/Y entre inicio y fin. Consulta: 2026-12-09.

**Implementación:** se conserva el umbral horizontal existente de 50 px y se exige adicionalmente abs(diffX) > abs(diffY). El inicio solo se conserva para un único contacto; se limpia el estado tras touchend y touchcancel, evitando reutilizar coordenadas obsoletas o navegar por gestos multitáctiles/cancelados.

**Archivos modificados:** js/presentation-engine.js, tests/contracts/presentation-structure.contract.test.js, este registro y el índice/checkpoint.

**Trazabilidad requisito → hallazgo → cambio → verificación:**
- Anexo A, §4, swipe horizontal predominante → comparación X/Y ausente → comparación estricta X/Y y limpieza de estado → contrato estático añadido.
- Contacto único/cancelación → coordenadas iniciales podían persistir → invalidación para multitouch y touchcancel → contrato estático añadido.

**Verificación:** inspección del diff y del texto fuente realizada; ejecución Node/CLI/Actions y prueba manual táctil: NOT RUN conforme NDASC §2.3 y por no disponer de navegador/dispositivo beta en esta sesión. No se declara PASS funcional. La tarea C4-005 permanece ABIERTA hasta recorrer manualmente navegación vertical, diagonal, horizontal izquierda/derecha, multitouch y cancelación en navegador.

**Siguiente elegible:** completar la verificación manual de C4-005 y continuar la revisión individual de presentaciones heredadas con sus fuentes académicas.
## Continuidad técnica — supresión del clic sintético posterior al swipe

**Hallazgo:** el navegador puede generar un clic emulado después de una interacción táctil de un solo contacto. Como la plantilla procesa touchend y también click para navegar, un swipe válido podía provocar dos avances/retrocesos si el clic emulado alcanzaba el contenedor y no un elemento excluido.

**Cambio:** al aceptar un swipe se conserva por 400 ms la coordenada clientX/clientY de liberación. El listener click consume y descarta un clic coincidente dentro de 30 px, sin bloquear clics posteriores en otras coordenadas. La supresión se limita a la coordenada del gesto para no convertir la ventana temporal en un bloqueo global de interacción.

**Verificación:** se añadió contrato estático para la supresión por coordenadas/tiempo. Prueba manual en navegador táctil: BLOCKED. No se afirma que la secuencia touchend→click haya sido ejecutada en dispositivo real.

**Commit:** se registra en C4-003-P92. C4-005 permanece ABIERTA hasta la verificación manual integral.
## Continuidad técnica — doble clic de portada y pantalla completa

**Hallazgo:** el clic simple avanzaba inmediatamente la primera diapositiva; el evento dblclick llega después de dos eventos click. Por tanto, al llegar dblclick el motor ya podía estar en la diapositiva 2 y rechazaba la solicitud de pantalla completa por la condición currentSlide === 0.

**Investigación:** MDN documenta que dblclick se dispara después de dos eventos click y que UIEvent.detail informa el número de clics; el intervalo puede variar según navegador y preferencias. Referencias: https://developer.mozilla.org/en-US/docs/Web/API/Element/dblclick_event y https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail. Consulta: 2026-12-09.

**Implementación:** en portada de escritorio, el primer click difiere el avance 500 ms; si llega un segundo click (detail > 1), cancela el avance pendiente. El listener dblclick también limpia el temporizador antes de solicitar fullscreen. Clic simple conserva avance, con una demora limitada a la portada; el resto de la navegación no cambia.

**Verificación:** contrato estático añadido para el aplazamiento/cancelación. Prueba real de doble clic y requestFullscreen: BLOCKED por ausencia de navegador/dispositivo de prueba. C4-005 continúa ABIERTA.
## Continuidad técnica — cancelación del avance diferido por otras entradas

**Hallazgo:** el aplazamiento de 500 ms que permite distinguir click simple de doble click en portada podía quedar pendiente si el usuario usaba inmediatamente teclado o controles Anterior/Siguiente. Al vencer el temporizador, se podía producir un segundo avance no solicitado (condición de carrera entre entradas de navegación).

**Cambio:** las acciones de teclado y los botones manuales cancelan y limpian el temporizador pendiente antes de ejecutar su propia navegación. Se conserva la cancelación en dblclick.

**Verificación:** contrato estático añadido para los tres caminos de cancelación. Prueba manual de intercalado click/tecla/botón BLOCKED; no se declara PASS. C4-005 continúa ABIERTA.

## Continuidad de implementación — migración de presentaciones heredadas (P95)

**Sesión:** IMA-ITER-20261209-001.  
**Alcance ejecutado:** cinco presentaciones HTML del área Programación quedan alineadas con la secuencia de 16 diapositivas y el motor común js/presentation-engine.js:

- II_BTP_A/Programacion/Imperativos_Procedurales.html — base migrada previamente.
- II_BTP_A/Programacion/lenguajes_declarativos_mientras.html.
- II_BTP_A/Programacion/lenguajes_compilados_interpretados.html.
- II_BTP_A/Programacion/prog_logica_repetir.html.
- II_BTP_A/Programacion/prog_bd_modelos.html.

**Cambios y preservación:**
- Se sustituyó la navegación y evaluación inline por el motor compartido; se conservaron los diez reactivos originales de cada presentación, opciones y respuestas, y se incorporaron los siete metadatos obligatorios por reactivo.
- Se consolidaron los cuestionarios divididos en una única diapositiva 15; la diapositiva 14 quedó como transición y la 16 como cierre institucional.
- Se conservaron las actividades y las asignaciones existentes en la diapositiva 13; se normalizó su encabezado a "Actividad en clase" y se incorporó una nota breve de criterios de revisión.
- En las presentaciones de bucles se ubicó el ejemplo existente en la diapositiva 12. En bases de datos se convirtió la explicación del modelo relacional en un ejemplo guiado de tabla, derivado de los conceptos ya presentes en la misma presentación.
- Se completaron metadatos visibles de asignatura/unidad temática y adaptación móvil del logotipo en las páginas migradas en esta continuidad.

**Trazabilidad requisito → cambio → verificación estática:**
- 16 diapositivas y secuencia 13–16 → reorganización de las secciones y un solo contenedor de evaluación → conteo de fuente: 16 por archivo.
- Diez reactivos y siete claves → normalización a question/options/answer/tema/asignatura/grado/nivel → inspección de fuente: 10 objetos por archivo; cuatro opciones y respuesta incluida.
- Motor compartido → eliminación de quizData y showSlide inline; carga de presentation-engine.js → presencia del script común y ausencia de los handlers antiguos en fuente.
- Contrato de presentación → ampliación de tests/contracts/presentation-structure.contract.test.js para las páginas migradas.

**Verificación funcional:** las inspecciones estáticas anteriores se completaron; no equivalen a ejecución. Navegación 1–16, swipe táctil, doble clic/fullscreen, carga de recursos en navegador, diez respuestas y retroalimentación temporizada quedan BLOCKED/NOT RUN hasta disponer de entorno de navegador/dispositivo. No se ejecutó Node.js, CLI ni GitHub Actions, conforme NDASC §2.3.

**Inventario pendiente observado al cierre de P95 (resuelto en P96):**
- Siete páginas de 14 diapositivas: analisis_diseno_algoritmos.html, clasificacion_etapas_algoritmos.html, diagramas_flujo.html, estrategias_solucion_problemas.html, introduccion_programacion.html, programacion_representacion.html y pseudocodigo_ordenacion.html.
- Una página de 17 diapositivas: intro_lenguajes_programacion.html.
- Aunque hay PDF de plan/guía/unidad en II_BTP_A/Programacion/II Parcial/, su contenido no pudo extraerse en esta sesión. No se reordenarán ni modificarán contenidos académicos de esas ocho páginas sin verificar la fuente correspondiente y preservar su secuencia.

**Estado C4-005:** ABIERTA. La implementación compartida y cinco páginas están migradas; el resto del inventario y la verificación manual siguen pendientes. No declarar PASS ni cierre global.


## Continuidad de implementación — cierre de migración del inventario (P96)

**Sesión:** IMA-ITER-20261209-001.  
**Resultado de inventario:** las 14 presentaciones HTML de II_BTP_A/Programacion quedan con exactamente 16 bloques .slide, controles compatibles y carga de js/presentation-engine.js. Las dos páginas que ya utilizaban el motor se conservaron como referencia; se migraron las doce restantes a lo largo de P95/P96.

**Migraciones P96 (ocho páginas):**
- Siete páginas que tenían 14 diapositivas: analisis_diseno_algoritmos.html, clasificacion_etapas_algoritmos.html, diagramas_flujo.html, estrategias_solucion_problemas.html, introduccion_programacion.html, programacion_representacion.html y pseudocodigo_ordenacion.html.
- Una página que tenía 17 diapositivas: intro_lenguajes_programacion.html.

**Reconciliación de estructura y contenido:**
- En las siete páginas de 14 diapositivas se conservaron portada, nueve diapositivas temáticas, resumen y asignación; el resumen se ubicó en 11, se incorporó un ejercicio guiado básico en 12 derivado del tema de cada página, la asignación se normalizó como Actividad en clase en 13, y se añadieron transición 14, cuestionario único 15 y cierre 16.
- Los dos bloques de cinco reactivos activos de cada cuestionario antiguo se unificaron en una sola evaluación secuencial de diez reactivos. Los diez reactivos conservan enunciado, cuatro opciones y respuesta correcta, con los siete metadatos requeridos.
- En intro_lenguajes_programacion.html se combinaron los contenidos de Complejidad Computacional y su medición en una sola diapositiva sin retirar sus conceptos; las dos actividades previas se integraron en la diapositiva 13. El ejemplo de ajedrez se convirtió en ejercicio guiado de complejidad en 12, conservando sus cuatro ideas originales; se añadió transición 14, evaluación 15 y cierre 16.
- Las portadas de las páginas migradas muestran asignatura/unidad temática y el logotipo usa 250 px en escritorio y 100 px en móvil.
- Las fuentes PDF del plan y unidad permanecen en el repositorio, pero su extracción no estuvo disponible. Los cambios conservaron el contenido HTML existente; los ejemplos nuevos son ilustraciones básicas derivadas de los conceptos de cada presentación, no afirmaciones de que se verificó el contenido PDF.

**Verificación estática de inventario:**
- 14/14 páginas con 16 diapositivas.
- 14/14 páginas cargan el motor compartido y tienen controles compatibles.
- 13 páginas usan diez preguntas incrustadas con cuatro opciones, respuesta incluida y siete metadatos; Imperativa_vs_POO conserva el banco externo que ya consumía el motor.
- Las páginas migradas ya no contienen los controladores inline anteriores de navegación/evaluación.
- tests/contracts/presentation-structure.contract.test.js amplía los contratos a las migraciones P95/P96.

**Verificación funcional y cierre:** no se ejecutaron Node.js, CLI ni GitHub Actions, conforme NDASC §2.3. Tampoco se pudo abrir navegador/dispositivo beta para recorrer navegación, swipe, doble clic/fullscreen, recursos, evaluación y retroalimentación. Esos escenarios quedan BLOCKED/NOT RUN, no PASS. La implementación del inventario está completa en fuente, pero C4-005 permanece ABIERTA hasta la verificación manual ejecutable. La falta de entorno no detiene tareas funcionales independientes.

**Commits P96:** 0105a1bbede9702f84add403292d929e78d89313; d28f64266e46f7c1da8e5030f25286bd48ddd903; 3d7f5b3782c3760044c70af3e4bb3b7ab565364d; 60f4e097a65c3c810676f3ffb5eb108ac79b470b; 9b6821079e53102f2fb59ad7defbce6911785887; 4973e6ee8eacd2b0aed701cdc2782e0cf0c42492; b7acc24141bfc2b76f94ab5d2cd2ba38cd3e929d; 23ddfde5065148f7fd11f3bc79a1804e869cbdb7; 050f123bbf7d0886b21b74d8edc3c0ace64fcf9d.
