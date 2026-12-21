# Palavra liberada (antes "Palavra viva"): como montar

Estudos ficam em `estudos/<livro>.js` (estudo base) e `estudos/<livro>-NN-NN.js` (notas por versículo).
Cada arquivo usa: `Object.assign(STUDY,{...})`, `Object.assign(NOTES,{...})`, `GLOSS.push(...)`, `PLACES.push(...)`, `Object.assign(REFSTUDY,{...})`, `INTRO.<livro>={...}`.

Montagem (gera `estudo/<livro>.json` e o index.html, e confere esboços, notas e referências):

    node tools/build.cjs <pasta> <saida-index.html> versiculos-por-capitulo.json marcos-blivre.json livros-codigos.json

A pasta precisa ter: palavra-viva-src.html copiado como src.html, links.js e estudos/.
Lugares e glossário vão para o index (globais); estudos e notas carregam por livro.

Homônimos: `SKIP.push(['termo','livro'])` num arquivo de estudos impede que o termo vire link naquele livro (ex.: "Filho do Homem" em Ezequiel). Termos colados a hífen (Baal-Peor, Hazar-Enom) não viram link.
Mapa amplo: lugares fora de Israel ficam em `estudos/atos-999.js` com `w:1` (o nome do arquivo só serve para o build; cada lugar diz seu livro em `b`).
`r:1` + `rad:[lon,lat]` = região (elipse); `nd:1` = outro nome do mesmo ponto (Nofe/Mênfis, Horebe/Sinai); `rt:[1..4]` liga uma região às viagens de Paulo.
As viagens (ROUTES) e os contornos (WGEO, Natural Earth, domínio público) estão no fim de links.js. Lugar com o mesmo nome de um termo do glossário substitui o termo.

Estado em 2026-12-15: estudo base e notas versículo a versículo dos 1.189 capítulos completos (66 livros); mapa amplo com 78 lugares e as 4 viagens de Paulo.

## Dicionário (2026-12-16)
`estudos/genesis-998.js` usa `DICT.push({t,l,o,tr,lit,d,b,nl})`: l = h hebraico, a aramaico, g grego, l latim, p português; o = palavra original; tr = transliteração; lit = sentido literal; d = definição (só para termo novo); b = livro de referência; nl:1 = não vira link no texto. Se o termo já existe no GLOSS, o build só acrescenta a origem. A aba "Dicionário" (#dicionario) lista tudo com busca e filtro por língua.

## Zoom no mapa e tamanho das letras
Mapas têm botões + / − / ⤢, toque duplo, pinça e arrastar (fim de links.js, MZ/mzSet). A−/A+ mudam `--z` no <html>, que aplica `zoom` em #app e #sheetBody (15–26, padrão 19). A chave do localStorage continua `palavra-viva-v1` para não perder o progresso.

## Pesquisa e versículo do Início (2026-12-16)
Rota #busca (lupa no topo e campo no Início): reconhece livro/capítulo/versículo (abreviações em ABBR, ex. "jo 3:16", "1 co 13.4-7") e busca palavra/frase em toda a Bíblia (carrega os 66 livros na primeira busca, sem acento, início de palavra; se a frase não achar, procura versículos com todas as palavras). Também mostra termos do dicionário e lugares.
Versículo do Início: sorteado a cada recarga numa lista de 146 versículos (HVL em src.html); botão "↻ Outro".

## Plano de estudo (aba Progresso, 2026-12-16)
S.plan={order:trilha|biblia|nt,dur,wd:[dias 0-6],min,hora,start,end,m:[capítulos],p:[Salmos/Provérbios em paralelo],mk:{data:1}}. sessions() divide os capítulos pelos dias de estudo equilibrando por número de versículos. Leitura concluída = todos os capítulos lidos ou "Concluí o estudo de hoje". "Reorganizar" refaz a partir de hoje com o que falta. Tempo em S.tm[data] (segundos), contado a cada 15 s em capítulo/dicionário/busca/janela, pausa após 3 min sem uso. Lembrete: Google Agenda, .ics e Notification (só com o app aberto). window.PL expõe funções para os testes.

## Quiz bíblico (rota #quiz, 2026-12-16)
Perguntas em QZQ (src.html): [nível b|i|a, pergunta, [certa, 3 erradas], 'livro-c:v', explicação]. A certa vem primeiro e é embaralhada na tela. 159 perguntas (60/50/49), todas conferidas no texto BLIVRE; citações entre aspas seguem a redação BLIVRE. Pontos: 10/20/30 + sequência (+5 até +20) + rapidez (<10 s, +5). S.qz guarda pontos, recordes, acertos por nível e perguntas vistas (não repetem até esgotar o nível). Níveis de jogador em QRANK.

## Como você está? (rota #sentimento, 2026-12-16)
FEEL[sentimento]=[emoji, nome, cor, mensagem, oração, refs BLIVRE 'livro-c:v' ou 'livro-c:v-w']; 4 principais (triste, alegre, chateado, raiva) + ansioso, medo, cansado, grato, sozinho. feelDetect entende texto livre por palavras-chave (FKW); frases de risco (FCRISIS) mostram o CVV 188 / cvv.org.br e SAMU 192 com versículos de consolo fixos. Histórico em S.moods; pergunta diária em S.feel {on,hora}: Notification com o app aberto + Google Agenda (push de verdade só na versão final com service worker).

## Palavras de ânimo (2026-12-16)
S.enc {on, every (min de uso: 30/60/120), max por dia, quiet 22h–7h, n, use}. encTick soma tempo de uso a cada 15 s; ao bater "every" mostra uma mensagem (ENCM) + versículo sorteado de HVL. Eventos (sem limite diário): capítulo concluído, livro concluído, meta de tempo do plano, sequência de 3/7/14/21/30/50/100/365 dias, volta após 3+ dias. Na tela: banner #encb no topo (estilo notificação); com a aba oculta e permissão: Notification. Configurações na aba Progresso.
