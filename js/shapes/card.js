/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Architecture shapes: component card and the page header band. */
(function (AD) {
    'use strict';

    const S = AD.svg;

    AD.defineShape('card', {
        label: 'Card', size: { w: 300, h: 110 }, minW: 120, minH: 60,
        props: { title: 'Component', sub: 'Namespace / file', body: 'What it does', accent: '#0891B2' },
        fields: [
            { key: 'title', label: 'Title', kind: 'text' },
            { key: 'sub', label: 'Subtitle (code font)', kind: 'text' },
            { key: 'body', label: 'Body', kind: 'textarea' },
            { key: 'accent', label: 'Accent colour', kind: 'color' }
        ],
        render: function (it, id) {
            const p = it.props;
            const parts = [
                S.rect(id + '-shadow', it.x, it.y + 3, it.w, it.h, { rx: 14, fill: '#0F172A', opacity: 0.06 }),
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 14, fill: '#FFFFFF', stroke: '#E2E8F0', sw: 1.5 }),
                S.rect(id + '-accent', it.x, it.y + 14, 5, Math.max(it.h - 28, 4), { rx: 2.5, fill: p.accent }),
                S.text(id + '-title', it.x + 20, it.y + 28, p.title, { size: 15, weight: 700, fill: '#0F172A' })
            ];
            let y = it.y + 50;
            if (p.sub) {
                parts.push(S.text(id + '-subtitle', it.x + 20, y, p.sub, { size: 11, fill: '#64748B', mono: true }));
                y += 22;
            }
            if (p.body) {
                parts.push(S.text(id + '-body', it.x + 20, y, p.body, { size: 12, fill: '#475569', lineH: 17 }));
            }
            return S.group(id, parts);
        }
    });

    AD.defineShape('header', {
        label: 'Page header', size: { w: 1600, h: 150 }, layer: 'back', connectable: false,
        props: { title: 'Diagram title', sub: 'What this diagram shows', note: 'How to read it', pill: 'AUTHENTICATION', kind: 'DIAGRAM' },
        fields: [
            { key: 'title', label: 'Title', kind: 'text' },
            { key: 'sub', label: 'Subtitle', kind: 'text' },
            { key: 'note', label: 'Note', kind: 'text' },
            { key: 'pill', label: 'Group tag', kind: 'text' },
            { key: 'kind', label: 'Kind tag', kind: 'text' }
        ],
        render: function (it, id, ctx) {
            const p = it.props;
            const x = it.x, y = it.y, w = it.w;
            const thumb = !!(ctx && ctx.thumb);   // previews have no gradient definitions of their own: plain colours
            const fillHeader = thumb ? '#14306A' : 'url(#gHeader)', fillDeco = thumb ? 'none' : 'url(#gDeco)', fillGroup = thumb ? '#0E7490' : 'url(#gGroup)';
            const pw = String(p.pill).length * 8.4 + 36;
            const kw = String(p.kind).length * 8 + 36;
            const icon = '<g id="' + id + '-logo-icon" transform="translate(' + (x + 80) + ' ' + (y + 53) + ') scale(1.8333)" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></g>';
            return S.group(id, [
                S.rect(id + '-background', x, y, w, it.h, { fill: fillHeader }),
                S.circle(id + '-decoration-1', x + w - 180, y + 20, 150, { fill: fillDeco }),
                S.circle(id + '-decoration-2', x + w - 40, y + 140, 110, { fill: fillDeco }),
                S.rect(id + '-logo-tile', x + 60, y + 33, 84, 84, { rx: 22, fill: fillGroup }),
                icon,
                S.text(id + '-title', x + 172, y + 68, p.title, { size: 36, weight: 700, fill: '#FFFFFF' }),
                S.text(id + '-subtitle', x + 172, y + 100, p.sub, { size: 20, weight: 500, fill: '#7DD3FC' }),
                S.text(id + '-note', x + 172, y + 128, p.note, { size: 14, fill: '#9FB3D1' }),
                S.group(id + '-group', [
                    S.rect(id + '-group-pill', x + w - 60 - pw, y + 34, pw, 36, { rx: 18, fill: '#0891B2' }),
                    S.text(id + '-group-text', x + w - 60 - pw / 2, y + 57, p.pill, { size: 13, weight: 700, fill: '#FFFFFF', anchor: 'middle', spacing: 0.6 })
                ]),
                S.group(id + '-kind', [
                    S.rect(id + '-kind-pill', x + w - 60 - kw, y + 80, kw, 30, { rx: 15, fill: '#FFFFFF', opacity: 0.14 }),
                    S.text(id + '-kind-text', x + w - 60 - kw / 2, y + 99.5, p.kind, { size: 12, weight: 700, fill: '#FFFFFF', anchor: 'middle', spacing: 0.6 })
                ])
            ]);
        }
    });
})(window.AD);
