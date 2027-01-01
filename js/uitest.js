/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* UI test: open index.html?uitest. Drives the canvas with synthetic mouse events (move, attach an arrow, resize, box select, undo)
 * and reports UITEST PASS / UITEST FAIL in the document title. */
(function (AD) {
    'use strict';

    // Draw now (instead of waiting for the next animation frame) and give the page a moment
    function frame() { AD.canvas.render(); return new Promise(function (resolve) { setTimeout(resolve, 20); }); }

    AD.uiTest = async function () {
        const store = AD.store;
        const stage = document.getElementById('stage');
        const results = [];
        const check = function (name, condition) { results.push({ name: name, pass: !!condition }); };

        const client = function (wx, wy) {
            const r = stage.getBoundingClientRect();
            return { clientX: r.left + AD.canvas.view.x + wx * AD.canvas.view.k, clientY: r.top + AD.canvas.view.y + wy * AD.canvas.view.k };
        };
        const fire = function (target, type, wx, wy, extra) {
            const c = client(wx, wy);
            target.dispatchEvent(new PointerEvent(type, Object.assign({ bubbles: true, cancelable: true, pointerId: 7, button: 0, clientX: c.clientX, clientY: c.clientY }, extra || {})));
        };
        const drag = async function (fromEl, fromW, toW, extra) {
            fire(fromEl, 'pointerdown', fromW.x, fromW.y, extra);
            await frame();
            fire(stage, 'pointermove', (fromW.x + toW.x) / 2, (fromW.y + toW.y) / 2, extra);
            fire(stage, 'pointermove', toW.x, toW.y, extra);
            await frame();
            fire(stage, 'pointerup', toW.x, toW.y, extra);
            await frame();
        };
        const centerOf = function (it) { const b = AD.bbox(it, store.doc); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; };

        try {
            await frame();
            AD.canvas.fit(0.5);
            await frame();
            const cards = store.doc.items.filter(function (i) { return i.type === 'card'; });
            const a = cards[0], b = cards[1], d = cards[3];

            // 1. move a card with the mouse (snapped to the grid)
            const ax = a.x, ay = a.y;
            let c = centerOf(a);
            await drag(stage.querySelector('[data-id="' + a.id + '"] rect'), c, { x: c.x + 100, y: c.y + 40 });
            check('card moved right by 100', store.get(a.id).x === ax + 100);
            check('card moved down by 40', store.get(a.id).y === ay + 40);
            check('moving selected the card', store.selection.length === 1 && store.selection[0] === a.id);

            // 2. undo puts it back
            store.undo();
            await frame();
            check('undo restores the position', store.get(a.id).x === ax && store.get(a.id).y === ay);

            // 3. drag an arrow end onto another card: it attaches
            const flow = store.doc.items.filter(function (i) { return i.type === 'flow'; })[1]; // card b -> card c
            store.select([flow.id]);
            await frame();
            const handles = stage.querySelectorAll('[data-handle^="pt:"]');
            check('arrow shows its end handles', handles.length === 2);
            const endHandle = handles[handles.length - 1];
            const dc = centerOf(d);
            await drag(endHandle, { x: AD.flow.points(store.get(flow.id), store.doc).slice(-1)[0].x, y: AD.flow.points(store.get(flow.id), store.doc).slice(-1)[0].y }, { x: dc.x, y: dc.y - 20 });
            check('arrow end attached to the dropped shape', store.get(flow.id).props.b.id === d.id);

            // 4. a middle dot adds a bend point
            store.select([flow.id]);
            await frame();
            const mid = stage.querySelector('[data-handle^="mid:"]');
            const mpos = { x: Number(mid.getAttribute('cx')), y: Number(mid.getAttribute('cy')) };
            await drag(mid, mpos, { x: mpos.x + 40, y: mpos.y + 120 });
            check('dragging a middle dot bends the arrow', (store.get(flow.id).props.pts || []).length === 1);

            // 5. resize with the corner handle
            store.select([b.id]);
            await frame();
            const w0 = store.get(b.id).w;
            const se = stage.querySelector('[data-handle="resize:se"]');
            const sePos = { x: store.get(b.id).x + store.get(b.id).w, y: store.get(b.id).y + store.get(b.id).h };
            await drag(se, sePos, { x: sePos.x + 60, y: sePos.y + 40 });
            check('resize widens the card', store.get(b.id).w === w0 + 60);

            // 6. box select on empty space
            store.select([]);
            await frame();
            const page = stage.querySelector('#page');
            await drag(page, { x: 20, y: 160 }, { x: 1580, y: 740 });
            check('box select picks up the cards', store.selection.length >= 4);

            // 7. export after all that still round-trips
            const svg = AD.exporter.toSvg(store.doc);
            check('export round trip after editing', JSON.stringify(AD.importer.parse(svg)) === JSON.stringify(store.doc));
        } catch (err) {
            check('no exception: ' + (err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : err), false);
        }

        const failed = results.filter(function (r) { return !r.pass; });
        document.title = failed.length ? 'UITEST FAIL ' + failed.length : 'UITEST PASS ' + results.length;
        const pre = document.createElement('pre');
        pre.id = 'uitest-result';
        pre.style.display = 'none';
        pre.textContent = results.map(function (r) { return (r.pass ? 'PASS ' : 'FAIL ') + r.name; }).join('\n');
        document.body.append(pre);
    };
})(window.AD);
