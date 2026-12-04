import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.png':'image/png', '.svg':'image/svg+xml', '.json':'application/json; charset=utf-8' };
const trusted = ['.gov', '.edu', 'who.int', 'ipcc.ch', 'nature.com', 'science.org', 'pubmed.ncbi.nlm.nih.gov'];
function assess(item) {
  const text = `${item.title} ${item.description}`.toLowerCase();
  const pro = /supports|support|confirms|confirma|evidence for|shows that|demonstrates|conclui que|indica que/.test(text);
  const con = /refutes|refuta|contradicts|contradiz|no evidence|does not|não há evidência|não comprova/.test(text);
  const host = (() => { try { return new URL(item.url).hostname; } catch { return ''; } })();
  return { ...item, position: pro && !con ? 'a_favor' : con && !pro ? 'contra' : 'contexto', credibility: trusted.some(x => host.endsWith(x)) ? 'Alta' : 'A avaliar' };
}
async function searchBrave(claim) {
  const key = process.env.BRAVE_SEARCH_API_KEY;
  if (!key) return null;
  const endpoint = new URL('https://api.search.brave.com/res/v1/web/search');
  endpoint.searchParams.set('q', claim);
  endpoint.searchParams.set('count', '10');
  const response = await fetch(endpoint, { headers: { 'Accept':'application/json', 'X-Subscription-Token':key }, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Busca externa indisponível (${response.status}).`);
  const data = await response.json();
  return (data.web?.results || []).map(r => ({ title:r.title, url:r.url, description:r.description || 'Sem resumo fornecido pelo mecanismo de busca.', age:r.age || r.page_age || null }));
}
function respond(res, status, value) {
  res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', 'Access-Control-Allow-Origin':'*' });
  res.end(JSON.stringify(value));
}
const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'}); return res.end(); }
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/health') return respond(res, 200, { ok:true, liveSearch:Boolean(process.env.BRAVE_SEARCH_API_KEY) });
  if (url.pathname === '/api/research' && req.method === 'POST') {
    try {
      let body=''; for await (const chunk of req) { body += chunk; if(body.length>4000) throw new Error('A alegação ultrapassa o limite permitido.'); }
      const { claim } = JSON.parse(body || '{}');
      if (typeof claim !== 'string' || claim.trim().length < 8) return respond(res, 400, { error:'Digite uma alegação com pelo menos 8 caracteres.' });
      if (claim.length > 500) return respond(res, 400, { error:'A alegação deve ter até 500 caracteres.' });
      const found = await searchBrave(claim.trim());
      if (!found) return respond(res, 503, { error:'Busca ao vivo não configurada. A demonstração continua disponível; configure BRAVE_SEARCH_API_KEY para pesquisar na web.' });
      return respond(res, 200, { claim:claim.trim(), sources:found.map(assess), searchedAt:new Date().toISOString(), mode:'live' });
    } catch (error) { return respond(res, 502, { error:error.message || 'Não foi possível concluir a pesquisa.' }); }
  }
  try {
    let pathname = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    pathname = normalize(pathname).replace(/^([.][.][/\\])+/, '');
    const path = join(root, pathname);
    if (!path.startsWith(root)) throw new Error('invalid path');
    const info = await stat(path);
    if (!info.isFile()) throw new Error('not a file');
    res.writeHead(200, { 'Content-Type':mime[extname(path)] || 'application/octet-stream' });
    res.end(await readFile(path));
  } catch { res.writeHead(404); res.end('Not found'); }
});
const port = Number(process.env.PORT || 4240);
server.listen(port, () => console.log(`ARA 424 online em http://localhost:${port}`));
