// ======================================================
// CDNSICAM - Integración institucional WATI
// Cámara de Comercio de Santa Marta para el Magdalena
// Asistente virtual: Aurora
// ======================================================

(function () {
    "use strict";

    const scriptId = "ccsm-wati-webchat";

    // Evitar cargas duplicadas.
    if (
        document.getElementById(scriptId) ||
        document.querySelector(
            'script[src^="https://widget.wati.io/webchat.js"]'
        )
    ) {
        return;
    }

    const script = document.createElement("script");

    script.id = scriptId;
    script.src =
        "https://widget.wati.io/webchat.js" +
        "?t=1068734" +
        "&s=manual" +
        "&d=51ac19f5-58f3-48e7-b764-91d608d08954";

    script.async = true;

    script.onerror = function () {
        console.error(
            "[CCSM] No fue posible cargar el chat de WATI."
        );
        script.remove();
    };

    document.head.appendChild(script);
})();




// ======================================================
// CCSM - Personalización del botón flotante de Aurora
// ======================================================

(function () {
    "use strict";

    const AURORA_IMG =
        "https://cdnsicam.net/ia/aurora/t_aurora_compress_300.png";

    const STYLE_ID = "ccsm-aurora-floating-style";

    function personalizarAurora() {

        const webchat = document.querySelector("wati-webchat");

        if (!webchat) return false;

        const floatingButton =
            webchat.querySelector("wati-floating-button") ||
            webchat.shadowRoot?.querySelector("wati-floating-button");

        if (!floatingButton?.shadowRoot) return false;

        const root = floatingButton.shadowRoot;

        if (root.getElementById(STYLE_ID)) return true;

        const style = document.createElement("style");

        style.id = STYLE_ID;

        style.textContent = `
            button.fab {
                width: 72px !important;
                height: 72px !important;
                padding: 0 !important;
                border-radius: 50% !important;
                overflow: hidden !important;
                background-color: #01599D !important;
                border: 3px solid #ffffff !important;
                box-shadow: 0 4px 16px rgba(0,0,0,.25) !important;
                transition: transform .2s ease !important;
            }

            button.fab[aria-label="Open chat"] {
                background-image: url("${AURORA_IMG}") !important;
                background-size: cover !important;
                background-position: center !important;
                background-repeat: no-repeat !important;
            }

            button.fab[aria-label="Open chat"] .icon-wrapper {
                visibility: hidden !important;
            }

            button.fab:hover {
                transform: scale(1.08);
            }

            @media (max-width: 600px) {
                button.fab {
                    width: 60px !important;
                    height: 60px !important;
                }
            }
        `;

        root.appendChild(style);

        return true;
    }

    // Esperar la carga asíncrona del componente WATI.
    let intentos = 0;

    const intervalo = setInterval(function () {

        intentos++;

        if (personalizarAurora() || intentos >= 120) {
            clearInterval(intervalo);
        }

    }, 500);

    personalizarAurora();

})();


 // CCSM - Saludo visual y sonoro de Aurora.
