import assert from 'assert';
import config from '../server/config';
import { AIEngine } from '../server/services/aiEngine';

async function runFallbackTests() {
  console.log('=== Testing Multi-Provider & Dynamic Model Fallback ===');

  // Backup original config
  const origOpenAIKey = config.openaiApiKey;
  const origOpenAIBaseUrl = config.openaiBaseUrl;
  const origGroqKey = config.groqApiKey;
  const origFetch = globalThis.fetch;

  try {
    // 1. Configure both OpenAI and Groq keys
    config.openaiApiKey = 'sk-test-openai';
    config.openaiBaseUrl = 'https://api.openai.com/v1';
    config.groqApiKey = 'gsk-test-groq';
    AIEngine.clearModelCache();

    const calls: string[] = [];

    // Mock fetch:
    // - OpenAI /models returns ['gpt-4o-mini', 'gpt-4o']
    // - OpenAI chat/completions returns 429 on gpt-4o-mini, 500 on gpt-4o
    // - Groq /models returns ['whisper-large-v3', 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant']
    // - Groq chat/completions returns 429 on llama-3.3-70b-versatile, 200 OK on llama-3.1-8b-instant
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method || 'GET';

      if (url.includes('api.openai.com') && url.endsWith('/models') && method === 'GET') {
        calls.push('GET openai/models');
        return new Response(
          JSON.stringify({ data: [{ id: 'gpt-4o-mini' }, { id: 'gpt-4o' }, { id: 'whisper-1' }] }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (url.includes('api.groq.com') && url.endsWith('/models') && method === 'GET') {
        calls.push('GET groq/models');
        return new Response(
          JSON.stringify({
            data: [
              { id: 'whisper-large-v3' },
              { id: 'llama-3.3-70b-versatile' },
              { id: 'llama-3.1-8b-instant' },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (url.endsWith('/chat/completions') && method === 'POST') {
        const body = JSON.parse(String(init?.body || '{}'));
        const model = body.model;
        const provider = url.includes('api.groq.com') ? 'groq' : 'openai';
        calls.push(`POST ${provider}:${model}`);

        if (provider === 'openai') {
          return new Response('Rate limit exceeded', { status: 429, statusText: 'Too Many Requests' });
        }
        if (provider === 'groq' && model === 'llama-3.3-70b-versatile') {
          return new Response('Groq model rate limit', { status: 429, statusText: 'Too Many Requests' });
        }
        if (provider === 'groq' && model === 'llama-3.1-8b-instant') {
          return new Response(
            JSON.stringify({ choices: [{ message: { content: 'Success from Groq fallback model!' } }] }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
      }

      return new Response('Not found', { status: 404 });
    }) as typeof fetch;

    const result = await AIEngine.callOpenAICompletion([{ role: 'user', content: 'Hello' }]);
    assert.strictEqual(result, 'Success from Groq fallback model!');
    assert(calls.includes('GET openai/models'), 'Should fetch OpenAI models');
    assert(calls.includes('POST openai:gpt-4o-mini'), 'Should try OpenAI preferred model first');
    assert(calls.includes('POST openai:gpt-4o'), 'Should try OpenAI second model');
    assert(calls.includes('GET groq/models'), 'Should fetch Groq models on OpenAI failure');
    assert(calls.includes('POST groq:llama-3.3-70b-versatile'), 'Should try Groq preferred model');
    assert(calls.includes('POST groq:llama-3.1-8b-instant'), 'Should fall back to Groq next model');
    assert(!calls.includes('POST groq:whisper-large-v3'), 'Should filter out whisper audio models');
    console.log('Test 1 PASSED: OpenAI -> Groq provider & dynamic model fallback succeeded:', calls);

    // 2. Test total failure raises explicit error for web app
    AIEngine.clearModelCache();
    globalThis.fetch = (async () => {
      return new Response('Service Down', { status: 503, statusText: 'Service Unavailable' });
    }) as typeof fetch;

    let threwError = false;
    try {
      await AIEngine.callOpenAICompletion([{ role: 'user', content: 'Hello' }]);
    } catch (err: any) {
      threwError = true;
      assert(
        err.message.includes('All AI providers and fallback models failed'),
        `Unexpected error message: ${err.message}`
      );
      console.log('Test 2 PASSED: Total failure surfaced clear error:', err.message);
    }
    assert(threwError, 'Expected callOpenAICompletion to throw when all providers/models fail');

    console.log('ALL AI FALLBACK TESTS PASSED!');
  } finally {
    config.openaiApiKey = origOpenAIKey;
    config.openaiBaseUrl = origOpenAIBaseUrl;
    config.groqApiKey = origGroqKey;
    globalThis.fetch = origFetch;
  }
}

runFallbackTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
