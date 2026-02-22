// inputNode.js — Refactored to use BaseNode abstraction

import { BaseNode } from './BaseNode';

const config = {
  title: 'Input',
  icon: '📥',
  color: 'text-indigo-400',
  handles: [
    { type: 'source', position: 'right', id: 'value', label: 'Value' },
  ],
  fields: [
    {
      type: 'text',
      key: 'inputName',
      label: 'Name',
      defaultValue: (id) => id.replace('customInput-', 'input_'),
      placeholder: 'Enter input name...',
    },
    {
      type: 'select',
      key: 'inputType',
      label: 'Type',
      defaultValue: 'Text',
      options: ['Text', 'File'],
    },
  ],
};

export const InputNode = (props) => <BaseNode config={config} {...props} />;
