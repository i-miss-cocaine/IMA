"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const read = relative => fs.readFileSync(path.join(__dirname, "..", "..", relative), "utf8");
const html = read("II_BTP_A/Programacion/Imperativos_Procedurales.html");
const declarative = read("II_BTP_A/Programacion/lenguajes_declarativos_mientras.html");
const compiled = read("II_BTP_A/Programacion/lenguajes_compilados_interpretados.html");
const logical = read("II_BTP_A/Programacion/prog_logica_repetir.html");
const database = read("II_BTP_A/Programacion/prog_bd_modelos.html");
const analysis = read("II_BTP_A/Programacion/analisis_diseno_algoritmos.html");
const classification = read("II_BTP_A/Programacion/clasificacion_etapas_algoritmos.html");
const flowcharts = read("II_BTP_A/Programacion/diagramas_flujo.html");
const strategies = read("II_BTP_A/Programacion/estrategias_solucion_problemas.html");
const introLanguages = read("II_BTP_A/Programacion/intro_lenguajes_programacion.html");
const introProgramming = read("II_BTP_A/Programacion/introduccion_programacion.html");
const representation = read("II_BTP_A/Programacion/programacion_representacion.html");
const pseudocode = read("II_BTP_A/Programacion/pseudocodigo_ordenacion.html");
const reference = read("II_BTP_A/Programacion/Imperativa_vs_POO.html");
const engine = read("js/presentation-engine.js");
const norm = read("Normas_Desarollo.md");

