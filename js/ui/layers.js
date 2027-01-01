/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* The Layers panel: every item of the page, top-most first, grouped. Click to select, Shift+click to add,
 * the arrow opens or closes a group, eye = hide, padlock = lock. */
(function (AD) {
    'use strict';

    const store = AD.store;
    const h = AD.h;
    const open = {};   // group name -> expanded
    let root;

    function label(it) {
        return it.name || AD.shapes[it.type].label + ' ' + it.id.split('-').pop();
    }

    function detail(it) {
        const p = it.props;
        const t = p.title || p.text || p.label || p.num || (p.lines && p.lines.join(' ')) || '';
        return String(t).split('\n')[0].slice(0, 28);
    }

    function row(it, indent) {
        const selected = store.selection.indexOf(it.id) >= 0;
        return h('div', {
            class: 'layer' + (selected ? ' on' : '') + (it.hidden ? ' off' : '') + (indent ? ' indent' : ''), 'data-layer': it.id,
            onclick: function (e) {
                if (e.target.closest('button')) { return; }
                store.select([it.id], e.shiftKey);
            }
        },
            h('button', { class: 'icon', title: it.hidden ? 'Show' : 'Hide', text: it.hidden ? 'o' : 'O', onclick: function () { store.update(it.id, { hidden: !it.hidden }); store.commit(); } }),
            h('button', { class: 'icon', title: it.locked ? 'Unlock' : 'Lock', text: it.locked ? 'L' : '-', onclick: function () { store.update(it.id, { locked: !it.locked }); store.commit(); } }),
            h('span', { class: 'layer-name', text: label(it) }),
            h('span', { class: 'layer-detail', text: detail(it) }));
    }

    function build() {
        root.innerHTML = '';
        const list = h('div', { class: 'layers' });
        const items = store.doc.items.slice().reverse();
        if (!items.length) { list.append(h('p', { class: 'muted', text: 'The page is empty.' })); }

        // Walk top to bottom, folding consecutive items of one group into one row
        let i = 0;
        while (i < items.length) {
            const it = items[i];
            if (!it.grp) { list.append(row(it, false)); i++; continue; }
            const members = [];
            while (i < items.length && items[i].grp === it.grp) { members.push(items[i]); i++; }
            const ids = members.map(function (m) { return m.id; });
            const all = ids.every(function (id) { return store.selection.indexOf(id) >= 0; });
            const expanded = !!open[it.grp];
            list.append(h('div', {
                class: 'layer lgroup' + (all ? ' on' : ''), 'data-group': it.grp,
                onclick: function (e) { if (!e.target.closest('button')) { store.select(ids, e.shiftKey); } }
            },
                h('button', { class: 'icon', title: expanded ? 'Close group' : 'Open group', text: expanded ? 'v' : '>', onclick: function () { open[it.grp] = !expanded; build(); } }),
                h('span', { class: 'layer-name', text: it.grp }),
                h('span', { class: 'layer-detail', text: members.length + ' items' })));
            if (expanded) { members.forEach(function (m) { list.append(row(m, true)); }); }
        }
        root.append(h('div', { class: 'buttons' },
            h('button', { text: 'Bring up', onclick: function () { store.order(store.selection, 'up'); } }),
            h('button', { text: 'Send down', onclick: function () { store.order(store.selection, 'down'); } }),
            h('button', { text: 'Group', onclick: function () { store.group(store.selection); } }),
            h('button', { text: 'Ungroup', onclick: function () { store.ungroup(store.selection); } })), list);
    }

    AD.layers = {
        init: function () {
            root = document.getElementById('tab-layers');
            ['change', 'selection', 'load'].forEach(function (evt) { store.on(evt, function () { if (!root.hidden) { build(); } }); });
            AD.layers.build = build;
        }
    };
})(window.AD);
