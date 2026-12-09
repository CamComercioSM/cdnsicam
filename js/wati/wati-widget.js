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
