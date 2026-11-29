# FLORESTA

Uma página única e cinematográfica que caminha para dentro de uma floresta: orla, limiar, luz, profundidade e névoa.

## Como rodar

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # saída estática em dist/
npm run preview   # serve o build
```

## Publicação

Cada push na branch `main` gera o build e publica o site no GitHub Pages (`.github/workflows/deploy.yml`). O `vite.config.js` usa caminhos relativos, então o mesmo build funciona em qualquer conta, como `usuario.github.io/floresta/`.

## Como foi montado

- `index.html` traz a marcação semântica das cinco cenas. Cada imagem é um `<picture>` com fontes AVIF/WebP de 640 a 2400w e `width`/`height` intrínsecos, para que nada se desloque durante o carregamento.
  - Cada valor de `sizes` corresponde à largura que a foto realmente cobre (por exemplo, `max(100vw, 150vh)` para um quadro 3:2). Assim, telas altas não recebem um arquivo ampliado.
  - Celulares (`max-aspect-ratio: 2/3`) recebem recortes verticais (`*-tall-720/1100`) enquadrados no assunto de cada foto.
- `src/styles.css` dá a cada cena um layout estático primeiro. Quando o movimento reduzido não está ativado, a classe `.motion` (definida antes da primeira pintura) transforma a abertura, a luz e a profundidade em palcos altos com `position: sticky`.
- `src/main.js` liga o scroll suave do Lenis ao GSAP ScrollTrigger e conduz a coreografia:
  - a revelação de abertura;
  - as letras do título se afastando como troncos enquanto você rola para dentro;
  - placas de foto reveladas por máscara, com parallax em duas velocidades;
  - a luz entrando por uma única fresta ensolarada entre dois troncos, com o bosque escuro recuando dos dois lados;
  - o mergulho copa → sub-bosque → chão, com o medidor de profundidade e o texto de cada camada descendo junto;
  - o fechamento na névoa.
- `src/fx/mist.js` é uma névoa em WebGL de baixa resolução feita com ruído fractal. `src/fx/motes.js` desenha a poeira flutuando na luz. Os dois pausam fora da tela ou com a aba oculta.
- `scripts/optimize-images.mjs` (`npm run images [nome...]`) trata a cor de todas as fotografias em direção a uma mesma curva de musgo e sombra, gera os recortes verticais e codifica tudo de `assets-src/` para `public/images/`.
  - Rodar o script de novo reescreve esses arquivos; depois disso, reincorpore a procedência (veja `CREDITS.md`).
  - A posição da fresta de luz em `src/main.js` (`LIGHT_GAP`) depende do foco do recorte `light`, então altere os dois juntos.

## Acessibilidade

- Com movimento reduzido, todas as cenas ficam estáticas e totalmente legíveis: sem scroll suave, sem fixação, sem animação atrelada ao scroll, e a névoa vira um único quadro parado.
- A página tem link para pular ao conteúdo e foco visível em todos os elementos, e os links internos movem o foco para a seção correspondente.
- A navegação se recolhe quando você rola para baixo e volta quando você rola para cima ou chega nela pelo teclado.

## Autoria

Feito por [CloudNine](https://github.com/CloudNine-dav), do [Nuvrix Group](https://github.com/Nuvrix-Group).

## Créditos

Fotografias, fontes e bibliotecas estão listadas em [`CREDITS.md`](CREDITS.md).
