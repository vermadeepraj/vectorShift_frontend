// conditionalNode.js — If/else branching node

import { BaseNode } from './BaseNode';

const config = {
    title: 'Conditional',
    icon: '🔀',
    color: 'text-amber-400',
    handles: [
        { type: 'target', position: 'left', id: 'input', label: 'Input' },
        { type: 'source', position: 'right', id: 'true', label: 'True' },
        { type: 'source', position: 'right', id: 'false', label: 'False' },
    ],
    fields: [
        {
            type: 'text',
            key: 'condition',
            label: 'Condition',
            defaultValue: '',
            placeholder: 'e.g., value > 10',
        },
        {
            type: 'select',
            key: 'comparator',
            label: 'Comparator',
            defaultValue: 'equals',
            options: [
                { value: 'equals', label: '== Equals' },
                { value: 'not_equals', label: '!= Not Equals' },
                { value: 'greater', label: '> Greater Than' },
                { value: 'less', label: '< Less Than' },
                { value: 'contains', label: 'Contains' },
                { value: 'regex', label: 'Regex Match' },
            ],
        },
        {
            type: 'text',
            key: 'compareValue',
            label: 'Compare Value',
            defaultValue: '',
            placeholder: 'Value to compare against...',
        },
    ],
};

export const ConditionalNode = (props) => <BaseNode config={config} {...props} />;
