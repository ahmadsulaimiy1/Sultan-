// WHICH AI ANSWERS — Anthropic or OpenAI, chosen by the keys that are set.
//
// The assistant began on Anthropic only. The school also holds an OpenAI
// account (the one StromeX Technologies uses), so either key now switches
// live answers on. Everything that makes the assistant this school's
// assistant stays in functions/_lib/assistant.js — the fact sheet, the
// honesty rules, the escalation marker, the retrieval. This file only
// knows how to talk to each company's API and how to read its answer
// back as plain text, so the two channels (website, WhatsApp) never have
// to know which company is on the other end.
//
// CHOOSING
//
//   ASSISTANT_PROVIDER = 'openai' | 'anthropic'   optional, forces one
//   otherwise: OpenAI if OPENAI_API_KEY is set, else Anthropic if
//   ANTHROPIC_API_KEY is set, else nobody (the page answers common
//   questions itself, exactly as before).
//
// THE KEY NEVER LEAVES THE SERVER
//
// Both keys are Cloudflare Pages secrets read from `env` inside a Pages
// Function. They are never in this repository and never in anything a
// visitor's browser downloads; the browser only ever talks to /api/chat.
//
// OPENAI SETTINGS (all optional except the key)
//
//   OPENAI_API_KEY            the key, as an encrypted secret
//   OPENAI_MODEL              overrides the default model below
//   OPENAI_REASONING_EFFORT   none | low | medium | high … ; with the
//                             default model it defaults to 'none'
//                             (fastest, cheapest, no hidden thinking
//                             tokens). With an overridden model it is
//                             only sent if set, because not every model
//                             accepts 'none'.
//
// PRIVACY: OpenAI requests are sent with store:false, so OpenAI does not
// keep the conversation as a stored response. Families write about their
// children here.

export const OPENAI_DEFAULT_MODEL = 'gpt-6.1-terra';
export const OPENAI_DEFAULT_EFFORT = 'none';

// Extra room for hidden reasoning tokens, which OpenAI counts against
// max_output_tokens. Only added when reasoning is switched on.
const REASONING_HEADROOM = 4096;

export function chooseProvider(env) {
  const wanted = String((env && env.ASSISTANT_PROVIDER) || '').trim().toLowerCase();
  if (wanted === 'openai') return env.OPENAI_API_KEY ? 'openai' : null;
  if (wanted === 'anthropic') return env.ANTHROPIC_API_KEY ? 'anthropic' : null;
  if (env && env.OPENAI_API_KEY) return 'openai';
  if (env && env.ANTHROPIC_API_KEY) return 'anthropic';
  return null;
}

// What the assistant says it runs on. It must be true, so it follows
// the provider actually answering.
export function engineDescription(provider) {
  return provider === 'openai'
    ? 'a GPT model by OpenAI'
    : 'Claude, an AI model by Anthropic';
}

export function providerLabel(provider) {
  return provider === 'openai' ? 'OpenAI' : 'Anthropic';
}

// Anthropic-shaped messages (what sanitizeMessages returns and what the
// widget sends) -> Responses API input items.
export function toOpenAIInput(messages) {
  return messages.map((m) => {
    if (typeof m.content === 'string') return { role: m.role, content: m.content };
    if (m.role === 'assistant') {
      // Earlier replies are text only; the Responses API takes them as a
      // plain string.
      return {
        role: 'assistant',
        content: m.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n'),
      };
    }
    return {
      role: 'user',
      content: m.content.map((b) => (b.type === 'image'
        ? { type: 'input_image', image_url: `data:${b.source.media_type};base64,${b.source.data}` }
        : { type: 'input_text', text: b.text })),
    };
  });
}

function openAIReasoning(env) {
  const configured = String(env.OPENAI_REASONING_EFFORT || '').trim().toLowerCase();
  if (configured) return configured;
  return env.OPENAI_MODEL ? null : OPENAI_DEFAULT_EFFORT;
}

export function openAIRequestBody(env, { system, messages, maxTokens, stream }) {
  const effort = openAIReasoning(env);
  const body = {
    model: env.OPENAI_MODEL || OPENAI_DEFAULT_MODEL,
    instructions: system,
    input: toOpenAIInput(messages),
    max_output_tokens: maxTokens + (effort && effort !== 'none' ? REASONING_HEADROOM : 0),
    store: false,
    stream: Boolean(stream),
  };
  if (effort) body.reasoning = { effort };
  return body;
}

// One upstream call. Returns the fetch Response; the caller decides what
// a failure means for its channel.
export function callProvider(provider, env, { system, messages, maxTokens, stream, signal, anthropicModel }) {
  if (provider === 'openai') {
    return fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify(openAIRequestBody(env, { system, messages, maxTokens, stream })),
      signal,
    });
  }
  return fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: env.ANTHROPIC_MODEL || anthropicModel,
      max_tokens: maxTokens,
      system,
      messages,
      stream: Boolean(stream),
    }),
    signal,
  });
}

// Reads one parsed SSE `data:` object. Returns { text } for a piece of
// the reply, { error } when the provider reports a failure mid-stream,
// or null for every other event.
export function readStreamEvent(provider, evt) {
  if (!evt || typeof evt !== 'object') return null;
  if (provider === 'openai') {
    if (evt.type === 'response.output_text.delta' && typeof evt.delta === 'string') return { text: evt.delta };
    if (evt.type === 'error') return { error: evt.message || (evt.error && evt.error.message) || 'stream error' };
    if (evt.type === 'response.failed') {
      const e = evt.response && evt.response.error;
      return { error: (e && e.message) || 'stream error' };
    }
    return null;
  }
  if (evt.type === 'content_block_delta' && evt.delta && evt.delta.type === 'text_delta') return { text: evt.delta.text };
  if (evt.type === 'error') return { error: evt.error && evt.error.message ? evt.error.message : 'stream error' };
  return null;
}

// A whole (non-streamed) answer as plain text.
export function readWholeAnswer(provider, data) {
  if (!data || typeof data !== 'object') return '';
  if (provider === 'openai') {
    if (typeof data.output_text === 'string') return data.output_text.trim();
    return (Array.isArray(data.output) ? data.output : [])
      .filter((item) => item && item.type === 'message' && Array.isArray(item.content))
      .flatMap((item) => item.content)
      .filter((c) => c && c.type === 'output_text' && typeof c.text === 'string')
      .map((c) => c.text)
      .join('')
      .trim();
  }
  return (Array.isArray(data.content) ? data.content : [])
    .filter((b) => b && b.type === 'text')
    .map((b) => b.text)
    .join('')
    .trim();
}
