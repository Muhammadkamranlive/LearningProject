/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* A small icon set (24x24 line glyphs) used by the tiles and cards, and the tone colours. */
(function (AD) {
    'use strict';

    AD.TONES = {
        teal: '#0891B2', blue: '#2563EB', violet: '#7C3AED', green: '#16A34A', red: '#DC2626', amber: '#D97706', slate: '#64748B', ink: '#0F172A'
    };
    AD.TONE_OPTIONS = Object.keys(AD.TONES).map(function (k) { return [k, k.charAt(0).toUpperCase() + k.slice(1)]; });

    // Each glyph is a list of drawing commands on a 24x24 grid
    const G = {
        person:   ['<circle cx="12" cy="8" r="4"/>', '<path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>'],
        database: ['<ellipse cx="12" cy="5.5" rx="8" ry="3"/>', '<path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13"/>', '<path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'],
        globe:    ['<circle cx="12" cy="12" r="9"/>', '<path d="M3 12h18"/>', '<path d="M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>'],
        warning:  ['<path d="M12 3.5l10 17.5H2z"/>', '<path d="M12 10v5"/>', '<circle cx="12" cy="18" r="0.6"/>'],
        shield:   ['<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', '<path d="M8.5 12l2.5 2.5 4.5-5"/>'],
        eye:      ['<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/>', '<circle cx="12" cy="12" r="3"/>'],
        check:    ['<circle cx="12" cy="12" r="9"/>', '<path d="M8 12.5l3 3 5-6"/>'],
        lock:     ['<rect x="5" y="11" width="14" height="10" rx="2"/>', '<path d="M8 11V8a4 4 0 0 1 8 0v3"/>'],
        code:     ['<path d="M8 7l-5 5 5 5"/>', '<path d="M16 7l5 5-5 5"/>', '<path d="M14 5l-4 14"/>'],
        list:     ['<path d="M8 6h13"/>', '<path d="M8 12h13"/>', '<path d="M8 18h13"/>', '<circle cx="3.5" cy="6" r="0.8"/>', '<circle cx="3.5" cy="12" r="0.8"/>', '<circle cx="3.5" cy="18" r="0.8"/>'],
        sliders:  ['<path d="M4 7h10"/>', '<path d="M18 7h2"/>', '<circle cx="16" cy="7" r="2"/>', '<path d="M4 17h2"/>', '<path d="M10 17h10"/>', '<circle cx="8" cy="17" r="2"/>'],
        arrow:    ['<path d="M5 12h14"/>', '<path d="M13 6l6 6-6 6"/>'],
        key:      ['<circle cx="8" cy="15" r="4"/>', '<path d="M11 12l9-9"/>', '<path d="M16 7l3 3"/>'],
        cloud:    ['<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>'],
        server:   ['<rect x="3" y="4" width="18" height="6" rx="2"/>', '<rect x="3" y="14" width="18" height="6" rx="2"/>', '<circle cx="7" cy="7" r="0.7"/>', '<circle cx="7" cy="17" r="0.7"/>'],
        user:     ['<circle cx="9" cy="8" r="3.5"/>', '<path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5"/>', '<path d="M16 5a3.3 3.3 0 0 1 0 6"/>', '<path d="M18 14c2.2.7 3.5 2.8 3.5 6"/>'],
        bolt:     ['<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'],
        bell:     ['<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/>', '<path d="M10 21a2 2 0 0 0 4 0"/>'],
        file:     ['<path d="M6 3h8l5 5v13H6z"/>', '<path d="M14 3v5h5"/>'],
        link:     ['<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/>', '<path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'],
        clock:    ['<circle cx="12" cy="12" r="9"/>', '<path d="M12 7v5l3 2"/>'],
        cube:     ['<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/>', '<path d="M4 7.5L12 12l8-4.5"/>', '<path d="M12 12v9"/>']
    };

    AD.GLYPH_OPTIONS = Object.keys(G).map(function (k) { return [k, k]; });

    // Markup of a glyph centred at (cx, cy), size px wide
    AD.glyph = function (id, name, cx, cy, size, color, sw) {
        const parts = G[name] || G.cube;
        const k = size / 24;
        return '<g id="' + AD.esc(id) + '" transform="translate(' + AD.round(cx - size / 2) + ' ' + AD.round(cy - size / 2) + ') scale(' + AD.round(k) + ')" fill="none" stroke="' + AD.esc(color) +
            '" stroke-width="' + (sw || 1.7) + '" stroke-linecap="round" stroke-linejoin="round">' + parts.join('') + '</g>';
    };

    // Rounded tile with a glyph: solid (white glyph on the tone colour) or soft (tone glyph on a tint)
    AD.drawIconTile = function (id, x, y, size, glyph, color, soft) {
        const S = AD.svg;
        return S.group(id, [
            S.rect(id + '-tile', x, y, size, size, { rx: size * 0.25, fill: color, opacity: soft ? 0.14 : 1 }),
            AD.glyph(id + '-glyph', glyph, x + size / 2, y + size / 2, size * 0.5, soft ? color : '#FFFFFF')
        ]);
    };
})(window.AD);
