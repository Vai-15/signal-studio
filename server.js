const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const port = Number(process.env.PORT || 3000);
const defaultProvider = process.env.AI_PROVIDER || 'openrouter';
const system = 'You are a creative release editor for independent music and film. Write original, specific YouTube packaging grounded in the concept. Follow the requested tone and audience in every title and description. Return only JSON with titles (3 distinct complete titles under 100 characters), description (a polished YouTube description, 70-120 words), and tags (5-8 hashtags as strings beginning with #). Do not invent credits, release links, or production facts. Use [artist / studio] and [release link] placeholders.';
function send(res, status, data) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(data));
}
async function readJson(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 12000) throw new Error('Request too large');
  }
  return JSON.parse(body);
}
function parseKit(text) {
  const data = JSON.parse(text.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));
  if (!Array.isArray(data.titles) || data.titles.length !== 3 ||
      !data.titles.every(t => typeof t === 'string' && t.trim() && t.length <= 100) ||
      typeof data.description !== 'string' || !data.description.trim() ||
      !Array.isArray(data.tags) || data.tags.length < 5 || data.tags.length > 8 ||
      !data.tags.every(t => typeof t === 'string' && /^#[\p{L}\p{N}_]+$/u.test(t))) {
    throw new Error('The model returned an incomplete kit. Generate again.');
  }
  return {titles:data.titles, description:data.description, tags:data.tags};
}
async function generate(input) {
  const {idea,type,tone,audience,variation} = input;
  const provider = input.provider || defaultProvider;
  const model = process.env.AI_MODEL && provider === defaultProvider ? process.env.AI_MODEL :
    provider === 'openrouter' ? 'openrouter/free' : 'llama3.2';
  const key = input.apiKey || process.env.OPENROUTER_API_KEY;
  const prompt = JSON.stringify({concept:idea,releaseType:type,tone,audience,direction:variation});
  let response, content;
  if (provider === 'openrouter') {
    if (!key) throw new Error('Add your OpenRouter key in AI setup, or set OPENROUTER_API_KEY on the server.');
    response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method:'POST', headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({model,temperature:0.85,messages:[{role:'system',content:system},{role:'user',content:prompt}]}),
      signal:AbortSignal.timeout(60000)
    });
    if (!response.ok) throw new Error('OpenRouter could not complete the request. Check provider settings or quota.');
    content = (await response.json()).choices?.[0]?.message?.content;
  } else if (provider === 'ollama') {
    response = await fetch('http://127.0.0.1:11434/api/chat', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model,stream:false,format:'json',messages:[{role:'system',content:system},{role:'user',content:prompt}]}),
      signal:AbortSignal.timeout(120000)
    });
    if (!response.ok) throw new Error('Ollama could not complete the request. Check that the model is installed.');
    content = (await response.json()).message?.content;
  } else throw new Error('Choose ollama or openrouter for AI_PROVIDER.');
  if (typeof content !== 'string') throw new Error('The model returned no text. Generate again.');
  return parseKit(content);
}
http.createServer(async (req,res) => {
  const pathname = new URL(req.url,'http://localhost').pathname;
  if (req.method === 'GET' && pathname === '/api/config') return send(res,200,{provider:defaultProvider,hasServerKey:Boolean(process.env.OPENROUTER_API_KEY)});
  if (req.method === 'POST' && pathname === '/api/generate') {
    let input;
    try { input = await readJson(req); } catch { return send(res,400,{error:'Invalid request.'}); }
    if (!input || typeof input.idea !== 'string' || !input.idea.trim() || input.idea.length > 1800 ||
        !['song','film'].includes(input.type) ||
        !['Cinematic','Dreamy','Intimate','Funny','High energy'].includes(input.tone) ||
        !['Independent creators','Indie music fans','Short film lovers','Behind the scenes fans'].includes(input.audience) ||
        (input.provider && !['openrouter','ollama'].includes(input.provider)) ||
        (input.apiKey && (typeof input.apiKey !== 'string' || input.apiKey.length > 500))) {
      return send(res,400,{error:'Enter a concept and select a valid release type, tone and audience.'});
    }
    try { return send(res,200,await generate({...input,variation:Math.min(100,Math.max(0,Number(input.variation)||0))})); }
    catch (error) {
      const message = error.message === 'fetch failed' ? 'Cannot reach the AI provider. Check that it is running.' :
        error instanceof SyntaxError ? 'The model returned invalid JSON. Generate again.' : error.message;
      return send(res,503,{error:message});
    }
  }
  if (req.method === 'GET' && ['/', '/index.html'].includes(pathname)) {
    return fs.readFile(path.join(__dirname,'index.html'),(err,data) => {
      if (err) {res.writeHead(500);return res.end('Could not load app');}
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(data);
    });
  }
  send(res,404,{error:'Not found'});
}).listen(port,'127.0.0.1',()=>console.log('Signal Studio running at http://localhost:'+port));
