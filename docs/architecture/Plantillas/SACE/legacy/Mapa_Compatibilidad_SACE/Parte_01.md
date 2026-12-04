# Mapa de compatibilidad IMA ↔ SACE (Honduras)

**Estado:** análisis de mapeo; no es una declaración de compatibilidad certificada ni una especificación de importación validada.

**Alcance:** identificar qué datos del libro consolidado de IMA pueden alimentar los archivos de calificaciones que SACE genera para el docente y qué datos/artefactos faltan para una integración verificable.

## 1. Fuentes oficiales consultadas

1. **Manual de Usuario Docente SACE, actualización agosto de 2023.** Describe la descarga del archivo de calificaciones por modalidad, curso, sección, jornada y clase, su llenado y la carga del mismo archivo. En la página impresa 21 muestra un ejemplo de nueve columnas que incluye NIVELACIÓN y RECUPERACIÓN.  
   https://www.se.gob.hn/media/files/usinieh/documentos/Manual_de_usuario_SACE_Docente.pdf
2. **Manual de Usuario Docente SACE, actualización marzo de 2022.** La versión alojada en el portal SACE también muestra un ejemplo de dos parciales, NIVELACIÓN y RECUPERACIÓN en nueve columnas; su página impresa 22 no sustituye la plantilla que SACE genera actualmente para una clase/periodo.  
   https://sace.se.gob.hn/media/documentos_sace/Manual_de___usuario_SACE_Docente.pdf
3. **Manual de Usuario Director SACE.** Describe documentos distintos: calificaciones por parcial, resumen anual de calificaciones por área, acta final, acta final de recuperación, boleta interna, boleta externa y certificación. No son formatos intercambiables.  
   https://sace.se.gob.hn/media/documentos_sace/Manual_de_usuario_SACE_Director.pdf
4. **Reglamento del Sistema Nacional de Información Educativa, Acuerdo 1178-SE-2015, La Gaceta No. 33,817, 25-08-2015.** Artículos 78 y 84 establecen la evaluación/promoción mediante SACE; artículos 86–87 remiten la evaluación final al manual emitido/actualizado por USINIEH; el artículo 88 establece que las certificaciones y calificaciones oficiales las emite la dirección del centro y no son válidas sin las firmas correspondientes y los códigos de autenticidad generados por SACE.  
   https://www.tsc.gob.hn/web/leyes/Reglamento_sistema_nacional_info_edu_hn.pdf
5. **Reglamento del Sistema Integrado de Información Educativa, Acuerdo CNE-002-2021.** Crea el SIIE como marco integrado y prevé el Registro Educativo Único, reportes y lineamientos/manuales propios. El texto consultado no menciona SACE; por ello no se presume que lo derogue ni que lo sustituya. La relación institucional SACE–SIIE debe confirmarse con la autoridad competente antes de diseñar una integración más amplia.\n   https://www.tsc.gob.hn/web/leyes/Acuerdo-Ejecutivo-CNE-002-2021.pdf\n
## 2. Flujo SACE documentado

- El docente descarga un archivo Excel generado por SACE para una clase del centro educativo, modalidad, curso/grado, sección, jornada y asignatura.
- El docente completa las celdas de notas totales e inasistencias por parcial y carga nuevamente ese mismo archivo.
- El formato, diseño y celdas generadas por SACE no deben modificarse.
- El manual docente actualizado en agosto de 2023 muestra un ejemplo de nueve columnas: A DOCUMENTO, B IDENTIDAD, C NOMBRE, D INASISTENCIAS del parcial I, E NOTA TOTAL del parcial I, F NIVELACIÓN, G INASISTENCIAS del parcial II, H NOTA TOTAL del parcial II e I RECUPERACIÓN. La versión de marzo de 2022 muestra la misma distribución.
- Esta distribución documentada no demuestra que todos los archivos generados actualmente tengan idéntico layout. IMA no debe fijar dos o cuatro parciales como regla universal: la plantilla descargada desde SACE para el centro/periodo de prueba sigue siendo la autoridad.
- El manual de Director presenta documentos y cuadros distintos, incluidos parciales 1 a 4; no deben confundirse con el archivo docente descargable.
- Las boletas, resumen anual, actas y certificaciones del perfil Director son salidas diferentes. Una tabla de notas por periodo no demuestra por sí sola equivalencia con todas esas salidas.
- Los manuales consultados documentan intercambio por archivos Excel; no documentan una API pública de integración. No se presume una API SACE.

