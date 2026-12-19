# Sonare 2.9.3

Na escuta ao vivo, a nota detectada aparece primeiro. Uma voz solo permite sugerir vários acordes para uma mesma nota. Com a banda tocando, o app tenta reconhecer tríades maiores e menores pelo conjunto de frequências. Inversões e baixos alternativos não são identificados. Durante uma troca, o traço indica que a nova leitura ainda não foi confirmada.

## Estúdio

- **Escutar** usa o microfone para analisar voz solo ou som ambiente com instrumentos. Aponte para a caixa e aguarde uma frase com variação harmônica, geralmente de 7 a 12 segundos. Com ruído ou pouca variação pode demorar mais. A análise local compara picos de frequência e tríades, fixa a tonalidade provável e propõe quatro acordes. A cifra em destaque acompanha o acorde detectado quando ele faz parte da sequência. A nota predominante pode pertencer a qualquer instrumento ou à voz. Não há separação de fontes.
- **Ensaiar** permite editar a sequência. O andamento de 40 a 200 BPM altera a banda em execução. Digite o valor, use os botões de cinco em cinco ou pressione Marcar pelo menos duas vezes no pulso. O pad sustentado não tem pulso próprio. Abra Instrumentos e mixagem para mudar os timbres.
- **Repertório** permite carregar e salvar músicas e assistir ao vídeo de referência. O BPM do Sonare não altera o YouTube.

O tom se mantém durante as pausas. Reanalisar inicia outra leitura. Em Ajustes da escuta, escolha outro tom ou ative o pad usando fones. Ensaiar esta sequência substitui as cifras em edição. Parar a escuta ou mudar de aba desliga o microfone. As cifras são sugestões.

## Analisar voz solo

Em Escutar, abra Outras formas de analisar, selecione Analisar voz solo e permita o microfone. Cante uma melodia solo por 10 a 20 segundos com pulso regular e termine na nota de repouso. O modo estima tons maiores e menores e encerra a escuta em até 25 segundos. O áudio é processado localmente. Cada parte de um quarto da frase recebe uma tríade sugerida de acordo com as notas cantadas. Não há detecção de compasso ou transcrição exata. Compare as duas opções, escolha Usar na base para substituir o tom e as cifras em edição e ajuste o BPM. Salve a música manualmente se desejar.

No cabeçalho, escolha **Ajustes** para definir o instrumento e o estilo padrão do Estúdio neste aparelho. O controle Ocultar notas alterna as legendas do braço e das teclas nas aulas e nos exercícios.

## Novidades de 2.5 a 2.7

- **Ouvido** oferece seis atividades de escuta além do desafio de tom. Use Ouvir, escolha uma resposta e repita o áudio para conferir a explicação.
- **Estúdio** permite tocar o Worship Pad sozinho ou junto com a base. Selecione o tom, marque Piano para ouvir o timbre escolhido e ajuste a mixagem. O pad sustenta tônica e quinta. Os novos timbres de piano elétrico, órgão, violão e guitarra ambiente são sintetizados. A estrutura completa repete as cifras com variações na introdução, no verso e no refrão. O final resolve na tônica. O botão Parar e a troca de tela interrompem o som.
- **Simulador de culto** fica no início e no Estúdio. Toque com a banda a 80 BPM. Descubra o tom maior, transponha, volte ao refrão, acompanhe uma ministração e resolva a cadência. Os pedidos são escritos e a nota considera as cinco decisões. Não há avaliação de microfone nesse modo.
- **Histórico** separa as respostas por instrumento. Sem internet, a sessão é temporária. Abra com internet após a atualização para renovar os materiais locais.

Sem novas dependências ou alterações de esquema do banco.


Aplicativo independente de estudo de baixo de cinco cordas e teclado. Django 5.2, Python 3.12, PostgreSQL no Supabase e JavaScript com Web Audio. A autenticação é do Django. O Supabase armazena os dados, sem necessidade de chaves de API no navegador.

## Versões 2.3 e 2.4

Abra **Aprender** e selecione o instrumento. A avaliação opcional recomenda uma aula de entrada. Cada instrumento tem dez aulas com áudio e exercícios. A trilha pode ser percorrida em qualquer ordem. Os registros de avaliação e conclusão ficam na tabela de tentativas existente. Não há migração nova.

Para praticar com um instrumento real, toque em **Usar microfone** dentro da aula. Use um som limpo, toque uma nota por vez e deixe um pequeno silêncio entre repetições. Use fones para ouvir a demonstração e desligue efeitos como oitavador e delay. A análise acontece no navegador. Somente o resultado da aula é salvo. A avaliação compara a nota e a oitava. Ela não avalia ritmo, posição da mão ou acordes simultâneos. Em ambientes ruidosos ou com graves fracos, o detector pode confundir harmônicos. O microfone exige HTTPS ou localhost e autorização do navegador.

