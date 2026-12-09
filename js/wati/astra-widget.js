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
