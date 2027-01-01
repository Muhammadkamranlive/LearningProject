/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* The palette: every ready-to-use element, grouped by kind of diagram. `tags` feed the search box. */
(function (AD) {
    'use strict';

    const P = function (key, group, label, type, tags, extra) {
        return Object.assign({ key: key, group: group, label: label, type: type, tags: tags || '' }, extra || {});
    };

    AD.presets = [
        // ---- Documentation (the look of the OWASP and authentication diagrams)
        P('header', 'Documentation', 'Page header', 'header', 'title banner top heading'),
        P('sectionbar', 'Documentation', 'Section heading', 'sectionbar', 'category group bar title'),
        P('stepcard-red', 'Documentation', 'Step card (attack)', 'stepcard', 'step attacker problem risk', { props: { tone: 'red', glyph: 'warning', kicker: 'ATTACKER' } }),
        P('stepcard-green', 'Documentation', 'Step card (safe)', 'stepcard', 'step protected fixed control', { props: { tone: 'green', glyph: 'shield', kicker: 'PROTECTED', highlight: true } }),
        P('stepcard-violet', 'Documentation', 'Step card (package)', 'stepcard', 'step package library', { props: { tone: 'violet', glyph: 'code', kicker: 'PACKAGE' } }),
        P('panel-red', 'Documentation', 'Panel: without', 'panel', 'before without problem column', { props: { tone: 'red', pill: 'WITHOUT THE PACKAGE', title: 'How the attack happens' } }),
        P('panel-green', 'Documentation', 'Panel: with', 'panel', 'after with fixed column', { props: { tone: 'green', pill: 'WITH THE PACKAGE', title: 'How it is stopped' } }),
        P('infocard', 'Documentation', 'Info card (bullets)', 'infocard', 'summary list what it does points'),
        P('kvcard', 'Documentation', 'Key / value card', 'kvcard', 'config switch wiring settings properties'),
        P('pkgcard', 'Documentation', 'Package card', 'pkgcard', 'overview package status'),
        P('circlearrow', 'Documentation', 'Circle arrow', 'circlearrow', 'transition between before after'),
        P('icontile', 'Documentation', 'Icon tile', 'icontile', 'icon glyph square symbol'),
        P('callout', 'Documentation', 'Callout', 'callout', 'note info tip hint'),
        P('codeblock', 'Documentation', 'Code block', 'codeblock', 'code source program snippet'),
        P('steps', 'Documentation', 'Numbered steps', 'steps', 'list numbered process how to'),
        P('keyvalue', 'Documentation', 'Key / value list', 'keyvalue', 'properties details table list'),
        P('legend', 'Documentation', 'Legend', 'legend', 'key colours meaning'),
        P('pill-green', 'Documentation', 'Status: prevented', 'pill', 'status pill badge tag', { props: { text: 'PREVENTED', fill: '#16A34A' } }),
        P('pill-violet', 'Documentation', 'Status: reduced', 'pill', 'status pill badge tag', { props: { text: 'REDUCED', fill: '#7C3AED' } }),
        P('pill-blue', 'Documentation', 'Status: platform', 'pill', 'status pill badge tag', { props: { text: 'PLATFORM', fill: '#2563EB' } }),
        P('pill-slate', 'Documentation', 'Status: process', 'pill', 'status pill badge tag', { props: { text: 'PROCESS', fill: '#64748B' } }),
        P('divider', 'Documentation', 'Divider line', 'divider', 'separator rule line'),

        // ---- Architecture
        P('card-teal', 'Architecture', 'Card (teal)', 'card', 'component box service class', { props: { accent: '#0891B2' } }),
        P('card-blue', 'Architecture', 'Card (blue)', 'card', 'component box client ui', { props: { accent: '#2563EB' } }),
        P('card-violet', 'Architecture', 'Card (violet)', 'card', 'component box package security', { props: { accent: '#7C3AED' } }),
        P('card-amber', 'Architecture', 'Card (amber)', 'card', 'component box secret config', { props: { accent: '#D97706' } }),
        P('card-green', 'Architecture', 'Card (green)', 'card', 'component box store data', { props: { accent: '#16A34A' } }),
        P('actor', 'Architecture', 'Person / actor', 'actor', 'user person employee customer human stick'),
        P('server', 'Architecture', 'Server / host', 'server', 'machine host iis computer'),
        P('browser', 'Architecture', 'Browser window', 'browser', 'web page ui client'),
        P('mobile', 'Architecture', 'Mobile device', 'mobile', 'phone app wallet'),
        P('cloud', 'Architecture', 'Cloud / internet', 'cloud', 'internet network azure external'),
        P('queue', 'Architecture', 'Queue / message bus', 'queue', 'rabbitmq messaging broker bus'),
        P('firewall', 'Architecture', 'Firewall', 'firewall', 'network security gateway wall'),
        P('lock', 'Architecture', 'Lock', 'lock', 'security protected encrypt secret'),
        P('shield', 'Architecture', 'Shield', 'shield', 'security protect defence'),
        P('key', 'Architecture', 'Key / secret', 'key', 'secret password token credential'),
        P('package', 'Architecture', 'Package / folder', 'package', 'namespace project folder group uml'),
        P('component', 'Architecture', 'Component', 'component', 'uml module service'),
        P('interface', 'Architecture', 'Interface (lollipop)', 'interface', 'uml contract api'),
        P('classbox', 'Architecture', 'UML class', 'classbox', 'uml class entity model object'),
        P('note', 'Architecture', 'Sticky note', 'note', 'comment remark memo'),

        // ---- Flowchart
        P('terminator', 'Flowchart', 'Start / End', 'terminator', 'start end begin stop terminal'),
        P('process-box', 'Flowchart', 'Process step', 'process-box', 'step action task box'),
        P('decision', 'Flowchart', 'Decision', 'decision', 'if condition branch yes no diamond'),
        P('io', 'Flowchart', 'Input / Output', 'io', 'input output data parallelogram'),
        P('predefined', 'Flowchart', 'Sub-process', 'predefined', 'subroutine call function'),
        P('document', 'Flowchart', 'Document', 'document', 'file report paper'),
        P('database', 'Flowchart', 'Database', 'database', 'db sql store cylinder data'),
        P('connector', 'Flowchart', 'Connector', 'connector', 'jump link circle'),
        P('hexagon', 'Flowchart', 'Preparation', 'hexagon', 'prepare setup hexagon'),
        P('ellipse', 'Flowchart', 'Ellipse', 'ellipse', 'oval circle'),
        P('triangle', 'Flowchart', 'Triangle', 'triangle', 'warning shape'),

        // ---- Data flow (DFD)
        P('entity', 'Data flow (DFD)', 'External entity', 'entity', 'dfd actor source sink'),
        P('process', 'Data flow (DFD)', 'Process', 'process', 'dfd circle numbered'),
        P('store', 'Data flow (DFD)', 'Data store', 'store', 'dfd database storage'),
        P('zone', 'Data flow (DFD)', 'Trust zone', 'zone', 'boundary trusted untrusted area'),

        // ---- Sequence
        P('participant', 'Sequence', 'Participant + lifeline', 'participant', 'actor lifeline swimlane'),
        P('message', 'Sequence', 'Message', 'flow', 'call request arrow', { length: 240, props: { label: 'message', badge: '1', color: '#2563EB' } }),
        P('answer', 'Sequence', 'Answer (dashed)', 'flow', 'response return reply', { length: 240, props: { label: 'answer', dash: '7 5', color: '#64748B' } }),
        P('frame', 'Sequence', 'Frame (alt / opt)', 'frame', 'alternative condition loop box'),
        P('band', 'Sequence', 'Band', 'band', 'section phase group'),

        // ---- Arrows
        P('arrow', 'Arrows', 'Arrow', 'flow', 'connector flow line', { length: 200 }),
        P('arrow-dash', 'Arrows', 'Dashed arrow', 'flow', 'connector optional', { length: 200, props: { dash: '7 5', color: '#0891B2' } }),
        P('arrow-both', 'Arrows', 'Two-way arrow', 'flow', 'connector bidirectional', { length: 200, props: { heads: 'both' } }),
        P('arrow-elbow', 'Arrows', 'Right-angle arrow', 'flow', 'connector elbow orthogonal', { length: 200, props: { route: 'elbow' } }),
        P('line', 'Arrows', 'Line', 'flow', 'plain connector', { length: 200, props: { heads: 'none' } }),

        // ---- UI kit
        P('ui-button', 'UI elements', 'Button', 'ui-button', 'ui wireframe click submit'),
        P('ui-button-outline', 'UI elements', 'Button (outline)', 'ui-button', 'ui wireframe secondary', { props: { fill: '#FFFFFF', color: '#0891B2', stroke: '#0891B2' } }),
        P('ui-input', 'UI elements', 'Text input', 'ui-input', 'ui wireframe field form textbox'),
        P('ui-dropdown', 'UI elements', 'Dropdown', 'ui-dropdown', 'ui wireframe select combo'),
        P('ui-checkbox', 'UI elements', 'Checkbox', 'ui-checkbox', 'ui wireframe tick option'),
        P('ui-radio', 'UI elements', 'Radio button', 'ui-radio', 'ui wireframe choice option'),
        P('ui-toggle', 'UI elements', 'Toggle switch', 'ui-toggle', 'ui wireframe on off switch'),
        P('ui-tabs', 'UI elements', 'Tab bar', 'ui-tabs', 'ui wireframe navigation tabs'),
        P('ui-table', 'UI elements', 'Table', 'ui-table', 'ui wireframe grid rows columns'),
        P('ui-avatar', 'UI elements', 'Avatar', 'ui-avatar', 'ui wireframe user initials profile'),
        P('ui-progress', 'UI elements', 'Progress bar', 'ui-progress', 'ui wireframe percent loading'),
        P('ui-alert', 'UI elements', 'Alert banner', 'ui-alert', 'ui wireframe warning message'),

        // ---- Basic
        P('rect', 'Basic', 'Rectangle', 'rect', 'box square rounded'),
        P('text', 'Basic', 'Text', 'text', 'label words paragraph'),
        P('text-title', 'Basic', 'Title text', 'text', 'heading large', { props: { text: 'Title', size: 36, weight: 700 } }),
        P('text-caption', 'Basic', 'Section label', 'text', 'caps heading small', { props: { text: 'SECTION', size: 13, weight: 700, color: '#0891B2', spacing: 1.2 } }),
        P('text-code', 'Basic', 'Code text', 'text', 'mono code path file', { props: { text: 'path/to/File.cs', size: 12, mono: true, color: '#64748B' } }),
        P('chip', 'Basic', 'Label', 'chip', 'tag caption arrow label'),
        P('badge', 'Basic', 'Number badge', 'badge', 'step number circle')
    ];

    AD.presetByKey = function (key) {
        return AD.presets.find(function (p) { return p.key === key; });
    };

    // Filter by a search text: every word must appear in the label, group or tags
    AD.searchPresets = function (query) {
        const words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
        if (!words.length) { return AD.presets; }
        return AD.presets.filter(function (p) {
            const hay = (p.label + ' ' + p.group + ' ' + p.tags + ' ' + p.type).toLowerCase();
            return words.every(function (w) { return hay.indexOf(w) >= 0; });
        });
    };

    // Put a preset on the page; (x, y) is where its centre goes (its middle for arrows)
    AD.addPreset = function (p, x, y) {
        const def = AD.shapes[p.type];
        const props = AD.clone(p.props || {});
        const d = AD.store.doc;
        const g = d.snap ? d.grid : 0;
        if (p.type === 'flow') {
            const sx = AD.snap(x - (p.length || 200) / 2, g), sy = AD.snap(y, g);
            props.a = { x: sx, y: sy };
            props.b = { x: sx + (p.length || 200), y: sy };
            return AD.store.add('flow', 0, 0, { props: props });
        }
        if (p.type === 'header') {
            return AD.store.add('header', 0, 0, { w: d.width, h: 150, props: props });
        }
        const w = p.w || def.size.w, h = p.h || def.size.h;
        return AD.store.add(p.type, x - w / 2, y - h / 2, { w: w, h: h, props: props });
    };
})(window.AD);
