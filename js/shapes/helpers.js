/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Generic shape helpers used by the flowchart, UI and documentation shape libraries. */
(function (AD) {
    'use strict';

    const S = AD.svg;

    // Centered, vertically balanced text inside a shape (lines separated by a newline)
    AD.centerLabel = function (id, it, text, o) {
        o = o || {};
        const size = o.size || 13;
        const lh = size * 1.3;
        const n = AD.lines(text).length;
        return S.text(id + '-text', it.x + it.w / 2, it.y + it.h / 2 - (n - 1) * lh / 2 + size * 0.35, text,
            { size: size, weight: o.weight || 600, fill: o.fill || '#0F172A', anchor: 'middle', lineH: lh, mono: o.mono });
    };

    // A shape with a centered text: the drawing function only draws the outline
    // cfg: label, size, text, fill, stroke, shape(it, id, P, stroke) -> markup, fields (extra), props (extra), tags
    AD.defineLabeled = function (type, cfg) {
        AD.defineShape(type, {
            label: cfg.label, size: cfg.size, minW: cfg.minW || 40, minH: cfg.minH || 30,
            props: Object.assign({ text: cfg.text !== undefined ? cfg.text : cfg.label, fill: cfg.fill || '#FFFFFF', stroke: cfg.stroke || '#475569', sw: 2, color: '#0F172A' }, cfg.props || {}),
            fields: [
                { key: 'text', label: 'Text', kind: 'textarea' },
                { key: 'fill', label: 'Fill', kind: 'color', allowNone: true },
                { key: 'stroke', label: 'Border', kind: 'color', allowNone: true },
                { key: 'sw', label: 'Border width', kind: 'number', min: 0, max: 12, step: 0.5 },
                { key: 'color', label: 'Text colour', kind: 'color' }
            ].concat(cfg.fields || []),
            render: function (it, id) {
                const P = it.props;
                const line = P.stroke === 'none' || Number(P.sw) <= 0 ? undefined : P.stroke;
                return S.group(id, [cfg.shape(it, id, P, line), AD.centerLabel(id, it, P.text, { fill: P.color, size: cfg.fontSize })]);
            }
        });
    };

    AD.scalePath = function (cmds, x, y, w, h) {
        // cmds: [['M', nx, ny], ['C', nx1, ny1, nx2, ny2, nx, ny], ['Z']] with coordinates in 0..1
        return cmds.map(function (c) {
            const out = [c[0]];
            for (let i = 1; i < c.length; i += 2) { out.push(AD.round(x + c[i] * w), AD.round(y + c[i + 1] * h)); }
            return out.join(' ');
        }).join(' ');
    };
})(window.AD);
