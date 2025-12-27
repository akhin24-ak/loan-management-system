import { Link } from 'react-router-dom';
import { Container, Typography, Button, Box } from '@mui/material';




const Home = () => {
  return (
    <Container
      maxWidth="sm"
      sx={{
        textAlign: 'center',
        mt: 8,
      }}
    >
      <Typography variant="h3" gutterBottom fontWeight={600}>
        ML-Based Loan Risk Evaluation System
      </Typography>

      <Typography variant="body1" color="text.secondary" paragraph>
        Apply for loans, track your applications, and get data-driven decisions powered by machine learning–based risk prediction.
      </Typography>

      <Box mt={4}>
        <Button
          variant="contained"
          sx={{ mr: 2, px: 4 }}
          component={Link}
          to="/login"
        >
          Login
        </Button>

        <Button
          variant="outlined"
          component={Link}
          to="/register"
          sx={{ px: 4 }}
        >
          Register
        </Button>
      </Box>
    </Container>
  );
};

export default Home;
