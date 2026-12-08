// Position of the clicked body row, or -1 for headers and empty space. Astryx Table has no row click.
export function clickedRowIndex(target: EventTarget) {
  const row = target instanceof Element ? target.closest('tbody tr') : null
  return row?.parentElement ? Array.prototype.indexOf.call(row.parentElement.children, row) : -1
}
