import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#0f172a', // navy blue
    },
    secondary: {
      main: '#1e3a8a', // lighter navy
    },
    background: {
      default: 'transparent',
      paper: '#ffffff', // cards, tables
    },
    text: {
      primary: '#0f172a',
      secondary: '#003972ff',
    },
  },

 typography: {
  fontFamily: '"Poppins", "Segoe UI", Roboto, sans-serif',
  h1: { fontWeight: 700 },
  h2: { fontWeight: 700 },
  h3: { fontWeight: 600 },
  h4: { fontWeight: 600 },
  body1: { fontWeight: 400 },
  button: {
    fontWeight: 600,
    textTransform: 'none',
  },
},


  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minHeight: '100vh',
          background: `
            linear-gradient(
              135deg,
              #5689ffff 0%,
              #4778ffff 45%,
              #e2e8f0 100%
            )
          `,
          backgroundAttachment: 'fixed',
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
        },
        contained: {
          backgroundColor: '#0f172a',
          '&:hover': {
            backgroundColor: '#1e3a8a',
          },
        },
        outlined: {
          borderColor: '#0f172a',
          color: '#0f172a',
          '&:hover': {
            borderColor: '#1e3a8a',
            backgroundColor: 'rgba(25, 86, 255, 0.05)',
          },
        },
      },
    },

    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#0f172a',
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
        },
      },
    },
  },
});

export default theme;
