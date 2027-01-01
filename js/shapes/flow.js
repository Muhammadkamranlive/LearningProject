/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Arrows (data flows, sequence messages, plain lines).
 * An end is either attached to a shape { id, side } (and then follows it) or free { x, y }.
 * Waypoints (pts) bend the arrow; route 'elbow' draws right-angle lines automatically. */
(function (AD) {
    'use strict';

    const S = AD.svg;

    function center(box) { return { x: box.x + box.w / 2, y: box.y + box.h / 2 }; }

    AD.sidePoint = function (box, side) {
        switch (side) {
            case 'top':    return { x: box.x + box.w / 2, y: box.y };
            case 'bottom': return { x: box.x + box.w / 2, y: box.y + box.h };
            case 'left':   return { x: box.x, y: box.y + box.h / 2 };
            default:       return { x: box.x + box.w, y: box.y + box.h / 2 };
        }
    };

    // The side of the box that faces the point p
    AD.autoSide = function (box, p) {
        const c = center(box);
        const dx = (p.x - c.x) / Math.max(box.w, 1);
        const dy = (p.y - c.y) / Math.max(box.h, 1);
        return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'bottom' : 'top');
    };

    // The side of the box that is closest to the point p (used while dropping an arrow end on a shape)
    AD.nearestSide = function (box, p) {
        const d = { left: Math.abs(p.x - box.x), right: Math.abs(p.x - (box.x + box.w)), top: Math.abs(p.y - box.y), bottom: Math.abs(p.y - (box.y + box.h)) };
        return Object.keys(d).reduce(function (a, b) { return d[b] < d[a] ? b : a; });
    };

    function shapeOf(end, doc) {
        return end && end.id ? doc.items.find(function (i) { return i.id === end.id && i.type !== 'flow'; }) : null;
    }

    function rough(end, doc) {
        const s = shapeOf(end, doc);
        return s ? center(AD.bbox(s, doc)) : { x: end.x || 0, y: end.y || 0 };
    }

    function resolve(end, doc, other) {
        const s = shapeOf(end, doc);
        if (!s) { return { x: end.x || 0, y: end.y || 0, side: null }; }
        const box = AD.bbox(s, doc);
        const side = end.side && end.side !== 'auto' ? end.side : AD.autoSide(box, other);
        const p = AD.sidePoint(box, side);
        return { x: p.x, y: p.y, side: side };
    }

    function isHorizontal(side, from, to) {
        if (side === 'left' || side === 'right') { return true; }
        if (side === 'top' || side === 'bottom') { return false; }
        return Math.abs(to.x - from.x) >= Math.abs(to.y - from.y);
    }

    function elbow(A, B) {
        const ha = isHorizontal(A.side, A, B), hb = isHorizontal(B.side, B, A);
        if (ha && hb) { const mx = (A.x + B.x) / 2; return [A, { x: mx, y: A.y }, { x: mx, y: B.y }, B]; }
        if (!ha && !hb) { const my = (A.y + B.y) / 2; return [A, { x: A.x, y: my }, { x: B.x, y: my }, B]; }
        return ha ? [A, { x: B.x, y: A.y }, B] : [A, { x: A.x, y: B.y }, B];
    }

    function dedupe(pts) {
        const out = [];
        pts.forEach(function (p) {
            const last = out[out.length - 1];
            if (!last || Math.abs(last.x - p.x) > 0.01 || Math.abs(last.y - p.y) > 0.01) { out.push({ x: p.x, y: p.y, side: p.side }); }
        });
        if (out.length < 2) { out.push({ x: out[0].x + 0.01, y: out[0].y, side: null }); }
        return out;
    }

    AD.flow = {
        // The points the arrow passes through, start to end, with attached ends resolved to the shape edges
        points: function (it, doc) {
            const P = it.props;
            const A = resolve(P.a, doc, rough(P.b, doc));
            const B = resolve(P.b, doc, rough(P.a, doc));
            const way = P.pts || [];
            const pts = P.route === 'elbow' && way.length === 0 ? elbow(A, B) : [A].concat(way.map(function (q) { return { x: q.x, y: q.y }; }), [B]);
            return dedupe(pts);
        },

        length: function (pts) {
            let total = 0;
            for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); }
            return total;
        },

        pointAtDistance: function (pts, dist) {
            let left = Math.max(0, dist);
            for (let i = 1; i < pts.length; i++) {
                const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
                if (left <= seg || i === pts.length - 1) {
                    const t = seg === 0 ? 0 : Math.min(1, left / seg);
                    return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t };
                }
                left -= seg;
            }
            return { x: pts[0].x, y: pts[0].y };
        }
    };

    AD.defineShape('flow', {
        label: 'Arrow', size: { w: 0, h: 0 }, resizable: false, connectable: false,
        props: {
            a: { x: 0, y: 0 }, b: { x: 200, y: 0 }, pts: [],
            route: 'straight', heads: 'end', dash: '', color: '#475569', width: 2,
            label: '', labelT: 0.5, badge: ''
        },
        fields: [
            { key: 'label', label: 'Label on the arrow', kind: 'textarea' },
            { key: 'labelT', label: 'Label position', kind: 'range', min: 0, max: 1, step: 0.05 },
            { key: 'badge', label: 'Step number', kind: 'text' },
            { key: 'color', label: 'Colour', kind: 'color' },
            { key: 'width', label: 'Thickness', kind: 'number', min: 0.5, max: 10, step: 0.5 },
            { key: 'dash', label: 'Line style', kind: 'select', options: [['', 'Solid'], ['7 5', 'Dashed'], ['2 4', 'Dotted']] },
            { key: 'heads', label: 'Arrowheads', kind: 'select', options: [['end', 'End'], ['both', 'Both ends'], ['none', 'None']] },
            { key: 'route', label: 'Route', kind: 'select', options: [['straight', 'Straight (bend with the dots)'], ['elbow', 'Right angles']] }
        ],

        bbox: function (it, doc) {
            const pts = AD.flow.points(it, doc);
            const xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
            const x = Math.min.apply(null, xs), y = Math.min.apply(null, ys);
            return { x: x, y: y, w: Math.max.apply(null, xs) - x, h: Math.max.apply(null, ys) - y };
        },

        render: function (it, id, ctx) {
            const P = it.props;
            const pts = AD.flow.points(it, ctx.doc);
            const n = pts.length;
            const endAng = Math.atan2(pts[n - 1].y - pts[n - 2].y, pts[n - 1].x - pts[n - 2].x);
            const startAng = Math.atan2(pts[0].y - pts[1].y, pts[0].x - pts[1].x);
            const headSize = 7 + Number(P.width) * 2;
            const cut = headSize - 2;

            const line = pts.map(function (p) { return { x: p.x, y: p.y }; });
            if (P.heads !== 'none') {
                line[n - 1] = { x: pts[n - 1].x - cut * Math.cos(endAng), y: pts[n - 1].y - cut * Math.sin(endAng) };
            }
            if (P.heads === 'both') {
                line[0] = { x: pts[0].x - cut * Math.cos(startAng), y: pts[0].y - cut * Math.sin(startAng) };
            }

            const d = line.map(function (p, i) { return (i === 0 ? 'M' : 'L') + AD.round(p.x) + ' ' + AD.round(p.y); }).join(' ');
            const parts = [S.path(id + '-line', d, { stroke: P.color, sw: Number(P.width), dash: P.dash })];

            if (P.heads !== 'none') { parts.push(S.head(id + '-head', pts[n - 1].x, pts[n - 1].y, endAng, P.color, headSize)); }
            if (P.heads === 'both') { parts.push(S.head(id + '-head-start', pts[0].x, pts[0].y, startAng, P.color, headSize)); }

            if (P.label) {
                const total = AD.flow.length(pts);
                const at = AD.flow.pointAtDistance(pts, total * Number(P.labelT));
                const m = AD.measureChip(P.label, 12, false);
                parts.push(AD.drawChip(id + '-label', at.x - m.w / 2, at.y - m.h / 2, P.label, { size: 12, fill: '#0F172A' }));
            }
            if (P.badge) {
                const at = AD.flow.pointAtDistance(pts, 22);
                parts.push(AD.drawBadge(id + '-badge', at.x, at.y, P.badge, P.color));
            }
            if (ctx.canvas) {
                // Invisible fat line so thin arrows are easy to click (editor only, never exported)
                parts.push('<path class="hit" d="' + d + '" fill="none" stroke="#000" stroke-opacity="0" stroke-width="14" pointer-events="stroke"/>');
            }
            return S.group(id, parts);
        }
    });
})(window.AD);