## 3. Mapeo preliminar de datos IMA

| Campo/elemento SACE | Fuente IMA identificada | Estado y observación |
|---|---|---|
| Código del centro | No se identificó un campo SACE explícito. `OfertaAcademica.SedeID` es un ID interno. | **Falta** código oficial; no equiparar SedeID con código SACE. |
| Nombre del centro/sede | `SedesAulas.NombreSede`, relacionado por `SedeID`. | **Parcial**; confirmar que la sede corresponda al centro SACE. |
| Modalidad/carrera | `OfertaAcademica.Modalidad`. | **Disponible**; validar nomenclatura oficial y relación con carrera. |
| Curso/grado | `OfertaAcademica.Grado`, `Usuarios.Grado` y matrícula. | **Disponible**; requiere normalizar nomenclaturas oficiales. |
| Sección | `OfertaAcademica.Seccion`, `Usuarios.Seccion` y matrícula. | **Disponible**. |
| Jornada | `JornadasAcademicas` tiene catálogo y horarios; `HorariosClase` relaciona OfertaID, día y horas, pero no contiene un JornadaID explícito. | **Parcial**; no inferir jornada por horario sin regla aprobada. |
| Código de clase | `OfertaAcademica.CodigoClase`. | **Disponible**; confirmar equivalencia con el código que SACE imprime. |
| Asignatura | `CatalogoAsignaturas.NombreOficial` y `AsignaturaID`. | **Disponible**; validar nombre/código oficial SACE. |
| DOCUMENTO | No se identificó un tipo de documento SACE en el perfil del usuario. | **Falta** catálogo de tipo; no fijar HND sin validar la identidad del estudiante. |
| IDENTIDAD | `Usuarios.PersonaID` → `Personas.Identificacion`. | **Disponible si existe y está verificada**; no usar el UserId como identidad. |
| NOMBRE | `Usuarios.PersonaID` → `Personas.Nombres` + `Personas.Apellidos`. | **Disponible**. |
| Parcial/periodo | `PeriodosAcademicos` contiene PeriodoID, AnoID, Nombre, TipoPeriodo, FechaInicio, FechaFin y Orden. | **Parcial**; requiere correspondencia aprobada entre Orden/Nombre y el parcial SACE de la plantilla real. |
| NOTA TOTAL por parcial | Libro consolidado contextual y cálculo ponderado del periodo; requiere estado publicado/cerrado y cálculo completo. | **Disponible como dato calculado**; verificar escala, redondeo y regla SACE por nivel/modalidad. |
| INASISTENCIAS por parcial/clase | `SesionesAsistencia` + `RegistrosAsistencia`; las sesiones guardan fecha, grado, sección y asignatura. | **Fuente disponible**, pero falta un contrato de agregación por fechas del parcial, estudiante y clase, que excluya sesiones fuera del periodo. |
| RECUPERACIÓN | Registros de recuperación vinculados al contexto del libro. | **Parcial**; el manual consultado no especifica completamente la regla de presentación de la columna. Confirmar con plantilla y procedimiento vigente. |

## 4. Diferencia entre el informe IMA y los documentos SACE

El `libroConsolidado` de IMA presenta resultados por contexto/año/periodo/asignatura y aplica las ponderaciones y recuperaciones del libro. El archivo de carga SACE necesita además metadatos de centro, modalidad, jornada, clase, identidad del estudiante, inasistencias por parcial y una distribución de notas por los parciales que contenga la plantilla vigente.

El resumen anual por área, acta final, acta final de recuperación, boletas interna/externa y certificación requieren reglas y estructuras adicionales. No deben generarse copiando la tabla de un solo periodo.

El artículo 88 del Reglamento impide presentar un documento IMA como certificación/calificación oficial SACE: la emisión oficial corresponde a la dirección del centro y requiere firmas y códigos de autenticidad generados por SACE.

## 5. Decisión técnica

**No generar todavía un XLSX SACE desde cero ni modificar una plantilla genérica.** SACE indica que el archivo descargado debe conservar su formato y diseño. Para implementar un adaptador de archivo fiable se requiere una plantilla real descargada de SACE para un centro/clase de prueba autorizada, con datos ficticios o anonimizados.

