/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* The documentation elements of the OWASP and authentication diagrams: step card, before/after panel, info card,
 * key-value card, package card, icon tile, section bar, circle arrow. */
(function (AD) {
    'use strict';

    const S = AD.svg;
    const tone = function (name) { return AD.TONES[name] || name || AD.TONES.teal; };
    const TONE_FIELD = { key: 'tone', label: 'Tone', kind: 'select', options: AD.TONE_OPTIONS };
    const GLYPH_FIELD = { key: 'glyph', label: 'Icon', kind: 'select', options: AD.GLYPH_OPTIONS };

    AD.defineShape('icontile', {
        label: 'Icon tile', size: { w: 56, h: 56 }, minW: 28, minH: 28,
        props: { glyph: 'shield', tone: 'violet', soft: false },
        fields: [GLYPH_FIELD, TONE_FIELD, { key: 'soft', label: 'Soft (tinted) style', kind: 'check' }],
        render: function (it, id) {
            const P = it.props;
            return AD.drawIconTile(id, it.x, it.y, Math.min(it.w, it.h), P.glyph, tone(P.tone), P.soft);
        }
    });

    AD.defineShape('stepcard', {
        label: 'Step card', size: { w: 640, h: 140 }, minW: 300, minH: 100,
        props: { num: '1', kicker: 'STEP', title: 'What happens', text: 'Describe the step in one or two short lines.', tone: 'red', glyph: 'person', highlight: false },
        fields: [
            { key: 'num', label: 'Number', kind: 'text' },
            { key: 'kicker', label: 'Small heading', kind: 'text' },
            { key: 'title', label: 'Title', kind: 'text' },
            { key: 'text', label: 'Text', kind: 'textarea' },
            TONE_FIELD, GLYPH_FIELD,
            { key: 'highlight', label: 'Highlight (thick border)', kind: 'check' }
        ],
        render: function (it, id) {
            const P = it.props, c = tone(P.tone);
            const mid = it.y + it.h / 2;
            return S.group(id, [
                S.rect(id + '-shadow', it.x, it.y + 3, it.w, it.h, { rx: 16, fill: '#0F172A', opacity: 0.06 }),
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 16, fill: '#FFFFFF', stroke: P.highlight ? c : '#E5E7EB', sw: P.highlight ? 3 : 1.5 }),
                AD.drawIconTile(id + '-icon', it.x + 24, mid - 28, 56, P.glyph, c, !P.highlight),
                AD.drawBadge(id + '-badge', it.x + 24, it.y + 24, P.num, '#0F172A'),
                S.text(id + '-kicker', it.x + 108, it.y + 32, P.kicker, { size: 11, weight: 700, fill: c, spacing: 1 }),
                S.text(id + '-title', it.x + 108, it.y + 56, P.title, { size: 19, weight: 700, fill: '#0F172A' }),
                S.text(id + '-text', it.x + 108, it.y + 82, P.text, { size: 13, fill: '#475569', lineH: 19 })
            ]);
        }
    });

    AD.defineShape('panel', {
        label: 'Before / after panel', size: { w: 700, h: 680 }, minW: 300, minH: 200, layer: 'back', connectable: false,
        props: { pill: 'WITHOUT THE PACKAGE', title: 'How the attack happens', tone: 'red' },
        fields: [{ key: 'pill', label: 'Pill text', kind: 'text' }, { key: 'title', label: 'Heading', kind: 'text' }, TONE_FIELD],
        render: function (it, id, ctx) {
            const P = it.props, c = tone(P.tone);
            const pw = String(P.pill).length * 8.4 + 32;
            return S.group(id, [
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 26, fill: c, opacity: 0.06, stroke: c, sw: 2, pe: ctx && ctx.canvas ? 'none' : undefined }),
                S.rect(id + '-pill', it.x + 30, it.y + 24, pw, 28, { rx: 14, fill: c }),
                S.text(id + '-pill-text', it.x + 30 + pw / 2, it.y + 43, P.pill, { size: 12, weight: 700, fill: '#FFFFFF', anchor: 'middle', spacing: 0.4 }),
                S.text(id + '-title', it.x + 30, it.y + 82, P.title, { size: 24, weight: 700, fill: c === '#DC2626' ? '#7F1D1D' : c === '#16A34A' ? '#14532D' : '#0F172A' })
            ]);
        }
    });

    AD.defineShape('infocard', {
        label: 'Info card (bullets)', size: { w: 470, h: 250 }, minW: 240, minH: 120,
        props: { glyph: 'check', tone: 'green', title: 'What the package does', items: 'First point\nSecond point' },
        fields: [GLYPH_FIELD, TONE_FIELD, { key: 'title', label: 'Title', kind: 'text' }, { key: 'items', label: 'Bullets (one per line)', kind: 'textarea' }],
        render: function (it, id) {
            const P = it.props, c = tone(P.tone);
            const parts = [
                S.rect(id + '-shadow', it.x, it.y + 3, it.w, it.h, { rx: 20, fill: '#0F172A', opacity: 0.06 }),
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 20, fill: '#FFFFFF', stroke: '#E5E7EB', sw: 1.5 }),
                AD.drawIconTile(id + '-icon', it.x + 24, it.y + 22, 40, P.glyph, c, true),
                S.text(id + '-title', it.x + 78, it.y + 49, P.title, { size: 17, weight: 700, fill: '#0F172A' })
            ];
            AD.lines(P.items).forEach(function (t, i) {
                const y = it.y + 96 + i * 30;
                parts.push(S.circle(id + '-bullet-' + (i + 1), it.x + 30, y - 4, 4, { fill: c }));
                parts.push(S.text(id + '-item-' + (i + 1), it.x + 48, y, t, { size: 13, fill: '#0F172A' }));
            });
            return S.group(id, parts);
        }
    });

    AD.defineShape('kvcard', {
        label: 'Key / value card', size: { w: 470, h: 250 }, minW: 240, minH: 120,
        props: { glyph: 'sliders', tone: 'violet', title: 'Switch and wiring', rows: 'CONFIG SECTION\tOwasp:Xss:Server\nDEFAULT\tOn\nWIRING\tAddOwaspXssServer / UseOwaspXssServer' },
        fields: [GLYPH_FIELD, TONE_FIELD, { key: 'title', label: 'Title', kind: 'text' }, { key: 'rows', label: 'Rows (label, tab, value)', kind: 'textarea' }],
        render: function (it, id) {
            const P = it.props, c = tone(P.tone);
            const parts = [
                S.rect(id + '-shadow', it.x, it.y + 3, it.w, it.h, { rx: 20, fill: '#0F172A', opacity: 0.06 }),
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 20, fill: '#FFFFFF', stroke: '#E5E7EB', sw: 1.5 }),
                AD.drawIconTile(id + '-icon', it.x + 24, it.y + 22, 40, P.glyph, c, true),
                S.text(id + '-title', it.x + 78, it.y + 49, P.title, { size: 17, weight: 700, fill: '#0F172A' })
            ];
            AD.lines(P.rows).filter(Boolean).forEach(function (r, i) {
                const cells = r.split('\t');
                const y = it.y + 92 + i * 51;
                parts.push(S.text(id + '-label-' + (i + 1), it.x + 30, y, cells[0], { size: 10.5, weight: 700, fill: c, spacing: 1 }));
                parts.push(S.text(id + '-value-' + (i + 1), it.x + 30, y + 20, cells[1] || '', { size: 12, fill: '#0F172A', mono: true }));
            });
            return S.group(id, parts);
        }
    });

    AD.defineShape('pkgcard', {
        label: 'Package card', size: { w: 350, h: 112 }, minW: 220, minH: 90,
        props: { name: 'PackageName', sub: 'What it protects against', status: 'REDUCED', glyph: 'code', tone: 'violet' },
        fields: [{ key: 'name', label: 'Name', kind: 'text' }, { key: 'sub', label: 'Description', kind: 'textarea' }, { key: 'status', label: 'Status pill', kind: 'text' }, GLYPH_FIELD, TONE_FIELD],
        render: function (it, id) {
            const P = it.props, c = tone(P.tone);
            const pw = String(P.status).length * 7.2 + 24;
            return S.group(id, [
                S.rect(id + '-shadow', it.x, it.y + 3, it.w, it.h, { rx: 18, fill: '#0F172A', opacity: 0.06 }),
                S.rect(id + '-background', it.x, it.y, it.w, it.h, { rx: 18, fill: '#FFFFFF', stroke: '#E5E7EB', sw: 1.5 }),
                S.rect(id + '-accent', it.x, it.y + 18, 5, it.h - 36, { rx: 2.5, fill: c }),
                AD.drawIconTile(id + '-icon', it.x + 24, it.y + 24, 56, P.glyph, c, false),
                S.text(id + '-name', it.x + 96, it.y + 36, P.name, { size: 15, weight: 700, fill: '#0F172A' }),
                S.text(id + '-sub', it.x + 96, it.y + 56, P.sub, { size: 12, fill: '#64748B', lineH: 16 }),
                S.rect(id + '-status', it.x + 96, it.y + it.h - 34, pw, 20, { rx: 10, fill: c, opacity: 0.14 }),
                S.text(id + '-status-text', it.x + 96 + pw / 2, it.y + it.h - 20, P.status, { size: 10, weight: 700, fill: c, anchor: 'middle', spacing: 0.6 })
            ]);
        }
    });

    AD.defineShape('sectionbar', {
        label: 'Section heading', size: { w: 420, h: 28 }, resizable: false, connectable: false,
        props: { text: 'SECTION', tone: 'violet' },
        fields: [{ key: 'text', label: 'Text', kind: 'text' }, TONE_FIELD],
        render: function (it, id) {
            const P = it.props, c = tone(P.tone);
            return S.group(id, [
                S.rect(id + '-bar', it.x, it.y, 5, 24, { rx: 2.5, fill: c }),
                S.text(id + '-text', it.x + 20, it.y + 18, P.text, { size: 15, weight: 700, fill: c, spacing: 1.6 })
            ]);
        }
    });

    AD.defineShape('circlearrow', {
        label: 'Circle arrow', size: { w: 80, h: 110 }, resizable: false,
        props: { text: 'ADD\nPACKAGE', tone: 'violet', glyph: 'arrow' },
        fields: [{ key: 'text', label: 'Caption', kind: 'textarea' }, TONE_FIELD, GLYPH_FIELD],
        render: function (it, id) {
            const P = it.props, c = tone(P.tone);
            return S.group(id, [
                S.circle(id + '-circle', it.x + 40, it.y + 40, 38, { fill: '#FFFFFF', stroke: '#E5E7EB', sw: 2 }),
                AD.glyph(id + '-glyph', P.glyph, it.x + 40, it.y + 40, 28, c, 2),
                S.text(id + '-caption', it.x + 40, it.y + 98, P.text, { size: 11, weight: 700, fill: '#64748B', anchor: 'middle', spacing: 1, lineH: 15 })
            ]);
        }
    });
})(window.AD);
