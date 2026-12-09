/**
 * IMA Presentation Engine v2.6
 * Centralized logic for navigation, security, and dynamic evaluation.
 * Optimized for ES5 legacy compatibility, Zoom resistance, and PWA/Mobile support.
 */

(function(window) {
    var PresentationEngine = {
        currentSlide: 0,
        slides: [],
        quizQuestions: [],
        currentQuizIndex: 0,
        quizStarted: false,
        quizLoadError: "",

        init: function() {
            this.slides = document.querySelectorAll('.slide');
            if (this.slides.length !== 16) console.warn("[PresentationEngine] Se esperaban 16 diapositivas; encontradas: " + this.slides.length);
            this.setupNavigation();
            this.setupFullscreen();
            this.setupSecurity();

            // Set initial state
            history.replaceState({ type: 'presentation-slide', slideIndex: 0 }, '');
            this.showSlide(0, false);

            if (window.presentationMetadata) {
                this.loadQuizFromBank();
            }

            console.log("[PresentationEngine] Initialized with " + this.slides.length + " slides.");
        },

        setupNavigation: function() {
            var self = this;
            var nextBtn = document.getElementById('next-btn');
            var prevBtn = document.getElementById('prev-btn');
            var container = document.getElementById('presentation-container');

            if (nextBtn) {
                nextBtn.onclick = function(e) {
                    if (e.stopPropagation) e.stopPropagation();
                    if (self.pendingCoverClickTimer) clearTimeout(self.pendingCoverClickTimer);
                    self.pendingCoverClickTimer = null;
                    self.nextSlide();
                };
            }
            if (prevBtn) {
                prevBtn.onclick = function(e) {
                    if (e.stopPropagation) e.stopPropagation();
                    if (self.pendingCoverClickTimer) clearTimeout(self.pendingCoverClickTimer);
                    self.pendingCoverClickTimer = null;
                    self.prevSlide();
                };
            }

            document.addEventListener('keydown', function(e) {
                if (self.pendingCoverClickTimer) clearTimeout(self.pendingCoverClickTimer);
                self.pendingCoverClickTimer = null;
                if (e.keyCode === 39) self.nextSlide(); // Arrow Right
                if (e.keyCode === 37) self.prevSlide(); // Arrow Left
                if (e.keyCode === 32) { // Space
                    if (e.preventDefault) e.preventDefault();
                    self.nextSlide();
                }
            });

            var lastClickTime = 0;
            var swipeClick = null;
            if (container) {
                container.addEventListener('click', function(e) {
                    // Ignore clicks on interactive elements
                    if (e.target.closest('.quiz-option, a, .concept-box, button')) return;

                    var now = new Date().getTime();
                    if (swipeClick && now <= swipeClick.until &&
                        Math.abs(e.clientX - swipeClick.x) < 30 && Math.abs(e.clientY - swipeClick.y) < 30) {
                        swipeClick = null;
                        return;
                    }
                    if (swipeClick && now > swipeClick.until) swipeClick = null;
                    if (window.innerWidth > 768 && self.currentSlide === 0) {
                        if (e.detail > 1) {
                            if (self.pendingCoverClickTimer) clearTimeout(self.pendingCoverClickTimer);
                            self.pendingCoverClickTimer = null;
                            return;
                        }
                        if (self.pendingCoverClickTimer) clearTimeout(self.pendingCoverClickTimer);
                        self.pendingCoverClickTimer = setTimeout(function() {
                            self.pendingCoverClickTimer = null;
                            self.nextSlide();
                        }, 500);
                        return;
                    }
                    if (now - lastClickTime < 300) return; // Debounce
                    lastClickTime = now;

                    var width = container.clientWidth;
                    var clickX = e.clientX;

                    if (window.innerWidth <= 768) {
                        // Mobile: 30% Left = Prev, 70% Right = Next
                        if (clickX < (width * 0.30)) self.prevSlide();
                        else self.nextSlide();
                    } else {
                        self.nextSlide();
                    }
                });

                var touchStartX = null;
                var touchStartY = null;
                container.addEventListener('touchstart', function(e) {
                    if (e.touches.length !== 1 || !e.changedTouches.length) {
                        touchStartX = null;
                        touchStartY = null;
                        return;
                    }
                    touchStartX = e.changedTouches[0].screenX;
                    touchStartY = e.changedTouches[0].screenY;
                }, { passive: true });

                container.addEventListener('touchend', function(e) {
                    if (touchStartX === null || touchStartY === null || !e.changedTouches.length) return;
                    var diffX = touchStartX - e.changedTouches[0].screenX;
                    var diffY = touchStartY - e.changedTouches[0].screenY;
                    touchStartX = null;
                    touchStartY = null;
                    // Navigate only for a predominantly horizontal swipe.
                    if (Math.abs(diffX) > 50 && Math.abs(diffX) > Math.abs(diffY)) {
                        swipeClick = {
                            x: e.changedTouches[0].clientX,
                            y: e.changedTouches[0].clientY,
                            until: new Date().getTime() + 400
                        };
                        if (diffX > 0) self.nextSlide();
                        else self.prevSlide();
                    }
                }, { passive: true });

                container.addEventListener('touchcancel', function() {
                    touchStartX = null;
                    touchStartY = null;
                }, { passive: true });
            }
        },

        setupFullscreen: function() {
            var self = this;
            var container = document.getElementById('presentation-container');
            if (!container) return;

            container.addEventListener('dblclick', function(e) {
                // Mechanism: Only trigger on Portada (Slide 1)
                if (self.currentSlide !== 0) return;
                if (self.pendingCoverClickTimer) clearTimeout(self.pendingCoverClickTimer);
                self.pendingCoverClickTimer = null;
                if (e.target.closest('.quiz-option, a, button')) return;

                if (!document.fullscreenElement && !document.webkitFullscreenElement) {
                    var el = document.documentElement;
                    var rfs = el.requestFullscreen || el.webkitRequestFullScreen || el.mozRequestFullScreen || el.msRequestFullscreen;
                    if (rfs) rfs.call(el);
                } else {
                    var efs = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
                    if (efs) efs.call(document);
                }
            });

            var events = ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'];
            for (var i = 0; i < events.length; i++) {
                document.addEventListener(events[i], function() { self.handleUIState(); });
            }

            window.addEventListener('resize', function() {
                // Zoom Resistance: check every resize
                self.handleUIState();
            });
        },

        setupSecurity: function() {
            document.body.style.userSelect = 'none';
            document.body.style.webkitUserSelect = 'none';
            document.body.style.msUserSelect = 'none';
            document.body.style.mozUserSelect = 'none';
        },

        handleUIState: function() {
            var header = document.getElementById('main-header') || document.getElementById('page-header');
            var footer = document.getElementById('main-footer') || document.getElementById('page-footer');
            var mobileNav = document.querySelector('.mobile-bottom-nav');
            var controls = document.getElementById('controls-wrapper');
            var presentationContainer = document.getElementById('presentation-container');

            // Zoom resistance rule: window.innerHeight >= (screen.height - 15)
            // This detects if the window is maximized or at high zoom level occupying most of screen
            var isWindowFull = (window.innerHeight >= (window.screen.height - 15));
            var isNativeFull = !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement);
            var shouldHide = isWindowFull || isNativeFull;

            if (header) {
                if (shouldHide) header.classList.add('hide-element');
                else header.classList.remove('hide-element');
            }
            if (footer) {
                if (shouldHide) footer.classList.add('hide-element');
                else footer.classList.remove('hide-element');
            }
            if (mobileNav) {
                if (shouldHide) mobileNav.classList.add('hide-element');
                else mobileNav.classList.remove('hide-element');
            }
            if (controls) {
                if (shouldHide) controls.classList.add('hide-element');
                else controls.classList.remove('hide-element');
            }

            // Adjustment for main margin when header is hidden
            var main = document.querySelector('main');
            if (main) {
                if (shouldHide) {
                    main.style.marginTop = '0';
                    main.style.height = '100vh';
                    if (presentationContainer) presentationContainer.style.height = '100vh';
                } else {
                    main.style.marginTop = '';
                    main.style.height = '';
                    if (presentationContainer) presentationContainer.style.height = '';
                }
            }
        },

        showSlide: function(n, pushState) {
            if (this.slides.length === 0) return;

            // pushState default to true if not provided
            if (pushState === undefined) pushState = true;

            this.slides[this.currentSlide].classList.remove('active');

            this.currentSlide = n;
            if (this.currentSlide < 0) this.currentSlide = 0;
            if (this.currentSlide >= this.slides.length) this.currentSlide = this.slides.length - 1;

            var activeSlide = this.slides[this.currentSlide];
            activeSlide.classList.add('active');

            var counter = document.getElementById('slide-counter');
            if (counter) counter.innerHTML = (this.currentSlide + 1) + ' / ' + this.slides.length;

            var prevBtn = document.getElementById('prev-btn');
            var nextBtn = document.getElementById('next-btn');
            if (prevBtn) prevBtn.disabled = (this.currentSlide === 0);
            if (nextBtn) nextBtn.disabled = (this.currentSlide === this.slides.length - 1);

            if (pushState) {
                // Optimized state push: prevent duplicate states
                var currentState = history.state;
                if (!currentState || currentState.type !== 'presentation-slide' || currentState.slideIndex !== this.currentSlide) {
                    history.pushState({ type: 'presentation-slide', slideIndex: this.currentSlide }, '');
                }
            }

            // Slide 15 of 16: evaluation (zero-based index 14)
            if (this.currentSlide === 14 && !this.quizStarted) {
                this.renderCurrentQuizQuestion();
            }
        },

        nextSlide: function() {
            if (this.currentSlide < this.slides.length - 1) this.showSlide(this.currentSlide + 1);
        },

        prevSlide: function() {
            if (this.currentSlide > 0) this.showSlide(this.currentSlide - 1);
        },

        normalizeQuizQuestion: function(raw, meta) {
            if (!raw || typeof raw !== "object" || !meta) return null;
            var question = raw.question || raw.enunciado || raw.Pregunta;
            var options = Array.isArray(raw.options) ? raw.options :
                (Array.isArray(raw.opciones) ? raw.opciones : [raw.opcionA, raw.opcionB, raw.opcionC, raw.opcionD].filter(function(value) { return !!value; }));
            var answer = raw.answer || raw.respuesta_correcta_literal || raw.RespuestaCorrecta;
            var topic = raw.tema || raw.Tema || "";
            var subject = raw.asignatura || raw.Asignatura || "";
            var grade = raw.grado || raw.Grado || "";
            var level = raw.nivel || raw.Nivel || "";
            function normalizeToken(value) {
                return String(value || "").toLowerCase()
                    .replace(/[áàäâ]/g, "a").replace(/[éèëê]/g, "e")
                    .replace(/[íìïî]/g, "i").replace(/[óòöô]/g, "o")
                    .replace(/[úùüû]/g, "u").replace(/ñ/g, "n")
                    .replace(/[\s_]+/g, "").trim();
            }
            function normalizeGrade(value) {
                var normalized = normalizeToken(value);
                var aliases = { "10": "decimo", "11": "undecimo", "12": "duodecimo" };
                return aliases[normalized] || normalized;
            }
            if (!question || !Array.isArray(options) || options.length !== 4 ||
                !options.every(function(value) { return typeof value === "string" && value.trim(); }) ||
                typeof answer !== "string" || options.indexOf(answer) === -1 || !level ||
                normalizeToken(topic) !== normalizeToken(meta.tema) ||
                normalizeToken(subject) !== normalizeToken(meta.asignatura) ||
                normalizeGrade(grade) !== normalizeGrade(meta.grado)) return null;
            return {
                question: String(question),
                options: options.map(function(value) { return String(value); }),
                answer: String(answer),
                tema: String(meta.tema),
                asignatura: String(meta.asignatura),
                grado: String(meta.grado),
                nivel: String(level)
            };
        },

        loadQuizFromBank: function() {
            var self = this;
            var meta = window.presentationMetadata;
            if (!meta) return;

            if (Array.isArray(meta.questions)) {
                var embedded = meta.questions.map(function(question) {
                    return self.normalizeQuizQuestion(question, meta);
                }).filter(function(question) { return question !== null; });
                if (meta.questions.length !== 10 || embedded.length !== 10) {
                    this.quizQuestions = [];
                    this.quizLoadError = "La evaluación requiere exactamente 10 preguntas válidas con sus siete metadatos obligatorios y cuatro opciones.";
                } else {
                    this.quizQuestions = embedded;
                    this.quizLoadError = "";
                }
                if (this.currentSlide === 14 && !this.quizStarted) this.renderCurrentQuizQuestion();
                return;
            }

            var levels = ["basico", "intermedio", "avanzado"];
            var allLoaded = [];
            function fetchLevel(idx) {
                if (idx >= levels.length) {
                    var unique = [];
                    var seen = Object.create(null);
                    allLoaded.forEach(function(question) {
                        var key = question.question + "\n" + question.answer;
                        if (!seen[key]) { seen[key] = true; unique.push(question); }
                    });
                    if (unique.length < 10) {
                        self.quizQuestions = [];
                        self.quizLoadError = "No hay 10 preguntas válidas para el tema, asignatura y grado seleccionados.";
                    } else {
                        self.quizQuestions = self.filterAndShuffle(unique, 10);
                        self.quizLoadError = "";
                    }
                    if (self.currentSlide === 14 && !self.quizStarted) self.renderCurrentQuizQuestion();
                    return;
                }
                var pathPrefix = window.location.pathname.split("/").length > 2 ? "../../" : "../";
                if (window.location.pathname.indexOf("/juegos/") !== -1) pathPrefix = "../";
                var path = pathPrefix + "js/Banco_Preguntas/" + meta.grado + "/" + meta.asignatura + "/" + levels[idx] + ".json";
                var xhr = new XMLHttpRequest();
                xhr.open("GET", path, true);
                xhr.onreadystatechange = function() {
                    if (xhr.readyState === 4) {
                        if (xhr.status === 200) {
                            try {
                                var data = JSON.parse(xhr.responseText);
                                data.forEach(function(rawQuestion) {
                                    var question = self.normalizeQuizQuestion(rawQuestion, meta);
                                    if (question) allLoaded.push(question);
                                });
                            } catch (error) {
                                self.quizLoadError = "El banco de preguntas contiene datos inválidos.";
                            }
                        }
                        fetchLevel(idx + 1);
                    }
                };
                xhr.send();
            }
            fetchLevel(0);
        },

        filterAndShuffle: function(array, limit) {
            var shuffled = array.slice();
            for (var i = shuffled.length - 1; i > 0; i--) {
                var j = Math.floor(Math.random() * (i + 1));
                var temp = shuffled[i];
                shuffled[i] = shuffled[j];
                shuffled[j] = temp;
            }
            return shuffled.slice(0, limit);
        },

        renderCurrentQuizQuestion: function() {
            var self = this;
            var qText = document.getElementById("quiz-question-text");
            var qGrid = document.getElementById("quiz-options-grid");
            var qFeedback = document.getElementById("quiz-feedback");
            if (!qText || !qGrid) return;

            if (this.quizLoadError) {
                qText.textContent = "Evaluación no disponible";
                qGrid.innerHTML = "";
                if (qFeedback) {
                    qFeedback.textContent = this.quizLoadError;
                    qFeedback.className = "mt-6 p-4 rounded-xl bg-red-50 text-red-700 font-bold block";
                    qFeedback.style.display = "block";
                }
                return;
            }
            if (this.quizQuestions.length === 0) {
                qText.textContent = "Cargando evaluación...";
                return;
            }

            this.quizStarted = true;
            if (this.currentQuizIndex >= 10) {
                qText.textContent = "¡Evaluación completada!";
                qGrid.innerHTML = "";
                if (qFeedback) {
                    qFeedback.textContent = "Has respondido las 10 preguntas.";
                    qFeedback.className = "mt-6 p-4 rounded-xl bg-green-50 text-green-700 font-bold block";
                    qFeedback.style.display = "block";
                }
                return;
            }

            var question = this.quizQuestions[this.currentQuizIndex];
            qText.textContent = (this.currentQuizIndex + 1) + ". " + question.question;
            qGrid.innerHTML = "";
            if (qFeedback) qFeedback.style.display = "none";

            question.options.forEach(function(option) {
                var btn = document.createElement("button");
                btn.className = "quiz-option";
                btn.type = "button";
                btn.textContent = option;
                btn.onclick = function(event) {
                    if (event.stopPropagation) event.stopPropagation();
                    self.handleAnswer(option, question.answer, btn);
                };
                qGrid.appendChild(btn);
            });
        },

        handleAnswer: function(selected, correct, btn) {
            var self = this;
            var qFeedback = document.getElementById("quiz-feedback");
            var buttons = document.querySelectorAll("#quiz-options-grid .quiz-option");
            if (!btn || btn.disabled) return;

            for (var i = 0; i < buttons.length; i++) buttons[i].disabled = true;
            var isCorrect = selected === correct;
            btn.classList.add(isCorrect ? "correct" : "incorrect");

            if (!isCorrect) {
                for (var j = 0; j < buttons.length; j++) {
                    if (buttons[j].textContent === correct) buttons[j].classList.add("correct");
                }
            }
            if (qFeedback) {
                qFeedback.textContent = isCorrect ? "¡Excelente! Respuesta correcta." : "Incorrecto. La respuesta es: " + correct;
                qFeedback.className = "mt-6 p-4 rounded-xl font-bold text-center block " +
                    (isCorrect ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700");
                qFeedback.style.display = "block";
            }
            setTimeout(function() {
                self.currentQuizIndex++;
                self.renderCurrentQuizQuestion();
            }, 2000);
        }
    };

    window.PresentationEngine = PresentationEngine;
    document.addEventListener('DOMContentLoaded', function() {
        PresentationEngine.init();

        // REQ: Handle back/forward navigation within slides (v2.6)
        window.addEventListener('popstate', function(event) {
            if (event.state && event.state.type === 'presentation-slide') {
                PresentationEngine.showSlide(event.state.slideIndex, false);
            }
        });
    });
})(window);
