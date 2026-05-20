export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, anthropic-version',
      },
      body: '',
    }
  }

  const path = event.path
    .replace('/.netlify/functions/proxy', '')
    .replace(/^\/api/, '')
  const targetUrl = `https://api.maxplus-ai.cc${path}`

  const response = await fetch(targetUrl, {
    method: event.httpMethod,
    headers: {
      'Content-Type': 'application/json',
      ...(event.headers.authorization && { Authorization: event.headers.authorization }),
      'anthropic-version': event.headers['anthropic-version'] ?? '2023-06-01',
    },
    body: event.body ?? undefined,
  })

  const text = await response.text()

  return {
    statusCode: response.status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, anthropic-version',
    },
    body: text,
  }
}
