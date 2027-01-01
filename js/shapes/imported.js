/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* An imported SVG element (rect, circle, path, text, icon group ...). Imported diagrams are made of these,
 * so every piece of an existing SVG can be moved, restyled, re-texted, resized or deleted. */
(function (AD) {
    'use strict';

    const ID_OPTIONS_STROKE = [['', 'Solid'], ['7 5', 'Dashed'], ['2 4', 'Dotted']];

    function attrString(a) {
        return Object.keys(a).filter(function (k) { return a[k] !== undefined && a[k] !== null && a[k] !== ''; })
            .map(function (k) { return ' ' + k + '="' + AD.esc(a[k]) + '"'; }).join('');
    }

    // translate/scale that moves and resizes the element from its original box to its current box, then the element's own transform
    function transformOf(it) {
        const P = it.props;
        const sx = P.ow > 0 ? it.w / P.ow : 1, sy = P.oh > 0 ? it.h / P.oh : 1;
        const own = P.attrs.transform || '';
        let move;
        if (Math.abs(sx - 1) < 0.0001 && Math.abs(sy - 1) < 0.0001) {
            move = Math.abs(it.x - P.ox) < 0.001 && Math.abs(it.y - P.oy) < 0.001 ? '' : 'translate(' + AD.round(it.x - P.ox) + ' ' + AD.round(it.y - P.oy) + ')';
        } else {
            move = 'translate(' + AD.round(it.x) + ' ' + AD.round(it.y) + ') scale(' + AD.round(sx * 10000) / 10000 + ' ' + AD.round(sy * 10000) / 10000 + ') translate(' + AD.round(-P.ox) + ' ' + AD.round(-P.oy) + ')';
        }
        return (move + ' ' + own).trim();
    }

    function attrField(label, key, kind, extra) {
        return Object.assign({
            label: label, kind: kind,
            get: function (it) { return it.props.attrs[key] !== undefined ? it.props.attrs[key] : ''; },
            set: function (it, v) { const a = Object.assign({}, it.props.attrs); if (v === '' || v === null) { delete a[key]; } else { a[key] = v; } return { attrs: a }; }
        }, extra || {});
    }

    AD.defineShape('svgel', {
        label: 'Imported element', size: { w: 10, h: 10 }, hidden: true, minW: 2, minH: 2,
        props: { tag: 'rect', attrs: {}, lines: [], dys: [], inner: '', ox: 0, oy: 0, ow: 0, oh: 0 },
        fields: [],

        fieldsFor: function (it) {
            const tag = it.props.tag;
            if (tag === 'text') {
                return [
                    { label: 'Text', kind: 'textarea', get: function (i) { return i.props.lines.join('\n'); }, set: function (i, v) { return { lines: String(v).split('\n') }; } },
                    attrField('Colour', 'fill', 'color'),
                    attrField('Font size', 'font-size', 'number', { min: 6, max: 120, step: 0.5 }),
                    attrField('Weight', 'font-weight', 'select', { options: [['400', 'Regular'], ['500', 'Medium'], ['600', 'Semi-bold'], ['700', 'Bold']] }),
                    attrField('Align', 'text-anchor', 'select', { options: [['start', 'Left'], ['middle', 'Centre'], ['end', 'Right']] }),
                    attrField('Letter spacing', 'letter-spacing', 'number', { min: 0, max: 12, step: 0.2 })
                ];
            }
            if (tag === 'g') {
                return [attrField('Stroke colour', 'stroke', 'color', { allowNone: true }), attrField('Fill', 'fill', 'color', { allowNone: true }), attrField('Line width', 'stroke-width', 'number', { min: 0.2, max: 12, step: 0.1 })];
            }
            const f = [attrField('Fill', 'fill', 'color', { allowNone: true }), attrField('Fill opacity', 'fill-opacity', 'range', { min: 0, max: 1, step: 0.05 }),
                attrField('Border', 'stroke', 'color', { allowNone: true }), attrField('Border width', 'stroke-width', 'number', { min: 0, max: 16, step: 0.5 }),
                attrField('Border style', 'stroke-dasharray', 'select', { options: ID_OPTIONS_STROKE })];
            if (tag === 'rect') { f.push(attrField('Corner radius', 'rx', 'number', { min: 0, max: 200 })); }
            return f;
        },

        render: function (it, id) {
            const P = it.props;
            const a = Object.assign({}, P.attrs);
            a.id = id;
            const tf = transformOf(it);
            if (tf) { a.transform = tf; } else { delete a.transform; }

            if (P.tag === 'text') {
                const x = a.x !== undefined ? a.x : 0;
                const size = Number(a['font-size']) || 14;
                const tspans = P.lines.map(function (line, i) {
                    const dy = i === 0 ? 0 : (P.dys[i] !== undefined ? P.dys[i] : (P.dys[P.dys.length - 1] || size * 1.4));
                    return '<tspan x="' + AD.esc(x) + '" dy="' + dy + '">' + AD.esc(line) + '</tspan>';
                }).join('');
                return '<text' + attrString(a) + '>' + tspans + '</text>';
            }
            if (P.tag === 'g') { return '<g' + attrString(a) + '>' + P.inner + '</g>'; }
            return '<' + P.tag + attrString(a) + '/>';
        }
    });
})(window.AD);
