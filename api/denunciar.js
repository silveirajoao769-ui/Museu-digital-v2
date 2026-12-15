// POST /api/denunciar {id}  -> volta o comentário para a fila de moderação
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.responder(res, 405, { erro: 'método' });
  if (!L.configurado()) return L.responder(res, 503, { erro: 'indisponivel' });
  const b = await L.lerJson(req);
  const id = String(b.id || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return L.responder(res, 400, { erro: 'id inválido' });
  try {
    await L.db(`comentarios?id=eq.${id}&status=eq.aprovado`, { method: 'PATCH', body: { status: 'pendente', denunciado: true } });
    L.responder(res, 200, { ok: true });
  } catch (e) { L.responder(res, 500, { erro: 'falha' }); }
};
