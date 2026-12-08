const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (relative) => fs.readFileSync(path.join(__dirname, '..', '..', relative), 'utf8');
const config = read('js/config.js');
const quiz = read('js/quizpro.js');
const html = read('juegos/quizpro.html');

const populatedBanks = [
  ['js/Banco_Preguntas/Decimo/Informatica/avanzado.json', 10, 'Informática I', 'Avanzado'],
  ['js/Banco_Preguntas/Decimo/Informatica/basico.json', 10, 'Informática I', 'Básico'],
  ['js/Banco_Preguntas/Decimo/Informatica/intermedio.json', 10, 'Informática I', 'Intermedio'],
  ['js/Banco_Preguntas/Duodecimo/Diseno_Web/avanzado.json', 12, 'Diseño Web', 'Avanzado'],
  ['js/Banco_Preguntas/Duodecimo/Diseno_Web/basico.json', 12, 'Diseño Web', 'Básico'],
  ['js/Banco_Preguntas/Duodecimo/Programacion_2/avanzado.json', 12, 'Programación II', 'Avanzado'],
  ['js/Banco_Preguntas/Duodecimo/Programacion_2/basico.json', 12, 'Programación II', 'Básico'],
  ['js/Banco_Preguntas/Duodecimo/Programacion_2/intermedio.json', 12, 'Programación II', 'Intermedio'],
  ['js/Banco_Preguntas/Duodecimo/Programacion_Orientada_a_Objetos/avanzado.json', 12, 'Programación Orientada a Objetos', 'Avanzado'],
  ['js/Banco_Preguntas/Duodecimo/Programacion_Orientada_a_Objetos/basico.json', 12, 'Programación Orientada a Objetos', 'Básico'],
  ['js/Banco_Preguntas/Duodecimo/Programacion_Orientada_a_Objetos/intermedio.json', 12, 'Programación Orientada a Objetos', 'Intermedio'],
  ['js/Banco_Preguntas/Undecimo/Analisis_Diseno/intermedio.json', 11, 'Análisis y Diseño', 'Intermedio'],
  ['js/Banco_Preguntas/Undecimo/Informatica_Aplicada/basico.json', 11, 'Informática Aplicada I', 'Básico'],
  ['js/Banco_Preguntas/Undecimo/Informatica_Aplicada/intermedio.json', 11, 'Informática Aplicada I', 'Intermedio'],
  ['js/Banco_Preguntas/Undecimo/Ofimatica/intermedio.json', 11, 'Ofimática I', 'Intermedio'],
  ['js/Banco_Preguntas/Undecimo/Programacion/basico.json', 11, 'Programación', 'Básico'],
  ['js/Banco_Preguntas/Undecimo/Programacion/intermedio.json', 11, 'Programación', 'Intermedio']
];

const emptyBanks = [
  'js/Banco_Preguntas/Duodecimo/Diseno_Web/intermedio.json',
  'js/Banco_Preguntas/Undecimo/Analisis_Diseno/avanzado.json',
  'js/Banco_Preguntas/Undecimo/Analisis_Diseno/basico.json',
  'js/Banco_Preguntas/Undecimo/Informatica_Aplicada/avanzado.json',
  'js/Banco_Preguntas/Undecimo/Ofimatica/avanzado.json',
  'js/Banco_Preguntas/Undecimo/Ofimatica/basico.json',
  'js/Banco_Preguntas/Undecimo/Programacion/avanzado.json'
];

test('all populated QuizPro banks have persisted globally unique IDs and canonical metadata', () => {
  const ids = new Set();
  let total = 0;
  for (const [file, grade, subject, level] of populatedBanks) {
    const questions = JSON.parse(read(file));
    assert.ok(Array.isArray(questions), file + ' must be a JSON array');
    assert.ok(questions.length > 0, file + ' must not be an empty selectable bank');
    for (const question of questions) {
      const id = String(question.id || '').trim();
      assert.ok(id, file + ' contains a question without id');
      assert.ok(!ids.has(id), 'duplicate QuizPro question id: ' + id);
      ids.add(id);
      assert.equal(Number(question.Grado), grade, file + ' has a grade mismatch');
      assert.equal(question.Asignatura, subject, file + ' has a subject mismatch');
      assert.equal(question.Nivel, level, file + ' has a level mismatch');
      assert.ok(String(question.Pregunta || question.pregunta || question.enunciado || '').trim(), file + ' has an empty prompt');
      assert.ok(String(question.TipoActividad || question.tipo_pregunta || question.type || '').trim(), file + ' has no activity type');
    }
    total += questions.length;
  }
  assert.equal(total, 1151);
  assert.equal(ids.size, 1151);
});

test('the seven empty banks stay empty and level selection requires a validated bank', () => {
  for (const file of emptyBanks) assert.deepEqual(JSON.parse(read(file)), [], file + ' must remain empty');
  assert.match(quiz, /refreshLevelBankAvailability/);
  assert.match(quiz, /bankAvailabilityState\[levelKey\] !== true/);
  assert.match(quiz, /Este banco no contiene reactivos válidos/);
  assert.match(html, /id="btn-basico"/);
});

test('QuizPro no longer invents persisted IDs and returns to levels instead of reloading', () => {
  const normalizerStart = config.indexOf('window.normalizeQuestion = function(q)');
  const normalizerEnd = config.indexOf('// [TAREA-20]', normalizerStart);
  assert.notEqual(normalizerStart, -1);
  assert.notEqual(normalizerEnd, -1);
  const normalizer = config.slice(normalizerStart, normalizerEnd);
  assert.doesNotMatch(normalizer, /Math\.random/);
  const transformStart = quiz.indexOf('function transformBankQuestions(data)');
  const transformEnd = quiz.indexOf('function getBalancedOptions', transformStart);
  assert.notEqual(transformStart, -1);
  assert.notEqual(transformEnd, -1);
  assert.doesNotMatch(quiz.slice(transformStart, transformEnd), /Math\.random/);
  const startStart = quiz.indexOf('function startQuiz()');
  const startEnd = quiz.indexOf('function calculateXP', startStart);
  assert.doesNotMatch(quiz.slice(startStart, startEnd), /location\.reload/);
  assert.match(quiz, /isQuestionBankRecordValid/);
  assert.match(quiz, /if \(isQuizLoading\) return/);
  assert.match(config, /La respuesta correcta no coincide con ninguna opción/);
});

test('QuizPro resolves the published grade and subject folder names', () => {
  assert.match(quiz, /"Informática Aplicada I": "Informatica_Aplicada"/);
  assert.match(quiz, /"Ofimática I": "Ofimatica"/);
  assert.match(quiz, /"Análisis y Diseño": "Analisis_Diseno"/);
});
