/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Flowchart and general diagram shapes. */
(function (AD) {
    'use strict';

    const S = AD.svg;
    const pts = function (list) { return list.map(function (p) { return [AD.round(p[0]), AD.round(p[1])]; }); };

    AD.defineLabeled('terminator', {
        label: 'Start / End', size: { w: 160, h: 56 }, fill: '#DCFCE7', stroke: '#16A34A', text: 'Start',
        shape: function (it, id, P, line) { return S.rect(id + '-shape', it.x, it.y, it.w, it.h, { rx: it.h / 2, fill: P.fill, stroke: line, sw: P.sw }); }
    });

    AD.defineLabeled('decision', {
        label: 'Decision', size: { w: 180, h: 112 }, fill: '#FEF3C7', stroke: '#D97706', text: 'Condition?', minW: 80, minH: 60,
        shape: function (it, id, P, line) {
            const cx = it.x + it.w / 2, cy = it.y + it.h / 2;
            return S.polygon(id + '-shape', pts([[cx, it.y], [it.x + it.w, cy], [cx, it.y + it.h], [it.x, cy]]), { fill: P.fill, stroke: line, sw: P.sw });
        }
    });

    AD.defineLabeled('io', {
        label: 'Input / Output', size: { w: 190, h: 64 }, fill: '#DBEAFE', stroke: '#2563EB', text: 'Input',
        shape: function (it, id, P, line) {
            const o = it.w * 0.14;
            return S.polygon(id + '-shape', pts([[it.x + o, it.y], [it.x + it.w, it.y], [it.x + it.w - o, it.y + it.h], [it.x, it.y + it.h]]), { fill: P.fill, stroke: line, sw: P.sw });
        }
    });

    AD.defineLabeled('process-box', {
        label: 'Process step', size: { w: 180, h: 64 }, fill: '#FFFFFF', stroke: '#0891B2', text: 'Step',
        shape: function (it, id, P, line) { return S.rect(id + '-shape', it.x, it.y, it.w, it.h, { rx: 8, fill: P.fill, stroke: line, sw: P.sw }); }
    });

    AD.defineLabeled('predefined', {
        label: 'Sub-process', size: { w: 180, h: 64 }, fill: '#FFFFFF', stroke: '#7C3AED', text: 'Sub-process',
        shape: function (it, id, P, line) {
            return [
                S.rect(id + '-shape', it.x, it.y, it.w, it.h, { rx: 4, fill: P.fill, stroke: line, sw: P.sw }),
                S.line(id + '-left', it.x + 14, it.y, it.x + 14, it.y + it.h, { stroke: line || '#7C3AED', sw: P.sw }),
                S.line(id + '-right', it.x + it.w - 14, it.y, it.x + it.w - 14, it.y + it.h, { stroke: line || '#7C3AED', sw: P.sw })
            ].join('\n');
        }
    });

    AD.defineLabeled('document', {
        label: 'Document', size: { w: 170, h: 84 }, fill: '#FFFFFF', stroke: '#64748B', text: 'Document',
        shape: function (it, id, P, line) {
            const d = AD.scalePath([['M', 0, 0], ['L', 1, 0], ['L', 1, 0.82], ['C', 0.75, 0.66, 0.25, 1.0, 0, 0.82], ['Z']], it.x, it.y, it.w, it.h).replace(/L /g, 'L');
            return S.path(id + '-shape', d, { fill: P.fill, stroke: line, sw: P.sw });
        }
    });

    AD.defineLabeled('database', {
        label: 'Database', size: { w: 130, h: 110 }, fill: '#E0F2FE', stroke: '#0891B2', text: 'Database', minW: 60, minH: 60,
        shape: function (it, id, P, line) {
            const e = Math.min(20, it.h / 5), rx = it.w / 2, cx = it.x + rx;
            const body = 'M' + AD.round(it.x) + ' ' + AD.round(it.y + e) + ' L' + AD.round(it.x) + ' ' + AD.round(it.y + it.h - e) +
                ' A' + AD.round(rx) + ' ' + AD.round(e) + ' 0 0 0 ' + AD.round(it.x + it.w) + ' ' + AD.round(it.y + it.h - e) +
                ' L' + AD.round(it.x + it.w) + ' ' + AD.round(it.y + e) + ' A' + AD.round(rx) + ' ' + AD.round(e) + ' 0 0 0 ' + AD.round(it.x) + ' ' + AD.round(it.y + e) + ' Z';
            return [S.path(id + '-body', body, { fill: P.fill, stroke: line, sw: P.sw }), S.ellipse(id + '-top', cx, it.y + e, rx, e, { fill: '#FFFFFF', stroke: line, sw: P.sw })].join('\n');
        }
    });

    AD.defineLabeled('connector', {
        label: 'Connector', size: { w: 48, h: 48 }, fill: '#FFFFFF', stroke: '#475569', text: 'A', minW: 24, minH: 24,
        shape: function (it, id, P, line) { return S.ellipse(id + '-shape', it.x + it.w / 2, it.y + it.h / 2, it.w / 2, it.h / 2, { fill: P.fill, stroke: line, sw: P.sw }); }
    });

    AD.defineLabeled('ellipse', {
        label: 'Ellipse', size: { w: 180, h: 100 }, fill: '#FFFFFF', stroke: '#475569', text: '',
        shape: function (it, id, P, line) { return S.ellipse(id + '-shape', it.x + it.w / 2, it.y + it.h / 2, it.w / 2, it.h / 2, { fill: P.fill, stroke: line, sw: P.sw }); }
    });

    AD.defineLabeled('hexagon', {
        label: 'Hexagon (preparation)', size: { w: 180, h: 80 }, fill: '#F3E8FF', stroke: '#7C3AED', text: 'Prepare',
        shape: function (it, id, P, line) {
            const o = it.w * 0.18;
            return S.polygon(id + '-shape', pts([[it.x + o, it.y], [it.x + it.w - o, it.y], [it.x + it.w, it.y + it.h / 2], [it.x + it.w - o, it.y + it.h], [it.x + o, it.y + it.h], [it.x, it.y + it.h / 2]]), { fill: P.fill, stroke: line, sw: P.sw });
        }
    });

    AD.defineLabeled('triangle', {
        label: 'Triangle', size: { w: 140, h: 120 }, fill: '#FFEDD5', stroke: '#EA580C', text: '',
        shape: function (it, id, P, line) {
            return S.polygon(id + '-shape', pts([[it.x + it.w / 2, it.y], [it.x + it.w, it.y + it.h], [it.x, it.y + it.h]]), { fill: P.fill, stroke: line, sw: P.sw });
        }
    });
})(window.AD);
