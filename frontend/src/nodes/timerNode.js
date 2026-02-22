// timerNode.js — Delay/scheduling node

import { BaseNode } from './BaseNode';

const config = {
    title: 'Timer',
    icon: '⏱️',
    color: 'text-emerald-400',
    handles: [
        { type: 'target', position: 'left', id: 'trigger', label: 'Trigger' },
        { type: 'source', position: 'right', id: 'output', label: 'Output' },
    ],
    fields: [
        {
            type: 'number',
            key: 'delay',
            label: 'Delay',
            defaultValue: '1000',
            min: 0,
            step: 100,
        },
        {
            type: 'select',
            key: 'unit',
            label: 'Unit',
            defaultValue: 'ms',
            options: [
                { value: 'ms', label: 'Milliseconds' },
                { value: 's', label: 'Seconds' },
                { value: 'min', label: 'Minutes' },
            ],
        },
        {
            type: 'select',
            key: 'repeat',
            label: 'Repeat',
            defaultValue: 'once',
            options: [
                { value: 'once', label: 'Once' },
                { value: 'loop', label: 'Loop' },
            ],
        },
    ],
};

export const TimerNode = (props) => <BaseNode config={config} {...props} />;
