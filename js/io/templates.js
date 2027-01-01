/* AutoSoft Diagram Studio - (c) 2027 Muhammad Kamran. All rights reserved. Proprietary software: use only with the author's written permission. */
/* Starter diagrams for the New button. A template is a compact description; store.fromSpec turns it into a document. */
(function (AD) {
    'use strict';

    const C = AD.COLOR;

    AD.templates = [
        {
            key: 'blank', label: 'Blank page',
            spec: function () { return { title: 'Untitled diagram', width: 1600, height: 1000, items: [] }; }
        },
        {
            key: 'architecture', label: 'Architecture / code flow',
            spec: function () {
                return {
                    title: 'Code flow', width: 1600, height: 760,
                    items: [
                        { type: 'header', x: 0, y: 0, w: 1600, h: 150, props: { title: 'Code flow', sub: 'Who calls whom', note: 'Edit the text on the right. Drag the arrow ends onto the cards.', pill: 'ARCHITECTURE', kind: 'CODE FLOW' } },
                        { ref: 'a', type: 'card', x: 60, y: 220, w: 380, h: 110, props: { title: 'Caller', sub: 'Client/Service/...', body: 'Sends the request', accent: C.blue } },
                        { ref: 'b', type: 'card', x: 620, y: 220, w: 380, h: 110, props: { title: 'Controller', sub: 'Server/API/...', body: 'Maps HTTP to the service', accent: C.teal } },
                        { ref: 'c', type: 'card', x: 1160, y: 220, w: 380, h: 110, props: { title: 'Service', sub: 'Services/...', body: 'Does the work', accent: C.violet } },
                        { ref: 'd', type: 'card', x: 1160, y: 420, w: 380, h: 110, props: { title: 'Store', sub: 'database / cache', body: 'Keeps the data', accent: C.amber } },
                        { type: 'flow', from: 'a', to: 'b', props: { label: 'POST', badge: '1' } },
                        { type: 'flow', from: 'b', to: 'c', props: { badge: '2' } },
                        { type: 'flow', from: 'c', to: 'd', props: { heads: 'both', color: C.amber, badge: '3' } }
                    ]
                };
            }
        },
        {
            key: 'sequence', label: 'Sequence diagram',
            spec: function () {
                return {
                    title: 'Sequence', width: 1200, height: 860,
                    items: [
                        { type: 'header', x: 0, y: 0, w: 1200, h: 150, props: { title: 'Sequence', sub: 'Calls in order', note: 'Solid arrows are calls, dashed arrows are answers.', pill: 'SEQUENCE', kind: 'SEQUENCE' } },
                        { type: 'participant', x: 100, y: 200, props: { title: 'Client', sub: 'web UI host', accent: C.blue, life: 560 } },
                        { type: 'participant', x: 500, y: 200, props: { title: 'API', sub: 'Token API', accent: C.teal, life: 560 } },
                        { type: 'participant', x: 900, y: 200, props: { title: 'Store', sub: 'Redis', accent: C.green, life: 560 } },
                        { type: 'flow', props: { a: { x: 200, y: 340 }, b: { x: 600, y: 340 }, label: 'POST /login', badge: '1', color: C.blue } },
                        { type: 'flow', props: { a: { x: 600, y: 420 }, b: { x: 1000, y: 420 }, label: 'store token hash', badge: '2', color: C.teal } },
                        { type: 'flow', props: { a: { x: 1000, y: 500 }, b: { x: 600, y: 500 }, label: 'stored', dash: '7 5', color: C.slate } },
                        { type: 'flow', props: { a: { x: 600, y: 580 }, b: { x: 200, y: 580 }, label: '200 tokens', dash: '7 5', color: C.green } }
                    ]
                };
            }
        },
        {
            key: 'dfd', label: 'Data flow diagram (DFD)',
            spec: function () {
                return {
                    title: 'Data flow', width: 1400, height: 760,
                    items: [
                        { type: 'header', x: 0, y: 0, w: 1400, h: 150, props: { title: 'Data flow', sub: 'Level 1', note: 'External entities, processes and data stores.', pill: 'DATA FLOW', kind: 'DFD' } },
                        { type: 'zone', x: 40, y: 200, w: 320, h: 460, props: { label: 'CLIENT SIDE  -  UNTRUSTED', color: C.slate } },
                        { type: 'zone', x: 400, y: 200, w: 960, h: 460, props: { label: 'SERVICE  -  TRUSTED', color: C.teal } },
                        { ref: 'e1', type: 'entity', x: 70, y: 400, w: 260, h: 80, props: { code: 'E1', title: 'User', sub: 'browser' } },
                        { ref: 'p1', type: 'process', x: 500, y: 378, props: { num: '1.0', title: 'Verify\nrequest' } },
                        { ref: 'p2', type: 'process', x: 800, y: 378, props: { num: '2.0', title: 'Issue\ntoken' } },
                        { ref: 'd1', type: 'store', x: 1070, y: 400, w: 260, h: 56, props: { code: 'D1', title: 'Token store', sub: 'hashes only' } },
                        { type: 'flow', from: 'e1', to: 'p1', props: { label: 'credentials' } },
                        { type: 'flow', from: 'p1', to: 'p2', props: { label: 'verified' } },
                        { type: 'flow', from: 'p2', to: 'd1', props: { label: 'hash', heads: 'both' } }
                    ]
                };
            }
        }
    ];

    AD.templateByKey = function (key) {
        return AD.templates.find(function (t) { return t.key === key; });
    };
})(window.AD);
