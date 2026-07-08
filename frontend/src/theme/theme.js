import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#c21a22', dark: '#991b1b', light: '#fef2f2' },
    secondary: { main: '#0f172a' },
    success: { main: '#10b981' },
    warning: { main: '#f59e0b' },
    error: { main: '#ef4444' },
    info: { main: '#3b82f6' },
    background: { default: '#f8fafc', paper: '#ffffff' },
    text: { primary: '#0f172a', secondary: '#475569' }
  },
  typography: {
    fontFamily: ['"Plus Jakarta Sans"', 'Inter', 'Segoe UI', 'sans-serif'].join(','),
    h1: { fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.5px' },
    h2: { fontSize: '1.45rem', fontWeight: 700, letterSpacing: '-0.3px' },
    h3: { fontSize: '1.2rem', fontWeight: 700, letterSpacing: '-0.2px' },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.1px' }
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: { 
      styleOverrides: { 
        root: { 
          borderRadius: 8, 
          padding: '8px 16px', 
          boxShadow: 'none', 
          transition: 'all 0.2s ease-in-out',
          '&:hover': { 
            boxShadow: '0 4px 12px rgba(194, 26, 34, 0.15)',
            transform: 'translateY(-1px)'
          } 
        } 
      } 
    },
    MuiCard: { 
      styleOverrides: { 
        root: { 
          borderRadius: 12, 
          border: '1px solid #e2e8f0', 
          boxShadow: '0 4px 18px rgba(15, 23, 42, 0.04)',
          overflow: 'hidden'
        } 
      } 
    },
    MuiTableCell: { 
      styleOverrides: { 
        head: { 
          fontWeight: 700, 
          color: '#475569', 
          backgroundColor: '#f8fafc', 
          borderBottom: '2px solid #e2e8f0',
          padding: '14px 16px'
        },
        root: {
          padding: '14px 16px',
          borderColor: '#f1f5f9'
        }
      } 
    },
    MuiTextField: {
      defaultProps: {
        size: 'small'
      }
    }
  }
});

export default theme;
