/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* The top bar and the keyboard: wires every button and shortcut to the store, canvas, library and file functions. */
(function (AD) {
    'use strict';

    const store = AD.store;
    const $ = function (id) { return document.getElementById(id); };

    function notify(message) {
        const el = $('status');
        el.textContent = message;
        el.classList.add('show');
        clearTimeout(notify._t);
        notify._t = setTimeout(function () { el.classList.remove('show'); }, 3500);
    }
    AD.notify = notify;

    // Actions that produce or replace files need a valid licence
    function guard(fn) {
        return function () { if (AD.license.require()) { fn.apply(null, arguments); } };
    }

    function hasWork() { return store.doc.items.length > 0; }

    // Open a document from a loader function (template, project document, file). Replaces the current page.
    function openDocument(loader, title) {
        if (!AD.license.require()) { return; }
        if (hasWork() && !window.confirm('Open "' + title + '" and replace the current page?\n\nSave the current page first (Save to project, or Save file) if you still need it.')) { return; }
        try {
            store.load(loader());
            notify('Opened "' + title + '" as an editable copy');
        } catch (err) {
            window.alert(err.message);
        }
    }

    function openFile(file) {
        AD.importer.readFile(file).then(function (doc) {
            if (hasWork() && !window.confirm('Open "' + file.name + '" and replace the current page?')) { return; }
            store.load(doc);
            notify('Opened ' + file.name);
        }).catch(function (err) { window.alert(err.message); });
    }

    // ---------------------------------------------------------------- save to project
    function saveToProject() {
        if (!AD.license.require()) { return; }
        const dlg = $('save-dialog');
        const list = $('sd-projects');
        list.innerHTML = '';
        AD.library.user.read().projects.forEach(function (p) { list.append(AD.h('option', { value: p.name })); });
        $('sd-project').value = store.doc.project || (AD.library.user.read().projects[0] || { name: 'My project' }).name;
        $('sd-title').value = store.doc.title;
        dlg.returnValue = '';
        dlg.showModal();
    }

    function finishSave() {
        const project = $('sd-project').value.trim();
        const title = $('sd-title').value.trim();
        if (!project || !title) { window.alert('Give the project and the document a name.'); return; }
        store.doc.title = title;
        const saved = AD.library.user.saveDoc(project, title, store.doc, store.doc.project === project ? store.doc.docId : undefined);
        if (!saved) { return; }
        store.doc.project = saved.project;
        store.doc.docId = saved.id;
        store.commit();
        if (AD.palette.refreshProjects) { AD.palette.refreshProjects(); }
        notify('Saved in project "' + project + '"');
    }

    function updateButtons() {
        if (!store.doc) { return; }
        $('btn-undo').disabled = !store.canUndo();
        $('btn-redo').disabled = !store.canRedo();
        const sel = store.selected();
        const shapes = sel.filter(function (i) { return i.type !== 'flow'; });
        $('btn-dup').disabled = !sel.length;
        $('btn-del').disabled = !sel.length;
        $('btn-front').disabled = !sel.length;
        $('btn-back').disabled = !sel.length;
        $('btn-group').disabled = sel.length < 2;
        $('btn-ungroup').disabled = !sel.some(function (i) { return i.grp; });
        $('btn-connect').disabled = shapes.filter(function (i) { return AD.shapes[i.type].connectable; }).length < 2;
        document.querySelectorAll('[data-align]').forEach(function (b) {
            b.disabled = shapes.length < (b.getAttribute('data-align').indexOf('dist') === 0 ? 3 : 2);
        });
        $('chk-grid').checked = !!store.doc.gridVisible;
        $('chk-snap').checked = !!store.doc.snap;
        $('doc-name').textContent = store.doc.title + (store.doc.project ? '  -  ' + store.doc.project : '');
    }

    function showLicenseInfo() {
        const s = AD.license.state;
        $('about-product').textContent = AD.BRAND.product + ' ' + AD.BRAND.version;
        $('about-author').textContent = 'Author: ' + AD.BRAND.author;
        $('about-copyright').textContent = AD.BRAND.copyright;
        $('about-notice').textContent = AD.BRAND.notice;
        $('about-license').textContent = s.valid ? 'Licensed to ' + s.licensee + (s.organization ? ' (' + s.organization + ')' : '') + (s.expires ? ' - valid until ' + s.expires : ' - no expiry') : 'Not licensed';
        $('licensebar').textContent = s.valid ? 'Licensed to ' + s.licensee : 'Not licensed';
    }

    AD.toolbar = {
        openDocument: openDocument,
        saveToProject: saveToProject,
        showLicenseInfo: showLicenseInfo,

        init: function () {
            const tpl = $('tpl');
            AD.templates.forEach(function (t) { tpl.append(AD.h('option', { value: t.key, text: t.label })); });

            $('btn-new').addEventListener('click', function () {
                const t = AD.templateByKey(tpl.value);
                openDocument(function () { return store.fromSpec(t.spec()); }, t.label);
            });
            $('btn-open').addEventListener('click', guard(function () { $('fileopen').click(); }));
            $('fileopen').addEventListener('change', function (e) {
                if (e.target.files[0]) { openFile(e.target.files[0]); }
                e.target.value = '';
            });
            $('btn-project').addEventListener('click', saveToProject);
            $('save-dialog').addEventListener('close', function () { if ($('save-dialog').returnValue === 'ok') { finishSave(); } });
            $('btn-save').addEventListener('click', guard(function () {
                AD.exporter.download(AD.exporter.fileName(store.doc, 'json'), AD.exporter.toJson(store.doc), 'application/json');
            }));
            $('btn-svg').addEventListener('click', guard(function () {
                AD.exporter.download(AD.exporter.fileName(store.doc, 'svg'), AD.exporter.toSvg(store.doc), 'image/svg+xml');
            }));
            $('btn-png').addEventListener('click', guard(function () {
                AD.exporter.toPng(store.doc, 2).then(function (blob) { AD.exporter.download(AD.exporter.fileName(store.doc, 'png'), blob); })
                    .catch(function (err) { window.alert(err.message); });
            }));
            $('btn-copy').addEventListener('click', guard(function () {
                const svg = AD.exporter.toSvg(store.doc);
                const done = function () { notify('SVG copied to the clipboard'); };
                if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(svg).then(done, function () { window.alert('The browser blocked the clipboard. Use Export SVG instead.'); }); }
                else { window.alert('The clipboard is not available here. Use Export SVG instead.'); }
            }));

            $('btn-undo').addEventListener('click', store.undo);
            $('btn-redo').addEventListener('click', store.redo);
            $('btn-dup').addEventListener('click', function () { store.duplicate(store.selection); });
            $('btn-del').addEventListener('click', function () { store.remove(store.selection); });
            $('btn-front').addEventListener('click', function () { store.order(store.selection, 'front'); });
            $('btn-back').addEventListener('click', function () { store.order(store.selection, 'back'); });
            $('btn-group').addEventListener('click', function () { store.group(store.selection); });
            $('btn-ungroup').addEventListener('click', function () { store.ungroup(store.selection); });
            $('btn-connect').addEventListener('click', function () { store.connect(); });
            document.querySelectorAll('[data-align]').forEach(function (b) {
                b.addEventListener('click', function () { store.align(b.getAttribute('data-align')); });
            });

            $('btn-zin').addEventListener('click', function () { AD.canvas.zoomBy(1.25); });
            $('btn-zout').addEventListener('click', function () { AD.canvas.zoomBy(0.8); });
            $('btn-fit').addEventListener('click', function () { AD.canvas.fit(); });
            $('btn-100').addEventListener('click', function () { AD.canvas.fit(1); });
            $('chk-grid').addEventListener('change', function (e) { store.doc.gridVisible = e.target.checked; store.emit('change'); store.commitSoon(); });
            $('chk-snap').addEventListener('change', function (e) { store.doc.snap = e.target.checked; store.emit('change'); store.commitSoon(); });
            $('btn-help').addEventListener('click', function () { showLicenseInfo(); $('help').showModal(); });
            $('btn-license-clear').addEventListener('click', function () {
                if (window.confirm('Remove the licence from this browser? The tool will lock until a code is entered again.')) { AD.license.clear(); window.location.reload(); }
            });

            document.querySelectorAll('.sidetabs button').forEach(function (b) {
                b.addEventListener('click', function () {
                    document.querySelectorAll('.sidetabs button').forEach(function (o) { o.classList.toggle('active', o === b); });
                    $('tab-props').hidden = b.getAttribute('data-tab') !== 'props';
                    $('tab-layers').hidden = b.getAttribute('data-tab') !== 'layers';
                    if (!$('tab-layers').hidden) { AD.layers.build(); }
                });
            });

            ['change', 'selection', 'commit', 'load'].forEach(function (evt) { store.on(evt, updateButtons); });
            document.addEventListener('keydown', onKey);
            showLicenseInfo();
            updateButtons();
        }
    };

    function onKey(e) {
        if (AD.isTyping(e) || $('help').open || $('save-dialog').open || !$('gate').hidden) { return; }
        const ctrl = e.ctrlKey || e.metaKey;
        const key = e.key.toLowerCase();

        if (ctrl && key === 'z') { e.preventDefault(); if (e.shiftKey) { store.redo(); } else { store.undo(); } return; }
        if (ctrl && key === 'y') { e.preventDefault(); store.redo(); return; }
        if (ctrl && key === 'c') { e.preventDefault(); store.copy(); return; }
        if (ctrl && key === 'x') { e.preventDefault(); store.copy(); store.remove(store.selection); return; }
        if (ctrl && key === 'v') { e.preventDefault(); store.paste(); return; }
        if (ctrl && key === 'd') { e.preventDefault(); store.duplicate(store.selection); return; }
        if (ctrl && key === 'a') { e.preventDefault(); store.selectAll(); return; }
        if (ctrl && key === 'g') { e.preventDefault(); if (e.shiftKey) { store.ungroup(store.selection); } else { store.group(store.selection); } return; }
        if (ctrl && key === 's') { e.preventDefault(); saveToProject(); return; }

        if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); if (store.selection.length) { store.remove(store.selection); } return; }
        if (e.key === 'Escape') { store.select([]); return; }

        const step = e.shiftKey ? (store.doc.snap ? store.doc.grid : 10) : 1;
        const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (move && store.selection.length) {
            e.preventDefault();
            store.selected().forEach(function (it) { if (!it.locked) { store.translate(it, move[0], move[1]); } });
            store.emit('change');
            store.commitSoon();
        }
    }
})(window.AD);
