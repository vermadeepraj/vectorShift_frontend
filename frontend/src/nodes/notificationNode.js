// notificationNode.js — Send notifications node

import { BaseNode } from './BaseNode';

const config = {
    title: 'Notification',
    icon: '🔔',
    color: 'text-pink-400',
    handles: [
        { type: 'target', position: 'left', id: 'message', label: 'Message' },
    ],
    fields: [
        {
            type: 'select',
            key: 'channel',
            label: 'Channel',
            defaultValue: 'Email',
            options: ['Email', 'Slack', 'SMS', 'Webhook'],
        },
        {
            type: 'text',
            key: 'recipient',
            label: 'Recipient',
            defaultValue: '',
            placeholder: 'user@example.com',
        },
        {
            type: 'text',
            key: 'subject',
            label: 'Subject',
            defaultValue: '',
            placeholder: 'Notification subject...',
        },
    ],
};

export const NotificationNode = (props) => <BaseNode config={config} {...props} />;
