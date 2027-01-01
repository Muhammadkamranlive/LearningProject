/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Self test: open index.html?selftest to run it. It builds, exports and re-imports diagrams and checks the core behaviour.
 * The result is written to the page and to the document title (SELFTEST PASS / SELFTEST FAIL). */
(function (AD) {
    'use strict';

    AD.selfTest = async function () {
        const store = AD.store;
        const results = [];
        const check = function (name, condition) { results.push({ name: name, pass: !!condition }); };
        const fail = function (where, err) { check('no exception (' + where + '): ' + (err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : err), false); };

        try {
            // 1. every shape type can be added and rendered
            store.load(store.blank());
            Object.keys(AD.shapes).forEach(function (t) {
                const it = store.add(t, 200, 200);
                check('add ' + t, it && store.get(it.id));
            });
            check('every type rendered', store.doc.items.every(function (i) { return AD.shapes[i.type].render(i, i.id, { doc: store.doc, canvas: true }).length > 10; }));

            // 2. presets
            AD.presets.forEach(function (p) {
                const before = store.doc.items.length;
                AD.addPreset(p, 400, 300);
                check('preset ' + p.key, store.doc.items.length === before + 1);
            });

            // 3. export is well formed and re-imports to the same document
            const svg = AD.exporter.toSvg(store.doc);
            const xml = new DOMParser().parseFromString(svg, 'image/svg+xml');
            check('svg well-formed', !xml.querySelector('parsererror'));
            check('svg has no filters or markers', !/<filter|<marker|<style|<mask/.test(svg));
            const ids = Array.prototype.map.call(xml.querySelectorAll('[id]'), function (e) { return e.getAttribute('id'); });
            check('svg ids unique', ids.length === new Set(ids).size);
            check('svg round trip', JSON.stringify(AD.importer.parse(svg)) === JSON.stringify(store.doc));
            check('json round trip', JSON.stringify(AD.importer.parse(AD.exporter.toJson(store.doc))) === JSON.stringify(store.doc));
            check('svg names the author', svg.indexOf(AD.BRAND.author) >= 0);

            // 4. attached arrows follow their shapes
            store.load(store.blank());
            const a = store.add('card', 100, 100), b = store.add('card', 600, 100);
            store.select([a.id, b.id]);
            const f = store.connect();
            const p1 = AD.flow.points(f, store.doc);
            check('arrow starts on the right edge of A', Math.abs(p1[0].x - (a.x + a.w)) < 0.1);
            store.translate(a, 0, 200);
            const p2 = AD.flow.points(f, store.doc);
            check('arrow follows a moved shape', Math.abs(p2[0].y - p1[0].y) > 1 || Math.abs(p2[0].x - p1[0].x) > 1);

            // 5. removing a shape keeps the arrow as a free end
            store.remove([a.id]);
            const free = store.get(f.id);
            check('arrow survives its shape', free && !free.props.a.id && typeof free.props.a.x === 'number');

            // 6. undo and redo
            store.load(store.blank());
            store.add('rect', 100, 100);
            store.add('rect', 300, 100);
            check('two items', store.doc.items.length === 2);
            store.undo();
            check('undo removes the last item', store.doc.items.length === 1);
            store.redo();
            check('redo brings it back', store.doc.items.length === 2);

            // 7. elbow routing makes right angles
            store.load(store.blank());
            const c = store.add('card', 100, 100), d = store.add('card', 600, 400);
            store.select([c.id, d.id]);
            const e = store.connect();
            store.update(e.id, { props: { route: 'elbow' } });
            const ep = AD.flow.points(e, store.doc);
            check('elbow has right angles', ep.every(function (p, i) { return i === 0 || Math.abs(p.x - ep[i - 1].x) < 0.01 || Math.abs(p.y - ep[i - 1].y) < 0.01; }));

            // 8. templates build
            AD.templates.forEach(function (t) {
                store.load(store.fromSpec(t.spec()));
                check('template ' + t.key, store.doc.items.every(function (i) { return AD.shapes[i.type].render(i, i.id, { doc: store.doc, canvas: false }).length > 0; }));
            });

            // 9. align
            store.load(store.blank());
            const r1 = store.add('rect', 100, 100), r2 = store.add('rect', 400, 300);
            store.select([r1.id, r2.id]);
            store.align('left');
            check('align left', store.get(r1.id).x === store.get(r2.id).x);

            // 10. search finds elements by name and by keyword
            check('search: database', AD.searchPresets('database').some(function (p) { return p.key === 'database'; }));
            check('search: user', AD.searchPresets('user').some(function (p) { return p.key === 'actor'; }));
            check('search: no match', AD.searchPresets('zzzqqq').length === 0);
            check('palette has many elements', AD.presets.length >= 70);

            // 11. groups
            store.load(store.blank());
            const g1 = store.add('rect', 100, 100), g2 = store.add('rect', 400, 100), g3 = store.add('rect', 700, 100);
            store.group([g1.id, g2.id]);
            check('group shares a name', store.get(g1.id).grp && store.get(g1.id).grp === store.get(g2.id).grp);
            check('group ids of one member', store.groupIds(g1.id).length === 2 && store.groupIds(g3.id).length === 1);
            check('export wraps the group', /<g id="group-\d+">/.test(AD.exporter.toSvg(store.doc)));
            store.ungroup([g1.id]);
            check('ungroup clears the name', !store.get(g1.id).grp && !store.get(g2.id).grp);

            // 12. licence: garbage is refused
            const bad = await AD.license.verify('not a licence');
            check('licence: garbage refused', !bad.valid);
            const forged = await AD.license.verify('ASDS1.' + btoa('{"product":"x"}').replace(/=/g, '') + '.' + btoa('forged').replace(/=/g, ''));
            check('licence: forged code refused', !forged.valid);
            check('licence key is installed', AD.LICENSE_PUBLIC_KEY.length > 40);
        } catch (err) { fail('core', err); }

        // 13. every library document imports, exports and re-imports
        try {
            const entries = AD.library.entries();
            check('library lists the starters', entries.length >= 4);
            let last = null;
            entries.forEach(function (e) {
                const doc = AD.library.open(e);
                check('library ' + e.id + ' has items', doc.items.length > 0 || e.id === 'starter-blank');
                if (e.kind !== 'svg') { return; }
                const measured = doc.items.filter(function (i) { return i.w > 0 || i.h > 0; }).length;
                check('library ' + e.id + ' measured', measured > doc.items.length * 0.9);
                store.load(doc);
                const out = AD.exporter.toSvg(store.doc);
                const xml = new DOMParser().parseFromString(out, 'image/svg+xml');
                check('library ' + e.id + ' exports well-formed', !xml.querySelector('parsererror'));
                const texts = xml.querySelectorAll('text').length;
                const srcTexts = new DOMParser().parseFromString(e.svg, 'image/svg+xml').querySelectorAll('text').length;
                check('library ' + e.id + ' keeps every text', texts === srcTexts);
                check('library ' + e.id + ' round trip', JSON.stringify(AD.importer.parse(out)) === JSON.stringify(store.doc));
                last = store.doc;
            });

            // 14. projects
            const before = AD.library.user.read().projects.length;
            const saved = AD.library.user.saveDoc('__selftest__', 'Doc', last || store.doc);
            check('project save', saved && AD.library.user.read().projects.length === before + 1);
            const bundle = AD.library.user.exportProject('__selftest__');
            AD.library.user.removeProject('__selftest__');
            check('project export and import', AD.library.user.importProject(bundle) === '__selftest__');
            AD.library.user.removeProject('__selftest__');
            check('project delete', AD.library.user.read().projects.length === before);
        } catch (err) { fail('library', err); }

        const failed = results.filter(function (r) { return !r.pass; });
        document.title = failed.length ? 'SELFTEST FAIL ' + failed.length : 'SELFTEST PASS ' + results.length;
        const pre = document.createElement('pre');
        pre.id = 'selftest-result';
        pre.textContent = results.map(function (r) { return (r.pass ? 'PASS ' : 'FAIL ') + r.name; }).join('\n');
        document.body.prepend(pre);
    };
})(window.AD);
