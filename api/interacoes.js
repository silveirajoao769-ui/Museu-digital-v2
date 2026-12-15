// GET /api/interacoes?foto=N  -> curtidas, se a pessoa curtiu e comentários aprovados
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.configurado()) return L.responder(res, 503, { erro: 'indisponivel' });
  const foto = parseInt(new URL(req.url, 'http://x').searchParams.get('foto'), 10);
  if (!L.fotoValida(foto)) return L.responder(res, 400, { erro: 'foto inválida' });
  try {
    const eu = L.ipHash(req);
    const [cont, meu, coms] = await Promise.all([
      L.db(`curtidas?foto=eq.${foto}&select=foto`, { headers: { Range: '0-0' }, prefer: 'count=exact' }),
      L.db(`curtidas?foto=eq.${foto}&ip_hash=eq.${eu}&select=foto`),
      L.db(`comentarios?foto=eq.${foto}&status=eq.aprovado&select=id,nome,texto,tipo,criado&order=criado.desc&limit=50`),
    ]);
    const total = parseInt(String(cont.range || '').split('/')[1], 10) || 0;
    L.responder(res, 200, { curtidas: total, curtiu: Array.isArray(meu.data) && meu.data.length > 0, comentarios: coms.data || [] });
  } catch (e) { L.responder(res, 500, { erro: 'falha' }); }
};
