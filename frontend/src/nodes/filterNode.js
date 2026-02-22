// filterNode.js — Data filtering/transformation node

import { BaseNode } from './BaseNode';

const config = {
    title: 'Filter',
    icon: '🔍',
    color: 'text-amber-400',
    handles: [
        { type: 'target', position: 'left', id: 'input', label: 'Input' },
        { type: 'source', position: 'right', id: 'output', label: 'Output' },
    ],
    fields: [
        {
            type: 'text',
            key: 'field',
            label: 'Field Name',
            defaultValue: '',
            placeholder: 'e.g., status',
        },
        {
            type: 'select',
            key: 'operator',
            label: 'Operator',
            defaultValue: 'equals',
            options: [
                { value: 'equals', label: 'Equals' },
                { value: 'not_equals', label: 'Not Equals' },
                { value: 'contains', label: 'Contains' },
                { value: 'greater_than', label: 'Greater Than' },
                { value: 'less_than', label: 'Less Than' },
            ],
        },
        {
            type: 'text',
            key: 'value',
            label: 'Value',
            defaultValue: '',
            placeholder: 'Filter value...',
        },
    ],
};

export const FilterNode = (props) => <BaseNode config={config} {...props} />;
