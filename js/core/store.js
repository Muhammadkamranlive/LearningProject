/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* The document model and every change to it. The UI never edits the document directly: it calls the store,
 * the store changes the document, records undo history and tells listeners ('change', 'selection', 'load', 'commit'). */
(function (AD) {
    'use strict';

    const listeners = {};
    const HISTORY_LIMIT = 100;

    function fitItem(it) {
        const def = AD.shapes[it.type];
        if (def && def.fit) { def.fit(it); }
    }

    function normalizeItem(it) {
        const def = AD.shapes[it.type];
        if (!def) { throw new Error('Unknown shape type: ' + it.type); }
        it.name = it.name || '';
        it.grp = it.grp || '';
        it.locked = !!it.locked;
        it.hidden = !!it.hidden;
        it.x = Number(it.x) || 0; it.y = Number(it.y) || 0;
        it.w = Number(it.w) || 0; it.h = Number(it.h) || 0;
        it.props = Object.assign(AD.clone(def.props), it.props || {});
        fitItem(it);
        return it;
    }

    function maxSeq(items) {
        return items.reduce(function (m, i) {
            const n = parseInt(String(i.id).split('-').pop(), 10);
            return isNaN(n) ? m : Math.max(m, n);
        }, 0);
    }

    const store = AD.store = {
        doc: null,
        selection: [],
        clipboard: [],
        _hist: [],
        _idx: -1,
        _timer: 0,

        // ---------------------------------------------------------------- events
        on: function (evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); },
        emit: function (evt, arg) { (listeners[evt] || []).forEach(function (fn) { fn(arg); }); },

        // ---------------------------------------------------------------- document
        blank: function () {
            return { format: 'autosoft-diagram', version: 1, title: 'Untitled diagram', width: 1600, height: 1000, background: '#F3F5F9', grid: 20, gridVisible: true, snap: true, seq: 0, defs: '', author: AD.BRAND ? AD.BRAND.author : '', items: [] };
        },

        load: function (json) {
            const d = Object.assign(store.blank(), AD.clone(json));
            if (!Array.isArray(d.items)) { d.items = []; }
            d.items.forEach(normalizeItem);
            d.seq = Math.max(Number(d.seq) || 0, maxSeq(d.items));
            store.doc = d;
            store.selection = [];
            store._hist = [];
            store._idx = -1;
            store.commit();
            store.emit('load');
            store.emit('change');
            store.emit('selection');
        },

        // Build a document from a compact template: { title, width, height, items: [ {ref, type, x, y, w, h, props} | {type:'flow', from, to, fromSide, toSide, props} ] }
        fromSpec: function (spec) {
            const d = store.blank();
            d.title = spec.title || d.title;
            d.width = spec.width || d.width;
            d.height = spec.height || d.height;
            const byRef = {};
            (spec.items || []).forEach(function (s) {
                const def = AD.shapes[s.type];
                const it = { id: s.type + '-' + (++d.seq), type: s.type, name: s.name || '', x: s.x || 0, y: s.y || 0, w: s.w || def.size.w, h: s.h || def.size.h, props: AD.clone(s.props || {}) };
                if (s.type === 'flow') {
                    const end = function (ref, side, free) { return byRef[ref] ? { id: byRef[ref], side: side || 'auto' } : free; };
                    it.props.a = end(s.from, s.fromSide, it.props.a || { x: 0, y: 0 });
                    it.props.b = end(s.to, s.toSide, it.props.b || { x: 200, y: 0 });
                }
                if (s.ref) { byRef[s.ref] = it.id; }
                d.items.push(it);
            });
            return d;
        },

        get: function (id) { return store.doc.items.find(function (i) { return i.id === id; }); },
        selected: function () { return store.selection.map(store.get).filter(Boolean); },

        // Every item that belongs to the same group as this one (just the item itself when it is not grouped)
        groupIds: function (id) {
            const it = store.get(id);
            if (!it || !it.grp) { return [id]; }
            return store.doc.items.filter(function (i) { return i.grp === it.grp; }).map(function (i) { return i.id; });
        },

        group: function (ids) {
            if (ids.length < 2) { return; }
            const name = 'group-' + (++store.doc.seq);
            ids.forEach(function (id) { const it = store.get(id); if (it) { it.grp = name; } });
            store.emit('change');
            store.commit();
        },

        ungroup: function (ids) {
            const groups = {};
            ids.forEach(function (id) { const it = store.get(id); if (it && it.grp) { groups[it.grp] = true; } });
            store.doc.items.forEach(function (it) { if (groups[it.grp]) { it.grp = ''; } });
            store.emit('change');
            store.commit();
        },

        // ---------------------------------------------------------------- undo / redo
        commit: function () {
            clearTimeout(store._timer);
            const s = JSON.stringify(store.doc);
            if (s === store._hist[store._idx]) { return; }
            store._hist = store._hist.slice(0, store._idx + 1);
            store._hist.push(s);
            if (store._hist.length > HISTORY_LIMIT) { store._hist.shift(); }
            store._idx = store._hist.length - 1;
            store.emit('commit');
        },

        commitSoon: function () {
            clearTimeout(store._timer);
            store._timer = setTimeout(store.commit, 450);
        },

        canUndo: function () { return store._idx > 0 || (store._idx === 0 && JSON.stringify(store.doc) !== store._hist[0]); },
        canRedo: function () { return store._idx < store._hist.length - 1; },

        _restore: function () {
            store.doc = JSON.parse(store._hist[store._idx]);
            store.selection = store.selection.filter(function (id) { return !!store.get(id); });
            store.emit('change');
            store.emit('selection', 'restore');
            store.emit('commit');
        },

        undo: function () {
            store.commit();
            if (store._idx > 0) { store._idx--; store._restore(); }
        },

        redo: function () {
            if (store._idx < store._hist.length - 1) { store._idx++; store._restore(); }
        },

        // ---------------------------------------------------------------- selection
        select: function (ids, additive) {
            const next = additive ? store.selection.slice() : [];
            ids.forEach(function (id) {
                const at = next.indexOf(id);
                if (additive && at >= 0) { next.splice(at, 1); } else if (at < 0) { next.push(id); }
            });
            store.selection = next;
            store.emit('selection');
        },

        selectAll: function () {
            store.selection = store.doc.items.filter(function (i) { return !i.hidden && !i.locked; }).map(function (i) { return i.id; });
            store.emit('selection');
        },

        // ---------------------------------------------------------------- items
        add: function (type, x, y, over) {
            over = over || {};
            const def = AD.shapes[type];
            const d = store.doc;
            const g = d.snap ? d.grid : 0;
            const it = normalizeItem({
                id: type + '-' + (++d.seq), type: type,
                x: AD.snap(x, g), y: AD.snap(y, g),
                w: over.w || def.size.w, h: over.h || def.size.h,
                props: over.props || {}
            });
            if (def.layer === 'back') { d.items.unshift(it); } else { d.items.push(it); }
            store.selection = [it.id];
            store.emit('change');
            store.emit('selection');
            store.commit();
            return it;
        },

        update: function (id, patch) {
            const it = store.get(id);
            if (!it) { return; }
            ['x', 'y', 'w', 'h', 'name', 'locked', 'hidden'].forEach(function (k) { if (patch[k] !== undefined) { it[k] = patch[k]; } });
            if (patch.props) { Object.assign(it.props, patch.props); }
            fitItem(it);
            store.emit('change');
        },

        // Move an item by a distance; arrows move their free ends and bend points (attached ends follow their shape)
        translate: function (it, dx, dy) {
            if (it.type === 'flow') {
                ['a', 'b'].forEach(function (k) { if (!it.props[k].id) { it.props[k] = { x: it.props[k].x + dx, y: it.props[k].y + dy }; } });
                it.props.pts = (it.props.pts || []).map(function (p) { return { x: p.x + dx, y: p.y + dy }; });
            } else {
                it.x += dx; it.y += dy;
            }
        },

        remove: function (ids) {
            const d = store.doc;
            const gone = {};
            ids.forEach(function (id) { gone[id] = true; });
            // Arrows that were attached to a removed shape keep their place as free ends
            d.items.forEach(function (it) {
                if (it.type !== 'flow' || gone[it.id]) { return; }
                ['a', 'b'].forEach(function (k) {
                    const end = it.props[k];
                    if (end.id && gone[end.id]) {
                        const pts = AD.flow.points(it, d);
                        const p = k === 'a' ? pts[0] : pts[pts.length - 1];
                        it.props[k] = { x: AD.round(p.x), y: AD.round(p.y) };
                    }
                });
            });
            d.items = d.items.filter(function (i) { return !gone[i.id]; });
            store.selection = store.selection.filter(function (id) { return !gone[id]; });
            store.emit('change');
            store.emit('selection');
            store.commit();
        },

        // Copies of items with new ids. Arrow ends attached to a copied shape follow the copy.
        cloneItems: function (items, dx, dy) {
            const d = store.doc;
            const map = {};
            const gmap = {};
            const copies = items.map(function (src) {
                const c = AD.clone(src);
                c.id = c.type + '-' + (++d.seq);
                map[src.id] = c.id;
                if (c.grp) { gmap[c.grp] = gmap[c.grp] || c.grp + '-c' + (++d.seq); c.grp = gmap[c.grp]; }
                if (c.name) { c.name = c.name + ' copy'; }
                return c;
            });
            copies.forEach(function (c) {
                if (c.type === 'flow') {
                    ['a', 'b'].forEach(function (k) {
                        const end = c.props[k];
                        if (end.id) { if (map[end.id]) { end.id = map[end.id]; } } else { end.x += dx; end.y += dy; }
                    });
                    c.props.pts = (c.props.pts || []).map(function (p) { return { x: p.x + dx, y: p.y + dy }; });
                } else {
                    c.x += dx; c.y += dy;
                }
            });
            return copies;
        },

        duplicate: function (ids) {
            const src = ids.map(store.get).filter(Boolean);
            if (!src.length) { return; }
            const copies = store.cloneItems(src, 20, 20);
            copies.forEach(function (c) { store.doc.items.push(c); });
            store.selection = copies.map(function (c) { return c.id; });
            store.emit('change');
            store.emit('selection');
            store.commit();
        },

        copy: function () {
            store.clipboard = AD.clone(store.selected());
        },

        paste: function () {
            if (!store.clipboard.length) { return; }
            store._pasteCount = (store._pasteCount || 0) + 1;
            const off = 20 * store._pasteCount;
            const copies = store.cloneItems(store.clipboard, off, off);
            copies.forEach(function (c) { store.doc.items.push(c); });
            store.selection = copies.map(function (c) { return c.id; });
            store.emit('change');
            store.emit('selection');
            store.commit();
        },

        order: function (ids, mode) {
            const items = store.doc.items;
            const set = {};
            ids.forEach(function (id) { set[id] = true; });
            const picked = items.filter(function (i) { return set[i.id]; });
            const rest = items.filter(function (i) { return !set[i.id]; });
            if (mode === 'front') { store.doc.items = rest.concat(picked); }
            else if (mode === 'back') { store.doc.items = picked.concat(rest); }
            else {
                const step = mode === 'up' ? 1 : -1;
                const arr = items.slice();
                (step > 0 ? arr.map(function (_, i) { return arr.length - 1 - i; }) : arr.map(function (_, i) { return i; })).forEach(function (i) {
                    const j = i + step;
                    if (set[arr[i].id] && j >= 0 && j < arr.length && !set[arr[j].id]) { const t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
                });
                store.doc.items = arr;
            }
            store.emit('change');
            store.commit();
        },

        // Align or distribute the selected shapes (arrows are left alone)
        align: function (mode) {
            const items = store.selected().filter(function (i) { return i.type !== 'flow'; });
            if (items.length < 2) { return; }
            const d = store.doc;
            const boxes = items.map(function (i) { return AD.bbox(i, d); });
            const u = AD.union(boxes);

            if (mode === 'dist-h' || mode === 'dist-v') {
                if (items.length < 3) { return; }
                const h = mode === 'dist-h';
                const order = items.map(function (it, i) { return { it: it, b: boxes[i] }; }).sort(function (p, q) { return h ? p.b.x - q.b.x : p.b.y - q.b.y; });
                const total = order.reduce(function (s, o) { return s + (h ? o.b.w : o.b.h); }, 0);
                const gap = ((h ? u.w : u.h) - total) / (order.length - 1);
                let pos = h ? u.x : u.y;
                order.forEach(function (o) {
                    if (h) { o.it.x += pos - o.b.x; pos += o.b.w + gap; } else { o.it.y += pos - o.b.y; pos += o.b.h + gap; }
                });
            } else {
                items.forEach(function (it, i) {
                    const b = boxes[i];
                    if (mode === 'left') { it.x += u.x - b.x; }
                    if (mode === 'right') { it.x += u.x + u.w - (b.x + b.w); }
                    if (mode === 'center') { it.x += u.x + u.w / 2 - (b.x + b.w / 2); }
                    if (mode === 'top') { it.y += u.y - b.y; }
                    if (mode === 'bottom') { it.y += u.y + u.h - (b.y + b.h); }
                    if (mode === 'middle') { it.y += u.y + u.h / 2 - (b.y + b.h / 2); }
                });
            }
            store.emit('change');
            store.commit();
        },

        // An arrow from the first selected shape to the second
        connect: function () {
            const pair = store.selected().filter(function (i) { return i.type !== 'flow' && AD.shapes[i.type].connectable; });
            if (pair.length < 2) { return null; }
            const d = store.doc;
            const it = normalizeItem({ id: 'flow-' + (++d.seq), type: 'flow', props: { a: { id: pair[0].id, side: 'auto' }, b: { id: pair[1].id, side: 'auto' } } });
            d.items.push(it);
            store.selection = [it.id];
            store.emit('change');
            store.emit('selection');
            store.commit();
            return it;
        },

        // Grow or shrink the page so it wraps all content with a margin
        fitPageToContent: function (margin) {
            const d = store.doc;
            const boxes = d.items.filter(function (i) { return !i.hidden; }).map(function (i) { return AD.bbox(i, d); });
            if (!boxes.length) { return; }
            const u = AD.union(boxes);
            const m = margin === undefined ? 60 : margin;
            const dx = m - u.x, dy = m - u.y;
            d.items.forEach(function (it) { store.translate(it, dx, dy); });
            d.width = Math.ceil(u.w + 2 * m);
            d.height = Math.ceil(u.h + 2 * m);
            store.emit('change');
            store.commit();
        }
    };
})(window.AD);
