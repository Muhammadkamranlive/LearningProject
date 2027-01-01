/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* UI wireframe elements: button, input, checkbox, radio, toggle, dropdown, tabs, table, avatar, progress, alert. */
(function (AD) {
    'use strict';

    const S = AD.svg;

    AD.defineShape('ui-button', {
        label: 'Button', size: { w: 140, h: 40 }, minW: 40, minH: 24,
        props: { text: 'Button', fill: '#0891B2', color: '#FFFFFF', stroke: 'none', rx: 8 },
        fields: [
            { key: 'text', label: 'Text', kind: 'text' },
            { key: 'fill', label: 'Fill', kind: 'color' },
            { key: 'color', label: 'Text colour', kind: 'color' },
            { key: 'stroke', label: 'Border', kind: 'color', allowNone: true },
            { key: 'rx', label: 'Corner radius', kind: 'number', min: 0, max: 40 }
        ],
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [
                S.rect(id + '-shape', it.x, it.y, it.w, it.h, { rx: Number(P.rx), fill: P.fill, stroke: P.stroke === 'none' ? undefined : P.stroke, sw: 1.5 }),
                S.text(id + '-text', it.x + it.w / 2, it.y + it.h / 2 + 5, P.text, { size: 14, weight: 600, fill: P.color, anchor: 'middle' })
            ]);
        }
    });

    AD.defineShape('ui-input', {
        label: 'Text input', size: { w: 260, h: 64 }, minW: 100, minH: 40,
        props: { label: 'Label', value: 'Placeholder text', error: false },
        fields: [
            { key: 'label', label: 'Label', kind: 'text' },
            { key: 'value', label: 'Value / placeholder', kind: 'text' },
            { key: 'error', label: 'Show as error', kind: 'check' }
        ],
        render: function (it, id) {
            const P = it.props;
            const border = P.error ? '#DC2626' : '#CBD5E1';
            return S.group(id, [
                S.text(id + '-label', it.x, it.y + 12, P.label, { size: 12, weight: 600, fill: '#475569' }),
                S.rect(id + '-box', it.x, it.y + 20, it.w, it.h - 20, { rx: 8, fill: '#FFFFFF', stroke: border, sw: 1.5 }),
                S.text(id + '-value', it.x + 12, it.y + 20 + (it.h - 20) / 2 + 5, P.value, { size: 14, fill: '#64748B' })
            ]);
        }
    });

    AD.defineShape('ui-checkbox', {
        label: 'Checkbox', size: { w: 180, h: 28 }, resizable: false,
        props: { text: 'Option', checked: true, color: '#0891B2' },
        fields: [{ key: 'text', label: 'Text', kind: 'text' }, { key: 'checked', label: 'Checked', kind: 'check' }, { key: 'color', label: 'Colour', kind: 'color' }],
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [
                S.rect(id + '-box', it.x, it.y + 2, 22, 22, { rx: 5, fill: P.checked ? P.color : '#FFFFFF', stroke: P.color, sw: 2 }),
                P.checked ? S.path(id + '-tick', 'M' + (it.x + 5) + ' ' + (it.y + 13) + ' L' + (it.x + 10) + ' ' + (it.y + 18) + ' L' + (it.x + 18) + ' ' + (it.y + 8), { stroke: '#FFFFFF', sw: 2.5 }) : '',
                S.text(id + '-text', it.x + 32, it.y + 19, P.text, { size: 14, fill: '#0F172A' })
            ]);
        }
    });

    AD.defineShape('ui-radio', {
        label: 'Radio button', size: { w: 180, h: 28 }, resizable: false,
        props: { text: 'Option', checked: true, color: '#0891B2' },
        fields: [{ key: 'text', label: 'Text', kind: 'text' }, { key: 'checked', label: 'Selected', kind: 'check' }, { key: 'color', label: 'Colour', kind: 'color' }],
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [
                S.circle(id + '-ring', it.x + 12, it.y + 13, 11, { fill: '#FFFFFF', stroke: P.color, sw: 2 }),
                P.checked ? S.circle(id + '-dot', it.x + 12, it.y + 13, 5.5, { fill: P.color }) : '',
                S.text(id + '-text', it.x + 32, it.y + 19, P.text, { size: 14, fill: '#0F172A' })
            ]);
        }
    });

    AD.defineShape('ui-toggle', {
        label: 'Toggle switch', size: { w: 200, h: 30 }, resizable: false,
        props: { text: 'Enabled', on: true, color: '#16A34A' },
        fields: [{ key: 'text', label: 'Text', kind: 'text' }, { key: 'on', label: 'On', kind: 'check' }, { key: 'color', label: 'Colour', kind: 'color' }],
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [
                S.rect(id + '-track', it.x, it.y + 3, 46, 24, { rx: 12, fill: P.on ? P.color : '#CBD5E1' }),
                S.circle(id + '-knob', it.x + (P.on ? 34 : 12), it.y + 15, 9, { fill: '#FFFFFF' }),
                S.text(id + '-text', it.x + 58, it.y + 20, P.text, { size: 14, fill: '#0F172A' })
            ]);
        }
    });

    AD.defineShape('ui-dropdown', {
        label: 'Dropdown', size: { w: 260, h: 64 }, minW: 100, minH: 40,
        props: { label: 'Label', value: 'Selected value' },
        fields: [{ key: 'label', label: 'Label', kind: 'text' }, { key: 'value', label: 'Value', kind: 'text' }],
        render: function (it, id) {
            const P = it.props;
            const cy = it.y + 20 + (it.h - 20) / 2;
            return S.group(id, [
                S.text(id + '-label', it.x, it.y + 12, P.label, { size: 12, weight: 600, fill: '#475569' }),
                S.rect(id + '-box', it.x, it.y + 20, it.w, it.h - 20, { rx: 8, fill: '#FFFFFF', stroke: '#CBD5E1', sw: 1.5 }),
                S.text(id + '-value', it.x + 12, cy + 5, P.value, { size: 14, fill: '#0F172A' }),
                S.path(id + '-caret', 'M' + (it.x + it.w - 26) + ' ' + (cy - 3) + ' L' + (it.x + it.w - 19) + ' ' + (cy + 4) + ' L' + (it.x + it.w - 12) + ' ' + (cy - 3), { stroke: '#64748B', sw: 2 })
            ]);
        }
    });

    AD.defineShape('ui-tabs', {
        label: 'Tab bar', size: { w: 420, h: 44 }, minW: 160, minH: 32,
        props: { tabs: 'Overview\nDetails\nSettings', active: 1, color: '#0891B2' },
        fields: [
            { key: 'tabs', label: 'Tabs (one per line)', kind: 'textarea' },
            { key: 'active', label: 'Active tab (1, 2, ...)', kind: 'number', min: 1, max: 12 },
            { key: 'color', label: 'Colour', kind: 'color' }
        ],
        render: function (it, id) {
            const P = it.props;
            const tabs = AD.lines(P.tabs);
            const tw = it.w / tabs.length;
            const parts = [S.line(id + '-baseline', it.x, it.y + it.h, it.x + it.w, it.y + it.h, { stroke: '#CBD5E1', sw: 1.5 })];
            tabs.forEach(function (t, i) {
                const on = i === Number(P.active) - 1;
                parts.push(S.text(id + '-tab-' + (i + 1), it.x + tw * i + tw / 2, it.y + it.h / 2 + 4, t, { size: 14, weight: on ? 700 : 500, fill: on ? P.color : '#64748B', anchor: 'middle' }));
                if (on) { parts.push(S.rect(id + '-underline', it.x + tw * i + 8, it.y + it.h - 3, tw - 16, 3, { rx: 1.5, fill: P.color })); }
            });
            return S.group(id, parts);
        }
    });

    AD.defineShape('ui-table', {
        label: 'Table', size: { w: 420, h: 140 }, minW: 160, minH: 60,
        props: { header: 'Name\nRole\nStatus', rows: 'Ali\tAdmin\tActive\nSara\tTeller\tActive\nOmar\tAuditor\tLocked', color: '#0891B2' },
        fields: [
            { key: 'header', label: 'Columns (one per line)', kind: 'textarea' },
            { key: 'rows', label: 'Rows (tab between cells)', kind: 'textarea' },
            { key: 'color', label: 'Header colour', kind: 'color' }
        ],
        render: function (it, id) {
            const P = it.props;
            const cols = AD.lines(P.header), rows = AD.lines(P.rows).filter(Boolean);
            const cw = it.w / cols.length, rh = Math.min(34, (it.h - 34) / Math.max(rows.length, 1));
            const parts = [
                S.rect(id + '-frame', it.x, it.y, it.w, it.h, { rx: 8, fill: '#FFFFFF', stroke: '#CBD5E1', sw: 1.5 }),
                S.rect(id + '-header', it.x, it.y, it.w, 34, { rx: 8, fill: P.color }),
                S.rect(id + '-header-square', it.x, it.y + 20, it.w, 14, { fill: P.color })
            ];
            cols.forEach(function (c, i) { parts.push(S.text(id + '-col-' + (i + 1), it.x + cw * i + 12, it.y + 22, c, { size: 13, weight: 700, fill: '#FFFFFF' })); });
            rows.forEach(function (r, ri) {
                const y = it.y + 34 + ri * rh;
                if (ri) { parts.push(S.line(id + '-rule-' + ri, it.x, y, it.x + it.w, y, { stroke: '#E2E8F0', sw: 1 })); }
                r.split('\t').forEach(function (cell, ci) { parts.push(S.text(id + '-cell-' + (ri + 1) + '-' + (ci + 1), it.x + cw * ci + 12, y + rh / 2 + 5, cell, { size: 13, fill: '#0F172A' })); });
            });
            return S.group(id, parts);
        }
    });

    AD.defineShape('ui-avatar', {
        label: 'Avatar', size: { w: 56, h: 56 }, resizable: false,
        props: { text: 'AK', fill: '#0891B2', color: '#FFFFFF' },
        fields: [{ key: 'text', label: 'Initials', kind: 'text' }, { key: 'fill', label: 'Fill', kind: 'color' }, { key: 'color', label: 'Text colour', kind: 'color' }],
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [
                S.circle(id + '-shape', it.x + 28, it.y + 28, 28, { fill: P.fill }),
                S.text(id + '-text', it.x + 28, it.y + 34, P.text, { size: 18, weight: 700, fill: P.color, anchor: 'middle' })
            ]);
        }
    });

    AD.defineShape('ui-progress', {
        label: 'Progress bar', size: { w: 260, h: 36 }, minW: 80, minH: 24,
        props: { label: 'Progress', value: 65, color: '#16A34A' },
        fields: [
            { key: 'label', label: 'Label', kind: 'text' },
            { key: 'value', label: 'Value (%)', kind: 'range', min: 0, max: 100, step: 1 },
            { key: 'color', label: 'Colour', kind: 'color' }
        ],
        render: function (it, id) {
            const P = it.props;
            const v = AD.clamp(Number(P.value), 0, 100) / 100;
            return S.group(id, [
                S.text(id + '-label', it.x, it.y + 12, P.label + '  ' + Math.round(v * 100) + '%', { size: 12, weight: 600, fill: '#475569' }),
                S.rect(id + '-track', it.x, it.y + 20, it.w, it.h - 20, { rx: (it.h - 20) / 2, fill: '#E2E8F0' }),
                v > 0 ? S.rect(id + '-fill', it.x, it.y + 20, Math.max((it.h - 20), it.w * v), it.h - 20, { rx: (it.h - 20) / 2, fill: P.color }) : ''
            ]);
        }
    });

    AD.defineShape('ui-alert', {
        label: 'Alert banner', size: { w: 420, h: 64 }, minW: 160, minH: 44,
        props: { title: 'Heads up', text: 'Something needs your attention.', color: '#D97706' },
        fields: [{ key: 'title', label: 'Title', kind: 'text' }, { key: 'text', label: 'Text', kind: 'textarea' }, { key: 'color', label: 'Colour', kind: 'color' }],
        render: function (it, id) {
            const P = it.props;
            return S.group(id, [
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 10, fill: P.color, opacity: 0.1, stroke: P.color, sw: 1.5 }),
                S.rect(id + '-accent', it.x, it.y + 10, 5, it.h - 20, { rx: 2.5, fill: P.color }),
                S.text(id + '-title', it.x + 20, it.y + 24, P.title, { size: 14, weight: 700, fill: '#0F172A' }),
                S.text(id + '-text', it.x + 20, it.y + 44, P.text, { size: 12, fill: '#475569', lineH: 16 })
            ]);
        }
    });
})(window.AD);
