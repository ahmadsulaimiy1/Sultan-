/**
 * Does the assistant pick the right AI company, build a request each
 * one accepts, and read each one's answer back as plain text?
 *
 *     node scripts/test-assistant-provider.mjs
 *
 * No network and no installed packages: functions/_lib/assistant-provider.js
 * is pure, and the one test that exercises a "network" call stubs fetch.
 */
import {
  OPENAI_DEFAULT_MODEL,
  callProvider,
  chooseProvider,
  engineDescription,
  openAIRequestBody,
  readStreamEvent,
  readWholeAnswer,
  toOpenAIInput,
} from '../functions/_lib/assistant-provider.js';
import { buildSystemPrompt } from '../functions/_lib/assistant.js';

let failures = 0;
const check = (name, ok, detail = '') => {
  if (ok) { console.log(`  ok    ${name}`); return; }
  failures++;
  console.log(`  FAIL  ${name}${detail ? ' — ' + detail : ''}`);
};

console.log('choosing the provider');
check('no keys: nobody answers', chooseProvider({}) === null);
check('OpenAI key alone: OpenAI', chooseProvider({ OPENAI_API_KEY: 'k' }) === 'openai');
check('Anthropic key alone: Anthropic', chooseProvider({ ANTHROPIC_API_KEY: 'k' }) === 'anthropic');
check('both keys: OpenAI', chooseProvider({ OPENAI_API_KEY: 'k', ANTHROPIC_API_KEY: 'k' }) === 'openai');
check('both keys, forced anthropic', chooseProvider({ OPENAI_API_KEY: 'k', ANTHROPIC_API_KEY: 'k', ASSISTANT_PROVIDER: 'Anthropic' }) === 'anthropic');
check('forced openai without its key: nobody', chooseProvider({ ANTHROPIC_API_KEY: 'k', ASSISTANT_PROVIDER: 'openai' }) === null);

console.log('the assistant says truthfully what it runs on');
const promptOpenAI = buildSystemPrompt('en', null, null, [], undefined, engineDescription('openai'));
check('OpenAI prompt names OpenAI', promptOpenAI.includes('You run on a GPT model by OpenAI'));
check('OpenAI prompt does not claim Claude', !promptOpenAI.includes('You run on Claude'));
check('default prompt still names Claude', buildSystemPrompt('en', null, null, []).includes('You run on Claude, an AI model by Anthropic'));

console.log('turning the conversation into OpenAI input');
const messages = [
  { role: 'user', content: 'What are the JSS 1 fees?' },
  { role: 'assistant', content: [{ type: 'text', text: 'First term is ' }, { type: 'text', text: '340,000 naira.' }] },
  { role: 'user', content: [
    { type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AAAA' } },
    { type: 'text', text: 'Is this the right form?' },
  ] },
];
const input = toOpenAIInput(messages);
check('plain text kept', input[0].role === 'user' && input[0].content === 'What are the JSS 1 fees?');
check('assistant blocks joined to a string', input[1].role === 'assistant' && input[1].content === 'First term is \n340,000 naira.');
check('image becomes a data URL input_image', input[2].content[0].type === 'input_image' && input[2].content[0].image_url === 'data:image/png;base64,AAAA');
check('text becomes input_text', input[2].content[1].type === 'input_text' && input[2].content[1].text === 'Is this the right form?');

console.log('the OpenAI request body');
const body = openAIRequestBody({ OPENAI_API_KEY: 'k' }, { system: 'SYS', messages, maxTokens: 1536, stream: true });
check('default model', body.model === OPENAI_DEFAULT_MODEL, body.model);
check('system prompt goes in instructions', body.instructions === 'SYS');
check('not stored at OpenAI', body.store === false);
check('streams', body.stream === true);
check('no hidden reasoning by default', body.reasoning && body.reasoning.effort === 'none');
check('reply ceiling unchanged with no reasoning', body.max_output_tokens === 1536);
const overridden = openAIRequestBody({ OPENAI_MODEL: 'gpt-6.2-sol' }, { system: 'S', messages, maxTokens: 400, stream: false });
check('model override sends no effort unless asked', overridden.model === 'gpt-6.2-sol' && !('reasoning' in overridden));
const reasoning = openAIRequestBody({ OPENAI_MODEL: 'gpt-6.2-sol', OPENAI_REASONING_EFFORT: 'low' }, { system: 'S', messages, maxTokens: 400, stream: false });
check('effort sent when set, with room for thinking', reasoning.reasoning.effort === 'low' && reasoning.max_output_tokens > 400);

console.log('reading answers back');
check('OpenAI text delta', readStreamEvent('openai', { type: 'response.output_text.delta', delta: 'Salaam' }).text === 'Salaam');
check('OpenAI other events ignored', readStreamEvent('openai', { type: 'response.created' }) === null);
check('OpenAI failure reported', readStreamEvent('openai', { type: 'response.failed', response: { error: { message: 'boom' } } }).error === 'boom');
check('OpenAI error event reported', readStreamEvent('openai', { type: 'error', message: 'bad' }).error === 'bad');
check('Anthropic text delta', readStreamEvent('anthropic', { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Hi' } }).text === 'Hi');
check('OpenAI whole answer from output items', readWholeAnswer('openai', {
  output: [
    { type: 'reasoning', summary: [] },
    { type: 'message', content: [{ type: 'output_text', text: ' Welcome to ' }, { type: 'output_text', text: 'the school. ' }] },
  ],
}) === 'Welcome to the school.');
check('Anthropic whole answer', readWholeAnswer('anthropic', { content: [{ type: 'text', text: ' Hello ' }] }) === 'Hello');

console.log('the call itself');
const realFetch = globalThis.fetch;
let seen = null;
globalThis.fetch = async (url, init) => { seen = { url, init }; return new Response('{}'); };
try {
  await callProvider('openai', { OPENAI_API_KEY: 'sk-test' }, { system: 'S', messages, maxTokens: 100, stream: false });
  check('goes to the Responses API', seen.url === 'https://api.openai.com/v1/responses');
  check('key sent as a bearer header only', seen.init.headers.authorization === 'Bearer sk-test' && !seen.init.body.includes('sk-test'));
  await callProvider('anthropic', { ANTHROPIC_API_KEY: 'ak' }, { system: 'S', messages, maxTokens: 100, stream: false, anthropicModel: 'm' });
  check('Anthropic path unchanged', seen.url === 'https://api.anthropic.com/v1/messages' && seen.init.headers['x-api-key'] === 'ak' && JSON.parse(seen.init.body).model === 'm');
} finally {
  globalThis.fetch = realFetch;
}

if (failures) {
  console.log(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log('\nall checks passed');
