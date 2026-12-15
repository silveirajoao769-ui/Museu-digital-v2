# Curtidas e comentários — como ativar

O código já está no site. Enquanto as chaves abaixo não forem cadastradas, a seção
"Participe" fica escondida e nada quebra.

1. **Supabase** (supabase.com, plano gratuito): criar projeto > SQL Editor > colar o conteúdo de
   `supabase/schema.sql` > Run.
2. Em Supabase > Project Settings > API, copiar a **Project URL** e a chave **service_role** (secreta).
3. **Vercel** > projeto do museu > Settings > Environment Variables, cadastrar:
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_SERVICE_KEY` = chave service_role
   - `ADMIN_PASSWORD` = senha de moderação (mínimo 8 caracteres) — usada em /moderacao.html
   - `ANTHROPIC_API_KEY` = (opcional) ativa o filtro por IA, que pega ofensas sem palavrão
   - `AUTO_APROVAR` = (opcional) `1` publica na hora os comentários aprovados pela IA; sem isso,
     todo comentário espera a aprovação da equipe
4. Vercel > Deployments > Redeploy.
5. Moderar em `/moderacao.html` (aprovar, apagar, ver denunciados).
