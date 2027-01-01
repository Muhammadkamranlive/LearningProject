/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Export: clean SVG (named layers, groups, opens as editable layers in Figma), PNG, and JSON. The SVG also carries the editable data. */
(function (AD) {
    'use strict';

    const META_ID = 'autosoft-diagram';

    // Built-in gradients used by the page header shape. A definition that the document brings itself (imported SVG) wins.
    const BUILTIN_DEFS = [
        ['gHeader', '<linearGradient id="gHeader" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0B1B3A"/><stop offset="1" stop-color="#1B3A78"/></linearGradient>'],
        ['gGroup', '<linearGradient id="gGroup" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0891B2"/><stop offset="1" stop-color="#0E7490"/></linearGradient>'],
        ['gDeco', '<linearGradient id="gDeco" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.05"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0.02"/></linearGradient>']
    ];

    AD.exporter = {
        // A unique, safe id per item. The layer name is used when the item has one, otherwise the item id.
        layerIds: function (doc) {
            const used = { 'page-background': true };
            const map = {};
            doc.items.forEach(function (it) {
                const base = AD.slug(it.name) || it.id;
                let id = base, n = 2;
                while (used[id]) { id = base + '-' + (n++); }
                used[id] = true;
                map[it.id] = id;
            });
            return map;
        },

        // All definitions (gradients, markers, styles) the document needs
        defsMarkup: function (doc) {
            const own = (doc && doc.defs) || '';
            const extra = BUILTIN_DEFS.filter(function (d) { return own.indexOf('id="' + d[0] + '"') < 0; }).map(function (d) { return d[1]; });
            return own + extra.join('');
        },

        defs: function (doc) {
            return '<defs>' + AD.exporter.defsMarkup(doc) + '</defs>';
        },

        // Consecutive items of the same group are written inside one <g> (a group layer in Figma)
        body: function (doc, ctx) {
            const ids = AD.exporter.layerIds(doc);
            const taken = {};
            Object.keys(ids).forEach(function (k) { taken[ids[k]] = true; });
            const out = [];
            let open = null;
            const close = function () { if (open) { out.push('</g>'); open = null; } };

            doc.items.forEach(function (it) {
                if (it.hidden) { return; }
                if (it.grp) {
                    if (open !== it.grp) {
                        close();
                        const base = AD.slug(it.grp) || 'group';
                        let gid = base, n = 2;
                        while (taken[gid]) { gid = base + '-' + (n++); }
                        taken[gid] = true;
                        out.push('<g id="' + AD.esc(gid) + '">');
                        open = it.grp;
                    }
                } else {
                    close();
                }
                out.push(AD.shapes[it.type].render(it, ids[it.id], { doc: doc, canvas: !!(ctx && ctx.canvas) }));
            });
            close();
            return out.join('\n');
        },

        // opts.meta (default true): keep the editable data inside the file
        toSvg: function (doc, opts) {
            const withMeta = !opts || opts.meta !== false;
            const out = [];
            out.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + doc.width + '" height="' + doc.height + '" viewBox="0 0 ' + doc.width + ' ' + doc.height + '" fill="none">');
            out.push('<title>' + AD.esc(doc.title) + '</title>');
            out.push('<desc>' + AD.esc('Made with ' + AD.BRAND.product + ' - ' + AD.BRAND.copyright) + '</desc>');
            if (withMeta) {
                out.push('<metadata id="' + META_ID + '">' + AD.esc(JSON.stringify(doc)) + '</metadata>');
            }
            out.push(AD.exporter.defs(doc));
            out.push('<rect id="page-background" x="0" y="0" width="' + doc.width + '" height="' + doc.height + '" fill="' + AD.esc(doc.background) + '"/>');
            out.push(AD.exporter.body(doc));
            out.push('</svg>');
            return out.join('\n') + '\n';
        },

        toPng: function (doc, scale) {
            const svg = AD.exporter.toSvg(doc, { meta: false });
            const k = scale || 2;
            return new Promise(function (resolve, reject) {
                const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
                const img = new Image();
                img.onload = function () {
                    const canvas = document.createElement('canvas');
                    canvas.width = doc.width * k;
                    canvas.height = doc.height * k;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    URL.revokeObjectURL(url);
                    canvas.toBlob(function (blob) { return blob ? resolve(blob) : reject(new Error('The PNG could not be made.')); }, 'image/png');
                };
                img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('The image could not be rendered.')); };
                img.src = url;
            });
        },

        toJson: function (doc) {
            return JSON.stringify(doc, null, 2);
        },

        download: function (filename, data, mime) {
            const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        },

        fileName: function (doc, ext) {
            return (AD.slug(doc.title) || 'diagram') + '.' + ext;
        }
    };

    AD.META_ID = META_ID;
})(window.AD);
