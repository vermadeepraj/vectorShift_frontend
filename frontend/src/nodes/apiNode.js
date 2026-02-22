// apiNode.js — API call configuration node

import { BaseNode } from './BaseNode';

const config = {
    title: 'API',
    icon: '🌐',
    color: 'text-blue-400',
    handles: [
        { type: 'target', position: 'left', id: 'body', label: 'Body' },
        { type: 'source', position: 'right', id: 'response', label: 'Response' },
    ],
    fields: [
        {
            type: 'select',
            key: 'method',
            label: 'Method',
            defaultValue: 'GET',
            options: [
                { value: 'GET', label: 'GET' },
                { value: 'POST', label: 'POST' },
                { value: 'PUT', label: 'PUT' },
                { value: 'DELETE', label: 'DELETE' },
            ],
        },
        {
            type: 'text',
            key: 'url',
            label: 'URL',
            defaultValue: '',
            placeholder: 'https://api.example.com/endpoint',
        },
        {
            type: 'text',
            key: 'headers',
            label: 'Headers (JSON)',
            defaultValue: '',
            placeholder: '{"Authorization": "Bearer ..."}',
        },
    ],
};

export const APINode = (props) => <BaseNode config={config} {...props} />;