Para instalar no iPhone, abra o endereço HTTPS no Safari e escolha Compartilhar → Adicionar à Tela de Início. Entre uma vez pelo aplicativo instalado com internet e aguarde o aviso de disponibilidade em Instalar o Sonare. O cache contém apenas a tela pública de estudo e recursos estáticos. Sem rede, o treino é temporário, sem sincronização posterior. Reconecte para salvar e acessar o repertório.

O service worker é servido por /sw.js. Em novas versões, atualize o nome do cache em templates/worker.js. Em produção, execute collectstatic e reinicie o serviço após publicar.

## Histórico de atualização de 2.1 para 2.2

O ZIP contém o projeto completo. Para atualizar uma instalação 2.1, abra a pasta sonare extraída e copie as pastas static, templates e tests para a raiz onde está manage.py. Copie também README.md e CREDITOS.md. Preserve .env, .venv, .git e o banco existente. Sem dependências novas nem migrações. Em desenvolvimento, reinicie o servidor e recarregue a página. No Render, publique o novo código com collectstatic no build.

No Estúdio, abra Mixagem e ambiente. Aguarde “Gravações prontas”. Os três bancos locais somam cerca de 1,5 MB de download. Se não carregarem, o app usa síntese nos canais ausentes. As quatro preferências ficam no navegador. O ganho dos canais e a ambiência atuam apenas no play-along. O afinador mantém referências sintetizadas. A sala usa reflexões estéreo no piano e bateria. O baixo permanece seco.

As 12 notas gravadas no baixo vão de Mi1 a Ré sustenido 2. O Si grave e as casas agudas usam transposição da amostra mais próxima. O piano utiliza 13 notas de referência. A bateria alterna intensidades e articulações. Veja [os créditos e as licenças das gravações](CREDITOS.md).

## Atualizar a partir da versão Django 2.0

O pacote é completo. Faça um commit dos seus arquivos atuais e extraia o ZIP em uma pasta separada. Se você já tem a versão 2.0 sem alterações próprias, copie as pastas static, templates e tests, além deste README, para a raiz do repositório. Preserve .env, .git e seu banco. Não há novas migrations nem dependências. Rode os testes da seção 6 e reinicie o servidor. Em produção, reconstrua os arquivos estáticos com collectstatic antes de reiniciar. Na versão anterior em HTML puro, siga a instalação Django abaixo.

## Treino guiado e modo ensaio

Escolha o instrumento e a duração. Iniciar treino abre três etapas. O cronômetro mede o tempo na etapa, inclusive durante a leitura das instruções. Pausar afeta só a contagem. Avançar passa para a próxima atividade mesmo antes de completar o tempo. Aos 00:00 o app espera sua decisão para não cortar a música. O menu, a mudança de instrumento ou a recarga encerram o treino. O resumo é temporário, as tentativas concluídas ficam no histórico.

A sugestão de técnica prioriza a atividade com mais erros nas últimas dez respostas de cada exercício do instrumento. Sem erros, prioriza atividades ainda não tentadas ou com menos tentativas na janela. No painel, verde indica acerto sem revisão e laranja indica uma resposta que precisou de correção.

No Estúdio, marque o BPM com pelo menos dois toques. Use quatro ou mais para obter uma média melhor. Modo ensaio inicia a base com o acorde atual, o próximo e quatro pulsos por compasso. Voltar interrompe a base. O indicador usa o relógio do navegador e pode ficar adiantado em relação ao áudio Bluetooth.

## 1. Primeiro teste no Windows

