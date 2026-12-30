# Corregedoria-Geral • Projeto X

Versão inicial para homologação. O acervo começa vazio. O símbolo em SVG é provisório. Substitua pela identidade oficial em Área CRR → Personalização.

## Instalação local

Use Node.js 24 ou 26. Na pasta que contém package.json execute no PowerShell

    Copy-Item .env.example .env
    npm install
    npm test
    npm start

Abra http://localhost:3000. A consulta básica funciona mesmo sem instalar dependências com node --env-file-if-exists=.env server.js. QR e importação de CSV, Word, Excel e PDF exigem npm install. Guarde o package-lock.json gerado após validar as dependências. Não publique .env, data ou backups.

## Discord

Crie um aplicativo próprio em https://discord.com/developers/applications e cadastre o redirecionamento OAuth2 exatamente como BASE_URL seguido por /callback, por exemplo http://localhost:3000/callback. Configure no .env DISCORD_CLIENT_ID e DISCORD_CLIENT_SECRET do aplicativo. Ative o modo desenvolvedor no Discord e copie os IDs numéricos do servidor da Corregedoria e do cargo autorizado para DISCORD_GUILD_ID e DISCORD_ROLE_ID. Reinicie o servidor. Não use token de bot.

Área CRR → Entrar com Discord solicita identify e guilds.members.read. Todos os titulares do cargo configurado têm acesso integral, inclusive a backups e alterações de configuração. Login salvo por até 30 dias com renovação do token Discord (sem token de renovação, até sete dias ou a expiração do token). Sessões criptografadas em DATA_DIR/sessions.db. O volume persistente e o mesmo DISCORD_CLIENT_SECRET são necessários para manter sessões ao reimplantar. Use Sair em dispositivos compartilhados. Teste uma conta com cargo e outra sem cargo em homologação. O servidor consulta o Discord a cada requisição administrativa e o painel confere a sessão a cada minuto. Falha de conexão impede a operação.

## Railway

1. Use um repositório privado contendo os arquivos extraídos com Dockerfile na raiz. Crie um serviço a partir desse repositório e gere o domínio público.
2. Monte um volume persistente em /data. Mantenha uma réplica. Sem o volume o banco pode desaparecer em novas implantações.
3. Configure BASE_URL como https://seu-dominio sem barra final, DATA_DIR=/data e as quatro variáveis Discord. Deixe PORT a cargo da plataforma. Cadastre https://seu-dominio/callback no aplicativo e reimplante.
4. Opcionalmente configure OPENAI_API_KEY e OPENAI_MODEL. O assistente mantém até 24 mensagens na aba. O atendimento público funciona localmente no navegador, sem uso de IA. A revisão administrativa opcional pode enviar até dez artigos ao provedor. Revisão interna envia também o texto selecionado após confirmação. Revise as respostas. Configure limites de gastos antes de liberar a consulta pública.
5. Valide login, publicação, persistência após reinício, backup e restauração em ambiente separado antes da abertura ao público. Uma instalação com múltiplas réplicas exige mudar persistência e sessões.

## Organização

Crie categorias e subcategorias usando Categoria superior para montar capítulos e seções. Escolha a legislação em cada registro. Publique os ancestrais para tornar seus conteúdos visíveis. Agendamento usa o horário local do editor e aparece na próxima consulta após a data marcada. Revogados ficam disponíveis para leitura e saem do cálculo. Arquivados e itens da lixeira saem da consulta. A opção Excluir envia à lixeira. Restaurar devolve como rascunho. Arraste registros na lista sem filtros para ordenar o conjunto.

Use texto simples ou os botões de marcação. O navegador guarda a edição temporária na sessão local. Clique em Salvar alterações para persistir no servidor. Conflitos exigem reabrir o registro. Links de documentos devem usar HTTPS. Imagens de até 2 MB ficam no banco. O catálogo público é transferido em conjunto, use imagens otimizadas. Uma cópia offline pode permanecer no dispositivo após retirada de publicação. Não publique dados confidenciais.

Importação aceita MD, TXT, DOCX, PDF textual, CSV, XLSX (primeira planilha) e JSON (lista de objetos). Use os cabeçalhos numero, titulo, texto, pena, multa, fianca, grupo. Use ponto decimal e valores em minutos. Para texto, inicie cada bloco com Art. seguido do número e título. A identificação é parcial. Revise todos os campos. Importe apenas arquivos confiáveis, pequenos, sem macros. Não há OCR. Os itens entram como rascunho.

Na calculadora, fiança vazia significa dado incompleto, Não indica inafiançável. Informe zero quando aplicável. Incompatibilidades e relações usam números de artigo, evite números ambíguos entre códigos. O acréscimo e depois a redução percentual incidem sobre os minutos totais, com arredondamento ao minuto e teto opcional. Os links recalculam com os dados atuais. PDF usa Imprimir → Salvar como PDF.

## Recuperação

Backups SQLite no início e a cada 24 horas, em sete arquivos rotativos no próprio volume. Baixe cópias pelo painel e mantenha-as protegidas fora do serviço. Para restaurar, pare o serviço, preserve a pasta atual integralmente, monte uma pasta de dados nova contendo somente o backup renomeado para portal.db e reinicie apontando DATA_DIR para ela. A auditoria permite restaurar registros individuais inclusive configurações. Não restaura segredos do ambiente.

## Escopo restante

Node nativo, SQLite e módulos JavaScript substituem a pilha Next/React/TypeScript, PostgreSQL/Prisma e pgvector. Pesquisa lexical com tolerância limitada e palavras-chave manuais. O editor não é WYSIWYG completo. Faltam tabelas, blocos móveis, mídia avançada e upload geral de anexos. Personalização parcial, sem simulador por dispositivo. Sem gestão granular de equipe e permissões, gráficos interativos, métricas de visitantes únicos, chat progressivo com memória, importação por IA ou análise automática completa de contradições. A calculadora usa ajustes manuais. O cache offline depende de visita anterior com o serviço ativo. Validar segurança, carga, acessibilidade e dependências antes de produção.
Área CRR → Menu superior. Edite os nomes e destinos, altere a ordem pelas setas ou remova links. Salvar menu publica as alterações. Restaurar padrão recupera a navegação original com os conteúdos marcados no acervo. O histórico de auditoria guarda as versões da configuração.

ATT05 — Após atualizar, faça login uma vez para receber a sessão renovável. Use sempre o mesmo domínio e perfil de navegador. O banco de sessões exige volume em DATA_DIR e segredo estável. Se o token for revogado, a autorização expirar ou o cargo for perdido, entre novamente após regularizar o acesso. Em servidores sem volume, exporte um backup antes de qualquer implantação.
ATT06 — Sobre a ATT05, atualize server.js, public/app.js e tests.js. Os arquivos de dados e .env devem ficar fora do envio. Faça backup antes de reimplantar. A navegação pode reutilizar a autorização por 45 segundos. Gravações exigem confirmação atual. A página tenta se reconectar automaticamente, mas ações de gravação não são reenviadas sozinhas.
