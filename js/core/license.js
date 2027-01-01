/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Licence check. A licence is a code the author signs with a private key (ECDSA P-256). This file only holds the public key,
 * so it can check a code but can never make one. The tool stays locked until a valid code is entered.
 * Honest limit: this is a local web page, so the check can be removed by someone who edits the files. It stops casual use and
 * shows clearly who the author is; for hard enforcement, host the tool behind a login. */
(function (AD) {
    'use strict';

    const STORAGE_KEY = 'autosoft.diagramstudio.license.v1';
    const PREFIX = 'ASDS1';

    function b64uToBytes(s) {
        const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
        const bin = atob(b64);
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) { out[i] = bin.charCodeAt(i); }
        return out;
    }

    function b64ToBytes(s) { return b64uToBytes(s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')); }

    const state = { valid: false, licensee: '', organization: '', expires: '', reason: 'Not activated' };

    AD.license = {
        state: state,

        // token -> { valid, payload, reason }
        verify: async function (token) {
            try {
                if (!AD.LICENSE_PUBLIC_KEY) { return { valid: false, reason: 'This copy has no licence key installed.' }; }
                if (!window.crypto || !window.crypto.subtle) { return { valid: false, reason: 'This browser cannot check the licence here (open the file from a normal browser window).' }; }
                const parts = String(token).trim().split('.');
                if (parts.length !== 3 || parts[0] !== PREFIX) { return { valid: false, reason: 'That is not a valid licence code.' }; }

                const key = await crypto.subtle.importKey('raw', b64ToBytes(AD.LICENSE_PUBLIC_KEY), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
                const payloadBytes = b64uToBytes(parts[1]);
                const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, b64uToBytes(parts[2]), payloadBytes);
                if (!ok) { return { valid: false, reason: 'The licence code was not issued by the author.' }; }

                const payload = JSON.parse(new TextDecoder().decode(payloadBytes));
                if (payload.product !== AD.BRAND.product) { return { valid: false, reason: 'This licence is for a different product.' }; }
                if (payload.expires && new Date(payload.expires + 'T23:59:59') < new Date()) { return { valid: false, reason: 'This licence expired on ' + payload.expires + '.' }; }
                return { valid: true, payload: payload };
            } catch (e) {
                return { valid: false, reason: 'That is not a valid licence code.' };
            }
        },

        _apply: function (result) {
            state.valid = result.valid;
            state.reason = result.valid ? '' : result.reason;
            state.licensee = result.valid ? result.payload.licensee : '';
            state.organization = result.valid ? (result.payload.organization || '') : '';
            state.expires = result.valid ? (result.payload.expires || '') : '';
            return state;
        },

        // Check the code kept in this browser
        init: async function () {
            let token = '';
            try { token = localStorage.getItem(STORAGE_KEY) || ''; } catch (e) { token = ''; }
            if (!token) { return AD.license._apply({ valid: false, reason: 'Enter the licence code issued by the author.' }); }
            return AD.license._apply(await AD.license.verify(token));
        },

        activate: async function (token) {
            const result = await AD.license.verify(token);
            AD.license._apply(result);
            if (result.valid) { try { localStorage.setItem(STORAGE_KEY, String(token).trim()); } catch (e) { /* storage disabled: valid for this session only */ } }
            return state;
        },

        clear: function () {
            try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* nothing to clear */ }
            AD.license._apply({ valid: false, reason: 'Enter the licence code issued by the author.' });
        },

        // Called before the actions that produce files; re-checks and shows the lock screen when the licence is gone
        require: function () {
            if (state.valid) { return true; }
            AD.license.showGate();
            return false;
        },

        // ---------------------------------------------------------------- lock screen
        showGate: function () {
            const gate = document.getElementById('gate');
            if (!gate) { return; }
            document.getElementById('gate-message').textContent = state.reason || '';
            gate.hidden = false;
        },

        hideGate: function () {
            const gate = document.getElementById('gate');
            if (gate) { gate.hidden = true; }
        },

        initGate: function (onUnlocked) {
            const gate = document.getElementById('gate');
            if (!gate) { return; }
            document.getElementById('gate-product').textContent = AD.BRAND.product;
            document.getElementById('gate-author').textContent = 'Author: ' + AD.BRAND.author;
            document.getElementById('gate-copyright').textContent = AD.BRAND.copyright;
            document.getElementById('gate-notice').textContent = AD.BRAND.notice;

            const code = document.getElementById('gate-code');
            const message = document.getElementById('gate-message');
            const submit = async function (token) {
                message.textContent = 'Checking...';
                const result = await AD.license.activate(token);
                if (result.valid) { AD.license.hideGate(); onUnlocked(); } else { message.textContent = result.reason; }
            };
            document.getElementById('gate-activate').addEventListener('click', function () { submit(code.value); });
            document.getElementById('gate-file').addEventListener('change', function (e) {
                const f = e.target.files[0];
                if (!f) { return; }
                const reader = new FileReader();
                reader.onload = function () { code.value = String(reader.result).trim(); submit(code.value); };
                reader.readAsText(f);
                e.target.value = '';
            });
        }
    };
})(window.AD);
