/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* SVG string builders. Every element gets an id, so the exported file has named layers. No filters, masks, markers or CSS. */
(function (AD) {
    'use strict';

    const r = AD.round;

    function attrs(o) {
        let s = '';
        Object.keys(o).forEach(function (k) {
            const v = o[k];
            if (v === undefined || v === null || v === '') { return; }
            s += ' ' + k + '="' + AD.esc(v) + '"';
        });
        return s;
    }

    AD.svg = {
        attrs: attrs,

        group: function (id, parts) {
            return '<g id="' + AD.esc(id) + '">\n' + parts.filter(Boolean).join('\n') + '\n</g>';
        },

        rect: function (id, x, y, w, h, o) {
            o = o || {};
            return '<rect' + attrs({
                id: id, x: r(x), y: r(y), width: r(w), height: r(h),
                rx: o.rx || undefined,
                fill: o.fill || 'none',
                'fill-opacity': o.opacity !== undefined && o.opacity !== 1 ? o.opacity : undefined,
                stroke: o.stroke,
                'stroke-width': o.stroke ? (o.sw || 1) : undefined,
                'stroke-dasharray': o.dash,
                'pointer-events': o.pe
            }) + '/>';
        },

        circle: function (id, cx, cy, rad, o) {
            o = o || {};
            return '<circle' + attrs({
                id: id, cx: r(cx), cy: r(cy), r: r(rad),
                fill: o.fill || 'none',
                stroke: o.stroke,
                'stroke-width': o.stroke ? (o.sw || 1) : undefined
            }) + '/>';
        },

        polygon: function (id, points, o) {
            o = o || {};
            return '<polygon' + attrs({
                id: id, points: points.map(function (p) { return r(p[0]) + ',' + r(p[1]); }).join(' '),
                fill: o.fill || 'none',
                stroke: o.stroke,
                'stroke-width': o.stroke ? (o.sw || 1.5) : undefined,
                'stroke-linejoin': o.stroke ? 'round' : undefined
            }) + '/>';
        },

        ellipse: function (id, cx, cy, rx, ry, o) {
            o = o || {};
            return '<ellipse' + attrs({
                id: id, cx: r(cx), cy: r(cy), rx: r(rx), ry: r(ry),
                fill: o.fill || 'none',
                stroke: o.stroke,
                'stroke-width': o.stroke ? (o.sw || 1) : undefined
            }) + '/>';
        },

        path: function (id, d, o) {
            o = o || {};
            return '<path' + attrs({
                id: id, d: d,
                fill: o.fill || 'none',
                stroke: o.stroke,
                'stroke-width': o.stroke ? (o.sw || 1.5) : undefined,
                'stroke-dasharray': o.dash,
                'stroke-linecap': o.stroke ? 'round' : undefined,
                'stroke-linejoin': o.stroke ? 'round' : undefined
            }) + '/>';
        },

        line: function (id, x1, y1, x2, y2, o) {
            o = o || {};
            return AD.svg.path(id, 'M' + r(x1) + ' ' + r(y1) + ' L' + r(x2) + ' ' + r(y2), { stroke: o.stroke || '#475569', sw: o.sw || 1.5, dash: o.dash });
        },

        // Several lines: separate them with a real newline. Returns '' for empty text.
        text: function (id, x, y, str, o) {
            o = o || {};
            if (!String(str === undefined || str === null ? '' : str).length) { return ''; }
            const size = o.size || 14;
            const lh = o.lineH || size * 1.4;
            let s = '<text' + attrs({
                id: id, x: r(x), y: r(y),
                'font-family': o.mono ? AD.FONT_MONO : AD.FONT_SANS,
                'font-size': size,
                'font-weight': o.weight || 400,
                fill: o.fill || '#0F172A',
                'text-anchor': o.anchor || 'start',
                'letter-spacing': o.spacing || undefined
            }) + '>';
            AD.lines(str).forEach(function (line, i) {
                s += '<tspan x="' + r(x) + '" dy="' + (i === 0 ? 0 : r(lh)) + '">' + AD.esc(line) + '</tspan>';
            });
            return s + '</text>';
        },

        // Arrowhead: a plain triangle path (no <marker>), tip at (x, y), pointing along angle
        head: function (id, x, y, ang, color, size) {
            size = size || 11;
            const hw = size * 0.46;
            const bx = x - size * Math.cos(ang);
            const by = y - size * Math.sin(ang);
            const p1x = bx + hw * Math.sin(ang), p1y = by - hw * Math.cos(ang);
            const p2x = bx - hw * Math.sin(ang), p2y = by + hw * Math.cos(ang);
            return '<path' + attrs({ id: id, d: 'M' + r(x) + ' ' + r(y) + ' L' + r(p1x) + ' ' + r(p1y) + ' L' + r(p2x) + ' ' + r(p2y) + ' Z', fill: color }) + '/>';
        }
    };
})(window.AD);