Una vez disponible esa plantilla, el adaptador deberá:
1. conservar hojas, encabezados, estilos, celdas combinadas, fórmulas y validaciones;
2. mapear los datos IMA a las celdas de entrada exactas, sin cambiar el diseño;
3. obtener código oficial del centro, jornada y tipo de documento desde catálogos verificados;
4. calcular inasistencias por estudiante/clase y rango de fechas del parcial;
5. mapear los periodos IMA a los parciales SACE según el archivo real, sin asumir número fijo;
6. llenar únicamente notas publicadas y contextos completos; tratar recuperación según regla SACE confirmada;
7. probar la carga del archivo en un entorno SACE autorizado y comparar el resultado con el cuadro generado por SACE.

**Criterio de aceptación pendiente:** el archivo exportado conserva la estructura de la plantilla SACE original, se carga sin alterar el formato, y los datos de prueba coinciden con el libro IMA para estudiantes, clase, parcial, nota, inasistencias y recuperación. Hasta entonces el estado es *mapeo preliminar*, no compatibilidad demostrada.


## 6. Plantillas candidatas que ya existen en el repositorio

El repositorio contiene tres libros .xls en docs/architecture/Plantillas/SACE/. Su estructura se inspeccionó y se registró en MAPEO_ESTRUCTURAL_BASELINE.md y manifest.json:

- Contenedor OLE/BIFF8, una hoja visible, dimensión A1:I31 y 13 rangos combinados.
- 22 filas de estudiantes (8–29), dos parciales, inasistencias en D/F, notas en E/G y recuperación en H.
- Los tres libros comparten la misma firma estructural. Los datos de estudiantes que contienen son de muestra y no deben usarse como padrón de producción.
- El manifiesto mantiene status CANDIDATE, officialSourceVerified=false y sin fechas de vigencia. La versión repo-baseline-2026-11-19 identifica solo una revisión interna de Git; no es versión normativa SACE.

Se agregó js/sace-template.js, un parcheador de los libros BIFF8 existentes que modifica únicamente las celdas de inasistencias D/F, notas de parciales E/G y recuperación H cuando se suministran valores; conserva el contenedor OLE, tamaño del archivo, dimensión, combinaciones, fórmulas, validaciones, protección y demás celdas. Los contratos sace-template-structure-contract y sace-template-binary-patch pasan para los tres archivos candidatos.

**Límites actuales del parcheador:** inspecciona los metadatos y el padrón de la plantilla XLS (DOCUMENTO, IDENTIDAD y NOMBRE), empareja una lista fuente suministrada por identidad, nombre normalizado y tipo documental obligatorio respetando el orden de la plantilla, y ofrece prepareCandidateExport para componer inspección, emparejamiento y parcheo binario en un flujo candidato sin activar UI ni exportación de producción. Todavía no obtiene esa lista desde el backend académico ni calcula inasistencias desde SesionesAsistencia/RegistrosAsistencia; tampoco resuelve código SACE del centro/jornada, mapeo de PeriodoID a parciales o regla oficial de recuperación, ni está conectado a la consulta del libro consolidado o a la UI de exportación. Tampoco se ha cargado ninguno de los tres libros en SACE para confirmar procedencia, vigencia o aceptación.

Por tanto, el resultado automatizado demuestra que se puede parchear sin reconstruir ni alterar la estructura de esos tres archivos candidatos; **no demuestra que sean plantillas oficiales vigentes ni que un archivo resultante sea aceptado por SACE**. BETA-EXAM-106 sigue siendo obligatorio.


## Verificación de fuente oficial SACE — 2026-11-19
La página oficial de descargas de SACE (https://sace.se.gob.hn/descargas/descargar/archivos) publica el recurso Manual Usuario de Docente SACE. El PDF enlazado desde esa página es https://sace.se.gob.hn/media/documentos_sace/Manual_de___usuario_SACE_Docente_2.pdf. La página 4 del PDF registra la actualización más reciente de este manual en JUNIO 2025; las secciones 4.1.1 y 4.1.2, páginas impresas 21–23, describen descargar el archivo de notas por clase y cargar el mismo archivo completado en SACE. Esta verificación confirma el flujo oficial documentado y la versión del manual publicada en el portal a la fecha de consulta; no proporciona una plantilla XLS de prueba ni acredita los tres libros de este repositorio como archivos oficiales vigentes. El manifiesto permanece CANDIDATE y officialSourceVerified=false.


