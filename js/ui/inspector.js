/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* The Properties panel: edits the selected shape (its text, colours and size) or the page when nothing is selected. */
(function (AD) {
    'use strict';

    const store = AD.store;
    const h = AD.h;
    let root;

    // ---------------------------------------------------------------- field builders
    function row(label, control) {
        return h('label', { class: 'field' }, h('span', { class: 'field-label', text: label }), control);
    }

    function colorControl(value, onChange, allowNone) {
        const native = h('input', { type: 'color', value: /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000' });
        native.addEventListener('input', function () { onChange(native.value.toUpperCase()); });
        const swatches = AD.SWATCHES.map(function (c) {
            return h('button', {
                type: 'button', class: 'swatch' + (String(value).toUpperCase() === c ? ' on' : ''), style: 'background:' + c, title: c,
                onclick: function () { native.value = c; onChange(c); }
            });
        });
        if (allowNone) {
            swatches.unshift(h('button', {
                type: 'button', class: 'swatch none' + (value === 'none' ? ' on' : ''), title: 'None (transparent)', text: '/',
                onclick: function () { onChange('none'); }
            }));
        }
        return h('div', { class: 'colors' }, h('div', { class: 'swatches' }, swatches), native);
    }

    function control(field, value, onChange) {
        switch (field.kind) {
            case 'textarea': {
                const el = h('textarea', { rows: 3, value: value });
                el.addEventListener('input', function () { onChange(el.value); });
                return el;
            }
            case 'number': {
                const el = h('input', { type: 'number', value: value, min: field.min, max: field.max, step: field.step || 1 });
                el.addEventListener('input', function () { if (el.value !== '') { onChange(Number(el.value)); } });
                return el;
            }
            case 'range': {
                const el = h('input', { type: 'range', value: value, min: field.min, max: field.max, step: field.step || 1 });
                el.addEventListener('input', function () { onChange(Number(el.value)); });
                return el;
            }
            case 'select': {
                const el = h('select', {}, field.options.map(function (o) { return h('option', { value: o[0], text: o[1], selected: String(o[0]) === String(value) }); }));
                el.addEventListener('change', function () { onChange(el.value); });
                return el;
            }
            case 'check': {
                const el = h('input', { type: 'checkbox', checked: !!value });
                el.addEventListener('change', function () { onChange(el.checked); });
                return el;
            }
            case 'color': return colorControl(value, onChange, field.allowNone);
            default: {
                const el = h('input', { type: 'text', value: value });
                el.addEventListener('input', function () { onChange(el.value); });
                return el;
            }
        }
    }

    function section(title, children) {
        return h('section', { class: 'section' }, h('h3', { text: title }), children);
    }

    function numberInput(label, value, onChange, attrs) {
        const el = h('input', Object.assign({ type: 'number', value: value, step: 1 }, attrs || {}));
        el.addEventListener('input', function () { if (el.value !== '') { onChange(Number(el.value)); } });
        return row(label, el);
    }

    // ---------------------------------------------------------------- panels
    function docPanel() {
        const d = store.doc;
        const set = function (k, v) { d[k] = v; store.emit('change'); store.commitSoon(); };
        return h('div', {},
            section('Page', [
                row('Title', control({ kind: 'text' }, d.title, function (v) { set('title', v); })),
                h('div', { class: 'two' },
                    numberInput('Width', d.width, function (v) { set('width', AD.clamp(v, 100, 20000)); }, { min: 100, max: 20000 }),
                    numberInput('Height', d.height, function (v) { set('height', AD.clamp(v, 100, 20000)); }, { min: 100, max: 20000 })),
                row('Background', colorControl(d.background, function (v) { set('background', v); })),
                numberInput('Grid size', d.grid, function (v) { set('grid', AD.clamp(v, 4, 200)); }, { min: 4, max: 200 }),
                h('button', { class: 'wide', onclick: function () { store.fitPageToContent(60); }, text: 'Fit page to content' })
            ]),
            h('p', { class: 'muted', text: 'Select a shape to edit it. Click a shape in the left panel to add it.' })
        );
    }

    function multiPanel(sel) {
        return h('div', {}, section(sel.length + ' shapes selected', [
            h('p', { class: 'muted', text: 'Use the Arrange buttons in the top bar to align, distribute, reorder or connect them. Shift+click adds or removes a shape.' }),
            h('div', { class: 'buttons' },
                h('button', { onclick: function () { store.duplicate(store.selection); }, text: 'Duplicate' }),
                h('button', { class: 'danger', onclick: function () { store.remove(store.selection); }, text: 'Delete' }))
        ]));
    }

    function itemPanel(it) {
        const def = AD.shapes[it.type];
        const setProp = function (key, value) {
            const patch = {}; patch[key] = value;
            store.update(it.id, { props: patch });
            store.commitSoon();
        };

        const layer = section(def.label, [
            row('Layer name', control({ kind: 'text' }, it.name, function (v) { store.update(it.id, { name: v }); store.commitSoon(); })),
            h('div', { class: 'checks' },
                row('Locked', control({ kind: 'check' }, it.locked, function (v) { store.update(it.id, { locked: v }); store.commitSoon(); })),
                row('Hidden', control({ kind: 'check' }, it.hidden, function (v) { store.update(it.id, { hidden: v }); store.commitSoon(); })))
        ]);

        const panel = h('div', {}, layer);

        if (it.type !== 'flow') {
            const geo = [
                h('div', { class: 'two' },
                    numberInput('X', AD.round(it.x), function (v) { store.update(it.id, { x: v }); store.commitSoon(); }, { 'data-geo': 'x' }),
                    numberInput('Y', AD.round(it.y), function (v) { store.update(it.id, { y: v }); store.commitSoon(); }, { 'data-geo': 'y' }))
            ];
            if (def.resizable) {
                geo.push(h('div', { class: 'two' },
                    numberInput('Width', AD.round(it.w), function (v) { store.update(it.id, { w: Math.max(v, def.minW || 24) }); store.commitSoon(); }, { 'data-geo': 'w' }),
                    numberInput('Height', AD.round(it.h), function (v) { store.update(it.id, { h: Math.max(v, def.minH || 24) }); store.commitSoon(); }, { 'data-geo': 'h' })));
            }
            panel.append(section('Position and size', geo));
        }

        const fields = (def.fieldsFor ? def.fieldsFor(it) : def.fields).map(function (f) {
            const value = f.get ? f.get(it) : it.props[f.key];
            return row(f.label, control(f, value, function (v) {
                if (f.set) { store.update(it.id, { props: f.set(it, v) }); store.commitSoon(); } else { setProp(f.key, v); }
            }));
        });
        panel.append(section('Content and style', fields));

        if (it.type === 'flow') { panel.append(flowSection(it)); }

        panel.append(h('div', { class: 'buttons' },
            h('button', { onclick: function () { store.duplicate([it.id]); }, text: 'Duplicate' }),
            h('button', { class: 'danger', onclick: function () { store.remove([it.id]); }, text: 'Delete' })));
        return panel;
    }

    function flowSection(it) {
        const detach = function (k) {
            const pts = AD.flow.points(it, store.doc);
            const p = k === 'a' ? pts[0] : pts[pts.length - 1];
            store.update(it.id, { props: (function () { const o = {}; o[k] = { x: AD.round(p.x), y: AD.round(p.y) }; return o; })() });
            store.commit();
            build();
        };
        const sideSelect = function (k) {
            const end = it.props[k];
            if (!end.id) { return h('span', { class: 'muted', text: 'free end (drag it onto a shape to attach)' }); }
            const el = h('select', {}, [['auto', 'Automatic side'], ['top', 'Top'], ['right', 'Right'], ['bottom', 'Bottom'], ['left', 'Left']].map(function (o) {
                return h('option', { value: o[0], text: o[1], selected: (end.side || 'auto') === o[0] });
            }));
            el.addEventListener('change', function () {
                const o = {}; o[k] = { id: end.id, side: el.value };
                store.update(it.id, { props: o }); store.commit();
            });
            return h('div', { class: 'inline' }, el, h('button', { onclick: function () { detach(k); }, text: 'Detach' }));
        };
        return section('Connections', [
            row('Start', sideSelect('a')),
            row('End', sideSelect('b')),
            h('button', {
                class: 'wide', text: 'Remove bends',
                onclick: function () { store.update(it.id, { props: { pts: [] } }); store.commit(); }
            })
        ]);
    }

    // ---------------------------------------------------------------- lifecycle
    function build() {
        if (!root || !store.doc) { return; }
        root.innerHTML = '';
        const sel = store.selected();
        if (!sel.length) { root.append(docPanel()); }
        else if (sel.length > 1) { root.append(multiPanel(sel)); }
        else { root.append(itemPanel(sel[0])); }
    }

    // While dragging, keep the position boxes in step without rebuilding the panel (that would steal the keyboard focus)
    function refreshGeometry() {
        const sel = store.selected();
        if (sel.length !== 1) { return; }
        const it = sel[0];
        root.querySelectorAll('[data-geo]').forEach(function (el) {
            if (document.activeElement !== el) { el.value = AD.round(it[el.getAttribute('data-geo')]); }
        });
    }

    AD.inspector = {
        rebuild: build,

        init: function () {
            root = document.getElementById('tab-props');
            store.on('selection', build);
            store.on('load', build);
            store.on('change', refreshGeometry);
            build();
        },

        focusFirst: function () {
            const el = root.querySelector('textarea, input[type=text]');
            if (el) { el.focus(); el.select(); }
        }
    };
})(window.AD);
