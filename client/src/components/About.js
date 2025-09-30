import React from 'react';
import { Container, Typography, Card, CardContent } from '@mui/material';

function About() {
  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Card elevation={3}>
        <CardContent>
          <Typography variant="h3" component="h1" gutterBottom>
            About Us
          </Typography>
          <Typography variant="body1" paragraph>
            Welcome to our Expense Tracker application! This tool is designed to help you manage your finances effectively by tracking your expenses and earnings.
          </Typography>
          <Typography variant="body1" paragraph>
            With features like categorization, time-based filtering, and visual charts, you can gain insights into your spending habits and make informed financial decisions.
          </Typography>
          <Typography variant="body1" paragraph>
            Our goal is to provide a simple yet powerful way to keep your finances in check.
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
}

export default About;
