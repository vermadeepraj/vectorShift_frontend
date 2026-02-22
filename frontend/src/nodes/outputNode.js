// outputNode.js — Refactored to use BaseNode abstraction

import { BaseNode } from './BaseNode';

const config = {
  title: 'Output',
  icon: '📤',
  color: 'text-teal-400',
  handles: [
    { type: 'target', position: 'left', id: 'value', label: 'Value' },
  ],
  fields: [
    {
      type: 'text',
      key: 'outputName',
      label: 'Name',
      defaultValue: (id) => id.replace('customOutput-', 'output_'),
      placeholder: 'Enter output name...',
    },
    {
      type: 'select',
      key: 'outputType',
      label: 'Type',
      defaultValue: 'Text',
      options: ['Text', 'Image'],
    },
  ],
};

export const OutputNode = (props) => <BaseNode config={config} {...props} />;
