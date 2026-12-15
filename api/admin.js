// Painel de moderação. Cabeçalho x-admin-senha obrigatório.
// GET /api/admin?status=pendente|aprovado   POST {id, acao:'aprovar'|'apagar'}
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.configurado()) return L.responder(res, 503, { erro: 'indisponivel' });
  if (!L.adminOk(req)) return L.responder(res, 401, { erro: 'senha incorreta' });
  try {
    if (req.method === 'GET') {
      const st = new URL(req.url, 'http://x').searchParams.get('status') === 'aprovado' ? 'aprovado' : 'pendente';
      const r = await L.db(`comentarios?status=eq.${st}&select=id,foto,nome,texto,tipo,denunciado,criado&order=criado.desc&limit=100`);
      return L.responder(res, 200, { itens: r.data || [] });
    }
    if (req.method === 'POST') {
      const b = await L.lerJson(req);
      const id = String(b.id || '');
      if (!/^[0-9a-f-]{36}$/i.test(id)) return L.responder(res, 400, { erro: 'id inválido' });
      if (b.acao === 'aprovar') await L.db(`comentarios?id=eq.${id}`, { method: 'PATCH', body: { status: 'aprovado', denunciado: false } });
      else if (b.acao === 'apagar') await L.db(`comentarios?id=eq.${id}`, { method: 'DELETE' });
      else return L.responder(res, 400, { erro: 'ação inválida' });
      return L.responder(res, 200, { ok: true });
    }
    L.responder(res, 405, { erro: 'método' });
  } catch (e) { L.responder(res, 500, { erro: 'falha' }); }
};
