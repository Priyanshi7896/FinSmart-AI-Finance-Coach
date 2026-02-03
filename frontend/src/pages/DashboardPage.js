import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  LinearProgress,
  IconButton,
  Chip,
} from '@mui/material';
import {
  AccountBalanceWallet as WalletIcon,
  Savings as SavingsIcon,
  TrendingUp as TrendingUpIcon,
  Notifications as NotificationsIcon,
  Add as AddIcon,
  ArrowUpward as IncomeIcon,
  ArrowDownward as ExpenseIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/layout/Navbar';

const DashboardPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBalance: 0,
    monthlyIncome: 0,
    monthlyExpense: 0,
    savingsRate: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    // In Day 4, we'll replace this with actual API calls
    setTimeout(() => {
      setStats({
        totalBalance: 45250,
        monthlyIncome: 75000,
        monthlyExpense: 29750,
        savingsRate: 60.3,
      });
      
      setRecentTransactions([
        { id: 1, merchant: 'Amazon', amount: -2499, category: 'Shopping', date: 'Today' },
        { id: 2, merchant: 'Salary', amount: 75000, category: 'Income', date: 'Yesterday' },
        { id: 3, merchant: 'Zomato', amount: -650, category: 'Food', date: '2 days ago' },
        { id: 4, merchant: 'Uber', amount: -320, category: 'Transport', date: '3 days ago' },
      ]);
      
      setGoals([
        { id: 1, name: 'New Laptop', target: 150000, current: 75000, progress: 50, daysLeft: 45 },
        { id: 2, name: 'Vacation', target: 80000, current: 25000, progress: 31.3, daysLeft: 120 },
        { id: 3, name: 'Emergency Fund', target: 200000, current: 125000, progress: 62.5, daysLeft: 180 },
      ]);
      
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return (
      <>
        <Navbar />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <Typography>Loading dashboard...</Typography>
        </Box>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Container maxWidth="xl" sx={{ mt: 3, mb: 4 }}>
        {/* Welcome Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom fontWeight={600}>
            Welcome back, {user?.name}!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Here's your financial overview for {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </Typography>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Total Balance */}
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <WalletIcon color="primary" sx={{ mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    Total Balance
                  </Typography>
                </Box>
                <Typography variant="h4" fontWeight={700}>
                  ₹{stats.totalBalance.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="success.main" sx={{ mt: 1 }}>
                  +2.5% from last month
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Monthly Income */}
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <IncomeIcon color="success" sx={{ mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    Monthly Income
                  </Typography>
                </Box>
                <Typography variant="h4" fontWeight={700}>
                  ₹{stats.monthlyIncome.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Next: 15th {new Date().toLocaleDateString('en-US', { month: 'short' })}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Monthly Expense */}
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <ExpenseIcon color="error" sx={{ mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    Monthly Expense
                  </Typography>
                </Box>
                <Typography variant="h4" fontWeight={700}>
                  ₹{stats.monthlyExpense.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="error.main" sx={{ mt: 1 }}>
                  -8% from last month
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Savings Rate */}
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <SavingsIcon color="info" sx={{ mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    Savings Rate
                  </Typography>
                </Box>
                <Typography variant="h4" fontWeight={700}>
                  {stats.savingsRate}%
                </Typography>
                <Typography variant="body2" color="success.main" sx={{ mt: 1 }}>
                  +5.2% from target
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Recent Transactions */}
          <Grid item xs={12} md={7}>
            <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" fontWeight={600}>
                  Recent Transactions
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => window.location.href = '/transactions'}
                >
                  Add Transaction
                </Button>
              </Box>

              {recentTransactions.map((transaction) => (
                <Box
                  key={transaction.id}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    py: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    '&:last-child': { borderBottom: 'none' },
                  }}
                >
                  <Box>
                    <Typography variant="body1" fontWeight={500}>
                      {transaction.merchant}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {transaction.category} • {transaction.date}
                    </Typography>
                  </Box>
                  <Typography
                    variant="h6"
                    color={transaction.amount > 0 ? 'success.main' : 'error.main'}
                    fontWeight={600}
                  >
                    {transaction.amount > 0 ? '+' : ''}₹{Math.abs(transaction.amount).toLocaleString()}
                  </Typography>
                </Box>
              ))}
            </Paper>
          </Grid>

          {/* Goals Progress */}
          <Grid item xs={12} md={5}>
            <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" fontWeight={600}>
                  Goals Progress
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => window.location.href = '/goals'}
                >
                  New Goal
                </Button>
              </Box>

              {goals.map((goal) => (
                <Box key={goal.id} sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body1" fontWeight={500}>
                      {goal.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {goal.progress}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={goal.progress}
                    sx={{ height: 8, borderRadius: 4, mb: 1 }}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">
                      ₹{goal.current.toLocaleString()} of ₹{goal.target.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {goal.daysLeft} days left
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Paper>
          </Grid>

          {/* AI Insights (Placeholder) */}
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrendingUpIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  AI Insights
                </Typography>
              </Box>
              <Box sx={{ p: 2, bgcolor: 'primary.50', borderRadius: 2 }}>
                <Typography variant="body1" gutterBottom>
                  💡 <strong>Smart Tip:</strong> You're spending 35% more on food delivery this month. 
                  Consider cooking at home twice a week to save ₹2,400.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Based on your spending patterns and saving goals
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </>
  );
};

export default DashboardPage;