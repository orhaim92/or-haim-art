/**
 * The museum → painting page move. Where the browser has the View Transitions API, the page change
 * is wrapped in one, so the element named `oh-art` on both sides (the painting on the wall, the
 * image on its page) grows from one into the other. Elsewhere it is a plain navigation.
 */
let arrive: (() => void) | null = null;

/** Called by the painting page once it is on screen. */
export function arrived() {
  arrive?.();
  arrive = null;
}

export function withTransition(go: () => void) {
  const doc = document as Document & { startViewTransition?: (update: () => Promise<void>) => unknown };
  if (!doc.startViewTransition) return go();
  doc.startViewTransition(
    () =>
      new Promise<void>((done) => {
        arrive = done;
        go();
        setTimeout(done, 1500); // never hold the screen if the page is slow
      }),
  );
}
