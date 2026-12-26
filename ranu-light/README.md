# Ranu Light

A light theme for phpMyAdmin 5.2, developed at [fikrify/ranu-phpmyadmin](https://github.com/fikrify/ranu-phpmyadmin).

![Screenshot](screen.png)

## Build

`css/theme.css` and `css/theme.rtl.css` are generated from `tailwind/`, starting at `tailwind/theme-light.css`. Edit the sources, then rebuild with Node.js:

```sh
npm ci
npm run build
```

`tailwind/base/icons.css`, `img/` and `fonts/` are included ready to use. The scripts that generate the icons and copy the fonts are in the [source repository](https://github.com/fikrify/ranu-phpmyadmin/tree/v1.3.0/tools).
