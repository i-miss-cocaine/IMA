(function(window, document, app) {
    /**
     * Lógica del sistema de Evaluación Inteligente (Quiz) - Versión 3.0
     * Refactorización: Matriz de Prerrequisitos, Acceso Cross-Grade y Centralización Académica.
     */

    var allPresentationQuestions = [];
    var currentQuizQuestions = [];
    var currentIndex = 0;
    var score = 0;
    var timerSeconds = 0;
    var timerInterval = null;
    var selectedAsignatura = '';
    var selectedDifficulty = '';
    var selectedGrado = '';
    var incorrectAnswers = [];
    var lastCorrectIndex = -1; // REQ: Restricción de Memoria Inmediata (A-149)
    var questionStartTime = 0;
    var responseChanges = 0;
    var currentStreak = 0;
    var sessionXP = 0;
    var levelAvailabilityRequestVersion = 0;
    var bankAvailabilityState = {};
    var isQuizLoading = false;

    // NUEVAS MÉTRICAS PSICOMÉTRICAS - ÍNDICE DE AUTENTICIDAD (IAK) v7.6
    var sessionResponseTimes = [];
    var sessionChanges = [];
    var sessionSuccessMap = []; // Registro de aciertos para análisis de patrones
    var academicConsistency = 100;
    var knowledgeAuthenticityIndex = 100;
    var externalConsultationRisk = 0;

    // REQ: Gamificación v7.0 (Modulo 4)
    var XP_CONFIG = {
        BASE: 100,
        FACTORS: {
            basico: 1.0,
            intermedio: 1.5,
            avanzado: 2.0
        },
        TIME: {
            MIN: 4000, // 4s
            OPTIMAL: 15000, // 15s (T_max / 2)
            MAX: 30000 // 30s
        },
        STREAK: {
            BONUS_PER_HIT: 0.03,
            MAX: 1.2
        },
        RANGES: [
            { label: 'Básico', min: 0, max: 1000, restriction: null },
            { label: 'Promedio', min: 1001, max: 3500, restriction: { level: 'Básico', minScore: 50 } },
            { label: 'Avanzado', min: 3501, max: 9000, restriction: { level: 'Básico', minScore: 100 } },
            { label: 'Experto', min: 9001, max: 20000, restriction: { level: 'Intermedio', minScore: 50 } },
            { label: 'Maestro', min: 20001, max: 45000, restriction: { level: 'Intermedio', minScore: 100 } },
            { label: 'Leyenda', min: 45001, max: Infinity, restriction: { level: 'Avanzado', minScore: 100 } }
        ]
    };

    var SEEN_QUESTIONS_KEY = 'quizpro_seen_questions';
    var SEEN_LIMIT = 200;

    window.userGameStats = {}; // Cache de logros para validación de bloqueos
    window.globalTopData = null;

    function initQuizPro() {
        // REQ: Estrategia Caché Primero (v7.6)
        if (app) {
            app.init('quizpro', false).then(function() {
                // Sincronización silenciosa en segundo plano
                loadPerformanceTable();
                loadGlobalTop();
            });
        } else {
            loadPerformanceTable();
            loadGlobalTop();
        }

        var handleAbandonment = function() {
            var quizScreen = document.getElementById('quiz-screen');
            if (quizScreen && !quizScreen.classList.contains('hidden')) {
                alert('Evaluación cancelada por abandono de ventana o cambio de pestaña.');
                location.reload();
            }
        };

        window.addEventListener('blur', handleAbandonment);
        document.addEventListener('visibilitychange', function() {
            if (document.visibilityState === 'hidden') handleAbandonment();
        });
    }

    function getStudentGrade() {
        var userRaw = localStorage.getItem('currentUser');
        var user = userRaw ? JSON.parse(userRaw) : null;
        if (!user) return 10;
        return window.parseGrade(user.grado);
    }

    function navigateToSubjects() {
        var grid = document.getElementById('subjects-grid');
        var userRaw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        var user = userRaw ? JSON.parse(userRaw) : null;
        var isTeacher = user && user.rol === 'Profesor';
        var userGradeNum = getStudentGrade();

        var subjectEntries = [];
        var userSection = user ? user.seccion : null;

        window.presentationData.forEach(function(gradeBlock) {
            var blockGradeNum = window.parseGrade(gradeBlock.grade);

            // Rule: Student can only visualize subjects of their current grade or lower
            if (isTeacher || blockGradeNum <= userGradeNum) {
                var seenInBlock = {};
                gradeBlock.subjects.forEach(function(subj) {
                    if (!isTeacher && userSection && !window.checkSectionHelper(subj.sections, userSection)) return;

                    var normName = window.normalizeSubject(subj.name);
                    if (seenInBlock[normName]) return;

                    subjectEntries.push({
                        name: normName,
                        gradeLabel: gradeBlock.grade,
                        gradeNum: blockGradeNum
                    });
                    seenInBlock[normName] = true;
                });
            }
        });

        subjectEntries.sort(function(a, b) {
            return (a.gradeNum - b.gradeNum) || a.name.localeCompare(b.name);
        });

        grid.innerHTML = subjectEntries.map(function(entry) {
            var isLocked = !isTeacher && checkCrossGradeLock(entry.name, entry.gradeLabel);

            var cardClass = isLocked ? 'opacity-60 grayscale cursor-not-allowed' : 'hover:shadow-md cursor-pointer';
            var lockIcon = isLocked ? '<i class="fas fa-lock text-xs ml-2 text-gray-400"></i>' : '';
            var clickAction = isLocked ? '' : "onclick=\"navigateToLevels('" + entry.name + "', '" + entry.gradeLabel + "')\"";

            return '<div class="subject-card p-6 bg-white border-2 border-gray-100 rounded-3xl shadow-sm transition-all text-center ' + cardClass + '" ' + clickAction + '>' +
                    '<div class="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4 text-xl">' +
                        '<i class="fas fa-book"></i>' +
                    '</div>' +
                    '<h3 class="font-bold text-gray-900 leading-tight">' + entry.name + ' ' + lockIcon + '</h3>' +
                    '<p class="text-[10px] font-bold text-gray-400 uppercase mt-2 tracking-widest">' + getSubjectLabel(entry.name) + '</p>' +
                    '<div class="mt-2 flex items-center justify-center gap-2">' +
                         '<span class="text-[8px] px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full font-bold uppercase">' + entry.gradeLabel + '</span>' +
                    '</div>' +
                    (isLocked ? '<p class="text-[8px] text-red-500 font-bold uppercase mt-2">Prerrequisito pendiente</p>' : '') +
                '</div>';
        }).join('');

        document.getElementById('home-screen').classList.add('hidden');
        document.getElementById('subjects-screen').classList.remove('hidden');
    }

    function checkCrossGradeLock(subjectName, targetGrade) {
        var targetGradeNum = window.parseGrade(targetGrade);

        if (targetGradeNum <= 10) return false;

        var userRaw = localStorage.getItem('currentUser');
        var user = userRaw ? JSON.parse(userRaw) : null;
        var userSection = user ? user.seccion : null;

        var statsArray = [];
        for (var key in (window.userGameStats || {})) {
            statsArray.push(window.userGameStats[key]);
        }

        var requiredGrades = [];
        if (targetGradeNum > 10) requiredGrades.push(10);
        if (targetGradeNum > 11) requiredGrades.push(11);

        var subjectsToApprove = []; // { name, gradeNum }
        window.presentationData.forEach(function(block) {
            var bg = window.parseGrade(block.grade);
            var isRequired = false;
            for(var i=0; i<requiredGrades.length; i++) { if(requiredGrades[i] === bg) isRequired = true; }

            if (isRequired) {
                block.subjects.forEach(function(s) {
                    if (userSection && !window.checkSectionHelper(s.sections, userSection)) return;

                    var name = window.normalizeSubject(s.name);
                    var alreadyAdded = false;
                    for(var j=0; j<subjectsToApprove.length; j++) {
                        if(subjectsToApprove[j].name === name && subjectsToApprove[j].gradeNum === bg) alreadyAdded = true;
                    }
                    if (!alreadyAdded) {
                        subjectsToApprove.push({ name: name, gradeNum: bg });
                    }
                });
            }
        });

        var levels = ['Básico', 'Intermedio', 'Avanzado'];
        for (var k=0; k<subjectsToApprove.length; k++) {
            var req = subjectsToApprove[k];
            for (var l=0; l<levels.length; l++) {
                var lvl = levels[l];
                var hasApproval = false;
                for(var m=0; m<statsArray.length; m++) {
                    var s = statsArray[m];
                    if(window.normalizeSubject(s.subject) === req.name &&
                       window.parseGrade(s.grade) === req.gradeNum &&
                       window.getStandardLevelName(s.level) === lvl &&
                       parseFloat(s.maxScore || 0) >= 70) {
                        hasApproval = true;
                        break;
                    }
                }
                if (!hasApproval) {
                    console.log("[QuizPro] Bloqueo Inter-Grado: Falta " + req.name + " " + lvl + " de " + req.gradeNum + "mo Grado.");
                    return true;
                }
            }
        }

        return false;
    }

    function getQuestionBankPath(subjectName, gradeLabel, levelName) {
        var gradeText = String(gradeLabel || "").trim().toLowerCase().normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "");
        if (["10", "11", "12", "decimo", "undecimo", "duodecimo", "10mo", "11no", "12mo", "ibtp", "iibtp", "iiibtp"].indexOf(gradeText) === -1) return null;
        var gradeNum = window.parseGrade ? window.parseGrade(gradeLabel) : parseInt(gradeLabel, 10);
        var gradeFolder = gradeNum === 10 ? "Decimo" : (gradeNum === 11 ? "Undecimo" : (gradeNum === 12 ? "Duodecimo" : null));
        if (!gradeFolder) return null;

        var mapping = {
            "Informática": "Informatica",
            "Informática I": "Informatica",
            "Informática Aplicada": "Informatica_Aplicada",
            "Informática Aplicada I": "Informatica_Aplicada",
            "Diseño Web": "Diseno_Web",
            "Programación": "Programacion",
            "Análisis y Diseño": "Analisis_Diseno",
            "Ofimática": "Ofimatica",
            "Ofimática I": "Ofimatica",
            "Programación II": "Programacion_2",
            "Programación Orientada a Objetos": "Programacion_Orientada_a_Objetos"
        };
        var asignaturaFolder = mapping[subjectName] || String(subjectName || "").normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "_");
        var rawLevel = window.getStandardLevelName ? window.getStandardLevelName(levelName) : levelName;
        var levelFile = String(rawLevel || "").toLowerCase().normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "") + ".json";
        var isRoot = window.location.pathname.indexOf("/juegos/") === -1;
        return (isRoot ? "" : "../") + "js/Banco_Preguntas/" + gradeFolder + "/" + asignaturaFolder + "/" + levelFile;
    }

    function isQuestionBankRecordValid(rawQuestion, subjectName, gradeLabel, levelName) {
        var normalized = window.normalizeQuestion(rawQuestion);
        if (!normalized || !window.validateQuestion(normalized).valid) return false;
        if (window.parseGrade(normalized.Grado) !== window.parseGrade(gradeLabel)) return false;
        if (window.normalizeSubject(normalized.Asignatura) !== window.normalizeSubject(subjectName)) return false;
        if (window.getStandardLevelName(normalized.Nivel) !== window.getStandardLevelName(levelName)) return false;
        return true;
    }

    function ensureBankAvailabilityNote(button) {
        if (!button || !button.parentNode) return null;
        var note = button.parentNode.querySelector(".bank-availability-note");
        if (!note) {
            note = document.createElement("p");
            note.className = "bank-availability-note text-[10px] font-bold text-amber-600 mt-2";
            button.parentNode.insertBefore(note, button.nextSibling);
        }
        return note;
    }

    function refreshLevelBankAvailability(subjectName, gradeLabel) {
        var requestVersion = ++levelAvailabilityRequestVersion;
        var levels = [
            { key: "basico", label: "Básico", button: document.getElementById("btn-basico"), card: document.getElementById("level-basico") },
            { key: "intermedio", label: "Intermedio", button: document.getElementById("btn-intermedio"), card: document.getElementById("level-intermedio") },
            { key: "avanzado", label: "Avanzado", button: document.getElementById("btn-avanzado"), card: document.getElementById("level-avanzado") }
        ];
        var checks = levels.map(function(item) {
            if (!item.button) return Promise.resolve({ item: item, available: false });
            item.progressionDisabled = item.button.disabled;
            item.originalHtml = item.button.innerHTML;
            item.note = ensureBankAvailabilityNote(item.button);
            item.button.disabled = true;
            item.button.textContent = "Verificando...";
            bankAvailabilityState[item.key] = null;
            if (item.note) item.note.textContent = "Verificando disponibilidad del banco...";
            var path = getQuestionBankPath(subjectName, gradeLabel, item.label);
            if (!path) return Promise.resolve({ item: item, available: false });
            return fetch(path, { cache: "no-store" }).then(function(response) {
                if (!response.ok) return [];
                return response.json();
            }).then(function(data) {
                var available = Array.isArray(data) && data.some(function(question) {
                    return isQuestionBankRecordValid(question, subjectName, gradeLabel, item.label);
                });
                return { item: item, available: available };
            }).catch(function() {
                return { item: item, available: false };
            });
        });
        Promise.all(checks).then(function(results) {
            if (requestVersion !== levelAvailabilityRequestVersion ||
                selectedAsignatura !== subjectName || selectedGrado !== gradeLabel) return;
            results.forEach(function(result) {
                var item = result.item;
                if (!item.button) return;
                bankAvailabilityState[item.key] = result.available === true;
                if (result.available === true) {
                    item.button.disabled = item.progressionDisabled === true;
                    item.button.innerHTML = item.originalHtml;
                    if (item.card) item.card.classList.toggle("locked", item.progressionDisabled === true);
                    if (item.note) item.note.textContent = "";
                } else {
                    item.button.disabled = true;
                    item.button.textContent = "No disponible";
                    if (item.card) item.card.classList.add("locked");
                    if (item.note) item.note.textContent = "Este banco no contiene reactivos válidos.";
                }
            });
        });
    }

    function navigateToLevels(subjectName, gradeLabel) {
        selectedAsignatura = subjectName;
        selectedGrado = gradeLabel;
        var btnBasic = document.getElementById("btn-basico");
        var cardBasic = document.getElementById("level-basico");
        if (btnBasic) { btnBasic.disabled = false; btnBasic.innerHTML = "Entrar"; }
        if (cardBasic) cardBasic.classList.remove("locked");
        document.getElementById('selected-subject-title').textContent = subjectName;

        var userRaw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        var user = userRaw ? JSON.parse(userRaw) : null;
        var isTeacher = user && user.rol === 'Profesor';

        var topContainer = document.getElementById('subject-top-container');
        var topNames = document.getElementById('subject-top-names');
        if (topContainer && topNames && window.globalTopData && window.globalTopData.subjectTops) {
            var topList = (window.globalTopData.subjectTops[gradeLabel] && window.globalTopData.subjectTops[gradeLabel][subjectName]) || null;
            if (topList && topList.length > 0) {
                topNames.textContent = topList.map(function(u) { return u.nombre; }).join(', ');
                topContainer.classList.remove('hidden');
            } else {
                topContainer.classList.add('hidden');
            }
        }

        var statsArray = [];
        for (var key in (window.userGameStats || {})) {
            statsArray.push(window.userGameStats[key]);
        }
        var targetGradeNum = window.parseGrade(gradeLabel);
        var targetSubjectNorm = window.normalizeSubject(subjectName);

        var relevantStats = statsArray.filter(function(s) {
            if (!s.subject || s.grade === undefined) return false;
            return window.normalizeSubject(s.subject) === targetSubjectNorm &&
                   window.parseGrade(s.grade) === targetGradeNum;
        });

        var getMetricsForLevel = function(lvlName) {
            var matches = relevantStats.filter(function(s) { return window.getStandardLevelName(s.level) === lvlName; });
            if (matches.length === 0) return { score: 0, icr: 0, ia: 0, mastery: 0 };

            return {
                score: Math.max.apply(Math, matches.map(function(m) { return parseFloat(m.maxScore || 0); })),
                icr: Math.max.apply(Math, matches.map(function(m) { return parseFloat(m.icr || 0); })),
                ia: Math.min.apply(Math, matches.map(function(m) { return parseFloat(m.ia || 100); })),
                mastery: Math.max.apply(Math, matches.map(function(m) { return parseFloat(m.dominio || 0); }))
            };
        };

        var basicMetrics = getMetricsForLevel('Básico');
        var interMetrics = getMetricsForLevel('Intermedio');

        var xpKey = "xp_" + targetSubjectNorm + "_" + gradeLabel;
        var currentXP = parseInt(localStorage.getItem(xpKey) || '0');

        var userRange = null;
        for(var i=0; i<XP_CONFIG.RANGES.length; i++) {
            var r = XP_CONFIG.RANGES[i];
            if(currentXP >= r.min && currentXP <= r.max) {
                userRange = r;
                break;
            }
        }
        if (!userRange) userRange = XP_CONFIG.RANGES[0];

        if (currentXP > 45000) {
            var allStats = [];
            for (var k in window.userGameStats) { allStats.push(window.userGameStats[k]); }

            var globalMastery = allStats.reduce(function(a, b) { return a + (b.dominio || 0); }, 0) / Math.max(allStats.length, 1);
            var globalICR = allStats.reduce(function(a, b) { return a + (b.icr || 0); }, 0) / Math.max(allStats.length, 1);
            var globalIA = allStats.reduce(function(a, b) { return a + (b.ia || 0); }, 0) / Math.max(allStats.length, 1);

            if (globalMastery >= 85 && globalICR >= 80 && globalIA <= 15) {
                userRange = { label: 'Leyenda' };
            } else {
                userRange = { label: 'Maestro' };
            }
        }

        var badgeHtml = '<div class="mt-4 flex flex-col items-center gap-2">' +
            '<span class="px-4 py-1 ' + (userRange.label === 'Leyenda' ? 'bg-amber-500 shadow-amber-200' : 'bg-indigo-600 shadow-indigo-100') + ' text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">' + userRange.label + '</span>' +
            '<p class="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">' + window.IMARegionalFormatters.formatNumber(currentXP, { maximumFractionDigits: 0 }) + ' XP ACUMULADA</p>' +
        '</div>';

        var existingBadge = document.getElementById('user-rank-badge');
        if (existingBadge) existingBadge.innerHTML = badgeHtml;
        else {
            var badgeContainer = document.createElement('div');
            badgeContainer.id = 'user-rank-badge';
            badgeContainer.innerHTML = badgeHtml;
            var subTitle = document.getElementById('selected-subject-title');
            if (subTitle) subTitle.parentNode.insertBefore(badgeContainer, subTitle.nextSibling);
        }

        var btnInter = document.getElementById('btn-intermedio');
        var cardInter = document.getElementById('level-intermedio');
        var btnAvan = document.getElementById('btn-avanzado');
        var cardAvan = document.getElementById('level-avanzado');

        var checkUnlock = function(metrics, targetLevel) {
            if (isTeacher) return true;

            var allGameStatsArray = [];
            for (var k in window.userGameStats) { allGameStatsArray.push(window.userGameStats[k]); }

            var totalAnswers = allGameStatsArray.reduce(function(sum, s) { return sum + (s.totalAttempts || 0); }, 0);
            if (totalAnswers < 30) return metrics.score >= 70;

            if (targetLevel === 'intermedio') {
                return metrics.score >= 70 && metrics.mastery >= 55 && metrics.icr >= 50 && metrics.ia <= 40 && totalAnswers >= 30;
            } else if (targetLevel === 'avanzado') {
                var dominatedTopics = relevantStats.filter(function(s) { return s.dominio >= 80; }).length;
                return metrics.score >= 75 && metrics.mastery >= 65 && metrics.icr >= 60 && metrics.ia <= 35 && totalAnswers >= 75 && dominatedTopics >= 3;
            }
            return metrics.score >= 70;
        };

        var localLevelsStateRaw = localStorage.getItem('levels_state');
        var localLevelsState = localLevelsStateRaw ? JSON.parse(localLevelsStateRaw) : {intermedio: {bloqueado: true}};
        var canUnlockInter = (localLevelsState.intermedio && !localLevelsState.intermedio.bloqueado) || checkUnlock(basicMetrics, 'intermedio');
        var canUnlockAvan = checkUnlock(interMetrics, 'avanzado');

        if (canUnlockInter) {
            btnInter.disabled = false;
            btnInter.innerHTML = 'Entrar';
            btnInter.classList.remove('bg-gray-300', 'cursor-not-allowed');
            btnInter.classList.add('bg-gray-900');
            cardInter.classList.remove('locked');
            var progI = cardInter.querySelector('.unlock-progress');
            if (progI) progI.parentNode.removeChild(progI);
        } else {
            btnInter.disabled = true;
            btnInter.innerHTML = '<i class="fas fa-lock mr-2"></i> Bloqueado';
            btnInter.classList.remove('bg-gray-900');
            btnInter.classList.add('bg-gray-300', 'cursor-not-allowed');
            cardInter.classList.add('locked');

            var progI = cardInter.querySelector('.unlock-progress');
            if (!progI) {
                progI = document.createElement('p');
                progI.className = 'unlock-progress text-[9px] font-bold text-red-500 mt-2 uppercase';
                btnInter.parentNode.insertBefore(progI, btnInter.nextSibling);
            }

            var allGameStatsArrayForBasic = [];
            for (var k in window.userGameStats) { allGameStatsArrayForBasic.push(window.userGameStats[k]); }
            var totalAnswersB = allGameStatsArrayForBasic.reduce(function(sum, s) { return sum + (s.totalAttempts || 0); }, 0);

            var reasonI = "Requieres 70% de precisión.";
            if (basicMetrics.score >= 70) {
                if (totalAnswersB < 30) reasonI = "Faltan " + (30 - totalAnswersB) + " preguntas evaluadas.";
                else if (basicMetrics.mastery < 55) reasonI = "Dominio insuficiente (Min 55%)";
                else if (basicMetrics.icr < 50) reasonI = "Confianza baja (Min 50%)";
                else if (basicMetrics.ia > 40) reasonI = "Adivinación alta (Max 40%)";
            }
            progI.textContent = "Bloqueado. " + reasonI;
        }

        if (canUnlockAvan) {
            btnAvan.disabled = false;
            btnAvan.innerHTML = 'Entrar';
            btnAvan.classList.remove('bg-gray-300', 'cursor-not-allowed');
            btnAvan.classList.add('bg-gray-900');
            cardAvan.classList.remove('locked');
            var progA = cardAvan.querySelector('.unlock-progress');
            if (progA) progA.parentNode.removeChild(progA);
        } else {
            btnAvan.disabled = true;
            btnAvan.innerHTML = '<i class="fas fa-lock mr-2"></i> Bloqueado';
            btnAvan.classList.remove('bg-gray-900');
            btnAvan.classList.add('bg-gray-300', 'cursor-not-allowed');
            cardAvan.classList.add('locked');

            var progA = cardAvan.querySelector('.unlock-progress');
            if (!progA) {
                progA = document.createElement('p');
                progA.className = 'unlock-progress text-[9px] font-bold text-red-500 mt-2 uppercase';
                btnAvan.parentNode.insertBefore(progA, btnAvan.nextSibling);
            }

            var allGameStatsArrayForInter = [];
            for (var k in window.userGameStats) { allGameStatsArrayForInter.push(window.userGameStats[k]); }
            var totalAnswersA = allGameStatsArrayForInter.reduce(function(sum, s) { return sum + (s.totalAttempts || 0); }, 0);

            var reasonA = "Requieres 75% de precisión.";
            if (interMetrics.score >= 75) {
                if (totalAnswersA < 75) reasonA = "Faltan " + (75 - totalAnswersA) + " preguntas evaluadas.";
                else if (interMetrics.mastery < 65) reasonA = "Dominio insuficiente (Min 65%)";
                else if (interMetrics.icr < 60) reasonA = "Confianza baja (Min 60%)";
                else if (interMetrics.ia > 35) reasonA = "Adivinación alta (Max 35%)";
                else {
                    var dominatedTopics = relevantStats.filter(function(s) { return s.dominio >= 80; }).length;
                    if (dominatedTopics < 3) reasonA = "Faltan " + (3 - dominatedTopics) + " temas dominados.";
                }
            }
            progA.textContent = "Bloqueado. " + reasonA;
        }

        refreshLevelBankAvailability(subjectName, gradeLabel);

        document.getElementById('subjects-screen').classList.add('hidden');
        document.getElementById('levels-screen').classList.remove('hidden');
    }

    function getSubjectLabel(name) {
        if (name.indexOf("Informatica") !== -1) return "Fundamentos";
        if (name.indexOf("Programacion") !== -1) return "Lógica y Código";
        if (name.indexOf("Diseno Web") !== -1) return "Frontend & UI";
        return "Academia";
    }


    function backToHome() {
        document.getElementById('subjects-screen').classList.add('hidden');
        document.getElementById('home-screen').classList.remove('hidden');
    }

    function backToSubjects() {
        document.getElementById('levels-screen').classList.add('hidden');
        document.getElementById('subjects-screen').classList.remove('hidden');
    }

    function backToLevelsAfterResult() {
        document.getElementById('result-screen').classList.add('hidden');
        if (selectedAsignatura) {
            navigateToLevels(selectedAsignatura, selectedGrado);
        } else {
            navigateToSubjects();
        }
    }

    function selectLevel(level) {
        var levelKey = String(level || "").toLowerCase();
        if (bankAvailabilityState[levelKey] !== true) {
            alert("Este nivel no está disponible porque no tiene un banco validado de reactivos.");
            return;
        }
        selectedDifficulty = level;
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen()["catch"](function(e) { console.warn("FS failed", e); });
        }
        if (window.requestWakeLock) window.requestWakeLock();
        startQuiz();
    }

    function shuffleArray(a) {
        var array = [];
        for(var k=0; k<a.length; k++) { array.push(a[k]); }

        for (var i = array.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var temp = array[i];
            array[i] = array[j];
            array[j] = temp;
        }
        return array;
    }

    function startQuiz() {
        if (isQuizLoading) return;
        isQuizLoading = true;
        allPresentationQuestions = [];
        var requestSubject = selectedAsignatura;
        var requestGrade = selectedGrado;
        var requestLevel = selectedDifficulty;
        document.getElementById('levels-screen').classList.add('hidden');
        document.getElementById('quiz-screen').classList.remove('hidden');

        loadQuestions(requestSubject, requestGrade, requestLevel).then(function(loadedQuestions) {
            isQuizLoading = false;
            if (requestSubject !== selectedAsignatura || requestGrade !== selectedGrado || requestLevel !== selectedDifficulty) {
                document.getElementById('quiz-screen').classList.add('hidden');
                document.getElementById('levels-screen').classList.remove('hidden');
                return;
            }
            allPresentationQuestions = Array.isArray(loadedQuestions) ? loadedQuestions : [];
            if (allPresentationQuestions.length === 0) {
                document.getElementById('quiz-screen').classList.add('hidden');
                document.getElementById('levels-screen').classList.remove('hidden');
                if (window.releaseWakeLock) window.releaseWakeLock();
                alert('No hay preguntas válidas para este banco. Seleccione otro nivel o asignatura.');
                return;
            }

            var reinforcementIdsRaw = localStorage.getItem('quizpro_reinforcement');
            var reinforcementIds = reinforcementIdsRaw ? JSON.parse(reinforcementIdsRaw) : [];
            var reinforcementQuestions = allPresentationQuestions.filter(function(q) { return reinforcementIds.indexOf(q.id) !== -1; });

            var seenIdsRaw = localStorage.getItem(SEEN_QUESTIONS_KEY);
            var seenIds = seenIdsRaw ? JSON.parse(seenIdsRaw) : [];
            var freshQuestions = allPresentationQuestions.filter(function(q) {
                return seenIds.indexOf(q.id) === -1 && reinforcementIds.indexOf(q.id) === -1;
            });

            if (freshQuestions.length < 5) {
                freshQuestions = allPresentationQuestions.filter(function(q) {
                    return reinforcementIds.indexOf(q.id) === -1;
                });
            }

            var pool = shuffleArray(reinforcementQuestions).concat(shuffleArray(freshQuestions));
            if (pool.length < 1) pool = allPresentationQuestions;

            var groupedBySource = {};
            freshQuestions.forEach(function(q) {
                if (!groupedBySource[q.source]) groupedBySource[q.source] = [];
                groupedBySource[q.source].push(q);
            });

            var sources = Object.keys(groupedBySource);
            for(var sIdx=0; sIdx<sources.length; sIdx++) {
                var src = sources[sIdx];
                groupedBySource[src] = shuffleArray(groupedBySource[src]);
            }

            var interleaved = [];
            var totalAdded = 0;

            while (totalAdded < freshQuestions.length) {
                for(var sIdx2=0; sIdx2<sources.length; sIdx2++) {
                    var src2 = sources[sIdx2];
                    if (groupedBySource[src2].length > 0) {
                        interleaved.push(groupedBySource[src2].shift());
                        totalAdded++;
                    }
                }
            }

            currentQuizQuestions = interleaved.length > 0 ? interleaved : pool;

            currentQuizQuestions = currentQuizQuestions
                .map(function(q) { return window.normalizeQuestion(q); })
                .filter(function(q) {
                    var qLevel = window.getStandardLevelName(q.nivel || selectedDifficulty);
                    var targetLevel = window.getStandardLevelName(selectedDifficulty);

                    if (qLevel !== targetLevel) {
                        console.log("[QuizPro] Pregunta excluida por nivel incorrecto: " + q.id + " (" + qLevel + " vs " + targetLevel + ")");
                        return false;
                    }

                    if (!isQuestionBankRecordValid(q, selectedAsignatura, selectedGrado, selectedDifficulty)) {
                        console.warn("[QuizPro] Pregunta descartada por ID, grado, asignatura, nivel o esquema:", q && q.id);
                        return false;
                    }

                    return true;
                })
                .slice(0, ((selectedDifficulty || "").toLowerCase() === 'basico' ? 30 : 15));

            currentIndex = 0;
            score = 0;
            timerSeconds = 0;
            currentStreak = 0;
            sessionXP = 0;
            incorrectAnswers = [];
            lastCorrectIndex = -1;
            sessionResponseTimes = [];
            sessionChanges = [];
            sessionSuccessMap = [];
            knowledgeAuthenticityIndex = 100;
            externalConsultationRisk = 0;

            if (currentQuizQuestions.length === 0) {
                document.getElementById('quiz-screen').classList.add('hidden');
                document.getElementById('levels-screen').classList.remove('hidden');
                if (window.releaseWakeLock) window.releaseWakeLock();
                alert('No hay reactivos que cumplan el esquema y los criterios seleccionados.');
                return;
            }

            startTimer();
            showQuestion();
        });
    }

    function calculateXP(isCorrect, level, responseTime) {
        if (app && app.calculateXP) {
            var baseXP = app.calculateXP(isCorrect, level, responseTime, 'quizpro');

            var modulationFactor = 1.0;
            var time = responseTime || 0;

            if (time < 2500 && isCorrect) {
                modulationFactor *= 0.5;
            }

            var maxOptimal = (level || "").toLowerCase() === 'avanzado' ? 25000 : 18000;
            if (time > maxOptimal && isCorrect) {
                var excess = (time - maxOptimal) / 10000;
                modulationFactor *= Math.max(0.4, 1.0 - (excess * 0.20));
            }

            if (time >= 5000 && time <= 12000 && isCorrect) {
                modulationFactor *= 1.10;
            }

            var finalXP = Math.round(baseXP * modulationFactor);

            var xpKey = "xp_" + selectedAsignatura + "_" + selectedGrado;
            var currentTotalXP = parseInt(localStorage.getItem(xpKey) || '0');
            if ((level || "").toLowerCase() === 'basico' && currentTotalXP >= 1500) return 0;

            return finalXP;
        }
        return 0;
    }

    function loadQuestions(subjectName, gradeLabel, levelName) {
        var targetSubject = subjectName || selectedAsignatura;
        var targetGrade = gradeLabel || selectedGrado;
        var targetLevel = levelName || selectedDifficulty;
        console.log("[QuizPro] Enrutamiento Local para: " + targetSubject + " (" + targetLevel + ")");

        var path = getQuestionBankPath(targetSubject, targetGrade, targetLevel);
        if (!path) {
            console.error("[QuizPro] Grado, asignatura o nivel sin ruta de banco válida.");
            return Promise.resolve([]);
        }
        console.log("[QuizPro] Intentando cargar desde: " + path);

        return fetch(path, { cache: "no-store" }).then(function(localRes) {
            if (!localRes.ok) {
                console.error("[QuizPro] Banco no disponible: " + path + " (" + localRes.status + ")");
                return [];
            }
            return localRes.json();
        }).then(function(localData) {
            if (!Array.isArray(localData) || localData.length === 0) {
                console.warn("[QuizPro] El banco está vacío o no tiene el esquema esperado: " + path);
                return [];
            }
            var validQuestions = localData.filter(function(question) {
                var valid = isQuestionBankRecordValid(question, targetSubject, targetGrade, targetLevel);
                if (!valid) console.warn("[QuizPro] Reactivo excluido por ID, grado, asignatura, nivel o esquema:", question && (question.id || question.PreguntaID));
                return valid;
            });
            if (validQuestions.length > 0) {
                var transformed = transformBankQuestions(validQuestions);
                console.log("[QuizPro] Reactivos válidos cargados: " + transformed.length + " de " + localData.length);
                return transformed;
            }
            console.warn("[QuizPro] No hay reactivos válidos en el banco: " + path);
            return [];
        }).catch(function(error) {
            console.error("[QuizPro] Fallo al cargar el banco local:", error);
            return [];
        });
    }

    function transformBankQuestions(data) {
        var bankQuestions = data.map(function(rawQ) {
            var q = window.normalizeQuestion(rawQ);

            var type = q.tipo_pregunta || q.TipoActividad || "Selección múltiple";
            var questionText = q.enunciado || q.Pregunta;
            var answer = q.respuesta_correcta_literal || q.RespuestaCorrecta;

            var options = (q.opciones_visibles && q.opciones_visibles.length > 0)
                          ? q.opciones_visibles
                          : [q.OpcionA, q.OpcionB, q.OpcionC, q.OpcionD].filter(function(o) { return o && o.trim() !== ""; });

            var items = q.items || [];
            var pairs = (q.parejas && q.parejas.length > 0) ? q.parejas : [];

            if (pairs.length > 0 && pairs[0].clave) {
                pairs = pairs.map(function(p) { return { term: p.clave, definition: p.valor }; });
            }

            if (type === 'ordering' && items.length === 0) {
                items = options;
            } else if ((type === 'matching' || type === 'memory' || type === 'emparejamiento') && pairs.length === 0) {
                options.forEach(function(opt) {
                    if (opt.indexOf('|') !== -1) {
                        var parts = opt.split('|');
                        pairs.push({ term: parts[0].trim(), definition: parts[1].trim() });
                    }
                });
            }

            return {
                id: q.id || q.PreguntaID || "",
                grado: q.Grado,
                question: questionText,
                options: options,
                items: items,
                pairs: pairs,
                answer: answer,
                type: type,
                explanation: q.Explicacion || q.explicacion,
                image: q.Imagen || q.imagen,
                subject: q.Asignatura || q.asignatura,
                nivel: q.Nivel || q.nivel,
                tags: [q.Tema || q.tema || "General"]
            };
        });

        bankQuestions.forEach(function(q) {
            if (q.options.length < 4 && (q.type === "Selección múltiple" || q.type === "opcion_multiple")) {
                var sameTopicAnswers = bankQuestions
                    .filter(function(other) { return other.id !== q.id && other.tags[0] === q.tags[0]; })
                    .map(function(other) { return other.answer; });

                while (q.options.length < 4 && sameTopicAnswers.length > 0) {
                    var extra = sameTopicAnswers.shift();
                    if (q.options.indexOf(extra) === -1) q.options.push(extra);
                }
            }
        });

        return bankQuestions;
    }

    function getBalancedOptions(options, correct) {
        var shuffled = shuffleArray(options.slice());
        var correctIdx = shuffled.indexOf(correct);

        var attempts = 0;
        while (correctIdx === lastCorrectIndex && attempts < 5) {
            shuffled = shuffleArray(options.slice());
            correctIdx = shuffled.indexOf(correct);
            attempts++;
        }

        lastCorrectIndex = correctIdx;
        return shuffled;
    }

    function showQuestion() {
        var q = currentQuizQuestions[currentIndex];
        if (!q) return;

        questionStartTime = Date.now();
        responseChanges = 0;

        var feedback = document.getElementById('feedback-msg');
        feedback.textContent = '';

        document.getElementById('progress-text').textContent = (currentIndex + 1) + " / " + currentQuizQuestions.length;
        document.getElementById('progress-bar').style.width = (((currentIndex + 1) / currentQuizQuestions.length) * 100) + "%";

        document.getElementById('question-text').innerHTML = window.sanitizarHTMLTecnico(q.question);

        var existingImg = document.getElementById('question-image');
        if (existingImg) existingImg.parentNode.removeChild(existingImg);

        if (q.image) {
            var img = document.createElement('img');
            img.id = 'question-image';
            img.src = window.convertDriveLink ? window.convertDriveLink(q.image) : q.image;
            img.className = 'quiz-image rounded-xl shadow-md mb-6 transition-all hover:scale-105';
            var qText = document.getElementById('question-text');
            qText.parentNode.insertBefore(img, qText.nextSibling);
        }

        var optionsContainer = document.getElementById('options-container');
        var fibContainer = document.getElementById('fib-container');
        var matchingContainer = document.getElementById('matching-container');

        optionsContainer.innerHTML = '';
        optionsContainer.classList.add('hidden');
        fibContainer.classList.add('hidden');
        matchingContainer.classList.add('hidden');

        var input = document.getElementById('fib-input');
        var fibBtn = fibContainer.querySelector('button');
        if (input) {
            input.disabled = false;
            input.value = '';
            input.onkeydown = function(e) { if(e.key === 'Enter') submitFib(); };
        }
        if (fibBtn) fibBtn.disabled = false;

        if (q.type === 'practice' || q.type === 'funcionalidad') {
            optionsContainer.classList.remove('hidden');
            var codeEl = document.createElement('div');
            codeEl.className = 'bg-gray-900 text-green-400 p-4 rounded-xl font-mono text-xs mb-6 overflow-x-auto whitespace-pre';
            codeEl.textContent = q.code;
            optionsContainer.appendChild(codeEl);

            var balancedP = getBalancedOptions(q.options, q.answer);
            balancedP.forEach(function(opt) {
                var btn = document.createElement('button');
                btn.className = 'option-card w-full p-4 text-left border-2 border-gray-100 rounded-xl font-medium text-gray-700 bg-white hover:bg-gray-50 transition-all';
                btn.innerHTML = window.sanitizarHTMLTecnico(opt);
                btn.onclick = function() { checkAnswer(opt, q.answer, btn); };
                optionsContainer.appendChild(btn);
            });
        } else if (q.type === 'transcription') {
            fibContainer.classList.remove('hidden');
            var targetEl = document.createElement('div');
            targetEl.className = 'bg-blue-50 text-blue-800 p-4 rounded-xl italic text-sm mb-6 border border-blue-100';
            targetEl.style.userSelect = 'none';
            targetEl.style.webkitUserSelect = 'none';
            targetEl.textContent = q.targetText || q.answer || "Error: Texto no encontrado";
            targetEl.oncontextmenu = function(e) { e.preventDefault(); };

            var existingTargetT = fibContainer.querySelector('.transcription-target');
            if (existingTargetT) existingTargetT.parentNode.removeChild(existingTargetT);
            targetEl.classList.add('transcription-target');
            fibContainer.insertBefore(targetEl, fibContainer.firstChild);

            var inputT = document.getElementById('fib-input');
            if (inputT) {
                inputT.placeholder = "Escribe aquí respetando ortografía...";
                inputT.disabled = false;
                inputT.readOnly = false;
                setTimeout(function() {
                    inputT.focus();
                    inputT.click();
                }, 500);
            }
        } else if (q.type === 'Verdadero y Falso' || q.type === 'verdadero_falso') {
            optionsContainer.classList.remove('hidden');
            var opts = ["Verdadero", "Falso"];
            opts.forEach(function(opt) {
                var btn = document.createElement('button');
                btn.className = 'option-card w-full p-6 text-center border-2 border-gray-100 rounded-2xl font-black text-gray-700 bg-white hover:bg-blue-50 hover:border-blue-200 transition-all uppercase tracking-widest text-sm';
                btn.textContent = opt;
                btn.onclick = function() {
                    var isLiteral = (String(q.answer || "").toLowerCase() === "verdadero" || String(q.answer || "").toLowerCase() === "falso");
                    var val = isLiteral ? opt : (opt === "Verdadero" ? "A" : "B");
                    checkAnswer(val, q.answer, btn);
                };
                optionsContainer.appendChild(btn);
            });
        } else if (q.type === 'Identificar el componente') {
            optionsContainer.classList.remove('hidden');
            var balancedI = getBalancedOptions(q.options, q.answer);
            balancedI.forEach(function(opt) {
                var btn = document.createElement('button');
                btn.className = 'option-card w-full p-4 text-center border-2 border-gray-100 rounded-xl font-bold text-gray-700 bg-white hover:bg-blue-50 transition-all uppercase tracking-tighter';
                btn.innerHTML = window.sanitizarHTMLTecnico(opt);
                btn.onclick = function() { checkAnswer(opt, q.answer, btn); };
                optionsContainer.appendChild(btn);
            });
        } else if (q.type === 'Completar espacios' || q.type === 'completion' || q.type === 'fill-in-the-blanks' || q.type === 'completacion') {
            fibContainer.classList.remove('hidden');
            var inputC = document.getElementById('fib-input');
            inputC.value = '';
            inputC.placeholder = "Tu respuesta...";
            setTimeout(function() { inputC.focus(); }, 100);
        } else if (q.type === 'memory') {
            matchingContainer.classList.remove('hidden');
            var pairsListM = document.getElementById('matching-pairs');

            pairsListM.innerHTML = '<div class="bg-blue-600/5 p-6 rounded-[2.5rem] border border-blue-100 mb-6">' +
                    '<div class="flex items-center justify-between mb-4">' +
                        '<p class="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Reto de Memoria</p>' +
                        '<div id="memory-stats" class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">' +
                            'Pares: <span id="matched-count" class="text-emerald-500">0</span> / ' + q.pairs.length +
                        '</div>' +
                    '</div>' +
                    '<div class="memory-grid" id="memory-grid"></div>' +
                '</div>';
            var grid = document.getElementById('memory-grid');

            var getIcon = function(tags) {
                var t = (tags || []).join(' ');
                if (t.indexOf("Programación") !== -1) return "fa-terminal";
                if (t.indexOf("Web") !== -1 || t.indexOf("HTML") !== -1) return "fa-code";
                if (t.indexOf("Ofimática") !== -1 || t.indexOf("Excel") !== -1) return "fa-file-alt";
                if (t.indexOf("Hardware") !== -1) return "fa-microchip";
                if (t.indexOf("Periféricos") !== -1) return "fa-keyboard";
                if (t.indexOf("Seguridad") !== -1) return "fa-shield-alt";
                return "fa-brain";
            };
            var icon = getIcon(q.tags || [q.Tema]);

            var memoryItems = shuffleArray(q.pairs.map(function(p) { return {v: p.term, k: p.term}; }).concat(q.pairs.map(function(p) { return {v: p.definition, k: p.term}; })));
            var selectedCards = [];
            var matchedCount = 0;

            memoryItems.forEach(function(item) {
                var card = document.createElement('div');
                card.className = 'memory-card group';
                card.innerHTML = '<div class="memory-card-inner shadow-lg group-hover:shadow-blue-200/50 transition-transform duration-500">' +
                        '<div class="memory-card-front flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200 rounded-2xl">' +
                            '<div class="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-2 group-hover:scale-110 transition-transform">' +
                                '<i class="fas ' + icon + ' text-blue-500/40 text-2xl"></i>' +
                            '</div>' +
                            '<span class="text-[8px] font-black text-slate-400 uppercase tracking-widest">Revelar</span>' +
                        '</div>' +
                        '<div class="memory-card-back flex items-center justify-center p-4 bg-white border-2 border-blue-500 rounded-2xl shadow-xl">' +
                            '<span class="text-[10px] font-bold text-gray-800 leading-tight text-center uppercase tracking-tighter">' + window.sanitizarHTMLTecnico(item.v) + '</span>' +
                        '</div>' +
                    '</div>';

                card.onclick = function() {
                    if (selectedCards.length < 2 && !card.classList.contains('revealed') && !card.classList.contains('matched')) {
                        card.classList.add('revealed');
                        selectedCards.push({card: card, item: item});

                        if (selectedCards.length === 2) {
                            if (selectedCards[0].item.k === selectedCards[1].item.k) {
                                setTimeout(function() {
                                    selectedCards.forEach(function(c) {
                                        c.card.classList.add('matched');
                                        var back = c.card.querySelector('.memory-card-back');
                                        back.classList.remove('border-blue-500');
                                        back.classList.add('border-emerald-500');
                                        back.classList.add('bg-emerald-50', 'scale-105');
                                        c.card.style.zIndex = "10";
                                    });
                                    matchedCount++;
                                    var mCountEl = document.getElementById('matched-count');
                                    if (mCountEl) mCountEl.textContent = matchedCount;
                                    score += (1 / q.pairs.length);
                                    selectedCards = [];

                                    if (matchedCount === q.pairs.length) {
                                        var finishBtn = document.getElementById('finish-memory-btn');
                                        finishBtn.classList.remove('bg-gray-400');
                                        finishBtn.classList.add('bg-emerald-600', 'animate-bounce', 'shadow-emerald-200');
                                        finishBtn.textContent = "¡Reto Completado! Continuar";
                                    }
                                }, 400);
                            } else {
                                setTimeout(function() {
                                    selectedCards.forEach(function(c) { c.card.classList.remove('revealed'); });
                                    selectedCards = [];
                                }, 800);
                            }
                        }
                    }
                };
                grid.appendChild(card);
            });

            var btnM = document.createElement('button');
            btnM.id = 'finish-memory-btn';
            btnM.className = 'w-full py-5 bg-gray-400 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl';
            btnM.textContent = "Validar Reto de Memoria";
            btnM.onclick = function() {
                if (matchedCount === q.pairs.length) {
                    currentIndex++;
                    if(currentIndex < currentQuizQuestions.length) showQuestion();
                    else endQuiz();
                } else {
                    alert("Debes encontrar todos los pares antes de continuar.");
                }
            };
            matchingContainer.appendChild(btnM);
        } else if (q.type === 'ordering') {
            matchingContainer.classList.remove('hidden');
            var pairsListO = document.getElementById('matching-pairs');
            pairsListO.innerHTML = '<div class="bg-gray-50 p-6 rounded-3xl border border-gray-100">' +
                    '<p class="text-[9px] font-black text-blue-500 uppercase tracking-widest mb-4">Estructura Lógica</p>' +
                    '<div class="space-y-2" id="ordering-list"></div>' +
                '</div>';
            var list = document.getElementById('ordering-list');

            var shuffledO = shuffleArray(q.items.slice());
            shuffledO.forEach(function(item, idx) {
                var el = document.createElement('div');
                el.className = 'p-4 bg-white border-2 border-gray-100 rounded-2xl cursor-move hover:border-blue-300 transition-all flex items-center justify-between group';
                el.innerHTML = '<div class="flex items-center gap-4">' +
                        '<span class="w-6 h-6 bg-blue-50 text-blue-400 rounded-lg flex items-center justify-center text-[10px] font-black">' + (idx+1) + '</span>' +
                        '<span class="text-xs font-bold text-gray-700 font-mono">' + window.sanitizarHTMLTecnico(item) + '</span>' +
                    '</div>' +
                    '<div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">' +
                        '<button class="w-8 h-8 bg-gray-100 rounded-lg hover:bg-gray-200" onclick="window.moveOrderItem(this, -1); event.stopPropagation();"><i class="fas fa-chevron-up text-[10px]"></i></button>' +
                        '<button class="w-8 h-8 bg-gray-100 rounded-lg hover:bg-gray-200" onclick="window.moveOrderItem(this, 1); event.stopPropagation();"><i class="fas fa-chevron-down text-[10px]"></i></button>' +
                    '</div>';
                list.appendChild(el);
            });

            window.moveOrderItem = function(btn, dir) {
                var row = btn.parentNode.parentNode;
                if (dir === -1 && row.previousElementSibling) row.parentNode.insertBefore(row, row.previousElementSibling);
                else if (dir === 1 && row.nextElementSibling) row.parentNode.insertBefore(row.nextElementSibling, row);
                responseChanges++;
                var children = list.children;
                for(var i=0; i<children.length; i++) {
                    children[i].querySelector('span').textContent = i + 1;
                }
            };

            window.submitMatching = function() {
                var currentOrder = [];
                var children = document.querySelectorAll('#ordering-list > div');
                for(var i=0; i<children.length; i++) {
                    currentOrder.push(children[i].querySelector('.font-mono').textContent.trim());
                }

                var allCorrect = true;
                q.items.forEach(function(item, idx) {
                    if (currentOrder[idx] !== item) allCorrect = false;
                });

                checkAnswer(allCorrect ? 'Orden Correcto' : 'Orden Incorrecto', 'Orden Correcto');
            };
        } else if (q.type === 'matching' || q.type === 'emparejamiento') {
            matchingContainer.classList.remove('hidden');
            var pairsListE = document.getElementById('matching-pairs');
            pairsListE.innerHTML = '';

            var shuffledDefs = shuffleArray(q.pairs.map(function(p) { return p.definition; }));
            var letters = "ABCDEFGHIJ";

            var html = '<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-left">' +
                    '<div class="bg-gray-100 p-3 rounded-xl">' +
                        '<p class="text-[10px] font-black uppercase text-gray-500 mb-2">Tabla A: Conceptos</p>' +
                        '<div class="space-y-2">' +
                            q.pairs.map(function(pair, i) { return '<div class="flex items-center gap-2 bg-white p-2 rounded-lg border border-gray-200">' +
                                    '<input type="text" maxlength="1" ' +
                                        'class="matching-letter-input w-8 h-8 text-center font-bold border-2 border-blue-100 rounded-lg focus:border-blue-500 outline-none uppercase text-xs" ' +
                                        'data-term="' + pair.term + '" ' +
                                        'oninput="responseChanges++" />' +
                                    '<span class="text-[11px] font-semibold text-gray-700">' + window.sanitizarHTMLTecnico(pair.term) + '</span>' +
                                '</div>'; }).join('') +
                        '</div>' +
                    '</div>' +
                    '<div class="bg-blue-50 p-3 rounded-xl">' +
                        '<p class="text-[10px] font-black uppercase text-blue-400 mb-2">Tabla B: Definiciones</p>' +
                        '<div class="space-y-2">' +
                            shuffledDefs.map(function(def, i) { return '<div class="flex items-start gap-2 text-[10px] leading-tight">' +
                                    '<span class="font-bold text-blue-600">' + letters[i] + ')</span>' +
                                    '<span class="text-gray-600">' + window.sanitizarHTMLTecnico(def) + '</span>' +
                                '</div>'; }).join('') +
                        '</div>' +
                    '</div>' +
                '</div>';
            pairsListE.innerHTML = html;

            window.currentMatchingMapping = {};
            q.pairs.forEach(function(pair) {
                var letterIdx = shuffledDefs.indexOf(pair.definition);
                window.currentMatchingMapping[pair.term] = letters[letterIdx];
            });

        } else if (q.type === 'completion' || q.type === 'fill-in-the-blanks') {
            fibContainer.classList.remove('hidden');
            var inputF = document.getElementById('fib-input');
            inputF.value = '';
            inputF.placeholder = "Tu respuesta...";
            setTimeout(function() { inputF.focus(); }, 100);
            var existingTargetF = fibContainer.querySelector('.transcription-target');
            if (existingTargetF) existingTargetF.parentNode.removeChild(existingTargetF);
        } else {
            optionsContainer.classList.remove('hidden');
            var balancedDef = getBalancedOptions(q.options, q.answer);
            balancedDef.forEach(function(opt) {
                var btn = document.createElement('button');
                btn.className = 'option-card w-full p-4 text-left border-2 border-gray-100 rounded-xl font-medium text-gray-700 bg-white hover:bg-gray-50 transition-all';
                btn.innerHTML = window.sanitizarHTMLTecnico(opt);
                btn.onclick = function() { checkAnswer(opt, q.answer, btn); };
                optionsContainer.appendChild(btn);
            });
        }
        registerSeenQuestion(q.id);
    }

    function registerSeenQuestion(id) {
        var seenIdsRaw = localStorage.getItem(SEEN_QUESTIONS_KEY);
        var seenIds = seenIdsRaw ? JSON.parse(seenIdsRaw) : [];
        if (seenIds.indexOf(id) === -1) {
            seenIds.push(id);
            if (seenIds.length > SEEN_LIMIT) seenIds.shift();
            localStorage.setItem(SEEN_QUESTIONS_KEY, JSON.stringify(seenIds));
        }
    }

    function checkAnswer(selected, correct, btn) {
        if (window.isProcessingAnswer) return;
        window.isProcessingAnswer = true;

        var responseTime = Date.now() - questionStartTime;
        var q = currentQuizQuestions[currentIndex];

        q = window.normalizeQuestion(q);
        var finalCorrect = correct || q.respuestaCorrecta || "No disponible";

        var cleanSelected = String(selected || "").trim();
        var cleanCorrect = String(finalCorrect || "").trim();
        var isCorrect = false;

        if (q && q.type === 'transcription') {
            isCorrect = cleanSelected === cleanCorrect;
        } else {
            isCorrect = (cleanSelected || "").toLowerCase() === (cleanCorrect || "").toLowerCase();
        }

        sessionResponseTimes.push(responseTime);
        sessionChanges.push(responseChanges);
        sessionSuccessMap.push(isCorrect);

        if (app && app.recordAction) {
            app.recordAction({
                asignatura: selectedAsignatura,
                nivel: window.getStandardLevelName(selectedDifficulty),
                preguntaId: q.id,
                tema: (q.tags && q.tags.length > 0) ? q.tags[0] : 'General',
                respuestaSeleccionada: selected,
                respuestaCorrecta: finalCorrect,
                esCorrecta: isCorrect,
                tiempoRespuesta: responseTime,
                cambiosRespuesta: responseChanges
            });
        }

        var allBtns = document.querySelectorAll('.option-card');
        var input = document.getElementById('fib-input');
        var fibBtn = document.querySelector('#fib-container button');

        allBtns.forEach(function(b) { b.disabled = true; });
        if(input) input.disabled = true;
        if(fibBtn) fibBtn.disabled = true;

        var feedback = document.getElementById('feedback-msg');

        if (isCorrect) {
            var xpGained = calculateXP(true, selectedDifficulty, responseTime);
            sessionXP += xpGained;

            var reinforcementIdsRaw = localStorage.getItem('quizpro_reinforcement');
            var reinforcementIds = reinforcementIdsRaw ? JSON.parse(reinforcementIdsRaw) : [];
            if (reinforcementIds.indexOf(q.id) !== -1) {
                reinforcementIds = reinforcementIds.filter(function(id) { return id !== q.id; });
                localStorage.setItem('quizpro_reinforcement', JSON.stringify(reinforcementIds));
                console.log("[REFUERZO] Pregunta " + q.id + " superada. Eliminada de la cola.");
            }

            if (btn) btn.classList.add('correct', 'border-emerald-500', 'bg-emerald-50', 'text-emerald-700');
            feedback.className = 'text-center h-8 font-bold text-emerald-500';
            feedback.textContent = "¡Correcto! +" + xpGained + " XP";
            score++;
            console.log("[QuizPro] Pregunta " + currentIndex + " Correcta. XP Ganada: " + xpGained);
        } else {
            calculateXP(false);

            var reinforcementIdsRaw = localStorage.getItem('quizpro_reinforcement');
            var reinforcementIds = reinforcementIdsRaw ? JSON.parse(reinforcementIdsRaw) : [];
            if (reinforcementIds.indexOf(q.id) === -1) {
                reinforcementIds.push(q.id);
                localStorage.setItem('quizpro_reinforcement', JSON.stringify(reinforcementIds));
                console.log("[REFUERZO] Pregunta " + q.id + " fallada. Añadida a cola de refuerzo.");
            }

            if (btn) btn.classList.add('incorrect', 'border-red-500', 'bg-red-50', 'text-red-700');
            feedback.className = 'text-center h-8 font-bold text-red-500';

            console.error("[QuizPro] Error en Pregunta " + currentIndex + ". Esperaba: " + finalCorrect + ", Recibió: " + selected);
            feedback.innerHTML = "Incorrecto. Era: " + window.sanitizarHTMLTecnico(finalCorrect);
            incorrectAnswers.push(q);

            allBtns.forEach(function(b) {
                var btnText = (b.textContent || "").trim().toLowerCase();
                var correctText = String(finalCorrect || "").trim().toLowerCase();
                if (finalCorrect && btnText === correctText) {
                    b.classList.add('correct', 'border-emerald-500', 'text-emerald-600', 'bg-emerald-50/50');
                }
            });
        }

        var scoreEl = document.getElementById('score');
        if (scoreEl) scoreEl.textContent = score + " / " + (currentIndex + 1);

        var attemptsRaw = localStorage.getItem("attempts_" + q.id);
        var attempts = attemptsRaw ? JSON.parse(attemptsRaw) : 0;
        localStorage.setItem("attempts_" + q.id, attempts + 1);

        setTimeout(function() {
            window.isProcessingAnswer = false;
            currentIndex++;
            if (currentIndex < currentQuizQuestions.length) showQuestion();
            else endQuiz();
        }, 1200);
    }

    function submitFib() {
        var val = document.getElementById('fib-input').value;
        var q = currentQuizQuestions[currentIndex];
        checkAnswer(val, q.answer);
    }

    function submitMatching() {
        var q = currentQuizQuestions[currentIndex];
        var inputs = document.querySelectorAll('.matching-letter-input');
        var selects = document.querySelectorAll('.matching-select');
        var allCorrect = true;

        if (inputs.length > 0) {
            inputs.forEach(function(input) {
                var term = input.getAttribute('data-term');
                var val = input.value.trim().toUpperCase();
                var correctLetter = window.currentMatchingMapping[term];

                if (val !== correctLetter) {
                    allCorrect = false;
                    input.classList.add('border-red-500', 'bg-red-50');
                } else {
                    input.classList.add('border-emerald-500', 'bg-emerald-50');
                }
                input.disabled = true;
            });
        } else {
            selects.forEach(function(sel) {
                var term = sel.getAttribute('data-term');
                var val = sel.value;
                var correctPair = null;
                for(var i=0; i<q.pairs.length; i++) { if(q.pairs[i].term === term) correctPair = q.pairs[i]; }

                if (val !== correctPair.definition) { allCorrect = false; sel.classList.add('border-red-500'); }
                else { sel.classList.add('border-green-500'); }
                sel.disabled = true;
            });
        }

        var feedback = document.getElementById('feedback-msg');
        if (allCorrect) {
            feedback.textContent = '¡Emparejamiento Correcto!';
            feedback.className = 'text-center h-8 font-bold text-emerald-500';
            score++;
        } else {
            feedback.textContent = 'Emparejamiento Incorrecto';
            feedback.className = 'text-center h-8 font-bold text-red-500';
            incorrectAnswers.push(currentQuizQuestions[currentIndex]);
        }

        var scoreEl = document.getElementById('score');
        if (scoreEl) scoreEl.textContent = score + " / " + (currentIndex + 1);

        setTimeout(function() {
            currentIndex++;
            if (currentIndex < currentQuizQuestions.length) showQuestion();
            else endQuiz();
        }, 2000);
    }

    function startTimer() {
        timerInterval = setInterval(function() {
            timerSeconds++;
            var mins = Math.floor(timerSeconds/60).toString();
            if (mins.length < 2) mins = "0" + mins;
            var secs = (timerSeconds%60).toString();
            if (secs.length < 2) secs = "0" + secs;
            var timerEl = document.getElementById('timer');
            if (timerEl) timerEl.textContent = mins + ":" + secs;
        }, 1000);
    }

    function runPsychometricEvaluation() {
        var totalQuestions = sessionSuccessMap.length;
        if (totalQuestions < 5) return;

        var accuracy = (score / totalQuestions) * 100;
        var avgTime = sessionResponseTimes.reduce(function(a,b){return a+b;}, 0) / totalQuestions;

        var variance = sessionResponseTimes.reduce(function(a,b){ return a + Math.pow(b - avgTime, 2); }, 0) / totalQuestions;
        var stdDev = Math.sqrt(variance);

        if (stdDev < 1500 && totalQuestions > 8) {
            knowledgeAuthenticityIndex -= 15;
            externalConsultationRisk += 20;
        }

        if (accuracy > 90 && avgTime > 20000) {
            knowledgeAuthenticityIndex -= 20;
            externalConsultationRisk += 30;
        }

        var history = [];
        for(var k in window.userGameStats) { if(k.indexOf('QuizPro_') === 0) history.push(window.userGameStats[k]); }
        if (history.length > 3) {
            var prevAvg = history.reduce(function(a,b){return a + (b.maxScore || 0);}, 0) / history.length;
            if (accuracy > (prevAvg + 40) && avgTime > 15000) {
                knowledgeAuthenticityIndex -= 10;
                externalConsultationRisk += 15;
            }
        }

        var extremeChanges = sessionChanges.filter(function(c){ return c > 3; }).length;
        if (extremeChanges > (totalQuestions / 3)) {
            knowledgeAuthenticityIndex -= 10;
        }

        academicConsistency = Math.max(0, 100 - (externalConsultationRisk * 0.5) - (extremeChanges * 5));

        knowledgeAuthenticityIndex = Math.max(10, Math.min(100, knowledgeAuthenticityIndex));
        externalConsultationRisk = Math.max(0, Math.min(100, externalConsultationRisk));

        console.log("[PSICOMETRÍA] IAK:", knowledgeAuthenticityIndex, "RCE:", externalConsultationRisk, "Consistencia:", academicConsistency);
    }

    function endQuiz() {
        clearInterval(timerInterval);
        runPsychometricEvaluation();

        document.getElementById('quiz-screen').classList.add('hidden');
        document.getElementById('result-screen').classList.remove('hidden');

        var finalPercent = Math.round((score / currentQuizQuestions.length) * 100);
        var approved = finalPercent >= 70;

        document.getElementById('final-score').textContent = finalPercent + "%";
        var mins = Math.floor(timerSeconds/60).toString();
        if (mins.length < 2) mins = "0" + mins;
        var secs = (timerSeconds%60).toString();
        if (secs.length < 2) secs = "0" + secs;
        document.getElementById('final-time').textContent = mins + ":" + secs;

        var recs = document.getElementById('recommendations-container');
        if (incorrectAnswers.length > 0) {
            var tagsList = [];
            incorrectAnswers.forEach(function(q) { if(q.tags) q.tags.forEach(function(t) { if(tagsList.indexOf(t) === -1) tagsList.push(t); }); });

            recs.innerHTML = '<div class="mt-6 p-4 bg-orange-50 rounded-2xl border border-orange-100 text-left">' +
                    '<p class="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2">Temas a reforzar</p>' +
                    '<div class="flex flex-wrap gap-2">' +
                        tagsList.map(function(tag) { return '<span class="px-2 py-1 bg-white border border-orange-200 text-orange-700 text-[10px] font-bold rounded-lg">' + window.getSanitizedAcademicText(tag) + '</span>'; }).join('') +
                    '</div>' +
                '</div>';
            recs.classList.remove('hidden');
        } else {
            recs.classList.add('hidden');
        }

        var title = document.getElementById('result-title');
        var icon = document.getElementById('result-icon');
        if (approved) {
            title.textContent = '¡Excelente Trabajo!';
            icon.className = 'w-24 h-24 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 bg-emerald-50 text-emerald-500';
            icon.innerHTML = '<i class="fas fa-trophy"></i>';
        } else {
            title.textContent = 'Puedes Mejorar';
            icon.className = 'w-24 h-24 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 bg-orange-50 text-orange-500';
            icon.innerHTML = '<i class="fas fa-redo"></i>';
        }

        var userRaw = localStorage.getItem('currentUser');
        var user = userRaw ? JSON.parse(userRaw) : null;
        var payload = {
            userId: user ? user.userId : null,
            nombreAlumno: user ? user.nombre : "Invitado",
            juego: "QuizPro",
            asignatura: selectedAsignatura,
            puntaje: finalPercent,
            nivel: window.getStandardLevelName(selectedDifficulty),
            grado: selectedGrado,
            xpGanada: sessionXP,
            fecha_logro: new Date().toISOString(),
            iak: knowledgeAuthenticityIndex,
            rce: externalConsultationRisk,
            consistencia: academicConsistency
        };

        var xpKey = "xp_" + selectedAsignatura + "_" + selectedGrado;
        var currentTotalXP = parseInt(localStorage.getItem(xpKey) || '0');
        var newXP = currentTotalXP + sessionXP;
        localStorage.setItem(xpKey, newXP);

        var lvlName = window.getStandardLevelName(selectedDifficulty);
        var statKey = "QuizPro_" + selectedAsignatura + "_" + selectedGrado + "_" + lvlName;

        if (!window.userGameStats[statKey] || finalPercent > (window.userGameStats[statKey].maxScore || 0)) {
            var existing = window.userGameStats[statKey] || {};
            window.userGameStats[statKey] = {
                subject: selectedAsignatura,
                level: lvlName,
                grade: selectedGrado,
                maxScore: Math.max(finalPercent, existing.maxScore || 0),
                totalAttempts: (existing.totalAttempts || 0) + 1,
                date: new Date().toISOString(),
                dominio: existing.dominio,
                icr: existing.icr,
                ia: existing.ia,
                iak: knowledgeAuthenticityIndex,
                rce: externalConsultationRisk,
                consistencia: academicConsistency
            };
        }

        if (lvlName === 'Básico' && approved) {
            var levelsStateRaw = localStorage.getItem('levels_state');
            var levelsState = levelsStateRaw ? JSON.parse(levelsStateRaw) : {intermedio: {bloqueado: true}};
            if(!levelsState.intermedio) levelsState.intermedio = {};
            levelsState.intermedio.bloqueado = false;
            localStorage.setItem('levels_state', JSON.stringify(levelsState));
            console.log("[QuizPro] Nivel Intermedio desbloqueado localmente (0ms).");
        }

        if (window.PersistenceManager) {
            window.PersistenceManager.set('local_progress', { totalXP: newXP }, xpKey);
            window.PersistenceManager.get('academic_stats').then(function(cached) {
                if (cached && cached.data) {
                    var updatedData = {};
                    for(var k in cached.data) { updatedData[k] = cached.data[k]; }
                    updatedData.data = window.userGameStats;
                    window.PersistenceManager.set('academic_stats', updatedData);
                } else {
                    window.PersistenceManager.set('academic_stats', window.userGameStats);
                }
            });
        }

        if (typeof fetchApi === 'function') {
            var analyticsPromise = Promise.resolve();
            if (app && app.pendingAnalytics) {
                analyticsPromise = Promise.all(app.pendingAnalytics);
            }

            analyticsPromise.then(function() {
                fetchApi('USER', 'saveGameResult', payload).then(function(res) {
                    if (res.status === 'success' && res.updatedStats) {
                        for(var k in res.updatedStats) { window.userGameStats[k] = res.updatedStats[k]; }
                        console.log("[QuizPro] Sincronización silenciosa completada.");
                        loadPerformanceTable();
                    }
                })["catch"](function(err) { console.warn("[QuizPro] Error en sincronización silenciosa (se mantiene estado local):", err); });
            });
        }
    }

    function loadGlobalTop() {
        var body = document.getElementById('global-top-body');
        if (!body) return;

        if (app && app.getLeaderboard) {
            app.getLeaderboard('quizpro', function(data) {
                renderGlobalTopHTML(data);
            });
        } else {
            fetchApi('USER', 'getGlobalTop', { gameId: 'quizpro' }, 0, {
                store: 'rankings',
                onUpdate: function(data) { renderGlobalTopHTML(data); }
            }).then(function(res) {
                if (res.status === 'success') renderGlobalTopHTML(res);
            });
        }
    }

    function renderGlobalTopHTML(res) {
        var body = document.getElementById('global-top-body');
        if (!body || !res || !res.global) return;
        var top5 = res.global.filter(function(u) { return u && (u.nombre || u.username || u.display_name); }).slice(0, 5);
        window.globalTopData = { global: top5, subjectTops: res.subjectTops };
        body.innerHTML = top5
            .map(function(user, idx) {
                var xp = parseInt(user.xp || 0);
                var range = null;
                for(var i=0; i<XP_CONFIG.RANGES.length; i++) {
                    var r = XP_CONFIG.RANGES[i];
                    if(xp >= r.min && xp <= r.max) { range = r; break; }
                }
                if(!range) range = XP_CONFIG.RANGES[0];

                return '<tr class="hover:bg-blue-50/30 transition-colors">' +
                    '<td class="px-6 py-4">' +
                        '<div class="flex items-center gap-3">' +
                            '<span class="w-6 h-6 flex items-center justify-center rounded-full ' + (idx === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500') + ' text-[10px] font-black">' + (idx + 1) + '</span>' +
                            '<div>' +
                                '<p class="font-bold text-gray-900 leading-none">' + (user.nombre || user.username || user.display_name || 'Usuario') + '</p>' +
                                '<p class="text-[9px] text-gray-400 font-bold uppercase mt-1">' + (user.grado || 'Grado N/A') + '</p>' +
                            '</div>' +
                        '</div>' +
                    '</td>' +
                    '<td class="px-6 py-4">' +
                        '<span class="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[8px] font-black uppercase tracking-widest border border-indigo-100">' + range.label + '</span>' +
                    '</td>' +
                    '<td class="px-6 py-4 text-right">' +
                        '<span class="text-sm font-black ' + ((user.promedio || 0) >= 70 ? 'text-emerald-600' : 'text-gray-400') + '">' + (user.promedio || 0) + '%</span>' +
                    '</td>' +
                    '<td class="px-6 py-4 text-right">' +
                        '<span class="text-[10px] font-bold text-gray-500">' + window.IMARegionalFormatters.formatNumber(xp, { maximumFractionDigits: 0 }) + '</span>' +
                    '</td>' +
                '</tr>';
            }).join('');

        if (res.global.length === 0) {
            body.innerHTML = '<tr><td colspan="4" class="px-6 py-8 text-center text-gray-400 text-xs italic">Aún no hay puntuaciones globales registradas</td></tr>';
        }
    }

    function loadPerformanceTable() {
        var container = document.getElementById('performance-table-body');
        if (!container) return;

        if (app && app.getPersonalRecord) {
            app.getPersonalRecord(function(data) {
                renderPerformanceHTML(data);
            });
        } else {
            var userRaw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
            var user = userRaw ? JSON.parse(userRaw) : null;
            if (user) {
                fetchApi('USER', 'getGameStats', { userId: user.userId }, 0, {
                    store: 'academic_stats',
                    onUpdate: function(data) { renderPerformanceHTML(data); }
                }).then(function(res) {
                    if (res && (res.status === 'success' || res.data || res.allHistory)) renderPerformanceHTML(res);
                });
            }
        }
    }

    function renderPerformanceHTML(res) {
        var container = document.getElementById('performance-table-body');
        if (!container) return;

        // Normalización de datos (Hallazgo Core)
        var data = res.data || (res.status === 'success' ? {} : res);
        if (res.id && !res.data) data = res; // Si viene un sobre de persistence
        window.userGameStats = data;

        var history = res.allHistory || [];

        var approvedCount = 0;
        var allMistakeTags = [];

        var hits = 0;
        var misses = 0;
        var totalSpeed = 0;
        var hitSpeedCount = 0;
        var impulsiveCount = 0;

        var minTimes = { 'verdadero_falso': 3000, ' Seleccion múltiple': 4000, 'emparejamiento': 8000, 'ordering': 12000, 'completacion': 15000 };

        history.forEach(function(h) {
            if (h[3] === 'QuizPro' && parseFloat(h[5]) < 70) {
                if(allMistakeTags.indexOf(h[4]) === -1) allMistakeTags.push(h[4]);
            }

            if (h.length > 10) {
                var isCorrect = String(h[12]) === "true";
                var time = parseFloat(h[13]) || 0;
                var type = h[4];

                if (isCorrect) {
                    hits++;
                    totalSpeed += time;
                    hitSpeedCount++;
                } else {
                    misses++;
                }

                if (time > 0 && minTimes[type] && time < minTimes[type]) {
                    impulsiveCount++;
                }
            }
        });

        var aeRatio = hits / Math.max(misses, 1);
        var avgSpeed = hitSpeedCount > 0 ? (totalSpeed / hitSpeedCount / 1000) : 0;
        var impulsivity = history.length > 0 ? Math.round((impulsiveCount / history.length) * 100) : 0;

        var elHits = document.getElementById('v2-hits');
        var elMisses = document.getElementById('v2-misses');
        var elRatio = document.getElementById('v2-ae-ratio');
        var elSpeed = document.getElementById('v2-speed');
        var elImp = document.getElementById('v2-impulsivity');

        if (elHits) elHits.textContent = hits;
        if (elMisses) elMisses.textContent = misses;
        if (elRatio) elRatio.textContent = window.formatearMetricaPsicométrica ? window.formatearMetricaPsicométrica(aeRatio) : aeRatio.toFixed(1);
        if (elSpeed) elSpeed.textContent = (window.formatearMetricaPsicométrica ? window.formatearMetricaPsicométrica(avgSpeed) : avgSpeed.toFixed(1)) + "s";
        if (elImp) elImp.textContent = impulsivity + "%";

        var latestICR = 0, latestIA = 0, latestMastery = 0, totalXP = 0;
        var qProLogs = history.filter(function(h) { return h.length > 15; });
        if (qProLogs.length > 0) {
            var last = qProLogs[qProLogs.length - 1];
            latestICR = parseFloat(last[17]) || 0;
            latestIA = parseFloat(last[18]) || 0;
            latestMastery = parseFloat(last[19]) || 0;
            totalXP = qProLogs.reduce(function(s, l) { return s + (parseFloat(l[20]) || 0); }, 0);
        }

        var elMastery = document.getElementById('v2-mastery');
        var elICR = document.getElementById('v2-icr');
        var elIA = document.getElementById('v2-ia');
        var elXP = document.getElementById('v2-total-xp');
        var calBadge = document.getElementById('calibration-badge');

        if (elMastery) elMastery.textContent = (window.formatearMetricaPsicométrica ? window.formatearMetricaPsicométrica(latestMastery) : latestMastery.toFixed(2)) + "%";
        if (elICR) elICR.textContent = (window.formatearMetricaPsicométrica ? window.formatearMetricaPsicométrica(latestICR) : latestICR.toFixed(2)) + "%";
        if (elIA) elIA.textContent = (window.formatearMetricaPsicométrica ? window.formatearMetricaPsicométrica(latestIA) : latestIA.toFixed(2)) + "%";
        if (elXP) elXP.textContent = window.IMARegionalFormatters.formatNumber(Math.round(totalXP), { maximumFractionDigits: 0 });

        if (calBadge) {
            if (qProLogs.length > 0 && qProLogs.length < 30) calBadge.classList.remove('hidden');
            else calBadge.classList.add('hidden');
        }

        var statsEntries = [];
        for(var key in window.userGameStats) { if(key.indexOf('QuizPro_') === 0) statsEntries.push([key, window.userGameStats[key]]); }

        container.innerHTML = statsEntries
            .map(function(pair) {
                var s = pair[1];
                if (s.maxScore >= 70) approvedCount++;
                return '<tr class="border-b border-gray-50 text-[11px]">' +
                        '<td class="py-3 font-bold text-gray-700">' + window.getSanitizedAcademicText(s.subject) + '</td>' +
                        '<td class="py-3 capitalize text-blue-600 font-semibold">' + window.getSanitizedAcademicText(s.level) + ' (' + window.getSanitizedAcademicText(s.grade) + ')</td>' +
                        '<td class="py-3 font-black text-gray-900">' + s.maxScore + '%</td>' +
                    '</tr>';
            }).join('');

        var approvedEl = document.getElementById('total-approvals');
        if (approvedEl) approvedEl.textContent = approvedCount;

        var reinforcementSection = document.getElementById('reinforcement-feedback');
        var tagsContainer = document.getElementById('reinforcement-tags');
        if (allMistakeTags.length > 0 && tagsContainer) {
            if(reinforcementSection) reinforcementSection.classList.remove('hidden');
            tagsContainer.innerHTML = allMistakeTags.map(function(tag) {
                return '<span class="px-2 py-1 bg-white border border-orange-200 text-orange-700 text-[10px] font-bold rounded-lg">' + window.getSanitizedAcademicText(tag) + '</span>';
            }).join('');
        }

        // Forzar visibilidad del dashboard si hay datos
        var dashboard = document.getElementById('performance-dashboard');
        if (dashboard && (statsEntries.length > 0 || history.length > 0)) {
            dashboard.classList.remove('hidden');
        }

        if (history.length > 0) {
            renderDiagnosis(history);
        }
    }

    function renderDiagnosis(history) {
        var strongEl = document.getElementById('v2-strong-topic');
        var weakEl = document.getElementById('v2-weak-topic');
        var linkContainer = document.getElementById('v2-recommendation-link');
        if (!strongEl || !weakEl) return;

        var topics = {};
        history.forEach(function(h) {
            if (h.length < 15) return;
            var tema = h[6];
            if (!tema || tema === 'General') return;

            if (!topics[tema]) topics[tema] = { hits: 0, total: 0 };
            var isCorrect = String(h[12]) === "true";
            topics[tema].total++;
            if (isCorrect) topics[tema].hits++;
        });

        var topicStats = [];
        var tNames = Object.keys(topics);
        for(var i=0; i<tNames.length; i++) {
            var tema = tNames[i];
            var s = topics[tema];
            topicStats.push({ tema: tema, mastery: (s.hits / s.total) * 100, total: s.total });
        }
        topicStats = topicStats.filter(function(t) { return t.total >= 5; });

        if (topicStats.length === 0) {
            strongEl.textContent = "Datos insuficientes para generar diagnóstico.";
            weakEl.textContent = "Datos insuficientes para generar diagnóstico.";
            return;
        }

        topicStats.sort(function(a, b) { return b.mastery - a.mastery; });
        var strong = topicStats[0];
        var weak = topicStats[topicStats.length - 1];

        strongEl.textContent = strong.tema + " (" + window.redondearMetrica(strong.mastery) + "%)";
        weakEl.textContent = weak.tema + " (" + window.redondearMetrica(weak.mastery) + "%)";

        renderPsychometricCharts(history);

        if (weak.mastery < 70) {
            var findPresentation = function(tName) {
                if (!window.presentationData) return null;
                for (var gIdx=0; gIdx<window.presentationData.length; gIdx++) {
                    var grade = window.presentationData[gIdx];
                    for (var sIdx=0; sIdx<grade.subjects.length; sIdx++) {
                        var subject = grade.subjects[sIdx];
                        for (var tIdx=0; tIdx<subject.topics.length; tIdx++) {
                            var topic = subject.topics[tIdx];
                        if ((topic.title || "").toLowerCase().indexOf((tName || "").toLowerCase()) !== -1 ||
                            (tName || "").toLowerCase().indexOf((topic.title || "").toLowerCase()) !== -1) {
                                return topic.file;
                            }
                        }
                    }
                }
                return null;
            };

            var file = findPresentation(weak.tema);
            if (file && linkContainer) {
                linkContainer.innerHTML = '<a href="' + file + '" target="_blank" class="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-700 transition-all shadow-lg shadow-orange-200">' +
                        '<i class="fas fa-book-open"></i> Repasar Tema' +
                    '</a>';
                linkContainer.classList.remove('hidden');
            }
        }
    }

    function renderPsychometricCharts(history) {
        var radarEl = document.getElementById('psychometric-radar-chart');
        var trendEl = document.getElementById('learning-trend-chart');
        var radarCtx = radarEl ? radarEl.getContext('2d') : null;
        var trendCtx = trendEl ? trendEl.getContext('2d') : null;

        if (!radarCtx || !trendCtx || history.length === 0) return;

        var qProLogs = history.filter(function(h) { return h.length > 15; });
        var latestICR = 0, latestIA = 0, latestMastery = 0;

        if (qProLogs.length > 0) {
            var last = qProLogs[qProLogs.length - 1];
            latestICR = parseFloat(last[17]) || 0;
            latestIA = parseFloat(last[18]) || 0;
            latestMastery = parseFloat(last[19]) || 0;
        }

        if (window.radarChartInstance) window.radarChartInstance.destroy();
        window.radarChartInstance = new Chart(radarCtx, {
            type: 'radar',
            data: {
                labels: ['Confianza (ICR)', 'Dominio (Mastery)', 'Adivinación (IA)'],
                datasets: [{
                    label: 'Estado Cognitivo',
                    data: [latestICR, latestMastery, 100 - latestIA],
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    pointBackgroundColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 2
                }]
            },
            options: {
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100,
                        ticks: { display: false }
                    }
                },
                plugins: { legend: { display: false } }
            }
        });

        var recentLogs = qProLogs.slice(-10);
        var scores = recentLogs.map(function(h) { return parseFloat(h[5]); });
        var labels = scores.map(function(_, i) { return "S" + (i+1); });

        if (window.trendChartInstance) window.trendChartInstance.destroy();
        window.trendChartInstance = new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Promedio de Sesión',
                    data: scores,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3,
                    pointRadius: 4,
                    pointBackgroundColor: '#10b981'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, max: 100, ticks: { font: { size: 8 } } },
                    x: { ticks: { font: { size: 8 } } }
                },
                plugins: { legend: { display: false } }
            }
        });
    }

    function exitGame() {
        if (window.returnToMainContent) {
            window.returnToMainContent();
        } else {
            window.location.href = '../index.html?action=show-activities';
        }
    }

    // Exportar funciones globales
    window.initQuizPro = initQuizPro;
    window.navigateToSubjects = navigateToSubjects;
    window.navigateToLevels = navigateToLevels;
    window.backToHome = backToHome;
    window.backToSubjects = backToSubjects;
    window.backToLevelsAfterResult = backToLevelsAfterResult;
    window.selectLevel = selectLevel;
    window.loadPerformanceTable = loadPerformanceTable;
    window.submitFib = submitFib;
    window.submitMatching = submitMatching;
    window.exitGame = exitGame;

})(window, document, window.GamesAdapter);
