import { useEffect } from 'react';

/** Setzt den Titel im Browser-Tab, z. B. "Projekte · ProjectHub" */
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ProjectHub` : 'ProjectHub';
  }, [title]);
}
