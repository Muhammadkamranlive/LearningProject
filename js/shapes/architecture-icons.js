/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Architecture and UML shapes: people, hosts, devices, cloud, queue, security icons, class box, package, component, note. */
(function (AD) {
    'use strict';

    const S = AD.svg;
    const CAPTION_FIELDS = [
        { key: 'text', label: 'Caption', kind: 'textarea' },
        { key: 'color', label: 'Colour', kind: 'color' },
        { key: 'fill', label: 'Fill', kind: 'color', allowNone: true }
    ];

    // Icon shapes draw a picture in the upper part and put the caption underneath
    function defineIcon(type, cfg) {
        AD.defineShape(type, {
            label: cfg.label, size: cfg.size || { w: 120, h: 120 }, minW: 48, minH: 48,
            props: { text: cfg.text !== undefined ? cfg.text : cfg.label, color: cfg.color || '#0891B2', fill: cfg.fill || '#FFFFFF' },
            fields: CAPTION_FIELDS,
            render: function (it, id) {
                const P = it.props;
                const cap = P.text ? 24 : 0;
                const box = { x: it.x, y: it.y, w: it.w, h: it.h - cap };
                return S.group(id, [
                    cfg.draw(id, box, P),
                    S.text(id + '-caption', it.x + it.w / 2, it.y + it.h - 6, P.text, { size: 13, weight: 600, fill: '#0F172A', anchor: 'middle', lineH: 15 })
                ]);
            }
        });
    }

    defineIcon('actor', {
        label: 'Person / actor', text: 'User', size: { w: 100, h: 130 },
        draw: function (id, b, P) {
            const cx = b.x + b.w / 2, r = Math.min(b.w, b.h) * 0.16, top = b.y + 4;
            const s = P.color;
            return [
                S.circle(id + '-head', cx, top + r, r, { fill: P.fill, stroke: s, sw: 2.5 }),
                S.line(id + '-body', cx, top + 2 * r, cx, top + b.h * 0.62, { stroke: s, sw: 2.5 }),
                S.line(id + '-arms', cx - b.w * 0.26, top + b.h * 0.3, cx + b.w * 0.26, top + b.h * 0.3, { stroke: s, sw: 2.5 }),
                S.line(id + '-leg-left', cx, top + b.h * 0.62, cx - b.w * 0.22, top + b.h - 8, { stroke: s, sw: 2.5 }),
                S.line(id + '-leg-right', cx, top + b.h * 0.62, cx + b.w * 0.22, top + b.h - 8, { stroke: s, sw: 2.5 })
            ].join('\n');
        }
    });

    defineIcon('server', {
        label: 'Server / host', text: 'Server', color: '#2563EB', size: { w: 130, h: 130 },
        draw: function (id, b, P) {
            const parts = [];
            const bh = (b.h - 12) / 3;
            for (let i = 0; i < 3; i++) {
                const y = b.y + 2 + i * (bh + 4);
                parts.push(S.rect(id + '-unit-' + (i + 1), b.x + 4, y, b.w - 8, bh, { rx: 8, fill: P.fill, stroke: P.color, sw: 2 }));
                parts.push(S.circle(id + '-led-' + (i + 1), b.x + 20, y + bh / 2, 4, { fill: P.color }));
                parts.push(S.line(id + '-slot-' + (i + 1), b.x + 36, y + bh / 2, b.x + b.w - 20, y + bh / 2, { stroke: P.color, sw: 2 }));
            }
            return parts.join('\n');
        }
    });

    defineIcon('browser', {
        label: 'Browser window', text: 'Browser', color: '#7C3AED', size: { w: 170, h: 130 },
        draw: function (id, b, P) {
            return [
                S.rect(id + '-window', b.x + 2, b.y + 2, b.w - 4, b.h - 4, { rx: 10, fill: P.fill, stroke: P.color, sw: 2 }),
                S.line(id + '-bar', b.x + 2, b.y + 28, b.x + b.w - 2, b.y + 28, { stroke: P.color, sw: 2 }),
                S.circle(id + '-dot-1', b.x + 18, b.y + 15, 4, { fill: '#DC2626' }),
                S.circle(id + '-dot-2', b.x + 32, b.y + 15, 4, { fill: '#D97706' }),
                S.circle(id + '-dot-3', b.x + 46, b.y + 15, 4, { fill: '#16A34A' }),
                S.rect(id + '-address', b.x + 62, b.y + 9, b.w - 80, 12, { rx: 6, fill: '#F1F5F9' })
            ].join('\n');
        }
    });

    defineIcon('mobile', {
        label: 'Mobile device', text: 'Mobile', color: '#0F172A', size: { w: 90, h: 140 },
        draw: function (id, b, P) {
            const w = Math.min(b.w - 20, b.h * 0.56), x = b.x + (b.w - w) / 2;
            return [
                S.rect(id + '-body', x, b.y + 2, w, b.h - 4, { rx: 12, fill: P.fill, stroke: P.color, sw: 2.5 }),
                S.line(id + '-speaker', x + w / 2 - 10, b.y + 12, x + w / 2 + 10, b.y + 12, { stroke: P.color, sw: 2.5 }),
                S.circle(id + '-button', x + w / 2, b.y + b.h - 14, 5, { stroke: P.color, sw: 2 })
            ].join('\n');
        }
    });

    defineIcon('cloud', {
        label: 'Cloud / internet', text: 'Cloud', color: '#0891B2', size: { w: 170, h: 120 },
        draw: function (id, b, P) {
            const d = AD.scalePath([['M', 0.24, 0.86], ['C', 0.04, 0.86, 0.0, 0.54, 0.2, 0.5], ['C', 0.18, 0.2, 0.5, 0.1, 0.6, 0.32],
                ['C', 0.78, 0.12, 1.0, 0.34, 0.9, 0.52], ['C', 1.06, 0.56, 1.02, 0.86, 0.82, 0.86], ['Z']], b.x, b.y, b.w, b.h);
            return S.path(id + '-shape', d, { fill: P.fill, stroke: P.color, sw: 2.5 });
        }
    });

    defineIcon('queue', {
        label: 'Queue / message bus', text: 'Queue', color: '#D97706', size: { w: 170, h: 100 },
        draw: function (id, b, P) {
            const parts = [S.rect(id + '-body', b.x + 2, b.y + b.h * 0.2, b.w - 4, b.h * 0.6, { rx: 10, fill: P.fill, stroke: P.color, sw: 2.5 })];
            const n = 4, w = (b.w - 4) / (n + 1);
            for (let i = 1; i <= n; i++) { parts.push(S.line(id + '-cell-' + i, b.x + 2 + i * w, b.y + b.h * 0.2, b.x + 2 + i * w, b.y + b.h * 0.8, { stroke: P.color, sw: 2 })); }
            return parts.join('\n');
        }
    });

    defineIcon('firewall', {
        label: 'Firewall', text: 'Firewall', color: '#DC2626', size: { w: 130, h: 120 },
        draw: function (id, b, P) {
            const parts = [S.rect(id + '-wall', b.x + 4, b.y + 4, b.w - 8, b.h - 8, { rx: 6, fill: P.fill, stroke: P.color, sw: 2.5 })];
            const rows = 4, rh = (b.h - 8) / rows;
            for (let i = 1; i < rows; i++) { parts.push(S.line(id + '-row-' + i, b.x + 4, b.y + 4 + i * rh, b.x + b.w - 4, b.y + 4 + i * rh, { stroke: P.color, sw: 2 })); }
            for (let i = 0; i < rows; i++) {
                const off = i % 2 ? (b.w - 8) / 4 : (b.w - 8) / 2;
                parts.push(S.line(id + '-joint-' + i, b.x + 4 + off, b.y + 4 + i * rh, b.x + 4 + off, b.y + 4 + (i + 1) * rh, { stroke: P.color, sw: 2 }));
            }
            return parts.join('\n');
        }
    });

    defineIcon('lock', {
        label: 'Lock', text: 'Protected', color: '#16A34A', size: { w: 100, h: 120 },
        draw: function (id, b, P) {
            const w = Math.min(b.w - 20, 70), x = b.x + (b.w - w) / 2, top = b.y + b.h * 0.42;
            const sh = 'M' + AD.round(x + w * 0.22) + ' ' + AD.round(top) + ' V' + AD.round(b.y + b.h * 0.28) + ' a' + AD.round(w * 0.28) + ' ' + AD.round(w * 0.28) + ' 0 0 1 ' + AD.round(w * 0.56) + ' 0 V' + AD.round(top);
            return [
                S.path(id + '-shackle', sh, { stroke: P.color, sw: 3 }),
                S.rect(id + '-body', x, top, w, b.h - (top - b.y) - 4, { rx: 8, fill: P.fill, stroke: P.color, sw: 3 }),
                S.circle(id + '-hole', x + w / 2, top + (b.h - (top - b.y)) * 0.42, 5, { fill: P.color })
            ].join('\n');
        }
    });

    defineIcon('shield', {
        label: 'Shield', text: 'Security', color: '#0891B2', size: { w: 100, h: 120 },
        draw: function (id, b, P) {
            const d = AD.scalePath([['M', 0.5, 0.02], ['L', 0.92, 0.18], ['L', 0.92, 0.5], ['C', 0.92, 0.78, 0.7, 0.94, 0.5, 1.0], ['C', 0.3, 0.94, 0.08, 0.78, 0.08, 0.5], ['L', 0.08, 0.18], ['Z']], b.x, b.y, b.w, b.h);
            return [
                S.path(id + '-shape', d, { fill: P.fill, stroke: P.color, sw: 3 }),
                S.path(id + '-tick', AD.scalePath([['M', 0.3, 0.5], ['L', 0.45, 0.66], ['L', 0.72, 0.36]], b.x, b.y, b.w, b.h), { stroke: P.color, sw: 4 })
            ].join('\n');
        }
    });

    defineIcon('key', {
        label: 'Key / secret', text: 'Key', color: '#D97706', size: { w: 140, h: 90 },
        draw: function (id, b, P) {
            const cy = b.y + b.h / 2, r = Math.min(b.h * 0.3, 22);
            return [
                S.circle(id + '-bow', b.x + r + 6, cy, r, { fill: P.fill, stroke: P.color, sw: 3 }),
                S.line(id + '-shaft', b.x + 2 * r + 6, cy, b.x + b.w - 6, cy, { stroke: P.color, sw: 3 }),
                S.line(id + '-tooth-1', b.x + b.w - 26, cy, b.x + b.w - 26, cy + 14, { stroke: P.color, sw: 3 }),
                S.line(id + '-tooth-2', b.x + b.w - 10, cy, b.x + b.w - 10, cy + 10, { stroke: P.color, sw: 3 })
            ].join('\n');
        }
    });

    AD.defineShape('classbox', {
        label: 'UML class', size: { w: 240, h: 150 }, minW: 140, minH: 90,
        props: { name: 'ClassName', attrs: '+ id: Guid\n+ name: string', methods: '+ Save(): void', accent: '#2563EB' },
        fields: [
            { key: 'name', label: 'Class name', kind: 'text' },
            { key: 'attrs', label: 'Attributes', kind: 'textarea' },
            { key: 'methods', label: 'Methods', kind: 'textarea' },
            { key: 'accent', label: 'Accent colour', kind: 'color' }
        ],
        render: function (it, id) {
            const P = it.props;
            const nAttr = AD.lines(P.attrs).length, headH = 34;
            const attrH = Math.max(28, nAttr * 18 + 14);
            return S.group(id, [
                S.rect(id + '-shadow', it.x, it.y + 3, it.w, it.h, { rx: 10, fill: '#0F172A', opacity: 0.06 }),
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 10, fill: '#FFFFFF', stroke: P.accent, sw: 2 }),
                S.rect(id + '-header', it.x, it.y, it.w, headH, { rx: 10, fill: P.accent }),
                S.rect(id + '-header-square', it.x, it.y + headH - 10, it.w, 10, { fill: P.accent }),
                S.text(id + '-name', it.x + it.w / 2, it.y + 22, P.name, { size: 14, weight: 700, fill: '#FFFFFF', anchor: 'middle' }),
                S.text(id + '-attrs', it.x + 12, it.y + headH + 20, P.attrs, { size: 12, fill: '#0F172A', mono: true, lineH: 18 }),
                S.line(id + '-divider', it.x, it.y + headH + attrH, it.x + it.w, it.y + headH + attrH, { stroke: P.accent, sw: 1.5 }),
                S.text(id + '-methods', it.x + 12, it.y + headH + attrH + 20, P.methods, { size: 12, fill: '#0F172A', mono: true, lineH: 18 })
            ]);
        }
    });

    AD.defineShape('package', {
        label: 'Package / folder', size: { w: 260, h: 140 }, minW: 120, minH: 70, layer: 'back',
        props: { text: 'Package', color: '#7C3AED', fill: '#F5F3FF' },
        fields: [
            { key: 'text', label: 'Name', kind: 'text' },
            { key: 'color', label: 'Colour', kind: 'color' },
            { key: 'fill', label: 'Fill', kind: 'color', allowNone: true }
        ],
        render: function (it, id) {
            const P = it.props;
            const tw = Math.min(it.w * 0.6, String(P.text).length * 8 + 30);
            return S.group(id, [
                S.rect(id + '-tab', it.x, it.y, tw, 26, { rx: 6, fill: P.fill, stroke: P.color, sw: 2 }),
                S.rect(id + '-body', it.x, it.y + 24, it.w, it.h - 24, { rx: 6, fill: P.fill, stroke: P.color, sw: 2 }),
                S.text(id + '-label', it.x + 12, it.y + 18, P.text, { size: 12, weight: 700, fill: P.color })
            ]);
        }
    });

    AD.defineShape('component', {
        label: 'Component', size: { w: 190, h: 80 }, minW: 100, minH: 50,
        props: { text: 'Component', color: '#0891B2', fill: '#FFFFFF' },
        fields: [
            { key: 'text', label: 'Text', kind: 'textarea' },
            { key: 'color', label: 'Colour', kind: 'color' },
            { key: 'fill', label: 'Fill', kind: 'color', allowNone: true }
        ],
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [
                S.rect(id + '-body', it.x + 10, it.y, it.w - 10, it.h, { rx: 6, fill: P.fill, stroke: P.color, sw: 2 }),
                S.rect(id + '-plug-1', it.x, it.y + it.h * 0.25 - 7, 20, 14, { rx: 3, fill: P.fill, stroke: P.color, sw: 2 }),
                S.rect(id + '-plug-2', it.x, it.y + it.h * 0.7 - 7, 20, 14, { rx: 3, fill: P.fill, stroke: P.color, sw: 2 }),
                S.text(id + '-text', it.x + 10 + (it.w - 10) / 2 + 6, it.y + it.h / 2 + 5, P.text, { size: 13, weight: 600, fill: '#0F172A', anchor: 'middle', lineH: 16 })
            ]);
        }
    });

    AD.defineShape('note', {
        label: 'Sticky note', size: { w: 220, h: 120 }, minW: 100, minH: 60,
        props: { text: 'Note', fill: '#FEF9C3', stroke: '#CA8A04', color: '#422006' },
        fields: [
            { key: 'text', label: 'Text', kind: 'textarea' },
            { key: 'fill', label: 'Fill', kind: 'color' },
            { key: 'stroke', label: 'Border', kind: 'color' },
            { key: 'color', label: 'Text colour', kind: 'color' }
        ],
        render: function (it, id) {
            const P = it.props, f = 22;
            const body = 'M' + AD.round(it.x) + ' ' + AD.round(it.y) + ' H' + AD.round(it.x + it.w - f) + ' L' + AD.round(it.x + it.w) + ' ' + AD.round(it.y + f) + ' V' + AD.round(it.y + it.h) + ' H' + AD.round(it.x) + ' Z';
            const fold = 'M' + AD.round(it.x + it.w - f) + ' ' + AD.round(it.y) + ' V' + AD.round(it.y + f) + ' H' + AD.round(it.x + it.w);
            return S.group(id, [
                S.path(id + '-body', body, { fill: P.fill, stroke: P.stroke, sw: 1.5 }),
                S.path(id + '-fold', fold, { stroke: P.stroke, sw: 1.5 }),
                S.text(id + '-text', it.x + 14, it.y + 28, P.text, { size: 13, fill: P.color, lineH: 18 })
            ]);
        }
    });

    AD.defineShape('interface', {
        label: 'Interface (lollipop)', size: { w: 150, h: 60 }, minW: 60, minH: 40, resizable: false,
        props: { text: 'IService', color: '#475569' },
        fields: [{ key: 'text', label: 'Name', kind: 'text' }, { key: 'color', label: 'Colour', kind: 'color' }],
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [
                S.line(id + '-stem', it.x, it.y + 22, it.x + 40, it.y + 22, { stroke: P.color, sw: 2 }),
                S.circle(id + '-ball', it.x + 52, it.y + 22, 12, { fill: '#FFFFFF', stroke: P.color, sw: 2 }),
                S.text(id + '-text', it.x + 72, it.y + 27, P.text, { size: 13, weight: 600, fill: '#0F172A', mono: true })
            ]);
        }
    });
})(window.AD);
