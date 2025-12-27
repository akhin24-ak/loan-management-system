import { Box, Typography, Link } from '@mui/material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        mt: 20,
        py: 2,
        textAlign: 'center',
        backgroundColor: 'transparent',
      }}
    >
      <Typography variant="body2" color="text.secondary">
        Designed &amp; built by{' '}
        <Link
          href="https://akhin24-ak.github.io/akhin-portfolio/"
          target="_blank"
          rel="noopener noreferrer"
          underline="none"
          sx={{
            fontWeight: 'bold',
            color: 'primary.main',
            '&:hover': {
              textDecoration: 'underline',
            },
          }}
        >
          Akhin
        </Link>
      </Typography>
    </Box>
  );
};

export default Footer;
