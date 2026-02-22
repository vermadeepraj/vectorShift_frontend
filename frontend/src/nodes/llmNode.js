// llmNode.js — Refactored to use BaseNode abstraction

import { BaseNode } from './BaseNode';

const config = {
  title: 'LLM',
  icon: '🤖',
  color: 'text-purple-400',
  handles: [
    { type: 'target', position: 'left', id: 'system', label: 'System' },
    { type: 'target', position: 'left', id: 'prompt', label: 'Prompt' },
    { type: 'source', position: 'right', id: 'response', label: 'Response' },
  ],
  fields: [
    {
      type: 'display',
      key: 'info',
      content: 'This is a Large Language Model node. Connect a system prompt and user prompt to generate a response.',
    },
  ],
};

export const LLMNode = (props) => <BaseNode config={config} {...props} />;
