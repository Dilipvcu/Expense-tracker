import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import '../App.css';
import { Container, Grid, Card, CardContent, Typography, Paper, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';
import ExpenseForm from './ExpenseForm';
import ExpenseList from './ExpenseList';
import ExpenseChart from './ExpenseChart';
import TimeFilter from './TimeFilter';

function Home() {
  const [expenses, setExpenses] = useState([]);
  const [filterType, setFilterType] = useState('All');
  const [timeFilter, setTimeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currency, setCurrency] = useState('USD');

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

  const { userId, token } = useAuth();

  const fetchExpenses = useCallback(async () => {
    if (!userId || !token) return;
    const response = await fetch(`http://localhost:5001/users/${userId}/expenses`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error('Failed to fetch expenses');
    }
    const data = await response.json();
    setExpenses(data);
  }, [userId, token]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const addExpense = async (expense) => {
    if (!userId || !token) return;
    try {
      const response = await fetch(`http://localhost:5001/users/${userId}/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(expense),
      });
      if (!response.ok) {
        throw new Error('Failed to add expense');
      }
      await fetchExpenses(); // Refresh list
    } catch (err) {
      console.error('Error adding expense:', err);
    }
  };

  const deleteExpense = async (id) => {
    if (!userId || !token) return;
    try {
      const response = await fetch(`http://localhost:5001/users/${userId}/expenses/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to delete expense');
      }
      await fetchExpenses(); // Refresh list
    } catch (err) {
      console.error('Error deleting expense:', err);
    }
  };


  // Helper function to filter expenses by time period
  const filterExpensesByTime = (expenses, timeFilter) => {
    if (timeFilter === 'all') return expenses;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return expenses.filter(expense => {
      if (!expense.date) return false;

      const expenseDate = new Date(expense.date);

      switch (timeFilter) {
        case 'today':
          return expenseDate >= today;
        case 'week':
          const weekAgo = new Date(today);
          weekAgo.setDate(today.getDate() - 7);
          return expenseDate >= weekAgo;
        case 'month':
          const monthAgo = new Date(today);
          monthAgo.setMonth(today.getMonth() - 1);
          return expenseDate >= monthAgo;
        default:
          return true;
      }
    });
  };

  const timeFilteredExpenses = filterExpensesByTime(expenses, timeFilter);
  const typeFilteredExpenses = filterType === 'All'
    ? timeFilteredExpenses
    : timeFilteredExpenses.filter(expense => expense.type === filterType);
  const filteredExpenses = categoryFilter === 'All'
    ? typeFilteredExpenses
    : typeFilteredExpenses.filter(expense => expense.category === categoryFilter);

  const earnings = expenses.filter(expense => expense.type === 'Earning');
  const expenseItems = expenses.filter(expense => expense.type === 'Expense');

  const earningsData = earnings.reduce((acc, earning) => {
    const convertedAmount = earning.amount * exchangeRates[currency];
    const existing = acc.find(item => item.category === earning.category);
    if (existing) {
      existing.total += convertedAmount;
    } else {
      acc.push({ category: earning.category, total: convertedAmount });
    }
    return acc;
  }, []);

  const expensesData = expenseItems.reduce((acc, expense) => {
    const convertedAmount = expense.amount * exchangeRates[currency];
    const existing = acc.find(item => item.category === expense.category);
    if (existing) {
      existing.total += convertedAmount;
    } else {
      acc.push({ category: expense.category, total: convertedAmount });
    }
    return acc;
  }, []);

  const totalEarnings = earnings.reduce((sum, earning) => sum + (earning.amount * exchangeRates[currency]), 0);
  const totalExpenses = expenseItems.reduce((sum, expense) => sum + (expense.amount * exchangeRates[currency]), 0);

  return (
    <Container maxWidth="lg" className="App">
      <Typography variant="h2" component="h1" gutterBottom>
        Expense Tracker
      </Typography>
      <TimeFilter timeFilter={timeFilter} onTimeFilterChange={setTimeFilter} />
      <Card elevation={3} sx={{ mb: 3 }}>
        <CardContent>
          <ExpenseForm onAddExpense={addExpense} />
        </CardContent>
      </Card>
      <Grid container spacing={3} className="filter-container">
        <Grid item xs={12} md={4}>
          <Paper elevation={2} sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>Filter by Type</Typography>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="filter-select">
              <option value="All">All</option>
              <option value="Earning">Earnings</option>
              <option value="Expense">Expenses</option>
            </select>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={2} sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>Filter by Category</Typography>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="filter-select">
              <option value="All">All Categories</option>
              {[...new Set(expenses.map(expense => expense.category))].map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={2} sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>Currency</Typography>
            <FormControl fullWidth>
              <InputLabel>Currency</InputLabel>
              <Select
                value={currency}
                label="Currency"
                onChange={(e) => setCurrency(e.target.value)}
              >
                <MenuItem value="USD">USD ($)</MenuItem>
                <MenuItem value="EUR">EUR (€)</MenuItem>
                <MenuItem value="GBP">GBP (£)</MenuItem>
                <MenuItem value="INR">INR (₹)</MenuItem>
              </Select>
            </FormControl>
          </Paper>
        </Grid>
      </Grid>
      <Card elevation={3} sx={{ mb: 3 }}>
        <CardContent>
          <ExpenseList expenses={filteredExpenses} onDelete={deleteExpense} currency={currency} />
        </CardContent>
      </Card>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card elevation={3} sx={{ textAlign: 'center', p: 3 }}>
            <CardContent>
              <TrendingUp color="success" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="success.main">
                {getSymbol(currency)}{totalEarnings.toFixed(2)}
              </Typography>
              <Typography variant="h6">Total Earnings</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card elevation={3} sx={{ textAlign: 'center', p: 3 }}>
            <CardContent>
              <TrendingDown color="error" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="error.main">
                {getSymbol(currency)}{totalExpenses.toFixed(2)}
              </Typography>
              <Typography variant="h6">Total Expenses</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Grid container spacing={3} className="chart">
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <ExpenseChart data={earningsData} title="Earnings Breakdown by Category" />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <ExpenseChart data={expensesData} title="Expenses Breakdown by Category" />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}

export default Home;
