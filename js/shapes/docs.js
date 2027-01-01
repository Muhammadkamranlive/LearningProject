/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Documentation elements: code block, callout, status pill, numbered steps, key-value list, legend, divider, section label. */
(function (AD) {
    'use strict';

    const S = AD.svg;

    AD.defineShape('codeblock', {
        label: 'Code block', size: { w: 460, h: 130 }, minW: 140, minH: 50,
        props: { title: 'Program.cs', code: 'builder.Services.AddAutoSoftSecurityServer(config);\napp.UseAutoSoftSecurityServer();', fill: '#0F172A', color: '#E2E8F0' },
        fields: [
            { key: 'title', label: 'File name', kind: 'text' },
            { key: 'code', label: 'Code', kind: 'textarea' },
            { key: 'fill', label: 'Background', kind: 'color' },
            { key: 'color', label: 'Text colour', kind: 'color' }
        ],
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 12, fill: P.fill }),
                S.circle(id + '-dot-1', it.x + 18, it.y + 18, 4.5, { fill: '#DC2626' }),
                S.circle(id + '-dot-2', it.x + 34, it.y + 18, 4.5, { fill: '#D97706' }),
                S.circle(id + '-dot-3', it.x + 50, it.y + 18, 4.5, { fill: '#16A34A' }),
                S.text(id + '-title', it.x + it.w - 16, it.y + 22, P.title, { size: 11, fill: '#94A3B8', anchor: 'end', mono: true }),
                S.text(id + '-code', it.x + 18, it.y + 50, P.code, { size: 12, fill: P.color, mono: true, lineH: 18 })
            ]);
        }
    });

    AD.defineShape('callout', {
        label: 'Callout', size: { w: 420, h: 84 }, minW: 140, minH: 44,
        props: { title: 'Note', text: 'Explain the important point here.', color: '#0891B2' },
        fields: [{ key: 'title', label: 'Title', kind: 'text' }, { key: 'text', label: 'Text', kind: 'textarea' }, { key: 'color', label: 'Colour', kind: 'color' }],
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [
                S.rect(id + '-shadow', it.x, it.y + 3, it.w, it.h, { rx: 12, fill: '#0F172A', opacity: 0.06 }),
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 12, fill: '#FFFFFF', stroke: '#E2E8F0', sw: 1.5 }),
                S.circle(id + '-icon', it.x + 28, it.y + 30, 13, { fill: P.color }),
                S.text(id + '-icon-text', it.x + 28, it.y + 35, 'i', { size: 15, weight: 700, fill: '#FFFFFF', anchor: 'middle' }),
                S.text(id + '-title', it.x + 54, it.y + 28, P.title, { size: 14, weight: 700, fill: '#0F172A' }),
                S.text(id + '-text', it.x + 54, it.y + 48, P.text, { size: 12, fill: '#475569', lineH: 16 })
            ]);
        }
    });

    AD.defineShape('pill', {
        label: 'Status pill', size: { w: 120, h: 30 }, resizable: false,
        props: { text: 'PREVENTED', fill: '#16A34A', color: '#FFFFFF' },
        fields: [{ key: 'text', label: 'Text', kind: 'text' }, { key: 'fill', label: 'Fill', kind: 'color' }, { key: 'color', label: 'Text colour', kind: 'color' }],
        fit: function (it) { it.w = Math.max(60, String(it.props.text).length * 8.2 + 28); it.h = 28; },
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [
                S.rect(id + '-shape', it.x, it.y, it.w, it.h, { rx: 14, fill: P.fill }),
                S.text(id + '-text', it.x + it.w / 2, it.y + 18.5, P.text, { size: 12, weight: 700, fill: P.color, anchor: 'middle', spacing: 0.6 })
            ]);
        }
    });

    AD.defineShape('steps', {
        label: 'Numbered steps', size: { w: 460, h: 150 }, minW: 160, minH: 50,
        props: { items: 'First step\nSecond step\nThird step', color: '#0891B2' },
        fields: [{ key: 'items', label: 'Steps (one per line)', kind: 'textarea' }, { key: 'color', label: 'Colour', kind: 'color' }],
        render: function (it, id) {
            const P = it.props;
            const rows = AD.lines(P.items);
            const rh = Math.min(40, it.h / rows.length);
            const parts = [];
            rows.forEach(function (t, i) {
                const cy = it.y + rh * i + rh / 2;
                parts.push(AD.drawBadge(id + '-badge-' + (i + 1), it.x + 12, cy, String(i + 1), P.color));
                parts.push(S.text(id + '-text-' + (i + 1), it.x + 34, cy + 5, t, { size: 14, fill: '#0F172A' }));
            });
            return S.group(id, parts);
        }
    });

    AD.defineShape('keyvalue', {
        label: 'Key / value list', size: { w: 360, h: 130 }, minW: 140, minH: 40,
        props: { title: 'Details', rows: 'Algorithm\tHS256\nLifetime\t15 minutes\nStorage\tSHA-256 hash', color: '#0891B2' },
        fields: [{ key: 'title', label: 'Title', kind: 'text' }, { key: 'rows', label: 'Rows (tab between key and value)', kind: 'textarea' }, { key: 'color', label: 'Colour', kind: 'color' }],
        render: function (it, id) {
            const P = it.props;
            const rows = AD.lines(P.rows).filter(Boolean);
            const parts = [
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 12, fill: '#FFFFFF', stroke: '#E2E8F0', sw: 1.5 }),
                S.text(id + '-title', it.x + 16, it.y + 26, P.title, { size: 12, weight: 700, fill: P.color, spacing: 1 })
            ];
            rows.forEach(function (r, i) {
                const y = it.y + 52 + i * 24;
                const cells = r.split('\t');
                parts.push(S.text(id + '-key-' + (i + 1), it.x + 16, y, cells[0], { size: 12, fill: '#64748B' }));
                parts.push(S.text(id + '-value-' + (i + 1), it.x + it.w - 16, y, cells[1] || '', { size: 12, weight: 600, fill: '#0F172A', anchor: 'end' }));
            });
            return S.group(id, parts);
        }
    });

    AD.defineShape('legend', {
        label: 'Legend', size: { w: 520, h: 96 }, minW: 200, minH: 50,
        props: { title: 'LEGEND', entries: '#0891B2\tProcess\n#16A34A\tStore\n#D97706\tSecret\n#DC2626\tRefusal' },
        fields: [{ key: 'title', label: 'Title', kind: 'text' }, { key: 'entries', label: 'Entries (colour, tab, text)', kind: 'textarea' }],
        render: function (it, id) {
            const P = it.props;
            const entries = AD.lines(P.entries).filter(Boolean);
            const cw = (it.w - 32) / Math.max(entries.length, 1);
            const parts = [
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 14, fill: '#FFFFFF', stroke: '#E2E8F0', sw: 1.5 }),
                S.text(id + '-title', it.x + 16, it.y + 26, P.title, { size: 12, weight: 700, fill: '#64748B', spacing: 1.2 })
            ];
            entries.forEach(function (e, i) {
                const c = e.split('\t');
                const x = it.x + 16 + cw * i;
                parts.push(S.rect(id + '-swatch-' + (i + 1), x, it.y + 46, 22, 22, { rx: 6, fill: c[0] }));
                parts.push(S.text(id + '-label-' + (i + 1), x + 32, it.y + 62, c[1] || '', { size: 13, fill: '#0F172A' }));
            });
            return S.group(id, parts);
        }
    });

    AD.defineShape('divider', {
        label: 'Divider line', size: { w: 400, h: 4 }, minH: 2, minW: 40, connectable: false,
        props: { color: '#CBD5E1', width: 2, dash: '' },
        fields: [
            { key: 'color', label: 'Colour', kind: 'color' },
            { key: 'width', label: 'Thickness', kind: 'number', min: 0.5, max: 12, step: 0.5 },
            { key: 'dash', label: 'Style', kind: 'select', options: [['', 'Solid'], ['7 5', 'Dashed'], ['2 4', 'Dotted']] }
        ],
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [S.line(id + '-line', it.x, it.y + it.h / 2, it.x + it.w, it.y + it.h / 2, { stroke: P.color, sw: Number(P.width), dash: P.dash })]);
        }
    });
})(window.AD);
