// POST /api/curtir {foto, curtir:true|false}  (uma curtida por pessoa e por foto)
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.responder(res, 405, { erro: 'método' });
  if (!L.configurado()) return L.responder(res, 503, { erro: 'indisponivel' });
  const b = await L.lerJson(req);
  const foto = parseInt(b.foto, 10);
  if (!L.fotoValida(foto)) return L.responder(res, 400, { erro: 'foto inválida' });
  try {
    const eu = L.ipHash(req);
    if (b.curtir === false) await L.db(`curtidas?foto=eq.${foto}&ip_hash=eq.${eu}`, { method: 'DELETE' });
    else await L.db('curtidas?on_conflict=foto,ip_hash', { method: 'POST', body: { foto, ip_hash: eu }, prefer: 'resolution=ignore-duplicates' });
    const cont = await L.db(`curtidas?foto=eq.${foto}&select=foto`, { headers: { Range: '0-0' }, prefer: 'count=exact' });
    L.responder(res, 200, { curtidas: parseInt(String(cont.range || '').split('/')[1], 10) || 0, curtiu: b.curtir !== false });
  } catch (e) { L.responder(res, 500, { erro: 'falha' }); }
};
