/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Start-up: check the licence, build the panels, restore the last session (or open the starter page) and keep the work saved in this browser. */
(function (AD) {
    'use strict';

    const AUTOSAVE_KEY = 'autosoft.diagramstudio.autosave.v1';
    let saveTimer = 0;
    let launched = false;

    function autosave() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () {
            try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(AD.store.doc)); } catch (e) { /* storage full or disabled: work can still be saved as a file */ }
        }, 600);
    }

    function restore() {
        try {
            const saved = localStorage.getItem(AUTOSAVE_KEY);
            if (saved) { return AD.importer.parse(saved); }
        } catch (e) { /* damaged autosave: ignore it and start fresh */ }
        return null;
    }

    // Build the whole editor. Only runs once the licence is valid (the test pages run it behind the lock screen).
    function launch() {
        if (launched) { return; }
        launched = true;
        AD.canvas.init();
        AD.palette.init();
        AD.inspector.init();
        AD.layers.init();
        AD.toolbar.init();
        AD.store.on('commit', autosave);

        const params = new URLSearchParams(window.location.search);
        if (params.has('selftest')) { AD.selfTest(); return; }

        const saved = params.has('new') || params.has('uitest') || params.has('open') ? null : restore();
        let doc = saved;
        if (!doc && params.has('open')) {
            const entry = AD.library.entries().find(function (e) { return e.id === params.get('open'); });
            if (entry) { doc = AD.library.open(entry); }
        }
        AD.store.load(doc || AD.store.fromSpec(AD.templateByKey('architecture').spec()));
        if (params.has('tab')) {
            const tab = document.querySelector('[data-ptab="' + params.get('tab') + '"]');
            if (tab) { tab.click(); }
        }
        AD.toolbar.showLicenseInfo();
        if (params.has('uitest')) { AD.uiTest(); }
    }

    function start() {
        const testing = /[?&](selftest|uitest)\b/.test(window.location.search);
        AD.license.initGate(function () { launch(); AD.toolbar.showLicenseInfo(); });
        AD.license.init().then(function (state) {
            if (state.valid) { AD.license.hideGate(); launch(); return; }
            AD.license.showGate();
            if (testing) { launch(); }
        });
    }

    document.addEventListener('DOMContentLoaded', start);
})(window.AD);
