# Harbor Dark 1.0.0

A standalone phpMyAdmin 5.2 theme by [Mini Panel](https://mpanel.biz), a lightweight VPS control panel. Mini Panel is not required to use this theme.

## Live demo

Try [Harbor and Harbor Dark](https://pdm.mpanel.biz/) in a standalone phpMyAdmin installation. The demo signs in automatically to read-only sample data; no account is required. Use **Appearance settings → Theme** on the home page to switch palettes. The read-only configuration and demo notice belong to this demonstration site and are not included in the theme package.

## Install

1. Copy the `harbor-dark` folder into phpMyAdmin's `themes/` directory.
2. Keep the bundled `pmahomme` theme: its base CSS, jQuery UI styles and fallback images are used by this theme.
3. With `$cfg['ThemeManager']` enabled, select **Harbor Dark** in phpMyAdmin's **Appearance settings → Theme** list.

Each palette is a complete, independent package. Harbor is light and Harbor Dark is dark; select the palette through phpMyAdmin, not a custom global header script. Neither package changes `config.inc.php`, `config.header.inc.php`, application templates or authentication. No Go runtime, panel account, browser script, CDN, tracking request or Mini Panel endpoint is required.

## Compatibility

Targets phpMyAdmin **5.2.x** (integration checked against **5.2.3**). No compatibility with 5.1 or 6.x is claimed. Uses modern CSS including custom properties, CSS masks and `color-mix()`; use a current browser. An RTL stylesheet imports phpMyAdmin's RTL base and adds direction-specific overrides.

## Design and origin

Blue-and-ink surfaces, orange accents, a dark navigation tree, flatter forms and tables, and locally bundled Geist / Geist Mono fonts with Lucide icon masks. Extracted from Mini Panel source commit `8cd3ff55304cd0f107b82d9a0a637b1a349dda94` and adapted for ordinary phpMyAdmin installations.

The standalone edition preserves phpMyAdmin's name and links, its translated login text and its saved-preference controls. It does not include Mini Panel's logo replacement, sample credentials, theme-switch injection or installer-specific configuration. The author's website is declared in `theme.json` for attribution and support.

## License and support

Harbor's styles are **GPL-3.0-only**, following their Mini Panel source; see `LICENSE`. Embedded Lucide/Feather icon artwork is covered by the ISC/MIT notices in `LICENSE-LUCIDE.txt`. The bundled Geist and Geist Mono fonts are under **SIL OFL 1.1**, see `LICENSE-GEIST.txt`. The unmodified phpMyAdmin base theme remains part of the user's phpMyAdmin installation, not this package.

Support: [Mini Panel issues](https://github.com/marixdev/mini-panel/issues). These themes are maintained by Mini Panel, not the phpMyAdmin team.
