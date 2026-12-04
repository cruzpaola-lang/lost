document.addEventListener('DOMContentLoaded', () => {
    const screens = {
        start: document.getElementById('screen-start'),
        m1: document.getElementById('screen-m1'),
        m2: document.getElementById('screen-m2'),
        m3: document.getElementById('screen-m3'),
        final: document.getElementById('screen-final'),
        result: document.getElementById('screen-result'),
        gato: document.getElementById('screen-gato')
    };
    const bar = document.getElementById('progress-bar');
    const bg = document.getElementById('bg');
    let audioCtx = null;
    let letterOpened = false;
    let rocketGame = null;

    // ---------- AUDIO ----------
    function initAudio() {
        if (!audioCtx) {
            try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
        }
    }

    function play(type) {
        initAudio();
        if (!audioCtx) return;
        try {
            const osc = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            osc.connect(g);
            g.connect(audioCtx.destination);
            g.gain.value = 0.08;
            if (type === 'click') {
                osc.frequency.value = 800;
                osc.type = 'sine';
                osc.start();
                osc.stop(audioCtx.currentTime + 0.1);
            } else if (type === 'heart') {
                osc.frequency.value = 1200;
                osc.type = 'triangle';
                osc.start();
                osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.15);
                osc.stop(audioCtx.currentTime + 0.15);
            } else if (type === 'success') {
                osc.frequency.value = 523;
                osc.type = 'sine';
                osc.start();
                setTimeout(() => { osc.frequency.value = 659; }, 100);
                setTimeout(() => { osc.frequency.value = 784; }, 200);
                osc.stop(audioCtx.currentTime + 0.4);
            } else if (type === 'fail') {
                osc.frequency.value = 300;
                osc.type = 'sawtooth';
                g.gain.value = 0.04;
                osc.start();
                osc.stop(audioCtx.currentTime + 0.3);
            } else if (type === 'celebrate') {
                const notes = [523, 587, 659, 698, 784, 880, 988, 1047];
                notes.forEach((n, i) => {
                    const o = audioCtx.createOscillator();
                    const gn = audioCtx.createGain();
                    o.connect(gn);
                    gn.connect(audioCtx.destination);
                    gn.gain.value = 0.06;
                    o.frequency.value = n;
                    o.type = 'sine';
                    o.start(audioCtx.currentTime + i * 0.08);
                    o.stop(audioCtx.currentTime + i * 0.08 + 0.07);
                });
            }
        } catch (e) {}
    }

    // ---------- NAVEGACIÓN ----------
    function show(id) {
        // Si salimos de la misión 1, detenemos el juego del cohete
        if (id !== 'm1' && rocketGame) rocketGame.active = false;
        Object.values(screens).forEach(s => s.classList.remove('active'));
        screens[id].classList.add('active');
    }

    function progress(v) {
        bar.style.width = v + '%';
    }

    // ---------- PARTÍCULAS ----------
    const items = ['❤️', '🌸', '✨', '💖', '☁️'];
    function makeParticle() {
        const p = document.createElement('div');
        p.className = 'particle';
        p.innerText = items[Math.floor(Math.random() * items.length)];
        p.style.left = Math.random() * 100 + '%';
        p.style.fontSize = (Math.random() * 16 + 10) + 'px';
        p.style.animationDuration = (Math.random() * 4 + 4) + 's';
        bg.appendChild(p);
        setTimeout(() => p.remove(), 8000);
    }
    setInterval(makeParticle, 600);

    // ---------- INICIO ----------
    function goM1() {
        play('click');
        progress(20);
        show('m1');
        setTimeout(initRocketGame, 200);
    }

    document.getElementById('btn-start').addEventListener('click', goM1);
    document.getElementById('btn-m1-direct').addEventListener('click', goM1);

    document.getElementById('btn-m2-direct').addEventListener('click', () => {
        play('click');
        progress(40);
        show('m2');
    });
    document.getElementById('btn-m3-direct').addEventListener('click', () => {
        play('click');
        progress(60);
        show('m3');
        typewriter();
    });
    document.getElementById('btn-final-direct').addEventListener('click', () => {
        play('click');
        progress(80);
        show('final');
    });

    document.getElementById('btn-gato-start').addEventListener('click', (e) => {
        e.stopPropagation();
        play('click');
        show('gato');
        initGatoGame();
    });

    // ---------- MISIÓN GATO ----------
    // "Sí" es el botón que huye del puntero; "No" muestra el mensaje "Ya sabía".
    let gatoBound = false;

    function resetGatoButtons() {
        const btnYes = document.getElementById('btn-gato-yes');
        btnYes.style.position = 'relative';
        btnYes.style.left = '';
        btnYes.style.top = '';
        btnYes.style.transform = '';
        btnYes.style.transition = 'none';
        document.getElementById('gato-msg').classList.add('hidden');
    }

    function dodge(btn, container) {
        const cw = container.clientWidth;
        const ch = container.clientHeight;
        const bw = btn.offsetWidth;
        const bh = btn.offsetHeight;
        btn.style.position = 'absolute';
        btn.style.transition = 'all 0.2s ease-out';
        btn.style.left = Math.random() * Math.max(0, cw - bw) + 'px';
        btn.style.top = Math.random() * Math.max(0, ch - bh) + 'px';
        btn.style.transform = 'scale(1.1)';
        setTimeout(() => { btn.style.transform = 'scale(1)'; }, 150);
    }

    function initGatoGame() {
        const btnYes = document.getElementById('btn-gato-yes');
        const btnNo = document.getElementById('btn-gato-no');
        const container = document.getElementById('gato-container');
        const gatoMsg = document.getElementById('gato-msg');

        resetGatoButtons();
        if (gatoBound) return; // evita duplicar listeners
        gatoBound = true;

        // Mouse: "Sí" huye cuando el cursor se acerca
        container.addEventListener('mousemove', (e) => {
            const r = btnYes.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            if (Math.sqrt(dx * dx + dy * dy) < 90) dodge(btnYes, container);
        });

        // Celular: "Sí" huye al tocarlo
        btnYes.addEventListener('touchstart', (e) => {
            e.preventDefault();
            dodge(btnYes, container);
        }, { passive: false });

        // Si logran hacer clic en "Sí", huye igual
        btnYes.addEventListener('click', (e) => {
            e.preventDefault();
            dodge(btnYes, container);
        });

        // "No" muestra el mensaje
        btnNo.addEventListener('click', () => {
            play('click');
            gatoMsg.textContent = 'Ya sabía 😼';
            gatoMsg.classList.remove('hidden');
        });
    }

    // ---------- MISIÓN 1: COHETE ----------
    function initRocketGame() {
        const area = document.getElementById('rocket-game-area');
        if (!area) return;

        // Detener cualquier partida anterior
        if (rocketGame) rocketGame.active = false;

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                const w = area.offsetWidth;
                const h = area.offsetHeight;
                if (w === 0 || h === 0) {
                    setTimeout(initRocketGame, 200);
                    return;
                }

                area.innerHTML = '';
                document.getElementById('m1-success').classList.add('hidden');
                document.getElementById('m1-health').textContent = '❤️❤️❤️';
                document.getElementById('m1-score').textContent = 'Distancia: 0%';

                const game = {
                    active: true,
                    score: 0,
                    maxScore: 100,
                    lives: 3,
                    rocketX: w / 2 - 18,
                    rocketY: h - 60,
                    meteorites: [],
                    stars: [],
                    frame: 0
                };
                rocketGame = game;

                // Estrellas de fondo
                for (let i = 0; i < 40; i++) {
                    const star = document.createElement('div');
                    const size = Math.random() * 2 + 1;
                    star.style.cssText = 'position:absolute;width:' + size + 'px;height:' + size + 'px;background:white;border-radius:50%;left:' + (Math.random() * 100) + '%;top:' + (Math.random() * 100) + '%;opacity:' + (Math.random() * 0.5 + 0.3) + ';';
                    star.className = 'bg-star';
                    area.appendChild(star);
                    game.stars.push({ el: star, speed: Math.random() * 1 + 0.5, y: Math.random() * 100 });
                }

                // Cohete
                const rocket = document.createElement('div');
                rocket.textContent = '🚀';
                rocket.style.cssText = 'position:absolute;font-size:40px;z-index:10;left:' + game.rocketX + 'px;top:' + game.rocketY + 'px;transition:left 0.06s linear;filter:drop-shadow(0 0 10px #ff85a2);';
                area.appendChild(rocket);
                game.rocketEl = rocket;

                // Planeta
                const planet = document.createElement('div');
                planet.textContent = '🌍';
                planet.style.cssText = 'position:absolute;font-size:70px;right:-80px;top:50%;transform:translateY(-50%);z-index:5;filter:drop-shadow(0 0 20px #ff4d6d);transition:right 2.5s ease-out;';
                area.appendChild(planet);
                game.planet = planet;

                // Instrucciones
                const instr = document.createElement('div');
                instr.style.cssText = 'position:absolute;bottom:20px;left:50%;transform:translateX(-50%);color:rgba(255,255,255,0.7);font-size:0.8rem;z-index:15;text-align:center;pointer-events:none;';
                instr.textContent = '↔ Mueve el mouse o toca para mover el cohete';
                area.appendChild(instr);
                setTimeout(() => instr.remove(), 3000);

                // Controles
                const moveHandler = (clientX) => {
                    if (!game.active) return;
                    const rect = area.getBoundingClientRect();
                    let x = clientX - rect.left - 20;
                    x = Math.max(5, Math.min(x, w - 40));
                    game.rocketX = x;
                    game.rocketEl.style.left = x + 'px';
                };

                area.onmousemove = (e) => moveHandler(e.clientX);
                area.ontouchmove = (e) => {
                    e.preventDefault();
                    moveHandler(e.touches[0].clientX);
                };
                area.ontouchstart = (e) => {
                    moveHandler(e.touches[0].clientX);
                };

                const meteorItems = ['🪨', '☄️', '🌑'];

                const gameLoop = () => {
                    if (!game.active || rocketGame !== game) return;
                    game.frame++;

                    // Mover estrellas
                    game.stars.forEach(s => {
                        s.y += s.speed;
                        if (s.y > 100) s.y = -2;
                        s.el.style.top = s.y + '%';
                    });

                    // Generar meteoritos
                    if (game.frame % Math.max(12, 45 - Math.floor(game.score / 5)) === 0) {
                        const met = document.createElement('div');
                        const size = Math.random() * 16 + 22;
                        met.textContent = meteorItems[Math.floor(Math.random() * meteorItems.length)];
                        const mx = Math.random() * (w - size);
                        met.style.cssText = 'position:absolute;font-size:' + size + 'px;z-index:6;left:' + mx + 'px;top:-30px;';
                        area.appendChild(met);
                        game.meteorites.push({
                            el: met,
                            x: mx,
                            y: -30,
                            size: size,
                            speed: Math.random() * 1.5 + 2 + (game.score / 25)
                        });
                    }

                    // Mover meteoritos y revisar colisiones
                    for (let i = game.meteorites.length - 1; i >= 0; i--) {
                        const m = game.meteorites[i];
                        m.y += m.speed;
                        m.el.style.top = m.y + 'px';

                        if (m.y + m.size > game.rocketY + 5 && m.y < game.rocketY + 45 &&
                            m.x + m.size > game.rocketX + 5 && m.x < game.rocketX + 40) {
                            game.lives--;
                            m.el.remove();
                            game.meteorites.splice(i, 1);
                            play('fail');
                            area.style.boxShadow = 'inset 0 0 30px #ff4d6d';
                            setTimeout(() => { area.style.boxShadow = ''; }, 200);
                            document.getElementById('m1-health').textContent = '❤️'.repeat(Math.max(0, game.lives));

                            if (game.lives <= 0) {
                                game.active = false;
                                area.innerHTML = '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:15px;"><p style="font-size:3rem;">💥</p><p style="color:#ff85a2;font-weight:bold;font-size:1.2rem;">¡El cohete se dañó!</p><p style="color:#ccc;font-size:0.85rem;">Toca el botón para reintentar</p><button class="btn" id="btn-retry" style="font-size:0.9rem;padding:12px 25px;cursor:pointer;">REINTENTAR</button></div>';
                                document.getElementById('btn-retry').addEventListener('click', initRocketGame);
                                return;
                            }
                            continue;
                        }

                        if (m.y > h + 30) {
                            m.el.remove();
                            game.meteorites.splice(i, 1);
                        }
                    }

                    // Puntaje
                    if (game.frame % 8 === 0 && game.score < game.maxScore) {
                        game.score++;
                        document.getElementById('m1-score').textContent = 'Distancia: ' + game.score + '%';
                    }

                    // Victoria
                    if (game.score >= game.maxScore) {
                        game.active = false;
                        play('celebrate');
                        game.planet.style.right = '-10px';
                        setTimeout(() => {
                            document.getElementById('m1-score').textContent = '¡Planeta alcanzado! 🌍❤️';
                            document.getElementById('m1-success').classList.remove('hidden');
                        }, 1500);
                        return;
                    }

                    requestAnimationFrame(gameLoop);
                };

                requestAnimationFrame(gameLoop);
            });
        });
    }

    document.getElementById('btn-m1-next').addEventListener('click', () => {
        play('click');
        progress(40);
        show('m2');
    });

    // ---------- MISIÓN 2: INTERROGATORIO ----------
    document.querySelectorAll('#opts .opt').forEach(opt => {
        opt.addEventListener('click', function () {
            if (!screens.m2.classList.contains('active')) return;
            if (this.classList.contains('wrong')) return;
            play('click');
            if (this.dataset.ok === '1') {
                document.getElementById('qcard').classList.add('hidden');
                document.getElementById('m2-success').classList.remove('hidden');
                play('celebrate');
            } else {
                this.classList.add('wrong');
                const orig = this.textContent;
                this.textContent = '❌ ¡No! Intenta de nuevo.';
                setTimeout(() => {
                    this.classList.remove('wrong');
                    this.textContent = orig;
                    play('fail');
                }, 1200);
            }
        });
    });

    document.getElementById('btn-m2-next').addEventListener('click', () => {
        play('click');
        progress(60);
        show('m3');
        typewriter();
    });

    // ---------- MENSAJE (MÁQUINA DE ESCRIBIR) ----------
    const msg = "Fuera de bromas, sé que te hice enojar y quiero pedirte perdón. No era mi intención hacerte sentir mal. Reconozco que me equivoqué y no quiero minimizar lo que sentiste. Me importa mucho que estés bien y quiero aprender de esto para no repetirlo.";
    let twDone = false;
    let twRunning = false;

    function typewriter() {
        const el = document.getElementById('tw-text');
        if (twDone) {
            el.textContent = msg;
            document.getElementById('btn-m3-next').classList.remove('hidden');
            return;
        }
        if (twRunning) return;
        twRunning = true;
        el.textContent = '';
        let i = 0;
        const iv = setInterval(() => {
            if (i < msg.length) {
                el.textContent += msg.charAt(i);
                i++;
            } else {
                clearInterval(iv);
                twDone = true;
                twRunning = false;
                document.getElementById('btn-m3-next').classList.remove('hidden');
            }
        }, 35);
    }

    document.getElementById('btn-m3-next').addEventListener('click', () => {
        play('click');
        progress(80);
        show('final');
    });

    // ---------- CARTA ----------
    document.getElementById('dletter').addEventListener('click', function (e) {
        if (letterOpened || e.target.closest('.opt')) return;
        letterOpened = true;
        play('click');
        document.getElementById('letter-cover').classList.add('open');
        setTimeout(() => {
            document.getElementById('letter-content').style.display = 'block';
        }, 350);
    });

    // ---------- PERDÓN ----------
    document.getElementById('btn-forgive').addEventListener('click', (e) => {
        e.stopPropagation();
        play('celebrate');
        progress(100);
        show('result');
        spawnConfetti();
        document.getElementById('result-box').innerHTML =
            '<div class="char">🎉</div>' +
            '<h1 class="celebration" style="margin-bottom:15px;">¡NUEVA MISIÓN DESBLOQUEADA!</h1>' +
            '<p style="font-size:1.2rem;margin-bottom:25px;color:#666;">Misión: CUIDAR ESA SONRISA PARA SIEMPRE ❤️</p>' +
            '<p style="font-size:3rem;margin-bottom:30px;">😍✨🌸</p>' +
            '<button class="btn" onclick="location.reload()">VOLVER A EMPEZAR</button>';
    });

    // ---------- ENOJADA ----------
    document.getElementById('btn-angry').addEventListener('click', (e) => {
        e.stopPropagation();
        play('click');
        show('result');
        document.getElementById('result-box').innerHTML =
            '<div class="char">😔</div>' +
            '<h1 class="celebration" style="margin-bottom:15px;">Ow, reina😿</h1>' +
            '<button class="btn" onclick="location.reload()">VOLVER</button>';
    });

    // ---------- CONFETI ----------
    function spawnConfetti() {
        const colors = ['#ff4d6d', '#ff85a2', '#e0c3fc', '#a29bfe', '#ffd700', '#00ff88', '#ff6b6b', '#48dbfb'];
        for (let i = 0; i < 80; i++) {
            setTimeout(() => {
                const c = document.createElement('div');
                c.className = 'confetti-piece';
                c.style.left = Math.random() * 100 + '%';
                c.style.top = '-10px';
                c.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                c.style.width = (Math.random() * 8 + 4) + 'px';
                c.style.height = (Math.random() * 8 + 4) + 'px';
                c.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
                c.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
                document.body.appendChild(c);
                setTimeout(() => c.remove(), 4000);
            }, i * 40);
        }
    }
});
