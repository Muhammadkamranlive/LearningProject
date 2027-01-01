/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Shared helpers: constants, escaping, small maths. Everything lives under the single global AD. */
(function (AD) {
    'use strict';

    AD.NS = 'http://www.w3.org/2000/svg';
    AD.FONT_SANS = "Inter, 'Segoe UI', Arial, sans-serif";
    AD.FONT_MONO = "'JetBrains Mono', Consolas, 'Courier New', monospace";

    // The AutoSoft diagram palette (the same colours as the generated SVG diagrams)
    AD.COLOR = {
        bg: '#F3F5F9', ink: '#0F172A', slate: '#64748B', body: '#475569', line: '#CBD5E1',
        teal: '#0891B2', blue: '#2563EB', violet: '#7C3AED', green: '#16A34A', red: '#DC2626', amber: '#D97706', white: '#FFFFFF'
    };
    AD.SWATCHES = ['#0891B2', '#2563EB', '#7C3AED', '#16A34A', '#DC2626', '#D97706', '#64748B', '#475569', '#0F172A', '#FFFFFF'];

    AD.esc = function (value) {
        return String(value === undefined || value === null ? '' : value)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };

    AD.round = function (v) { return Math.round(v * 100) / 100; };
    AD.clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)); };
    AD.snap = function (v, grid) { return grid > 0 ? Math.round(v / grid) * grid : v; };
    AD.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
    AD.lines = function (s) { return String(s === undefined || s === null ? '' : s).split('\n'); };

    // A name that is safe as an SVG id (and shows up as the layer name in Figma)
    AD.slug = function (s) {
        let out = String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        if (!out) { return ''; }
        if (/^[0-9]/.test(out)) { out = 'l-' + out; }
        return out;
    };

    // Small DOM builder used by the UI code: h('div', {class: 'x', onclick: fn}, child, child)
    AD.h = function (tag, attrs) {
        const el = document.createElement(tag);
        const a = attrs || {};
        Object.keys(a).forEach(function (k) {
            const v = a[k];
            if (v === undefined || v === null || v === false) { return; }
            if (k === 'class') { el.className = v; }
            else if (k === 'text') { el.textContent = v; }
            else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') { el[k] = v; }
            else if (k.indexOf('on') === 0) { el.addEventListener(k.slice(2), v); }
            else if (v === true) { el.setAttribute(k, ''); }
            else { el.setAttribute(k, v); }
        });
        Array.prototype.slice.call(arguments, 2).reduce(function (acc, c) { return acc.concat(c); }, []).forEach(function (c) {
            if (c !== undefined && c !== null && c !== false) { el.append(c.nodeType ? c : document.createTextNode(c)); }
        });
        return el;
    };
})(window.AD = window.AD || {});
