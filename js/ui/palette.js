/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* The left panel: Shapes (every element, with search), Templates (all project documents, with search) and Projects (your own documents). */
(function (AD) {
    'use strict';

    const h = AD.h;

    // A small preview drawn with the real renderer, so it always matches what lands on the page
    function thumbnail(preset) {
        const def = AD.shapes[preset.type];
        const doc = { items: [], defs: '' };
        const props = Object.assign(AD.clone(def.props), AD.clone(preset.props || {}));
        const it = { id: 'thumb', type: preset.type, name: '', x: 0, y: 0, w: preset.w || def.size.w, h: preset.h || def.size.h, props: props };
        if (preset.type === 'flow') {
            const len = preset.length || 200;
            it.props.a = { x: 0, y: 0 }; it.props.b = { x: len, y: 0 };
        }
        if (def.fit) { def.fit(it); }
        doc.items.push(it);
        let box = AD.bbox(it, doc);
        if (preset.type === 'participant') { box = { x: 0, y: 0, w: it.w, h: it.h + 40 }; }
        if (preset.type === 'header') { box = { x: 0, y: 0, w: it.w, h: it.h }; }
        const pad = 14;
        const vb = [box.x - pad, box.y - pad, Math.max(box.w, 1) + pad * 2, Math.max(box.h, 1) + pad * 2].map(AD.round).join(' ');
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
            def.render(it, 'thumb', { doc: doc, canvas: false, thumb: true }) + '</svg>';
        const wrap = h('div', { class: 'thumb' });
        wrap.innerHTML = svg;
        return wrap;
    }

    function searchBox(placeholder, onInput) {
        const el = h('input', { type: 'search', class: 'search', placeholder: placeholder, 'aria-label': placeholder });
        el.addEventListener('input', function () { onInput(el.value); });
        return el;
    }

    // ---------------------------------------------------------------- shapes tab
    function buildShapes(body) {
        const results = h('div', { class: 'results' });
        const count = h('div', { class: 'muted count' });

        function draw(query) {
            results.innerHTML = '';
            const list = AD.searchPresets(query);
            count.textContent = list.length + (list.length === 1 ? ' element' : ' elements') + (query ? ' found' : '');
            const groups = [];
            list.forEach(function (p) { if (groups.indexOf(p.group) < 0) { groups.push(p.group); } });
            groups.forEach(function (g) {
                const tiles = h('div', { class: 'tiles' });
                list.filter(function (p) { return p.group === g; }).forEach(function (p) {
                    tiles.append(h('button', {
                        class: 'tile', draggable: 'true', title: p.label + ' - click to add, or drag onto the page', 'data-preset': p.key,
                        onclick: function () { const c = AD.canvas.center(); AD.addPreset(p, c.x, c.y); },
                        ondragstart: function (e) { e.dataTransfer.setData('text/plain', p.key); e.dataTransfer.effectAllowed = 'copy'; }
                    }, thumbnail(p), h('span', { class: 'tile-label', text: p.label })));
                });
                results.append(h('div', { class: 'palette-group' }, h('div', { class: 'group-title', text: g }), tiles));
            });
            if (!list.length) { results.append(h('p', { class: 'muted', text: 'Nothing matches. Try another word, for example "database", "arrow", "user" or "button".' })); }
        }

        body.append(searchBox('Search elements (database, arrow, user, button ...)', draw), count, results);
        draw('');
    }

    // ---------------------------------------------------------------- templates tab
    function buildTemplates(body) {
        const results = h('div', { class: 'results' });
        const count = h('div', { class: 'muted count' });
        const entries = AD.library.entries();

        function draw(query) {
            results.innerHTML = '';
            const words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
            const list = entries.filter(function (e) {
                const hay = (e.title + ' ' + e.project + ' ' + (e.description || '')).toLowerCase();
                return words.every(function (w) { return hay.indexOf(w) >= 0; });
            });
            count.textContent = list.length + (list.length === 1 ? ' document' : ' documents') + (query ? ' found' : '');
            const projects = [];
            list.forEach(function (e) { if (projects.indexOf(e.project) < 0) { projects.push(e.project); } });
            projects.forEach(function (name) {
                const cards = h('div', { class: 'doc-cards' });
                list.filter(function (e) { return e.project === name; }).forEach(function (e) {
                    const img = h('img', { alt: '', loading: 'lazy' });
                    img.src = AD.library.thumbnailUrl(e);
                    cards.append(h('button', { class: 'doc-card', title: 'Open an editable copy of "' + e.title + '"', 'data-doc': e.id, onclick: function () { AD.toolbar.openDocument(function () { return AD.library.open(e); }, e.title); } },
                        h('div', { class: 'doc-thumb' }, img),
                        h('div', { class: 'doc-title', text: e.title }),
                        h('div', { class: 'doc-desc', text: (e.description || '').slice(0, 90) })));
                });
                results.append(h('div', { class: 'palette-group' }, h('div', { class: 'group-title', text: name + '  (' + cards.children.length + ')' }), cards));
            });
            if (!list.length) { results.append(h('p', { class: 'muted', text: 'No document matches.' })); }
        }

        body.append(h('p', { class: 'muted', text: 'Every document opens as a full editable copy. Save it into one of your projects to keep your changes.' }),
            searchBox('Search documents (login, xss, sequence ...)', draw), count, results);
        draw('');
    }

    // ---------------------------------------------------------------- projects tab
    function buildProjects(body) {
        const list = h('div', { class: 'results' });
        AD.palette.refreshProjects = function () {
            list.innerHTML = '';
            const data = AD.library.user.read();
            if (!data.projects.length) {
                list.append(h('p', { class: 'muted', text: 'No projects yet. Use "Save to project" in the top bar to put the current diagram in a project.' }));
            }
            data.projects.forEach(function (p) {
                const docs = h('div', { class: 'proj-docs' });
                p.docs.forEach(function (d) {
                    docs.append(h('div', { class: 'proj-doc' },
                        h('button', { class: 'link', title: 'Open', text: d.title, onclick: function () { AD.toolbar.openDocument(function () { const doc = AD.clone(d.doc); doc.project = p.name; doc.docId = d.id; return doc; }, d.title); } }),
                        h('span', { class: 'muted', text: new Date(d.updated).toLocaleDateString() }),
                        h('button', { class: 'icon', title: 'Delete this document', text: 'x', onclick: function () { if (window.confirm('Delete "' + d.title + '" from the project?')) { AD.library.user.removeDoc(p.name, d.id); AD.palette.refreshProjects(); } } })));
                });
                list.append(h('div', { class: 'palette-group' },
                    h('div', { class: 'group-title', text: p.name + '  (' + p.docs.length + ')' }), docs,
                    h('div', { class: 'buttons' },
                        h('button', { text: 'Export project', onclick: function () { AD.exporter.download((AD.slug(p.name) || 'project') + '.studio-project.json', AD.library.user.exportProject(p.name), 'application/json'); } }),
                        h('button', { text: 'Rename', onclick: function () { const n = window.prompt('New project name', p.name); if (n && n.trim() && n !== p.name) { if (AD.library.user.renameProject(p.name, n.trim())) { AD.palette.refreshProjects(); } else { window.alert('A project with that name already exists.'); } } } }),
                        h('button', { class: 'danger', text: 'Delete', onclick: function () { if (window.confirm('Delete the whole project "' + p.name + '" and its ' + p.docs.length + ' documents?')) { AD.library.user.removeProject(p.name); AD.palette.refreshProjects(); } } }))));
            });
        };

        const importInput = h('input', { type: 'file', accept: '.json', hidden: true });
        importInput.addEventListener('change', function (e) {
            const f = e.target.files[0];
            if (!f) { return; }
            const reader = new FileReader();
            reader.onload = function () { try { const name = AD.library.user.importProject(String(reader.result)); AD.notify('Imported project "' + name + '"'); AD.palette.refreshProjects(); } catch (err) { window.alert(err.message); } };
            reader.readAsText(f);
            e.target.value = '';
        });

        body.append(
            h('div', { class: 'buttons' },
                h('button', { text: 'Save to project...', onclick: function () { AD.toolbar.saveToProject(); } }),
                h('button', { text: 'Import project', onclick: function () { importInput.click(); } })),
            importInput, list);
        AD.palette.refreshProjects();
    }

    AD.palette = {
        init: function () {
            const root = document.getElementById('palette');
            root.innerHTML = '';
            const tabs = [['shapes', 'Shapes', buildShapes], ['templates', 'Templates', buildTemplates], ['projects', 'Projects', buildProjects]];
            const bar = h('div', { class: 'tabs' });
            const bodies = {};
            tabs.forEach(function (t, i) {
                const body = h('div', { class: 'tabbody', 'data-pane': t[0] });
                body.hidden = i !== 0;
                bodies[t[0]] = body;
                t[2](body);
                bar.append(h('button', {
                    class: i === 0 ? 'active' : '', 'data-ptab': t[0], text: t[1],
                    onclick: function () {
                        Array.prototype.forEach.call(bar.children, function (b) { b.classList.toggle('active', b === this); }, this);
                        Object.keys(bodies).forEach(function (k) { bodies[k].hidden = k !== t[0]; });
                    }
                }));
            });
            root.append(bar);
            tabs.forEach(function (t) { root.append(bodies[t[0]]); });
        }
    };
})(window.AD);
