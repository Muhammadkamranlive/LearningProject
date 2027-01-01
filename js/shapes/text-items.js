/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Text based shapes: label chip, number badge, free text. Also the helpers other shapes reuse (drawChip, drawBadge). */
(function (AD) {
    'use strict';

    const S = AD.svg;

    // Size of a label chip for a given text (auto-sized, like the labels on the generated diagrams)
    AD.measureChip = function (text, size, mono) {
        const lines = AD.lines(text);
        const longest = Math.max.apply(null, lines.map(function (l) { return l.length; }));
        const cw = mono ? size * 0.62 : size * 0.57;
        const lh = size * 1.35;
        return { w: longest * cw + 16, h: lines.length * lh + 8, lh: lh };
    };

    // x, y = top-left corner
    AD.drawChip = function (id, x, y, text, o) {
        o = o || {};
        const size = o.size || 12;
        const m = AD.measureChip(text, size, o.mono);
        return S.group(id, [
            S.rect(id + '-background', x, y, m.w, m.h, { rx: 6, fill: '#FFFFFF', stroke: '#E2E8F0', sw: 1, opacity: 0.96 }),
            S.text(id + '-text', x + m.w / 2, y + 4 + size * 0.95, text, { size: size, weight: 500, fill: o.fill || '#334155', anchor: 'middle', mono: o.mono, lineH: m.lh })
        ]);
    };

    AD.drawBadge = function (id, cx, cy, num, color) {
        return S.group(id, [
            S.circle(id + '-dot', cx, cy, 12, { fill: color || AD.COLOR.teal }),
            S.text(id + '-number', cx, cy + 4.5, num, { size: 12, weight: 700, fill: '#FFFFFF', anchor: 'middle' })
        ]);
    };

    AD.defineShape('chip', {
        label: 'Label', size: { w: 100, h: 28 }, resizable: false, connectable: false,
        props: { text: 'label', color: '#334155', size: 12, mono: false },
        fields: [
            { key: 'text', label: 'Text', kind: 'textarea' },
            { key: 'color', label: 'Text colour', kind: 'color' },
            { key: 'size', label: 'Font size', kind: 'number', min: 8, max: 40 },
            { key: 'mono', label: 'Code font', kind: 'check' }
        ],
        fit: function (it) {
            const m = AD.measureChip(it.props.text, it.props.size, it.props.mono);
            it.w = m.w; it.h = m.h;
        },
        render: function (it, id) {
            return AD.drawChip(id, it.x, it.y, it.props.text, { size: it.props.size, fill: it.props.color, mono: it.props.mono });
        }
    });

    AD.defineShape('badge', {
        label: 'Number badge', size: { w: 24, h: 24 }, resizable: false,
        props: { num: '1', color: '#0891B2' },
        fields: [
            { key: 'num', label: 'Number', kind: 'text' },
            { key: 'color', label: 'Colour', kind: 'color' }
        ],
        render: function (it, id) {
            return AD.drawBadge(id, it.x + 12, it.y + 12, it.props.num, it.props.color);
        }
    });

    AD.defineShape('text', {
        label: 'Text', size: { w: 120, h: 20 }, resizable: false, connectable: false,
        props: { text: 'Text', size: 14, weight: 400, color: '#0F172A', anchor: 'start', mono: false, spacing: 0 },
        fields: [
            { key: 'text', label: 'Text', kind: 'textarea' },
            { key: 'size', label: 'Font size', kind: 'number', min: 8, max: 96 },
            { key: 'weight', label: 'Weight', kind: 'select', options: [['400', 'Regular'], ['500', 'Medium'], ['700', 'Bold']] },
            { key: 'color', label: 'Colour', kind: 'color' },
            { key: 'anchor', label: 'Align', kind: 'select', options: [['start', 'Left'], ['middle', 'Centre'], ['end', 'Right']] },
            { key: 'mono', label: 'Code font', kind: 'check' },
            { key: 'spacing', label: 'Letter spacing', kind: 'number', min: 0, max: 10, step: 0.2 }
        ],
        fit: function (it) {
            const p = it.props;
            const lines = AD.lines(p.text);
            const longest = Math.max.apply(null, lines.map(function (l) { return l.length; }));
            it.w = Math.max(10, longest * p.size * (p.mono ? 0.62 : 0.57));
            it.h = Math.max(10, lines.length * p.size * 1.4);
        },
        render: function (it, id) {
            const p = it.props;
            const x = p.anchor === 'middle' ? it.x + it.w / 2 : p.anchor === 'end' ? it.x + it.w : it.x;
            return S.group(id, [S.text(id + '-text', x, it.y + p.size, p.text, { size: p.size, weight: p.weight, fill: p.color, anchor: p.anchor, mono: p.mono, spacing: Number(p.spacing) || 0 })]);
        }
    });
})(window.AD);
