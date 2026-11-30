# Travessia de Macacu (Atlas Macacu)

Jogo de corrida pelo município de Cachoeiras de Macacu, em 7 fases (mais uma fase extra temática para cada personagem), das lavouras de São José da Boa Morte até o Pico da Caledônia. O jogador escolhe um dos personagens do Atlas (Lontrilha e os super-heróis geológicos), coleta cartas do Atlas, desvia de obstáculos e responde a uma pergunta no posto ao fim de cada fase.

## Arquivos
- `index.html`, `css/style.css`: telas e menus (estilo do Atlas).
- `js/fases.js`: **conteúdo das fases** (textos de apresentação, fotos, cartas e perguntas). Para mudar um texto, edite só este arquivo.
- `js/jogo.js`: o jogo (desenho, controles, pontuação).
- `js/config.js`: tamanho das fases, link do PDF e **Firebase** (ranking online).
- `img/`: fotos do Atlas usadas na apresentação das fases e os personagens.
- `firestore.rules`: regras do Firebase para **os três jogos** (Onde fica?, Palavra do Atlas e Travessia).

## Publicar no GitHub Pages
1. Crie um repositório (por exemplo, `travessia-de-macacu`) e envie todo o conteúdo, com as pastas `css`, `js` e `img`.
2. **Settings → Pages → Branch: main / (root) → Save**.
3. Em `js/config.js`, troque `firebase: null` pelo bloco `firebaseConfig` do seu projeto do Firebase.
4. No Firebase, em **Firestore → Regras**, cole o conteúdo de `firestore.rules` e publique.

## Dicas para o professor
- `.../index.html?fase=3` abre direto na fase 3 (útil para mostrar uma fase em aula). Essas partidas não vão para o ranking.
- Pontos: itens (+10), cartas do Atlas (+150), fase concluída (+500), pergunta certa (+300 e +1 vida), vidas que sobrarem no fim (+200 cada). No nível difícil os pontos valem ×1,5; no normal, ×1,2.
