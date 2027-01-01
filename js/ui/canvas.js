/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* The canvas: drawing the document, pan and zoom, selecting, moving, resizing and editing arrows with the mouse. */
(function (AD) {
    'use strict';

    const store = AD.store;
    const NS = AD.NS;
    const HANDLE_DIRS = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
    const BLUE = '#2563EB';

    let stage, viewport, pageEl, gridEl, itemsEl, overlayEl, gridPattern, docDefsEl;
    let lastDefs = null;
    let raf = 0;
    let mode = null;        // 'pan' | 'move' | 'resize' | 'point' | 'marquee'
    let drag = null;
    let spaceDown = false;
    let hoverTarget = null;
    let marquee = null;
    const view = { x: 40, y: 40, k: 1 };

    // ---------------------------------------------------------------- coordinates
    function toWorld(e) {
        const r = stage.getBoundingClientRect();
        return { x: (e.clientX - r.left - view.x) / view.k, y: (e.clientY - r.top - view.y) / view.k };
    }

    function gridSize() { return store.doc.snap ? store.doc.grid : 0; }

    // ---------------------------------------------------------------- drawing
    function schedule() {
        if (!raf) { raf = requestAnimationFrame(render); }
    }

    function render() {
        raf = 0;
        const d = store.doc;
        if (!d) { return; }
        viewport.setAttribute('transform', 'translate(' + view.x + ' ' + view.y + ') scale(' + view.k + ')');
        pageEl.setAttribute('width', d.width); pageEl.setAttribute('height', d.height); pageEl.setAttribute('fill', d.background);
        gridEl.setAttribute('width', d.width); gridEl.setAttribute('height', d.height);
        gridEl.setAttribute('visibility', d.gridVisible ? 'visible' : 'hidden');
        gridPattern.setAttribute('width', d.grid); gridPattern.setAttribute('height', d.grid);
        gridPattern.firstChild.setAttribute('d', 'M' + d.grid + ' 0 H0 V' + d.grid);

        const defs = AD.exporter.defsMarkup(d);
        if (defs !== lastDefs) { docDefsEl.innerHTML = defs; lastDefs = defs; }

        itemsEl.innerHTML = d.items.filter(function (i) { return !i.hidden; }).map(function (i) {
            return '<g class="item' + (i.locked ? ' locked' : '') + '" data-id="' + AD.esc(i.id) + '">' +
                AD.shapes[i.type].render(i, i.id, { doc: d, canvas: true }) + '</g>';
        }).join('\n');

        renderOverlay();
        const zl = document.getElementById('zoomlabel');
        if (zl) { zl.textContent = Math.round(view.k * 100) + '%'; }
    }

    function renderOverlay() {
        const d = store.doc;
        const s = 1 / view.k;
        const r = AD.round;
        const sel = store.selected();
        let h = '';

        sel.forEach(function (it) {
            if (it.type === 'flow') { return; }
            const b = AD.bbox(it, d);
            h += '<rect x="' + r(b.x) + '" y="' + r(b.y) + '" width="' + r(b.w) + '" height="' + r(b.h) + '" fill="none" stroke="' + BLUE + '" stroke-width="' + r(1.5 * s) +
                '" stroke-dasharray="' + r(5 * s) + ' ' + r(4 * s) + '" pointer-events="none"/>';
        });

        if (sel.length === 1) {
            const it = sel[0];
            if (it.type === 'flow') { h += flowHandles(it, s); }
            else if (AD.shapes[it.type].resizable && !it.locked) { h += resizeHandles(it, s); }
        }

        if (hoverTarget) {
            const b = AD.bbox(hoverTarget, d);
            h += '<rect x="' + r(b.x - 3) + '" y="' + r(b.y - 3) + '" width="' + r(b.w + 6) + '" height="' + r(b.h + 6) + '" rx="6" fill="#16A34A" fill-opacity="0.08" stroke="#16A34A" stroke-width="' + r(2 * s) + '" pointer-events="none"/>';
        }

        if (marquee) {
            h += '<rect x="' + r(marquee.x) + '" y="' + r(marquee.y) + '" width="' + r(marquee.w) + '" height="' + r(marquee.h) + '" fill="' + BLUE + '" fill-opacity="0.08" stroke="' + BLUE + '" stroke-width="' + r(s) + '" pointer-events="none"/>';
        }
        overlayEl.innerHTML = h;
    }

    function resizeHandles(it, s) {
        const b = AD.bbox(it, store.doc);
        const half = 4 * s;
        const pos = {
            nw: [b.x, b.y], n: [b.x + b.w / 2, b.y], ne: [b.x + b.w, b.y], e: [b.x + b.w, b.y + b.h / 2],
            se: [b.x + b.w, b.y + b.h], s: [b.x + b.w / 2, b.y + b.h], sw: [b.x, b.y + b.h], w: [b.x, b.y + b.h / 2]
        };
        return HANDLE_DIRS.map(function (dir) {
            return '<rect data-handle="resize:' + dir + '" x="' + AD.round(pos[dir][0] - half) + '" y="' + AD.round(pos[dir][1] - half) + '" width="' + AD.round(half * 2) + '" height="' + AD.round(half * 2) +
                '" fill="#FFFFFF" stroke="' + BLUE + '" stroke-width="' + AD.round(1.5 * s) + '" style="cursor:' + dir + '-resize"/>';
        }).join('');
    }

    function flowHandles(it, s) {
        const pts = AD.flow.points(it, store.doc);
        const n = pts.length;
        const r = AD.round;
        const straight = it.props.route !== 'elbow' || (it.props.pts || []).length > 0;
        let h = '<path d="' + pts.map(function (p, i) { return (i ? 'L' : 'M') + r(p.x) + ' ' + r(p.y); }).join(' ') + '" fill="none" stroke="' + BLUE + '" stroke-opacity="0.35" stroke-width="' + r(8 * s) + '" pointer-events="none"/>';
        if (straight) {
            for (let i = 0; i < n - 1; i++) {
                const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
                h += '<circle data-handle="mid:' + i + '" cx="' + r(mx) + '" cy="' + r(my) + '" r="' + r(4 * s) + '" fill="' + BLUE + '" fill-opacity="0.55" style="cursor:copy"/>';
            }
        }
        pts.forEach(function (p, i) {
            if (!straight && i !== 0 && i !== n - 1) { return; }
            const end = i === 0 ? it.props.a : i === n - 1 ? it.props.b : null;
            const attached = end && end.id;
            h += '<circle data-handle="pt:' + i + '" cx="' + r(p.x) + '" cy="' + r(p.y) + '" r="' + r(6 * s) + '" fill="' + (attached ? '#16A34A' : '#FFFFFF') + '" stroke="' + BLUE + '" stroke-width="' + r(2 * s) + '" style="cursor:move"/>';
        });
        return h;
    }

    // ---------------------------------------------------------------- hit tests
    function connectableAt(p, excludeId) {
        const items = store.doc.items;
        for (let i = items.length - 1; i >= 0; i--) {
            const it = items[i];
            if (it.hidden || it.id === excludeId || it.type === 'flow' || !AD.shapes[it.type].connectable) { continue; }
            const b = AD.bbox(it, store.doc);
            if (p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6) { return it; }
        }
        return null;
    }

    function intersects(a, b) {
        return a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y;
    }

    // ---------------------------------------------------------------- pointer: start
    function onDown(e) {
        if (!store.doc) { return; }
        try { stage.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or finished pointer: keep going without capture */ }
        const w = toWorld(e);

        if (e.button === 1 || spaceDown) {
            mode = 'pan';
            drag = { cx: e.clientX, cy: e.clientY, vx: view.x, vy: view.y };
            stage.classList.add('panning');
            return;
        }
        if (e.button !== 0) { return; }

        const handle = e.target.closest ? e.target.closest('[data-handle]') : null;
        if (handle) { beginHandle(handle.getAttribute('data-handle'), w); return; }

        const hit = e.target.closest ? e.target.closest('[data-id]') : null;
        if (hit) {
            const id = hit.getAttribute('data-id');
            const ids = e.altKey ? [id] : store.groupIds(id);
            const allIn = ids.every(function (i) { return store.selection.indexOf(i) >= 0; });
            if (e.shiftKey) {
                store.selection = allIn ? store.selection.filter(function (i) { return ids.indexOf(i) < 0; })
                    : store.selection.concat(ids.filter(function (i) { return store.selection.indexOf(i) < 0; }));
                store.emit('selection');
                if (allIn) { return; }
            } else if (!allIn) {
                store.select(ids);
            }
            beginMove(w);
            return;
        }
        beginMarquee(w, e.shiftKey);
    }

    function beginMove(w) {
        mode = 'move';
        const orig = {};
        store.selected().forEach(function (it) {
            orig[it.id] = it.type === 'flow' ? AD.clone({ a: it.props.a, b: it.props.b, pts: it.props.pts || [] }) : { x: it.x, y: it.y };
        });
        drag = { start: w, orig: orig, moved: false };
    }

    function beginMarquee(w, additive) {
        mode = 'marquee';
        drag = { start: w, base: additive ? store.selection.slice() : [] };
        if (!additive) { store.select([]); }
        marquee = { x: w.x, y: w.y, w: 0, h: 0 };
    }

    function beginHandle(name, w) {
        const sel = store.selected();
        if (sel.length !== 1) { return; }
        const it = sel[0];
        const parts = name.split(':');

        if (parts[0] === 'resize') {
            mode = 'resize';
            drag = { id: it.id, dir: parts[1], orig: { x: it.x, y: it.y, w: it.w, h: it.h }, start: w };
            return;
        }
        if (parts[0] === 'mid') {
            // Drag a middle dot: a new bend point appears there
            const i = Number(parts[1]);
            const pts = AD.flow.points(it, store.doc);
            const way = (it.props.pts || []).slice();
            way.splice(i, 0, { x: AD.round((pts[i].x + pts[i + 1].x) / 2), y: AD.round((pts[i].y + pts[i + 1].y) / 2) });
            it.props.pts = way;
            mode = 'point';
            drag = { id: it.id, kind: 'way', index: i, moved: true };
            schedule();
            return;
        }
        if (parts[0] === 'pt') {
            const i = Number(parts[1]);
            const n = AD.flow.points(it, store.doc).length;
            if (i === 0) { drag = { id: it.id, kind: 'a', moved: false }; }
            else if (i === n - 1) { drag = { id: it.id, kind: 'b', moved: false }; }
            else { drag = { id: it.id, kind: 'way', index: i - 1, moved: false }; }
            mode = 'point';
        }
    }

    // ---------------------------------------------------------------- pointer: move
    function onMove(e) {
        if (!mode) { return; }
        const w = toWorld(e);

        if (mode === 'pan') {
            view.x = drag.vx + (e.clientX - drag.cx);
            view.y = drag.vy + (e.clientY - drag.cy);
            schedule();
            return;
        }

        if (mode === 'move') {
            let dx = w.x - drag.start.x, dy = w.y - drag.start.y;
            const g = gridSize();
            const first = store.selected().filter(function (i) { return i.type !== 'flow'; })[0];
            if (g && first) {
                dx = AD.snap(drag.orig[first.id].x + dx, g) - drag.orig[first.id].x;
                dy = AD.snap(drag.orig[first.id].y + dy, g) - drag.orig[first.id].y;
            }
            if (!drag.moved && Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.hypot(w.x - drag.start.x, w.y - drag.start.y) * view.k < 3) { return; }
            drag.moved = true;
            store.selected().forEach(function (it) {
                const o = drag.orig[it.id];
                if (!o) { return; }
                if (it.type === 'flow') {
                    const c = AD.clone(o);
                    ['a', 'b'].forEach(function (k) { it.props[k] = c[k].id ? c[k] : { x: c[k].x + dx, y: c[k].y + dy }; });
                    it.props.pts = c.pts.map(function (p) { return { x: p.x + dx, y: p.y + dy }; });
                } else {
                    it.x = o.x + dx; it.y = o.y + dy;
                }
            });
            store.emit('change');
            return;
        }

        if (mode === 'resize') {
            resize(w);
            return;
        }

        if (mode === 'point') {
            movePoint(w, e.altKey);
            return;
        }

        if (mode === 'marquee') {
            marquee = { x: Math.min(w.x, drag.start.x), y: Math.min(w.y, drag.start.y), w: Math.abs(w.x - drag.start.x), h: Math.abs(w.y - drag.start.y) };
            const hitIds = store.doc.items.filter(function (i) { return !i.hidden && !i.locked && intersects(marquee, AD.bbox(i, store.doc)); }).map(function (i) { return i.id; });
            store.selection = drag.base.concat(hitIds.filter(function (id) { return drag.base.indexOf(id) < 0; }));
            store.emit('selection');
        }
    }

    function resize(w) {
        const it = store.get(drag.id);
        const def = AD.shapes[it.type];
        const o = drag.orig;
        const g = gridSize();
        const minW = def.minW || 24, minH = def.minH || 24;
        let left = o.x, top = o.y, right = o.x + o.w, bottom = o.y + o.h;
        const dx = w.x - drag.start.x, dy = w.y - drag.start.y;
        if (drag.dir.indexOf('w') >= 0) { left = AD.snap(o.x + dx, g); }
        if (drag.dir.indexOf('e') >= 0) { right = AD.snap(o.x + o.w + dx, g); }
        if (drag.dir.indexOf('n') >= 0) { top = AD.snap(o.y + dy, g); }
        if (drag.dir.indexOf('s') >= 0) { bottom = AD.snap(o.y + o.h + dy, g); }
        if (right - left < minW) { if (drag.dir.indexOf('w') >= 0) { left = right - minW; } else { right = left + minW; } }
        if (bottom - top < minH) { if (drag.dir.indexOf('n') >= 0) { top = bottom - minH; } else { bottom = top + minH; } }
        store.update(it.id, { x: left, y: top, w: right - left, h: bottom - top });
        drag.moved = true;
    }

    function movePoint(w, noAttach) {
        const it = store.get(drag.id);
        if (!it) { return; }
        const g = gridSize();
        drag.moved = true;
        hoverTarget = null;

        if (drag.kind === 'way') {
            const way = (it.props.pts || []).slice();
            way[drag.index] = { x: AD.round(AD.snap(w.x, g)), y: AD.round(AD.snap(w.y, g)) };
            it.props.pts = way;
        } else {
            const target = noAttach ? null : connectableAt(w, null);
            if (target) {
                hoverTarget = target;
                it.props[drag.kind] = { id: target.id, side: AD.nearestSide(AD.bbox(target, store.doc), w) };
            } else {
                it.props[drag.kind] = { x: AD.round(AD.snap(w.x, g)), y: AD.round(AD.snap(w.y, g)) };
            }
        }
        store.emit('change');
    }

    // ---------------------------------------------------------------- pointer: end
    function onUp(e) {
        if (!mode) { return; }
        const wasMoved = drag && drag.moved;
        if (mode === 'pan') { stage.classList.remove('panning'); }
        if (mode === 'marquee') { marquee = null; }
        hoverTarget = null;
        mode = null;
        drag = null;
        try { stage.releasePointerCapture(e.pointerId); } catch (err) { /* capture already gone */ }
        if (wasMoved) { store.commit(); if (AD.inspector) { AD.inspector.rebuild(); } }
        schedule();
    }

    // ---------------------------------------------------------------- view
    function onWheel(e) {
        e.preventDefault();
        const r = stage.getBoundingClientRect();
        const mx = e.clientX - r.left, my = e.clientY - r.top;
        const k0 = view.k;
        const k = AD.clamp(k0 * Math.exp(-e.deltaY * 0.0015), 0.1, 4);
        view.x = mx - (mx - view.x) * (k / k0);
        view.y = my - (my - view.y) * (k / k0);
        view.k = k;
        schedule();
    }

    const canvas = AD.canvas = {
        view: view,
        schedule: schedule,
        render: render,

        toWorld: toWorld,

        zoomBy: function (factor) {
            const r = stage.getBoundingClientRect();
            const mx = r.width / 2, my = r.height / 2;
            const k0 = view.k;
            const k = AD.clamp(k0 * factor, 0.1, 4);
            view.x = mx - (mx - view.x) * (k / k0);
            view.y = my - (my - view.y) * (k / k0);
            view.k = k;
            schedule();
        },

        setZoom: function (k) {
            canvas.fit(k);
        },

        // Fit the page in the window (or show it at the given zoom, centred)
        fit: function (zoom) {
            const r = stage.getBoundingClientRect();
            const d = store.doc;
            const pad = 40;
            view.k = zoom || AD.clamp(Math.min((r.width - pad * 2) / d.width, (r.height - pad * 2) / d.height), 0.1, 1);
            view.x = (r.width - d.width * view.k) / 2;
            view.y = Math.max(pad / 2, (r.height - d.height * view.k) / 2);
            schedule();
        },

        center: function () {
            const r = stage.getBoundingClientRect();
            return { x: (r.width / 2 - view.x) / view.k, y: (r.height / 2 - view.y) / view.k };
        },

        init: function () {
            stage = document.getElementById('stage');
            stage.innerHTML =
                '<defs><pattern id="gridPattern" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0 H0 V20" fill="none" stroke="#CBD5E1" stroke-width="0.6"/></pattern></defs><defs id="docdefs"></defs>' +
                '<g id="viewport"><rect id="pageShadow" x="3" y="5" rx="2" fill="#0F172A" fill-opacity="0.12"/><rect id="page" x="0" y="0"/>' +
                '<rect id="gridRect" x="0" y="0" fill="url(#gridPattern)" pointer-events="none"/><g id="items"></g><g id="overlay"></g></g>';
            viewport = stage.querySelector('#viewport');
            pageEl = stage.querySelector('#page');
            gridEl = stage.querySelector('#gridRect');
            itemsEl = stage.querySelector('#items');
            overlayEl = stage.querySelector('#overlay');
            gridPattern = stage.querySelector('#gridPattern');
            docDefsEl = stage.querySelector('#docdefs');

            const shadow = stage.querySelector('#pageShadow');
            store.on('change', function () {
                shadow.setAttribute('width', store.doc.width);
                shadow.setAttribute('height', store.doc.height);
                schedule();
            });
            store.on('selection', schedule);
            store.on('load', function () { requestAnimationFrame(function () { canvas.fit(); }); });

            stage.addEventListener('pointerdown', onDown);
            stage.addEventListener('pointermove', onMove);
            stage.addEventListener('pointerup', onUp);
            stage.addEventListener('pointercancel', onUp);
            stage.addEventListener('wheel', onWheel, { passive: false });
            stage.addEventListener('contextmenu', function (e) { e.preventDefault(); });
            stage.addEventListener('dblclick', function (e) {
                // Double-click inside a group: pick just that piece; otherwise jump to the text fields
                const hit = e.target.closest ? e.target.closest('[data-id]') : null;
                if (hit) { store.select([hit.getAttribute('data-id')]); }
                if (AD.inspector) { AD.inspector.focusFirst(); }
            });

            // Drop a shape from the palette
            stage.addEventListener('dragover', function (e) { e.preventDefault(); });
            stage.addEventListener('drop', function (e) {
                e.preventDefault();
                const preset = AD.presetByKey(e.dataTransfer.getData('text/plain'));
                if (preset) { const p = toWorld(e); AD.addPreset(preset, p.x, p.y); }
            });

            document.addEventListener('keydown', function (e) {
                if (e.code === 'Space' && !isTyping(e)) { spaceDown = true; stage.classList.add('grab'); e.preventDefault(); }
            });
            document.addEventListener('keyup', function (e) {
                if (e.code === 'Space') { spaceDown = false; stage.classList.remove('grab'); }
            });
            window.addEventListener('resize', schedule);
        }
    };

    function isTyping(e) {
        const t = e.target;
        return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    }
    AD.isTyping = isTyping;
})(window.AD);
