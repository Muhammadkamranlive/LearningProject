/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Sequence diagram shape: a participant card with its lifeline. Messages are arrows (see flow.js). */
(function (AD) {
    'use strict';

    const S = AD.svg;

    AD.defineShape('participant', {
        label: 'Participant', size: { w: 200, h: 80 }, minW: 120, minH: 60,
        props: { title: 'Participant', sub: 'component or host', accent: '#2563EB', life: 600 },
        fields: [
            { key: 'title', label: 'Title', kind: 'text' },
            { key: 'sub', label: 'Subtitle (code font)', kind: 'text' },
            { key: 'accent', label: 'Accent colour', kind: 'color' },
            { key: 'life', label: 'Lifeline length', kind: 'number', min: 0, max: 5000, step: 20 }
        ],
        render: function (it, id) {
            const p = it.props;
            const cx = it.x + it.w / 2;
            return S.group(id, [
                Number(p.life) > 0 ? S.line(id + '-lifeline', cx, it.y + it.h, cx, it.y + it.h + Number(p.life), { stroke: '#94A3B8', sw: 1.5, dash: '6 6' }) : '',
                S.rect(id + '-shadow', it.x, it.y + 3, it.w, it.h, { rx: 14, fill: '#0F172A', opacity: 0.06 }),
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 14, fill: '#FFFFFF', stroke: '#E2E8F0', sw: 1.5 }),
                S.rect(id + '-accent', it.x, it.y + 14, 5, Math.max(it.h - 28, 4), { rx: 2.5, fill: p.accent }),
                S.text(id + '-title', it.x + 20, it.y + 30, p.title, { size: 15, weight: 700, fill: '#0F172A' }),
                S.text(id + '-subtitle', it.x + 20, it.y + 52, p.sub, { size: 11, fill: '#64748B', mono: true })
            ]);
        }
    });
})(window.AD);