Extraia o ZIP. Abra o PowerShell na pasta sonare, onde está manage.py. Use o Python 3.12 instalado.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py createsuperuser
.\.venv\Scripts\python.exe manage.py runserver
```

Entre em http://127.0.0.1:8000/ com o usuário criado. Use Ctrl+C para parar. A área /admin/ permite criar usuários comuns. Para o uso diário, prefira um usuário sem permissões administrativas. Cada usuário vê suas próprias músicas e tentativas.

Com DJANGO_DEBUG=True e DATABASE_URL vazia, este teste usa SQLite. Você pode pular o teste e configurar o Supabase antes da primeira migração. Em produção o app exige PostgreSQL. O histórico antigo salvo no navegador, os dados do SQLite e os do Supabase são separados. Não há transferência automática.

## 2. Conectar o Supabase

1. Crie um projeto exclusivo do Sonare. Guarde a senha do banco. Execute supabase.sql no SQL Editor desse projeto. O Django usa apenas o esquema sonare. Mantenha-o fora dos esquemas expostos na Data API.
2. Em Connect, copie a URI do Session pooler, porta 5432. Exemplo de formato abaixo. Substitua a senha, codificando os caracteres especiais para URL. Não use o pooler de transação.
3. No .env local, preencha DATABASE_URL e DJANGO_SECRET_KEY. Gere uma chave com o comando abaixo. Use uma chave diferente em produção. Mantenha DJANGO_DEBUG=True apenas na máquina local.

```powershell
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(64))"
```

```text
DATABASE_URL=postgresql://postgres.REFERENCIA:SENHA_CODIFICADA@HOST_DO_POOLER:5432/postgres
```

4. Execute os comandos abaixo. O primeiro deve mostrar o esquema sonare. Se retornar None, confira o projeto e o SQL antes de migrar. A conta do banco deve ter permissão de criar tabelas neste esquema.

```powershell
.\.venv\Scripts\python.exe manage.py shell -c "from django.db import connection; c=connection.cursor(); c.execute('select current_schema()'); print(c.fetchone())"
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py createsuperuser
.\.venv\Scripts\python.exe manage.py runserver
```

Crie o superusuário uma vez em cada banco novo. Se criou no Supabase pelo computador, a mesma conta funciona no servidor que aponta para esse projeto. Para um banco acessado pela internet o projeto exige SSL. O acesso ao banco ocorre no servidor Django.

## 3. GitHub

Para obter a versão publicada, execute em uma pasta sem outra instalação do Sonare.

```powershell
git clone https://github.com/destrogabriel/sonare.git
Set-Location sonare
```

O repositório é público. Antes de enviar alterações, confira com `git status` e `git diff --cached` se credenciais, bancos locais e arquivos pessoais ficaram de fora. O arquivo .env.example contém apenas o modelo de configuração.

## 4. Hospedagem opcional no Render

Use um Web Service Python, com o diretório de manage.py como raiz. Configure Python 3.12. O envio ao GitHub por si só não altera a versão no ChatGPT Sites.

- Build Command — pip install -r requirements.txt && python manage.py collectstatic --noinput
- Start Command — python manage.py migrate --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2
- Variáveis privadas — DATABASE_URL, DJANGO_SECRET_KEY, DJANGO_DEBUG=False e DJANGO_ALLOWED_HOSTS com o domínio sem https nem barra. O app também reconhece RENDER_EXTERNAL_HOSTNAME.

Este início com migração destina-se a uma única instância. Para múltiplas instâncias, faça a migração uma vez antes da publicação. Em produção use um proxy HTTPS confiável que sobrescreva X-Forwarded-Proto. O HSTS se aplica ao host por uma hora. Subdomínios e preload não foram ativados. Teste o microfone por HTTPS. Para acesso público mais amplo, adicione limites de tentativas de login e monitore o consumo de conexões.

## 5. Estúdio

1. Dê um nome à música e, se quiser, cole o link do YouTube. Clique em Abrir vídeo. Alguns vídeos bloqueiam a reprodução incorporada. Há um link para abrir o original.
2. Pause o vídeo. Para estimar o tom, escolha um trecho autorizado de áudio com harmonia clara. Prefira MP3 ou WAV de 20 a 45 segundos, até 16 MB. O áudio é decodificado localmente e não é salvo. A análise usa o primeiro canal, compara a energia de cada nota com perfis maiores e menores e oferece duas hipóteses. Acordes relativos, afinação, modulações e ruído podem confundir o resultado. Confirme de ouvido. A análise não extrai o áudio do YouTube.
3. Escolha o tom, depois uma sugestão ou escreva a sequência real. A mudança de tom transpõe todas as cifras por semitons e mantém a qualidade dos acordes. Ao trocar de maior para menor, escolha outra sugestão. Aceita acordes maiores, menores, com sétima dominante e menores com sétima. Não aceita inversões com barra nem extensões como maj7. A tela pode exibir bemóis equivalentes a sustenidos.
4. Exemplo em Sol maior — G D Em C a 76 BPM. Use um acorde por compasso em 4/4, até 32 compassos. Se um acorde durar dois compassos, repita a cifra. Silencie baixo ou piano e toque junto. A base usa gravações individuais em loop, com síntese de reserva. Não há separação de faixas, reconhecimento automático de cifras, sincronização com o vídeo ou exportação de áudio.
5. Salvar música atualiza a selecionada. Para outra, escolha Nova música primeiro. Salve antes de trocar de aba ou instrumento. O ritmo e os canais ativos são temporários. O histórico salva exercícios concluídos a partir desta versão.

## 6. Testes

```powershell
.\.venv\Scripts\python.exe manage.py test --settings=config.test_settings
node tests/sonare.test.cjs
```

O primeiro comando isola os testes em SQLite. Use Node.js 18 ou superior para os testes musicais. Não execute testes contra o Supabase de produção.

O fluxo em .github/workflows executa os testes em push e pull request quando o GitHub Actions está habilitado. Ele usa SQLite isolado e não precisa de segredos do Supabase.
