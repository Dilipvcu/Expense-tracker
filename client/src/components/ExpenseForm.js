import React, { useState } from 'react';
import { TextField, Button, Select, MenuItem, FormControl, InputLabel, Box, Typography, Alert } from '@mui/material';
import { Add } from '@mui/icons-material';

const ExpenseForm = ({ onAddExpense }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('Expense');
const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !amount || !category) return;
    const newExpense = { title, amount: parseFloat(amount), category, type, date };
    try {
      await onAddExpense(newExpense);
      setTitle('');
      setAmount('');
      setCategory('');
      setType('Expense');
      setDate(new Date().toISOString().split('T')[0]);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to add expense');
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Add New Expense
      </Typography>
      {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
      <TextField
        label="Title"
        variant="outlined"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        fullWidth
      />
      <TextField
        label="Amount"
        type="number"
        variant="outlined"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
        fullWidth
      />
      <TextField
        label="Category"
        variant="outlined"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        required
        fullWidth
      />
      <TextField
        label="Date"
        type="date"
        variant="outlined"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
        fullWidth
        InputLabelProps={{ shrink: true }}
      />
      <FormControl fullWidth>
        <InputLabel>Type</InputLabel>
        <Select
          value={type}
          label="Type"
          onChange={(e) => setType(e.target.value)}
        >
          <MenuItem value="Expense">Expense</MenuItem>
          <MenuItem value="Earning">Earning</MenuItem>
        </Select>
      </FormControl>
      <Button
        type="submit"
        variant="contained"
        color="primary"
        startIcon={<Add />}
        sx={{ mt: 2, py: 1.5 }}
      >
        Add Expense
      </Button>
    </Box>
  );
};

export default ExpenseForm;
