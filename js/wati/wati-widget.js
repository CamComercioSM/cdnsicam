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
