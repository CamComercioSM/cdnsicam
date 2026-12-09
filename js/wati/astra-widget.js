// CCSM - Aurora / WATI Astra AI
(function () {
    "use strict";
    const id = "eb20de97-4fa7-4461-9c02-5ee7e1c2b152";
    const url = "https://astra.wati.io/widget/astra.js";
    if (document.getElementById(id) || document.querySelector('script[src^="' + url + '"]')) return;
    if (document.querySelector('script[src^="https://widget.wati.io/webchat.js"]')) {
        console.warn("[CCSM] WATI clasico ya cargado; no se iniciara Astra simultáneamente.");
        return;
    }
    const script = document.createElement("script");
    script.id = id;
    script.setAttribute("data-cfasync", "false");
    script.setAttribute("data-mode", "widget");
    script.setAttribute("data-from", "instruction");
    script.defer = true;
    script.src = url;
    script.onerror = function () {
        console.error("[CCSM] No fue posible cargar WATI Astra.");
        script.remove();
    };
    document.head.appendChild(script);
})();

(function () {
    "use strict";
    function adaptar() {
        const root = document.getElementById("astra-widget-container")?.shadowRoot;
        const button = root?.querySelector('[id$="-button"]:not(#astra-widget-selection-button)');
        if (!button) return false;
        if (!root.getElementById("ccsm-aurora-astra-style")) {
            const style = document.createElement("style");
            style.id = "ccsm-aurora-astra-style";
            style.textContent = `
                [data-ccsm-aurora="closed"] {
                    width:72px !important; height:72px !important;
                    padding:0 !important; border-radius:50% !important;
                    border:3px solid white !important; box-sizing:border-box !important;
                    background: #01599D url("https://cdnsicam.net/ia/aurora/t_aurora_compress_300.png") center/cover no-repeat !important;
                    box-shadow:0 4px 16px rgba(0,0,0,.25) !important;
                    overflow:hidden !important; cursor:pointer !important;
                }
                [data-ccsm-aurora="closed"] > * { visibility:hidden !important; }
                @media(max-width:600px) {
                    [data-ccsm-aurora="closed"] { width:60px !important; height:60px !important; }
                }
            `;
            root.appendChild(style);
        }
        const frame = root.querySelector('iframe[title="Astra Widget"]');
        const open = frame && getComputedStyle(frame).visibility === "visible";
        if (open) button.removeAttribute("data-ccsm-aurora");
        else button.setAttribute("data-ccsm-aurora", "closed");
        return true;
    }
    let attempts = 0;
    const timer = setInterval(function () {
        if (adaptar()) {
            clearInterval(timer);
            const root = document.getElementById("astra-widget-container").shadowRoot;
            new MutationObserver(adaptar).observe(root, {childList:true, subtree:true, attributes:true, attributeFilter:["style","class"]});
        } else if (++attempts >= 120) clearInterval(timer);
    }, 500);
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
        const root = document.getElementById("astra-widget-container")?.shadowRoot;
        const frame = root?.querySelector('iframe[title="Astra Widget"]');
        if (frame && getComputedStyle(frame).visibility === "visible") return null;
        return root?.querySelector('[id$="-button"]:not(#astra-widget-selection-button)') || null;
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
