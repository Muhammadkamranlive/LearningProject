/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Import: a .json project, an SVG exported by this tool (the editable data is inside it), or any other SVG (imported piece by piece). */
(function (AD) {
    'use strict';

    AD.importer = {
        parse: function (text, opts) {
            const t = String(text).trim();
            let doc;
            if (t.charAt(0) === '<') {
                const xml = new DOMParser().parseFromString(t, 'image/svg+xml');
                if (xml.querySelector('parsererror')) { throw new Error('This file is not a valid SVG.'); }
                const meta = xml.getElementById(AD.META_ID) || xml.querySelector('metadata#' + AD.META_ID);
                if (!meta) { return AD.svgImport.parse(t, opts); }
                doc = JSON.parse(meta.textContent);
            } else {
                doc = JSON.parse(t);
            }
            if (!doc || doc.format !== 'autosoft-diagram' || !Array.isArray(doc.items)) {
                throw new Error('This file is not a Diagram Studio project.');
            }
            return doc;
        },

        readFile: function (file) {
            return new Promise(function (resolve, reject) {
                const reader = new FileReader();
                reader.onload = function () { try { resolve(AD.importer.parse(reader.result, { name: file.name.replace(/\.[^.]+$/, '') })); } catch (e) { reject(e); } };
                reader.onerror = function () { reject(new Error('The file could not be read.')); };
                reader.readAsText(file);
            });
        }
    };
})(window.AD);
