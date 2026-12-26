/** What the accessibility menu can change. Kept on the visitor's own device only. */
export interface A11yPrefs { text: 0 | 1 | 2; contrast: boolean; links: boolean; motion: boolean }
export const A11Y_KEY = 'ohs-a11y';

/**
 * Runs before the page is painted, so a visitor's choices are there from the first moment.
 * The choices become attributes on <html>; site.css does the rest.
 */
export const A11Y_BOOT = `try{var p=JSON.parse(localStorage.getItem('${A11Y_KEY}')||'{}'),d=document.documentElement.dataset;if(p.text===1||p.text===2)d.text=p.text;if(p.contrast)d.contrast='high';if(p.links)d.links='on';if(p.motion)d.motion='off'}catch(e){}`;
