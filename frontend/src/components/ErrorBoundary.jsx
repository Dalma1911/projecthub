import { Component } from 'react';
import { Box, Button, Typography } from '@mui/material';

/**
 * Fängt unerwartete Fehler beim Rendern ab. Statt einer weißen Seite sieht die Person
 * einen Hinweis und kann die Seite neu laden. Fehlerdetails gehen nur in die Konsole.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Unerwarteter Fehler in der Oberfläche', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <Box role="alert" sx={{ textAlign: 'center', py: 10, px: 2 }}>
        <Typography variant="h5" component="h1" gutterBottom>
          Etwas ist schiefgelaufen
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Die Seite konnte nicht angezeigt werden. Bitte laden Sie sie neu.
        </Typography>
        <Button variant="contained" onClick={() => window.location.reload()}>
          Seite neu laden
        </Button>
      </Box>
    );
  }
}
