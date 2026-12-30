# Relatório de verificação

Node.js 26.14.0 no Windows. Execute npm test na raiz. Os testes usam banco temporário separado.

Passaram três testes automatizados.

1. Visibilidade de publicados e exclusão de rascunhos, descendentes ocultos, ciclos e registros futuros.
2. Normalização da busca, limite de tempo e incompatibilidade na calculadora.
3. Requisições diretas ao manipulador HTTP com Discord simulado. Bloqueio anônimo, login simulado, gravação SQLite, isolamento de rascunho, publicação, rejeição de versão desatualizada e bloqueio ao perder o cargo.

Chrome headless com Playwright, 1440 × 900 e 390 × 900. Foram carregados os arquivos reais de interface com respostas simuladas para acervo vazio e sessão administrativa. Início, Código Penal, calculadora, painel, editor de artigo, importador e assistente abriram com o elemento esperado e sem largura excedente no corpo. Verificação de renderização, sem cobertura integral de interações.

O ambiente recusou conexão TCP local com EACCES. A verificação HTTP foi adaptada para invocar diretamente o servidor. Não houve teste ponta a ponta em rede, instalação das dependências externas, OAuth real, API OpenAI, importação binária, QR, impressão, PWA offline, restauração de backup, carga ou implantação Railway. A validação desses itens permanece pendente.
