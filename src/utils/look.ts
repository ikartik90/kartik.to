/**
 * Every page is served in Newline's look; this takes it off before first paint at `?look=current`. Only a full load asks
 * the address, so the choice lasts while the visitor moves around the site and a plain link always opens in Newline's.
 */
export const LOOK_SCRIPT = `(function(){try{if(new URLSearchParams(location.search).get('look')==='current')document.documentElement.removeAttribute('data-look')}catch(e){}})()`;
