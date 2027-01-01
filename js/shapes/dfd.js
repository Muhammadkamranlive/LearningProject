/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Data flow diagram shapes: external entity, process, data store. */
(function (AD) {
    'use strict';

    const S = AD.svg;

    AD.defineShape('entity', {
        label: 'External entity', size: { w: 260, h: 80 }, minW: 120, minH: 70,
        props: { code: 'E1', title: 'External entity', sub: 'who or what it is' },
        fields: [
            { key: 'code', label: 'Code', kind: 'text' },
            { key: 'title', label: 'Title', kind: 'text' },
            { key: 'sub', label: 'Subtitle', kind: 'text' }
        ],
        render: function (it, id) {
            const p = it.props;
            return S.group(id, [
                S.rect(id + '-shape', it.x, it.y, it.w, it.h, { rx: 4, fill: '#F1F5F9', stroke: '#475569', sw: 2 }),
                S.text(id + '-code', it.x + 12, it.y + 20, p.code, { size: 11, weight: 700, fill: '#475569', mono: true }),
                S.text(id + '-title', it.x + it.w / 2, it.y + 40, p.title, { size: 14, weight: 700, fill: '#0F172A', anchor: 'middle' }),
                S.text(id + '-sub', it.x + it.w / 2, it.y + 60, p.sub, { size: 11, fill: '#64748B', anchor: 'middle' })
            ]);
        }
    });

    AD.defineShape('process', {
        label: 'Process', size: { w: 124, h: 124 }, minW: 90, minH: 90,
        props: { num: '1.0', title: 'Process', color: '#0891B2' },
        fields: [
            { key: 'num', label: 'Number', kind: 'text' },
            { key: 'title', label: 'Title', kind: 'textarea' },
            { key: 'color', label: 'Colour', kind: 'color' }
        ],
        render: function (it, id) {
            const p = it.props;
            const rad = Math.min(it.w, it.h) / 2;
            const cx = it.x + it.w / 2, cy = it.y + it.h / 2;
            return S.group(id, [
                S.circle(id + '-shape', cx, cy, rad, { fill: '#FFFFFF', stroke: p.color, sw: 2.5 }),
                S.text(id + '-number', cx, cy - 26, p.num, { size: 13, weight: 700, fill: p.color, anchor: 'middle' }),
                S.line(id + '-divider', cx - rad * 0.7, cy - 16, cx + rad * 0.7, cy - 16, { stroke: p.color, sw: 1.5 }),
                S.text(id + '-title', cx, cy + 6, p.title, { size: 13, weight: 700, fill: '#0F172A', anchor: 'middle', lineH: 16 })
            ]);
        }
    });

    AD.defineShape('store', {
        label: 'Data store', size: { w: 240, h: 56 }, minW: 140, minH: 44,
        props: { code: 'D1', title: 'Data store', sub: 'where it lives' },
        fields: [
            { key: 'code', label: 'Code', kind: 'text' },
            { key: 'title', label: 'Title', kind: 'text' },
            { key: 'sub', label: 'Subtitle (code font)', kind: 'text' }
        ],
        render: function (it, id) {
            const p = it.props;
            return S.group(id, [
                S.rect(id + '-area', it.x, it.y, it.w, it.h, { fill: '#FFFFFF' }),
                S.line(id + '-top', it.x, it.y, it.x + it.w, it.y, { stroke: '#475569', sw: 2 }),
                S.line(id + '-bottom', it.x, it.y + it.h, it.x + it.w, it.y + it.h, { stroke: '#475569', sw: 2 }),
                S.line(id + '-divider', it.x + 46, it.y, it.x + 46, it.y + it.h, { stroke: '#475569', sw: 1.5 }),
                S.text(id + '-code', it.x + 23, it.y + it.h / 2 + 5, p.code, { size: 14, weight: 700, fill: '#475569', anchor: 'middle', mono: true }),
                S.text(id + '-title', it.x + 60, it.y + 24, p.title, { size: 13, weight: 700, fill: '#0F172A' }),
                S.text(id + '-sub', it.x + 60, it.y + 43, p.sub, { size: 11, fill: '#64748B', mono: true })
            ]);
        }
    });
})(window.AD);