(function () {
    "use strict";
    const config = {
        mostrarSaludo: true,
        animarAvatar: true,
        habilitarVoz: true,
        vozAutomatica: true,
        intervaloSaludo: 30 * 60 * 1000,
        retrasoSaludo: 5000,
        duracionSaludo: 15000,
        audio: "https://cdnsicam.net/ia/aurora/audio/bienvenida.mp3"
    };
    const visualKey = "ccsm-aurora-ultimo-saludo";
    const audioKey = "ccsm-aurora-ultimo-audio";
    function reciente(key) {
        try { const t = Number(localStorage.getItem(key)); return t > 0 && Date.now() - t >= 0 && Date.now() - t < config.intervaloSaludo; } catch (_) { return false; }
    }
    function registrar(key) { try { localStorage.setItem(key, String(Date.now())); } catch (_) {} }
    if (!config.mostrarSaludo || window.__ccsmAuroraSaludo) return;
    window.__ccsmAuroraSaludo = true;
    if (reciente(visualKey) && (!config.habilitarVoz || reciente(audioKey))) return;
    const audio = new Audio(config.audio);
    audio.preload = "auto";
    const diagnostico = window.ccsmAuroraDiagnostico = { version: "audio-independiente-v1", audio: "pendiente", visual: "pendiente" };
    const gestos = ["click", "pointerup", "touchend", "keydown"];
    let cancelado = false, reproduciendo = false;
    function retirarAudio() {
        gestos.forEach(tipo => window.removeEventListener(tipo, gestoAudio, true));
    }
    function gestoAudio(event) {
        if (event.isTrusted && !event.composedPath().some(n => n.id === "ccsm-aurora-saludo")) intentarAudio();
    }
    async function intentarAudio() {
        if (cancelado || reproduciendo || !audio.paused || reciente(audioKey)) return;
        reproduciendo = true;
        try {
            diagnostico.audio = "intentando";
            await audio.play();
            diagnostico.audio = "reproduciendo";
            retirarAudio();
        } catch (error) {
            diagnostico.audio = error.name + ": " + error.message;
            console.warn("[CCSM Aurora] Audio:", error);
        } finally { reproduciendo = false; }
    }
    audio.addEventListener("playing", () => { registrar(audioKey); retirarAudio(); });
    if (config.habilitarVoz && config.vozAutomatica && !reciente(audioKey)) {
        gestos.forEach(tipo => window.addEventListener(tipo, gestoAudio, true));
        setTimeout(intentarAudio, config.retrasoSaludo);
    }
    let attempts = 0, iniciado = false, inicioTimer;
    const eventosActivacion = ["pointerup", "touchend", "click", "keydown"];
    function retirarInicio() {
        eventosActivacion.forEach(tipo => window.removeEventListener(tipo, inicioPorInteraccion, true));
    }
    function inicioPorInteraccion(event) {
        if (!event.isTrusted || iniciado || !buscar()?.getBoundingClientRect().width) return;
        clearTimeout(inicioTimer);
        iniciar();
    }
    function buscar() {
        const host = document.querySelector("wati-webchat");
        const floating = host?.querySelector("wati-floating-button") ||
            host?.shadowRoot?.querySelector("wati-floating-button");
        return floating?.shadowRoot?.querySelector('button.fab[aria-label="Open chat"]');
    }
    function iniciar() {
        if (iniciado) return;
        if (reciente(visualKey) && (!config.habilitarVoz || reciente(audioKey))) { retirarInicio(); return; }
        const fab = buscar();
        if (!fab || !fab.getBoundingClientRect().width) {
            if (++attempts < 120) inicioTimer = setTimeout(iniciar, 500);
            else retirarInicio();
            return;
        }
        iniciado = true;
        diagnostico.visual = "inicializando";
        retirarInicio();
        const host = document.createElement("div");
        host.id = "ccsm-aurora-saludo";
        const root = host.attachShadow({mode: "open"});
        root.innerHTML = `<style>
            :host { position:fixed; z-index:2147483646; display:block; max-width:calc(100vw - 110px); }
            .card { background:#fff; color:#263746; border:1px solid #dce5ed; border-radius:16px; padding:12px; box-shadow:0 4px 20px #0002; font:14px/1.4 Montserrat,Arial,sans-serif; }
            .row { display:flex; align-items:center; gap:8px; }
            strong { color:#01599D; flex:1; }
            button { background:transparent; border:0; color:#01599D; cursor:pointer; min-width:32px; min-height:32px; font:inherit; }
            button:focus-visible { outline:2px solid #01599D; }
            .message { margin:4px 0; }
            .status { font-size:12px; }
        </style><div class="card" role="region" aria-label="Saludo de Aurora">
            <div class="row"><strong>¡Hola! Soy Aurora</strong>
            <button class="voice" type="button" aria-label="Escuchar saludo" title="Escuchar saludo">🔊</button>
            <button class="close" type="button" aria-label="Cerrar saludo">×</button></div>
            <p class="message">¿En qué puedo ayudarte hoy?</p>
            <div class="status" role="status"></div></div>`;
        const voice = root.querySelector(".voice");
        const status = root.querySelector(".status");
        voice.hidden = !config.habilitarVoz;

        let timer, watcher, closed = false, animation;
        function cerrar() {
            if (closed) return;
            closed = true;
            clearTimeout(timer);
            clearInterval(watcher);
            window.removeEventListener("resize", posicionar);
            retirarInteraccion();
            cancelado = true;
            retirarAudio();
            audio.pause();
            animation?.cancel();
            host.remove();
        }
        function posicionar() {
            const current = buscar();
            if (!current || !current.getBoundingClientRect().width) { cerrar(); return; }
            const r = current.getBoundingClientRect();
            const w = host.offsetWidth, h = host.offsetHeight;
            const left = r.left >= w + 16 ? r.left - w - 10 : r.right + 10;
            host.style.left = Math.max(8, Math.min(left, window.innerWidth - w - 8)) + "px";
            host.style.top = Math.max(8, Math.min(r.top + (r.height-h)/2, window.innerHeight-h-8)) + "px";
        }
        function programar() {
            clearTimeout(timer);
            timer = setTimeout(cerrar, config.duracionSaludo);
        }
        function retirarInteraccion() {
            eventosActivacion.forEach(tipo => window.removeEventListener(tipo, reintentar, true));
        }
        function reintentar(event) {
            if (!event.isTrusted || closed || event.composedPath().includes(host)) return;
            retirarInteraccion();
            reproducirAutomatico();
        }
        async function reproducirAutomatico() {
            if (closed || !audio.paused || reciente(audioKey)) return;
            try { await audio.play(); if (closed) audio.pause(); }
            catch (error) {
                if (closed) return;
                if (error.name === "NotAllowedError") {
                    status.textContent = "El sonido se activará al interactuar con la página.";
                    eventosActivacion.forEach(tipo => window.addEventListener(tipo, reintentar, true));
                    console.info("[CCSM] Autoplay bloqueado; esperando interacción real.");
                } else {
                    console.warn("[CCSM] Error de audio Aurora:", error);
                    status.textContent = "No fue posible reproducir el saludo.";
                }
            }
        }
        voice.addEventListener("click", async function () {
            retirarInteraccion();
            retirarAudio();
            if (!audio.paused) { audio.pause(); return; }
            clearTimeout(timer);
            status.textContent = "";
            try { await audio.play(); if (closed) audio.pause(); }
            catch (_) { status.textContent = "No fue posible reproducir el saludo."; programar(); }
        });
        audio.addEventListener("playing", function () {
            registrar(audioKey);
            status.textContent = "";
        });
        audio.addEventListener("error", function () {
            if (closed) return;
            console.warn("[CCSM] Error de archivo de audio Aurora:", audio.error);
            status.textContent = "No fue posible cargar el audio.";
            finAudio();
        });
        audio.addEventListener("play", function () {
            retirarInteraccion();
            clearTimeout(timer);
            voice.textContent = "■";
            voice.setAttribute("aria-label", "Detener saludo");
            voice.title = "Detener saludo";
        });
        function finAudio() {
            if (closed) return;
            voice.textContent = "🔊";
            voice.setAttribute("aria-label", "Escuchar saludo");
            voice.title = "Escuchar saludo";
            programar();
        }
        audio.addEventListener("pause", finAudio);
        audio.addEventListener("ended", finAudio);
        root.querySelector(".close").addEventListener("click", cerrar);
        document.body.appendChild(host);
        registrar(visualKey);
        diagnostico.visual = "visible";
        posicionar();
        if (closed) return;
        window.addEventListener("resize", posicionar);
        watcher = setInterval(posicionar, 250);
        if (config.animarAvatar && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            animation = fab.animate?.([{scale:1},{scale:1.08},{scale:1}], {duration:850,iterations:2});
        }
        programar();
        if (!audio.paused) {
            clearTimeout(timer);
            voice.textContent = "■";
            voice.setAttribute("aria-label", "Detener saludo");
        }
    }
    if (config.habilitarVoz && config.vozAutomatica && !reciente(audioKey)) {
        eventosActivacion.forEach(tipo => window.addEventListener(tipo, inicioPorInteraccion, true));
    }
    inicioTimer = setTimeout(iniciar, config.retrasoSaludo);
})();
