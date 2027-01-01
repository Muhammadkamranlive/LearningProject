/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Generic SVG import: turns any plain SVG (rect, circle, path, text, groups ...) into an editable document.
 * Groups stay together (click selects the group, double-click or Alt+click selects one piece). */
(function (AD) {
    'use strict';

    const INHERITED = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray',
        'font-family', 'font-size', 'font-weight', 'text-anchor', 'letter-spacing', 'opacity'];
    const PRIMITIVES = ['rect', 'circle', 'ellipse', 'line', 'path', 'polygon', 'polyline', 'text'];

    function attrMap(el) {
        const m = {};
        Array.prototype.forEach.call(el.attributes, function (a) {
            if (a.name === 'xmlns' || a.name.indexOf('xmlns:') === 0) { return; }
            m[a.name] = a.value;
        });
        return m;
    }

    function inherit(base, attrs) {
        const out = Object.assign({}, base);
        INHERITED.forEach(function (k) { if (attrs[k] !== undefined) { out[k] = attrs[k]; } });
        return out;
    }

    function serialize(node) {
        return new XMLSerializer().serializeToString(node).replace(/\sxmlns="[^"]*"/g, '');
    }

    function textLines(el) {
        const spans = Array.prototype.filter.call(el.children, function (c) { return c.localName === 'tspan'; });
        if (!spans.length) { return { lines: [el.textContent], dys: [0] }; }
        return { lines: spans.map(function (s) { return s.textContent; }), dys: spans.map(function (s) { return Number(s.getAttribute('dy')) || 0; }) };
    }

    function build(root, ctx) {
        (function walk(node, inh, grp) {
            Array.prototype.forEach.call(node.children, function (el) {
                const tag = el.localName;
                const a = attrMap(el);

                if (tag === 'title' || tag === 'desc' || tag === 'metadata') { return; }
                if (tag === 'defs') { Array.prototype.forEach.call(el.children, function (c) { ctx.defs.push(serialize(c)); }); return; }
                if (tag === 'style' || tag === 'linearGradient' || tag === 'radialGradient' || tag === 'marker' || tag === 'clipPath' || tag === 'filter') { ctx.defs.push(serialize(el)); return; }

                if (tag === 'g') {
                    if (a.transform) {
                        // An icon-like group with its own transform stays in one piece
                        const merged = Object.assign({}, inh, a);
                        const name = merged.id || '';
                        delete merged.id;
                        ctx.items.push({ name: name, grp: grp, tag: 'g', attrs: merged, inner: Array.prototype.map.call(el.childNodes, function (n) { return serialize(n); }).join(''), lines: [], dys: [] });
                    } else {
                        walk(el, inherit(inh, a), a.id || grp);
                    }
                    return;
                }

                if (PRIMITIVES.indexOf(tag) >= 0) {
                    const merged = Object.assign({}, inh, a);
                    const name = merged.id || '';
                    delete merged.id;
                    const t = tag === 'text' ? textLines(el) : { lines: [], dys: [] };
                    ctx.items.push({ name: name, grp: grp, tag: tag, attrs: merged, inner: '', lines: t.lines, dys: t.dys });
                    return;
                }
                ctx.skipped++;
            });
        })(root, inherit({}, attrMap(root)), '');
    }

    // Measure every element with the browser so selection boxes, moving and resizing are exact
    function measure(items, width, height, defs) {
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;left:0;top:0;width:' + width + 'px;height:' + height + 'px;visibility:hidden;pointer-events:none;overflow:hidden';
        const markup = items.map(function (it) {
            return AD.shapes.svgel.render({ x: 0, y: 0, w: 0, h: 0, props: it.props }, 'm', {});
        }).join('');
        host.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '" fill="none"><defs>' + defs + '</defs>' + markup + '</svg>';
        document.body.appendChild(host);
        const svg = host.firstChild;
        const origin = svg.getBoundingClientRect();
        const els = Array.prototype.filter.call(svg.children, function (c) { return c.localName !== 'defs'; });
        items.forEach(function (it, i) {
            const r = els[i] ? els[i].getBoundingClientRect() : { left: origin.left, top: origin.top, width: 0, height: 0 };
            it.x = AD.round(r.left - origin.left); it.y = AD.round(r.top - origin.top);
            it.w = AD.round(r.width); it.h = AD.round(r.height);
            it.props.ox = it.x; it.props.oy = it.y; it.props.ow = it.w; it.props.oh = it.h;

            // Styles that came from a CSS class become plain attributes, so they can be edited in the Properties panel
            const a = it.props.attrs;
            if (a['class'] && els[i]) {
                const cs = getComputedStyle(els[i]);
                const hex = function (c) { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c); return m ? '#' + [m[1], m[2], m[3]].map(function (n) { return ('0' + Number(n).toString(16)).slice(-2); }).join('').toUpperCase() : c; };
                if (!a.fill || a.fill === 'none') { a.fill = hex(cs.fill); }
                a['font-size'] = parseFloat(cs.fontSize);
                a['font-weight'] = cs.fontWeight;
                a['font-family'] = cs.fontFamily;
                if (cs.letterSpacing && cs.letterSpacing !== 'normal') { a['letter-spacing'] = parseFloat(cs.letterSpacing); }
                delete a['class'];
            }
        });
        host.remove();
    }

    AD.svgImport = {
        // svgText -> document. opts.name: used when the SVG has no <title>
        parse: function (svgText, opts) {
            const xml = new DOMParser().parseFromString(svgText, 'image/svg+xml');
            if (xml.querySelector('parsererror')) { throw new Error('This file is not a valid SVG.'); }
            const root = xml.documentElement;
            if (root.localName !== 'svg') { throw new Error('This file is not an SVG.'); }

            const vb = (root.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
            const width = Math.round(parseFloat(root.getAttribute('width')) || vb[2] || 1600);
            const height = Math.round(parseFloat(root.getAttribute('height')) || vb[3] || 1000);
            const titleEl = Array.prototype.find.call(root.children, function (c) { return c.localName === 'title'; });

            const ctx = { items: [], defs: [], skipped: 0 };
            build(root, ctx);

            const defs = ctx.defs.join('');
            const items = ctx.items.map(function (s, i) {
                return {
                    id: 'svgel-' + (i + 1), type: 'svgel', name: s.name, grp: s.grp, x: 0, y: 0, w: 0, h: 0,
                    locked: s.name === 'background',
                    props: { tag: s.tag, attrs: s.attrs, lines: s.lines, dys: s.dys, inner: s.inner, ox: 0, oy: 0, ow: 0, oh: 0 }
                };
            });
            measure(items, width, height, defs);

            const doc = AD.store.blank();
            doc.title = (titleEl ? titleEl.textContent : '') || (opts && opts.name) || 'Imported diagram';
            doc.width = width; doc.height = height;
            doc.background = '#FFFFFF';
            doc.defs = defs;
            doc.items = items;
            doc.seq = items.length;
            doc.importedFrom = (opts && opts.name) || '';
            return doc;
        }
    };
})(window.AD);
