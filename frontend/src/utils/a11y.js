// Hilfen für Barrierefreiheit

/**
 * Text bleibt für Screenreader lesbar, ist aber unsichtbar (z. B. Spaltenkopf "Aktionen").
 * Werte bewusst als Text in px: In MUI-sx bedeutet width: 1 sonst "100 %".
 */
export const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
};
