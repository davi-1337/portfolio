# [davi.fly](https://davi.fly/)

Meu portfólio em português e inglês. A página inicial reúne a pesquisa sobre WebAudio, o jaatufa e o Sopro. O [blog](https://davi-1337.github.io/) continua no GitHub Pages.

## Rodar localmente

Com Python 3, abra [localhost:8009](http://localhost:8009/) depois de rodar o comando abaixo.

```sh
python3 -m http.server 8009 --bind 127.0.0.1 --directory public
```

O HTML, o CSS e o JavaScript ficam em `public/`. Não há etapa de build. A primeira visita abre em inglês. As bandeiras alternam o idioma do portfólio e selecionam a versão do artigo do Sopro no blog. O navegador guarda o idioma e o tema que você escolher.

## A ilha

Desenhei a assinatura em SVG. Os pinguins, o iglu e a aurora são desenhados em Canvas 2D em uma grade de 112 pixels de altura. O cenário pausa quando sai da tela e começa parado se o sistema pedir menos movimento. Dá pra interagir por toque, mouse ou teclado.

Clique no tucano pra ver ele dar uma volta e pousar de novo na foto. A bandeira ao lado do nome do país mostra a hora de Brasília.

O som de vento usa ruído filtrado com a Web Audio API. Ele só começa se você clicar em “random sounds” e para quando você ouve uma das vozes do Sopro.

## Cloudflare

O Wrangler usa `wrangler.jsonc` para configurar os domínios personalizados. O Worker redireciona a navegação HTTP para HTTPS. A Cloudflare serve os arquivos de mídia, o CSS e o JavaScript diretamente.

```sh
wrangler dev
wrangler deploy --dry-run
wrangler deploy
```

## Créditos

Os quatro exemplos de voz em [Sopro](https://davi-1337.github.io/posts/sopro-ptbr.html) são áudios sintéticos do [modo compacto](https://github.com/davi-1337/sopro/tree/main/examples) da Vogal Lab. Veja a [licença](public/assets/sopro-LICENSE.txt) e os [créditos](public/assets/sopro-NOTICE.txt).

As fontes Space Grotesk, IBM Plex Sans e IBM Plex Mono são hospedadas localmente, com as licenças OFL em [public/assets](public/assets).

As bandeiras vêm do [flag-icons](https://github.com/lipis/flag-icons), distribuído sob a [licença MIT](public/assets/flag-icons-LICENSE.txt).
