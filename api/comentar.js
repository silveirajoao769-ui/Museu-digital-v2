// POST /api/comentar {foto, nome, texto, tipo:'comentario'|'informacao', site:''(isca)}
const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.responder(res, 405, { erro: 'método' });
  if (!L.configurado()) return L.responder(res, 503, { erro: 'indisponivel' });
  const b = await L.lerJson(req);
  if (b.site) return L.responder(res, 200, { ok: true, status: 'pendente' }); // isca anti-robô: finge sucesso
  const foto = parseInt(b.foto, 10);
  const nome = String(b.nome || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const texto = String(b.texto || '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  const tipo = b.tipo === 'informacao' ? 'informacao' : 'comentario';
  if (!L.fotoValida(foto)) return L.responder(res, 400, { erro: 'Foto inválida.' });
  if (nome.length < 2) return L.responder(res, 400, { erro: 'Informe seu nome ou apelido.' });
  if (texto.length < 3) return L.responder(res, 400, { erro: 'Escreva um comentário.' });
  if (texto.length > 600) return L.responder(res, 400, { erro: 'O comentário pode ter no máximo 600 caracteres.' });
  const motivo = L.filtroLocal(nome, texto);
  if (motivo) return L.responder(res, 422, { erro: motivo });
  try {
    const eu = L.ipHash(req);
    const desde = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const r = await L.db(`comentarios?ip_hash=eq.${eu}&criado=gte.${encodeURIComponent(desde)}&select=id`, { headers: { Range: '0-9' }, prefer: 'count=exact' });
    if ((r.data || []).length >= 3) return L.responder(res, 429, { erro: 'Muitos comentários em pouco tempo. Tente novamente em alguns minutos.' });
    const ia = await L.filtroIA(nome, texto);
    if (!ia.ok) return L.responder(res, 422, { erro: 'Seu comentário não pôde ser publicado por conter conteúdo inadequado. Reescreva com respeito.' });
    const auto = process.env.AUTO_APROVAR === '1' && ia.ia;
    await L.db('comentarios', { method: 'POST', body: { foto, nome, texto, tipo, status: auto ? 'aprovado' : 'pendente', ip_hash: eu } });
    L.responder(res, 200, { ok: true, status: auto ? 'aprovado' : 'pendente' });
  } catch (e) { L.responder(res, 500, { erro: 'Não foi possível enviar agora. Tente mais tarde.' }); }
};
