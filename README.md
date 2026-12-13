# [davi.fly](https://davi.fly/)

Meu portfólio em português e inglês. A página inicial reúne a pesquisa sobre WebAudio, o jaatufa e o Sopro. O [blog](https://davi-1337.github.io/) continua no GitHub Pages.

## Rodar localmente

Com Python 3, abra [localhost:8009](http://localhost:8009/) depois de rodar o comando abaixo.

```sh
python3 -m http.server 8009 --bind 127.0.0.1 --directory public
```

O HTML, o CSS e o JavaScript ficam em `public/`. Não há etapa de build. O navegador seleciona português para idiomas `pt` e inglês para os demais. As preferências manuais de idioma e tema ficam no navegador.

## Cloudflare

O Wrangler usa `wrangler.jsonc` para configurar os domínios personalizados. O Worker redireciona a navegação HTTP para HTTPS. A Cloudflare serve os arquivos de mídia, o CSS e o JavaScript diretamente.

```sh
wrangler dev
wrangler deploy --dry-run
wrangler deploy
```

## Créditos

Os quatro exemplos de voz em [Sopro](https://davi.fly/sopro/) são áudios sintéticos do [modo compacto](https://github.com/davi-1337/sopro/tree/main/examples) da Vogal Lab. Veja a [licença](public/assets/sopro-LICENSE.txt) e os [créditos](public/assets/sopro-NOTICE.txt).

As fontes Space Grotesk, IBM Plex Sans e IBM Plex Mono são hospedadas localmente, com as licenças OFL em [public/assets](public/assets).
