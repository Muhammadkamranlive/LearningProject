/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Basic shapes: rectangle, trust zone, band, frame. */
(function (AD) {
    'use strict';

    const S = AD.svg;

    AD.defineShape('rect', {
        label: 'Rectangle', size: { w: 200, h: 100 },
        props: { fill: '#FFFFFF', stroke: '#CBD5E1', sw: 1.5, rx: 12, opacity: 1, dash: '' },
        fields: [
            { key: 'fill', label: 'Fill', kind: 'color' },
            { key: 'opacity', label: 'Fill opacity', kind: 'range', min: 0, max: 1, step: 0.05 },
            { key: 'stroke', label: 'Border', kind: 'color' },
            { key: 'sw', label: 'Border width', kind: 'number', min: 0, max: 12, step: 0.5 },
            { key: 'rx', label: 'Corner radius', kind: 'number', min: 0, max: 80 },
            { key: 'dash', label: 'Border style', kind: 'select', options: [['', 'Solid'], ['7 5', 'Dashed'], ['2 4', 'Dotted']] }
        ],
        render: function (it, id) {
            const p = it.props;
            return S.group(id, [S.rect(id + '-shape', it.x, it.y, it.w, it.h, { rx: Number(p.rx), fill: p.fill, opacity: Number(p.opacity), stroke: Number(p.sw) > 0 ? p.stroke : undefined, sw: Number(p.sw), dash: p.dash })]);
        }
    });

    AD.defineShape('zone', {
        label: 'Trust zone', size: { w: 400, h: 300 }, layer: 'back', connectable: false,
        props: { label: 'TRUST ZONE', color: '#0891B2' },
        fields: [
            { key: 'label', label: 'Label', kind: 'text' },
            { key: 'color', label: 'Colour', kind: 'color' }
        ],
        render: function (it, id, ctx) {
            const p = it.props;
            const pe = ctx && ctx.canvas ? 'none' : undefined;
            return S.group(id, [
                S.rect(id + '-area', it.x, it.y, it.w, it.h, { rx: 18, fill: p.color, opacity: 0.05, pe: pe }),
                S.rect(id + '-boundary', it.x, it.y, it.w, it.h, { rx: 18, stroke: p.color, sw: 2, dash: '10 6' }),
                S.text(id + '-label', it.x + 20, it.y + 28, p.label, { size: 13, weight: 700, fill: p.color, spacing: 1.2 })
            ]);
        }
    });

    AD.defineShape('band', {
        label: 'Band', size: { w: 800, h: 300 }, layer: 'back', connectable: false,
        props: { label: 'SECTION', color: '#0891B2' },
        fields: [
            { key: 'label', label: 'Label', kind: 'text' },
            { key: 'color', label: 'Colour', kind: 'color' }
        ],
        render: function (it, id, ctx) {
            const p = it.props;
            const pw = String(p.label).length * 9.5 + 28;
            return S.group(id, [
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 16, fill: p.color, opacity: 0.06, pe: ctx && ctx.canvas ? 'none' : undefined }),
                S.rect(id + '-pill', it.x + 16, it.y + 14, pw, 28, { rx: 14, fill: p.color }),
                S.text(id + '-label', it.x + 16 + pw / 2, it.y + 33, p.label, { size: 12, weight: 700, fill: '#FFFFFF', anchor: 'middle', spacing: 1 })
            ]);
        }
    });

    AD.defineShape('frame', {
        label: 'Frame (alt / opt)', size: { w: 500, h: 120 }, connectable: false,
        props: { label: 'ALT  -  CONDITION', color: '#DC2626' },
        fields: [
            { key: 'label', label: 'Label', kind: 'text' },
            { key: 'color', label: 'Colour', kind: 'color' }
        ],
        render: function (it, id) {
            const p = it.props;
            const lw = String(p.label).length * 7.4 + 20;
            return S.group(id, [
                S.rect(id + '-outline', it.x, it.y, it.w, it.h, { rx: 10, stroke: p.color, sw: 1.5, dash: '5 4' }),
                S.rect(id + '-tab', it.x, it.y, lw, 22, { rx: 8, fill: p.color }),
                S.text(id + '-label', it.x + lw / 2, it.y + 15.5, p.label, { size: 11, weight: 700, fill: '#FFFFFF', anchor: 'middle', spacing: 0.6 })
            ]);
        }
    });
})(window.AD);
