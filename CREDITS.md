# Créditos

## Fotografia

Todas as fotografias vêm do [Unsplash](https://unsplash.com) e são usadas sob a [Licença Unsplash](https://unsplash.com/license).

- O script `scripts/optimize-images.mjs` tratou a cor e redimensionou cada uma.
- O mesmo script recortou `canopy-wide` em formato horizontal e `edge`, `light`, `understory` e `floor` em formato vertical para celulares (`*-tall`).
- Os originais ficam em `assets-src/`.
- Cada imagem publicada em `public/images/` carrega sua origem, embutida no arquivo ou num `.json` ao lado dele.

Os nomes dos fotógrafos não foram verificados, por isso nenhum está listado. Abra o link de cada fonte para encontrar o fotógrafo e acrescentar o crédito, se quiser.

| Arquivo | Onde aparece | Fonte |
| --- | --- | --- |
| `edge` | Abertura | https://images.unsplash.com/photo-1440581572325-0bea30075d9d |
| `threshold-path` | Limiar, placa vertical | https://images.unsplash.com/photo-1507041957456-9c397ce39c97 |
| `threshold-mist` | Limiar, placa horizontal | https://images.unsplash.com/photo-1448375240586-882707db888b |
| `light` | Luz | https://images.unsplash.com/photo-1425913397330-cf8af2ff40a1 |
| `canopy`, `canopy-wide` | Profundidade, copa | https://images.unsplash.com/photo-1513836279014-a89f7a76ae86 |
| `understory` | Profundidade, sub-bosque | https://images.unsplash.com/photo-1453791052107-5c843da62d97 |
| `floor` | Profundidade, chão | https://images.unsplash.com/photo-1500829243541-74b677fecc30 |
| `mist-wide` | Fechamento (telas horizontais) | https://images.unsplash.com/photo-1542273917363-3b1817f69a2d |
| `mist-tall` | Fechamento (telas verticais) | https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9 |

## Tipografia

- [Bodoni Moda](https://fonts.google.com/specimen/Bodoni+Moda), de Owen Earl (indestructible type*), SIL Open Font License 1.1. Hospedada no próprio projeto, com o eixo de tamanho óptico.
- [Albert Sans](https://fonts.google.com/specimen/Albert+Sans), de Andreas Rasmussen, SIL Open Font License 1.1. Hospedada no próprio projeto.

## Bibliotecas

- [GSAP](https://gsap.com) com ScrollTrigger e SplitText (licença padrão do GSAP, gratuita para este uso).
- [Lenis](https://github.com/darkroomengineering/lenis) (MIT).
- [Vite](https://vite.dev) (MIT) e [sharp](https://sharp.pixelplumbing.com) (Apache-2.0), usados apenas no build e na preparação das imagens.
