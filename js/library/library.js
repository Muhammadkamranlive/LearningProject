/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* The document library: the built-in Templates (starters and every project SVG document) and the user's own Projects.
 * Every document, built-in or saved, opens as a full editable copy. */
(function (AD) {
    'use strict';

    const USER_KEY = 'autosoft.diagramstudio.projects.v1';
    const thumbs = {};

    AD.library = {
        // ---------------------------------------------------------------- built-in templates
        entries: function () {
            const starters = AD.templates.map(function (t) {
                return { id: 'starter-' + t.key, kind: 'spec', project: 'Starters', title: t.label, description: 'A ready page to start from.', spec: t.spec };
            });
            const docs = (AD.libraryData || []).map(function (d) {
                return { id: d.id, kind: 'svg', project: d.project, title: d.title, description: d.description, svg: d.svg, file: d.file };
            });
            return starters.concat(docs);
        },

        // entry -> a fresh editable document
        open: function (entry) {
            if (entry.kind === 'svg') { return AD.svgImport.parse(entry.svg, { name: entry.title }); }
            return AD.store.fromSpec(entry.spec());
        },

        thumbnailUrl: function (entry) {
            if (thumbs[entry.id]) { return thumbs[entry.id]; }
            let svg = entry.svg;
            if (!svg) {
                const doc = AD.store.fromSpec(entry.spec());
                doc.items.forEach(function (it) { const def = AD.shapes[it.type]; it.props = Object.assign(AD.clone(def.props), it.props); if (def.fit) { def.fit(it); } });
                svg = AD.exporter.toSvg(doc, { meta: false });
            }
            thumbs[entry.id] = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
            return thumbs[entry.id];
        },

        // ---------------------------------------------------------------- user projects (kept in this browser)
        user: {
            read: function () {
                try {
                    const v = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
                    if (v && Array.isArray(v.projects)) { return v; }
                } catch (e) { /* damaged: start again */ }
                return { projects: [] };
            },

            write: function (data) {
                try { localStorage.setItem(USER_KEY, JSON.stringify(data)); return true; }
                catch (e) { window.alert('This browser has no room left to keep projects. Export the project as a file (Export project), then delete old documents.'); return false; }
            },

            // Save (or update) a document in a project. Returns the saved record.
            saveDoc: function (projectName, title, doc, docId) {
                const data = AD.library.user.read();
                let project = data.projects.find(function (p) { return p.name === projectName; });
                if (!project) { project = { name: projectName, docs: [] }; data.projects.push(project); }
                let rec = docId ? project.docs.find(function (d) { return d.id === docId; }) : null;
                if (!rec) { rec = { id: 'doc-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }; project.docs.push(rec); }
                rec.title = title;
                rec.updated = new Date().toISOString();
                rec.doc = AD.clone(doc);
                rec.doc.title = title;
                return AD.library.user.write(data) ? { project: projectName, id: rec.id } : null;
            },

            removeDoc: function (projectName, docId) {
                const data = AD.library.user.read();
                const p = data.projects.find(function (x) { return x.name === projectName; });
                if (p) { p.docs = p.docs.filter(function (d) { return d.id !== docId; }); }
                AD.library.user.write(data);
            },

            removeProject: function (projectName) {
                const data = AD.library.user.read();
                data.projects = data.projects.filter(function (p) { return p.name !== projectName; });
                AD.library.user.write(data);
            },

            renameProject: function (oldName, newName) {
                const data = AD.library.user.read();
                if (data.projects.some(function (p) { return p.name === newName; })) { return false; }
                const p = data.projects.find(function (x) { return x.name === oldName; });
                if (p) { p.name = newName; AD.library.user.write(data); }
                return true;
            },

            // A whole project as one file, and back
            exportProject: function (projectName) {
                const p = AD.library.user.read().projects.find(function (x) { return x.name === projectName; });
                return JSON.stringify({ format: 'autosoft-diagram-project', version: 1, author: AD.BRAND.author, project: p }, null, 2);
            },

            importProject: function (text) {
                const b = JSON.parse(text);
                if (!b || b.format !== 'autosoft-diagram-project' || !b.project || !Array.isArray(b.project.docs)) { throw new Error('This file is not a Diagram Studio project.'); }
                const data = AD.library.user.read();
                let name = b.project.name, n = 2;
                while (data.projects.some(function (p) { return p.name === name; })) { name = b.project.name + ' (' + n++ + ')'; }
                data.projects.push({ name: name, docs: b.project.docs });
                AD.library.user.write(data);
                return name;
            }
        }
    };
})(window.AD);
