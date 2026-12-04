# Projeto Volume

## Como executar
Abra a pasta no VS Code e rode `index.html` com a extensão Live Server os scripts usam ES Modules.

## Mecânicas
- **M1 (mouse):** mover o mouse sobre a árvore solta gravetos (a cada 300 px percorridos). Arraste o item até a fornalha para queimá-lo e somar ao volume (graveto +1, tora +4, tronco +10).
- **M2 (teclado):** coloque 2 itens iguais na bancada e digite `unir` para fundi-los em um item melhor (2 gravetos = 1 tora; 2 toras = 1 tronco).
- **M3 Decaimento:** sem atividade por 2 s, o volume cai 1% a cada 2 s.

## Arquitetura
`state.js` (estado único) → `audio.js` (aplica o volume ao `<audio>`) → `mechanics.js` (M1, M2 e M3) → `app.js` (interface e botões).

## Recursos externos
Não foram usadas bibliotecas nem frameworks externos: apenas HTML, CSS e JavaScript puro.

## Roteiro de demonstração
(descrever)

## Testes realizados
(evidências)