// The one place that listens for keys on the whole page. A key pressed while a modal dialog is open belongs to that dialog: the browser closes
// it on Escape, but the page behind would hear the same press and act on it too. So anything that opens over a page is a <dialog> shown with showModal().
export function shortcuts(act) {
  addEventListener('keydown', (e) => { if (!(e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog:modal'))) act(e); });
}
