// The shader library adds these rules to the page with its first shader, unless they're there. A sheet added to a live
// page has every font read again and the whole page laid out, so they go in before anything is drawn. First in the
// head, as the library puts them: their layer has to come before the page's own.

const SHADER_STYLES = `@layer paper-shaders {
  :where([data-paper-shader]) {
    isolation: isolate;
    position: relative;

    & canvas {
      contain: strict;
      display: block;
      position: absolute;
      inset: 0;
      z-index: -1;
      width: 100%;
      height: 100%;
      border-radius: inherit;
      corner-shape: inherit;
    }
  }
}`;

export const SHADER_STYLES_SCRIPT = `(function(){try{var s=document.createElement('style');s.setAttribute('data-paper-shader','');s.textContent=${JSON.stringify(SHADER_STYLES)};document.head.prepend(s)}catch(e){}})()`;
