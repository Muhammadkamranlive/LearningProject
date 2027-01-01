/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* The shape registry. A shape definition describes one kind of building block:
 *   label, size, props (defaults), fields (what the Properties panel shows), render(item, id, ctx) -> SVG string.
 * Optional: fit(item) for auto-sized shapes, bbox(item, doc), resizable, connectable, layer: 'back'.
 * Adding a new kind of shape = one AD.defineShape call in a file under js/shapes. */
(function (AD) {
    'use strict';

    AD.shapes = {};

    AD.defineShape = function (type, def) {
        def.type = type;
        if (def.resizable === undefined) { def.resizable = true; }
        if (def.connectable === undefined) { def.connectable = true; }
        AD.shapes[type] = def;
    };

    AD.bbox = function (item, doc) {
        const def = AD.shapes[item.type];
        return def && def.bbox ? def.bbox(item, doc) : { x: item.x, y: item.y, w: item.w, h: item.h };
    };

    AD.union = function (boxes) {
        if (!boxes.length) { return { x: 0, y: 0, w: 0, h: 0 }; }
        const x1 = Math.min.apply(null, boxes.map(function (b) { return b.x; }));
        const y1 = Math.min.apply(null, boxes.map(function (b) { return b.y; }));
        const x2 = Math.max.apply(null, boxes.map(function (b) { return b.x + b.w; }));
        const y2 = Math.max.apply(null, boxes.map(function (b) { return b.y + b.h; }));
        return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
    };
})(window.AD);
