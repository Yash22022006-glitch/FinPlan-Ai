// Fix: Define and export all necessary types for the application.
export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
}

export interface Job {
  id: string;
  name: string;
  transactions: Transaction[];
}

export interface ChartDataPoint {
  date: string;
  balance: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface RecurringTransaction {
  description: string;
  amount: number;
  frequency: string;
}

export interface CategorizedTransaction {
  description: string;
  category: string;
  amount: number;
}

export interface TransactionAnalysis {
  summary: string;
  recurring: RecurringTransaction[];
  categorized: CategorizedTransaction[];
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  date?: string;
  time?: string;
  notificationPreference?: 'on_time' | '1_hour_before' | '1_day_before';
  notified?: boolean;
}

// Added for the global voice assistant
export interface VoiceCommand {
    name: string;
    args: { [key: string]: any };
}
