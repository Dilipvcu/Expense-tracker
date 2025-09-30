import React from 'react';
import { Card, CardContent, Typography, Button, Box } from '@mui/material';
import { Delete } from '@mui/icons-material';

const ExpenseItem = ({ expense, onDelete, currency }) => {
  const exchangeRates = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    INR: 83.5,
  };

  const getSymbol = (curr) => {
    switch (curr) {
      case 'EUR': return '€';
      case 'GBP': return '£';
      case 'INR': return '₹';
      default: return '$';
    }
  };

  const convertedAmount = (expense.amount * exchangeRates[currency]).toFixed(2);

  const handleDelete = async () => {
    await fetch(`http://localhost:5001/expenses/${expense.id}`, {
      method: 'DELETE',
    });
    onDelete(expense.id);
  };

  return (
    <Card elevation={2} sx={{ mb: 2, borderRadius: 2 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h6" component="h3" gutterBottom>
              {expense.title}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Amount: {getSymbol(currency)}{convertedAmount}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Category: {expense.category}
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="error"
            startIcon={<Delete />}
            onClick={handleDelete}
            sx={{ minWidth: 'auto' }}
          >
            Delete
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ExpenseItem;