function slideBlocks(source) {
  const containerMatch = source.match(/<div\b[^>]*id=["']presentation-container["'][^>]*>/i);
  assert.ok(containerMatch, "Falta presentation-container");
  const containerStart = containerMatch.index;
  const controlsMatch = source.slice(containerStart).match(/<div\b[^>]*id=["']controls-wrapper["'][^>]*>/i);
  assert.ok(controlsMatch, "Falta controls-wrapper");
  const containerEnd = containerStart + controlsMatch.index;
  const container = source.slice(containerStart, containerEnd);
  const tags = /<\/?div\b[^>]*>/gi;
  const blocks = [];
  let inside = false, depth = 0, start = -1, match;
  while ((match = tags.exec(container)) !== null) {
    const opening = !match[0].startsWith("</");
    if (!inside && opening && match[0].indexOf('class="slide') !== -1) {
      inside = true;
      depth = 1;
      start = match.index;
    } else if (inside) {
      if (opening) depth++;
      else depth--;
      if (depth === 0) {
        blocks.push(container.slice(start, tags.lastIndex));
        inside = false;
        start = -1;
      }
    }
  }
  return blocks;
}

function metadataFrom(source) {
  const match = source.match(/window\.presentationMetadata\s*=\s*(\{[\s\S]*?\n\s*\});/);
  assert.ok(match, "Falta presentationMetadata");
  return vm.runInNewContext("(" + match[1] + ")");
}

test("la plantilla aprobada mantiene 16 diapositivas y la secuencia 13–16", () => {
  const slides = slideBlocks(html);
  assert.equal(slides.length, 16);
  assert.match(slides[12], /Actividad en clase/);
  assert.match(slides[13], /Evaluación de Conceptos/);
  assert.match(slides[14], /quiz-question-text/);
  assert.match(slides[14], /quiz-options-grid/);
  assert.match(slides[14], /quiz-feedback/);
  assert.match(slides[15], /¡Fin del Tema!/);
  assert.equal((html.match(/id="quiz-question-text"/g) || []).length, 1);
  assert.doesNotMatch(html, /Cuestionario: Evaluación \(1-5\)|Cuestionario: Evaluación \(6-10\)/);
});

test("el cuestionario contiene exactamente diez reactivos con los siete metadatos", () => {
  const metadata = metadataFrom(html);
  assert.equal(metadata.tema, "Lenguajes_Imperativos_y_Procedurales");
  assert.equal(metadata.questions.length, 10);
  const required = ["answer","asignatura","grado","nivel","options","question","tema"];
  for (const question of metadata.questions) {
    assert.deepEqual(Object.keys(question).sort(), required);
    assert.equal(question.tema, metadata.tema);
    assert.equal(question.asignatura, metadata.asignatura);
    assert.equal(question.grado, metadata.grado);
    assert.ok(question.nivel);
    assert.equal(question.options.length, 4);
    assert.ok(question.options.includes(question.answer));
  }
});

test("el motor mantiene compatibilidad con el banco legacy y exige diez preguntas válidas", () => {
  const referenceMetadata = metadataFrom(reference);
  const basic = JSON.parse(read("js/Banco_Preguntas/Undecimo/Programacion/basico.json"));
  assert.equal(slideBlocks(reference).length, 16);
  assert.match(reference, /presentation-engine\.js/);
  assert.equal(basic.filter(question => question.tema === referenceMetadata.tema).length, 10);
  assert.match(engine, /normalizeQuizQuestion:\s*function/);
  assert.match(engine, /raw\.Pregunta/);
  assert.match(engine, /raw\.opcionA/);
  assert.match(engine, /raw\.respuesta_correcta_literal/);
  assert.match(engine, /No hay 10 preguntas válidas/);
  assert.match(engine, /meta\.questions/);
  assert.match(engine, /self\.currentSlide === 14 && !self\.quizStarted/);
});

test("el motor y la norma usan el mismo contrato de 16 diapositivas", () => {
  assert.match(engine, /this\.slides\.length !== 16/);
  assert.match(engine, /getElementById\('page-header'\)/);
  assert.match(engine, /getElementById\('page-footer'\)/);
  assert.match(norm, /Estructura Académica Obligatoria \(16 diapositivas exactas\)/);
  assert.match(norm, /Diapositiva 14 — Transición a la evaluación/);
  assert.match(norm, /Diapositiva 15 — Cuestionario Automatizado de Evaluación/);
  assert.match(norm, /una única diapositiva \(la 15\)/);
  assert.match(norm, /Diapositiva 16 — Cierre Institucional/);
  assert.doesNotMatch(norm, /14 diapositivas exactas|10 preguntas por diapositiva|alcanzar la diapositiva 14/);
});

test("el gesto táctil exige desplazamiento horizontal predominante y descarta cancelaciones", () => {
  assert.match(engine, /var touchStartY = null/);
  assert.match(engine, /Math\.abs\(diffX\) > 50 && Math\.abs\(diffX\) > Math\.abs\(diffY\)/);
  assert.match(engine, /addEventListener\('touchcancel'/);
  assert.match(engine, /touchStartX = null;\s*\n\s*touchStartY = null;/);
});

test("el clic sintético posterior al swipe no duplica la navegación", () => {
  assert.match(engine, /var swipeClick = null/);
  assert.match(engine, /Math\.abs\(e\.clientX - swipeClick\.x\) < 30/);
  assert.match(engine, /until: new Date\(\)\.getTime\(\) \+ 400/);
});

test("el doble clic de portada cancela el avance simple pendiente y permite fullscreen", () => {
  assert.match(engine, /if \(e\.detail > 1\)/);
  assert.match(engine, /self\.pendingCoverClickTimer = setTimeout/);
  assert.match(engine, /clearTimeout\(self\.pendingCoverClickTimer\)/);
  assert.match(engine, /self\.currentSlide === 0/);
});

test("la navegación explícita cancela el avance diferido pendiente de portada", () => {
  assert.match(engine, /document\.addEventListener\('keydown', function\(e\) \{\s*if \(self\.pendingCoverClickTimer\) clearTimeout\(self\.pendingCoverClickTimer\)/);
  assert.match(engine, /nextBtn\.onclick = function\(e\) \{[\s\S]*?clearTimeout\(self\.pendingCoverClickTimer\)/);
  assert.match(engine, /prevBtn\.onclick = function\(e\) \{[\s\S]*?clearTimeout\(self\.pendingCoverClickTimer\)/);
});

test("la presentación declarativa migrada cumple 16 diapositivas y el contrato secuencial", () => {
  const slides = slideBlocks(declarative);
  assert.equal(slides.length, 16);
  assert.match(slides[11], /Ejemplo: Contador hasta 5/);
  assert.match(slides[12], /Actividad en clase/);
  assert.match(slides[12], /Realizar en el cuaderno 3 ejercicios/);
  assert.match(slides[13], /Evaluación de conceptos/);
  assert.match(slides[14], /quiz-question-text/);
  assert.match(slides[14], /quiz-options-grid/);
  assert.match(slides[14], /quiz-feedback/);
  assert.match(slides[15], /¡Fin del tema!/);
  assert.equal((declarative.match(/id="quiz-question-text"/g) || []).length, 1);
  assert.match(declarative, /presentation-engine\.js/);
  assert.doesNotMatch(declarative, /const quizData|function showSlide/);
  assert.match(declarative, /cover-logo/);
});

test("la evaluación declarativa conserva diez reactivos y los siete metadatos obligatorios", () => {
  const metadata = metadataFrom(declarative);
  assert.equal(metadata.tema, "Lenguajes_declarativos_y_bucle_mientras");
  assert.equal(metadata.questions.length, 10);
  const required = ["answer","asignatura","grado","nivel","options","question","tema"];
  for (const question of metadata.questions) {
    assert.deepEqual(Object.keys(question).sort(), required);
    assert.equal(question.tema, metadata.tema);
    assert.equal(question.asignatura, metadata.asignatura);
    assert.equal(question.grado, metadata.grado);
    assert.ok(question.nivel);
    assert.equal(question.options.length, 4);
    assert.ok(question.options.includes(question.answer));
  }
});

test("las presentaciones heredadas de bucles y bases de datos usan el motor común", () => {
  const cases = [
    { source: compiled, guided: /Ejemplo: Imprimir números del 1 al 5/ },
    { source: logical, guided: /Ejemplo: Validar número positivo/ },
    { source: database, guided: /Ejemplo guiado: organizar alumnos en una tabla relacional/ }
  ];
  for (const item of cases) {
    const slides = slideBlocks(item.source);
    assert.equal(slides.length, 16);
    assert.match(slides[11], item.guided);
    assert.match(slides[12], /Actividad en clase/);
    assert.match(slides[13], /Evaluación de conceptos/);
    assert.match(slides[14], /quiz-question-text/);
    assert.match(slides[14], /quiz-options-grid/);
    assert.match(slides[14], /quiz-feedback/);
    assert.match(slides[15], /¡Fin del tema!/);
    assert.match(item.source, /presentation-engine\.js/);
    assert.doesNotMatch(item.source, /const quizData|function showSlide/);
    const metadata = metadataFrom(item.source);
    assert.equal(metadata.questions.length, 10);
    const required = ["answer","asignatura","grado","nivel","options","question","tema"];
    for (const question of metadata.questions) {
      assert.deepEqual(Object.keys(question).sort(), required);
      assert.equal(question.tema, metadata.tema);
      assert.equal(question.asignatura, metadata.asignatura);
      assert.equal(question.grado, metadata.grado);
      assert.ok(question.nivel);
      assert.equal(question.options.length, 4);
      assert.ok(question.options.includes(question.answer));
    }
  }
});

test("las ocho presentaciones heredadas restantes cumplen la secuencia institucional", () => {
  const cases = [
    { source: analysis, guided: /Ejercicio guiado: calcular el perímetro/ },
    { source: classification, guided: /Ejercicio guiado: identificar si un número es par/ },
    { source: flowcharts, guided: /Ejercicio guiado: decidir si un número es positivo/ },
    { source: strategies, guided: /Ejercicio guiado: calcular el total de una compra/ },
    { source: introLanguages, guided: /Ejercicio guiado: analizar la complejidad en el ajedrez/ },
    { source: introProgramming, guided: /Ejercicio guiado: calcular el doble/ },
    { source: representation, guided: /Ejercicio guiado: representar la suma/ },
    { source: pseudocode, guided: /Ejercicio guiado: calcular el costo/ }
  ];
  for (const item of cases) {
    const slides = slideBlocks(item.source);
    assert.equal(slides.length, 16);
    assert.match(slides[11], item.guided);
    assert.match(slides[12], /Actividad en clase/);
    assert.match(slides[13], /Transición a la evaluación|Transición a evaluación/);
    assert.match(slides[14], /quiz-question-text/);
    assert.match(slides[14], /quiz-options-grid/);
    assert.match(slides[14], /quiz-feedback/);
    assert.match(slides[15], /¡Fin del tema!/);
    assert.match(item.source, /presentation-engine\.js/);
    assert.doesNotMatch(item.source, /const quizQuestions|function showSlide/);
    const metadata = metadataFrom(item.source);
    assert.equal(metadata.questions.length, 10);
    const required = ["answer","asignatura","grado","nivel","options","question","tema"];
    for (const question of metadata.questions) {
      assert.deepEqual(Object.keys(question).sort(), required);
      assert.equal(question.tema, metadata.tema);
      assert.equal(question.asignatura, metadata.asignatura);
      assert.equal(question.grado, metadata.grado);
      assert.ok(question.nivel);
      assert.equal(question.options.length, 4);
      assert.ok(question.options.includes(question.answer));
    }
  }
});
