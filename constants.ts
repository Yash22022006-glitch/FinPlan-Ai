import type { Job, Transaction } from './types';

// Fix: Explicitly type the transaction arrays to match the `Transaction` interface.
const initialTransactionsJob1: Transaction[] = [
  { id: '1', date: '2023-10-25', description: 'Salary', amount: 50000, type: 'income' },
  { id: '2', date: '2023-10-25', description: 'Rent', amount: 15000, type: 'expense' },
  { id: '3', date: '2023-10-24', description: 'Groceries', amount: 3000, type: 'expense' },
  { id: '4', date: '2023-10-23', description: 'Netflix Subscription', amount: 649, type: 'expense' },
  { id: '5', date: '2023-10-22', description: 'Dinner with friends', amount: 1500, type: 'expense' },
  { id: '6', date: '2023-10-20', description: 'Electricity Bill', amount: 800, type: 'expense' },
  { id: '7', date: '2023-10-15', description: 'Freelance Project', amount: 10000, type: 'income' },
];

// Fix: Explicitly type the transaction arrays to match the `Transaction` interface.
const initialTransactionsJob2: Transaction[] = [
    { id: 's1', date: '2023-10-28', description: 'Graphic Design Gig', amount: 8000, type: 'income' },
    { id: 's2', date: '2023-10-29', description: 'Software Subscription', amount: 1200, type: 'expense' },
    { id: 's3', date: '2023-10-30', description: 'Stock Photos', amount: 500, type: 'expense' },
];


export const initialJobs: Job[] = [
    { 
        id: 'j1', 
        name: 'Job 1',
        transactions: initialTransactionsJob1,
    },
    { 
        id: 'j2', 
        name: 'Job 2',
        transactions: initialTransactionsJob2,
    },
];

// Note: The old exports are kept for compatibility until all components are updated,
// but they are now derived from the new structure.
export const initialTransactions = initialJobs[0]?.transactions || [];
export const initialSecondIncomeTransactions = initialJobs[1]?.transactions || [];