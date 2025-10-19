import React, { useState, useEffect } from 'react';
import AuthPage from './components/AuthPage';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AIAssistant from './components/AIAssistant';
import ChatbotPage from './components/ChatbotPage';
import TodoPage from './components/TodoPage';
import IncomePage from './components/IncomePage';
import VoiceAssistant from './components/VoiceAssistant';

import type { Transaction, Job, TodoItem, VoiceCommand, ChatMessage } from './types';
import { initialJobs } from './constants';
import { getChatResponse } from './services/geminiService';


const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try {
        const storedTodos = localStorage.getItem('todos');
        return storedTodos ? JSON.parse(storedTodos) : [];
    } catch (error) {
        return [];
    }
  });

  // State lifted from ChatInterface
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  const [transactionContext, setTransactionContext] = useState('');
  const [initialChatMessage, setInitialChatMessage] = useState('');
  const [isInitialBotMessageLoading, setIsInitialBotMessageLoading] = useState(false);

  useEffect(() => {
    if (initialChatMessage && messages.length === 0) {
        setMessages([{ role: 'model', text: initialChatMessage }]);
    }
  }, [initialChatMessage, messages.length]);

  const allTransactions = jobs.flatMap(job => job.transactions);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };
  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveTab('dashboard');
  };
  
  const handleSetTransactionContext = async (context: string) => {
    setTransactionContext(context);
    if (context.trim()) {
        setIsInitialBotMessageLoading(true);
        setMessages([]); // Reset chat when context changes
        try {
            const initialResponse = await getChatResponse([], context);
            setInitialChatMessage(initialResponse);
        } catch (error) {
            console.error("Failed to get initial chat message:", error);
            setInitialChatMessage("Hello! I'm ready to help. Ask me anything about your finances.");
        } finally {
            setIsInitialBotMessageLoading(false);
        }
    }
  };

  // Logic lifted from ChatInterface
  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim() || isChatLoading) return;

    const newMessages: ChatMessage[] = [...messages, { role: 'user', text: messageText }];
    setMessages(newMessages);
    setIsChatLoading(true);

    try {
        const responseText = await getChatResponse(newMessages, transactionContext);
        setMessages([...newMessages, { role: 'model', text: responseText }]);
    } catch (error) {
        console.error(error);
        setMessages([...newMessages, { role: 'model', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
        setIsChatLoading(false);
    }
  };
  
  const handleAddTransactionToJob = (jobId: string, newTransaction: Omit<Transaction, 'id'>) => {
    const newTransactionWithId = { ...newTransaction, id: `tx-${Date.now()}` };
    setJobs(prevJobs => prevJobs.map(job => 
      job.id === jobId 
        ? { ...job, transactions: [newTransactionWithId, ...job.transactions] }
        : job
    ));
  };
  
  const handleAddJob = (newJobData: Omit<Job, 'id'>) => {
    const newJob: Job = {
      ...newJobData,
      id: `job-${Date.now()}`,
    };
    setJobs(prevJobs => [...prevJobs, newJob]);
    setActiveTab('income');
  };
  
  const handleEditJob = (jobId: string, newName: string) => {
    setJobs(prevJobs => prevJobs.map(job =>
      job.id === jobId ? { ...job, name: newName } : job
    ));
  };

  const handleAddTodo = (newTodo: Omit<TodoItem, 'id'>) => {
    const newTodoWithId = { ...newTodo, id: `todo-${Date.now()}`};
    setTodos(prev => [newTodoWithId, ...prev]);
  };

  const handleVoiceCommand = (command: VoiceCommand | null) => {
    if (!command || !command.name) return;
    
    const { name, args } = command;

    switch (name) {
        case 'navigate':
            const page = args.page?.toLowerCase().replace(/\s+/g, '-');
            const validTabs = ['dashboard', 'income', 'ai-assistant', 'chatbot', 'todo-list', 'todo'];
            if (page && validTabs.includes(page)) {
                setActiveTab(page.replace('-list', ''));
            }
            break;
        
        case 'addTransaction': {
            const { jobName, description, amount, type, date } = args;
            const targetJob = jobs.find(j => j.name.toLowerCase() === jobName?.toLowerCase());
            if (targetJob && description && amount && type) {
                handleAddTransactionToJob(targetJob.id, {
                    description,
                    amount: parseFloat(amount),
                    type,
                    date: date || new Date().toISOString().split('T')[0],
                });
            }
            break;
        }

        case 'addJob':
            if (args.jobName) {
                handleAddJob({ name: args.jobName, transactions: [] });
            }
            break;

        case 'editJob': {
            const { oldJobName, newJobName } = args;
            const targetJob = jobs.find(j => j.name.toLowerCase() === oldJobName?.toLowerCase());
            if (targetJob && newJobName) {
                handleEditJob(targetJob.id, newJobName);
            }
            break;
        }

        case 'addTodo':
            if (args.task) {
                handleAddTodo({
                    text: args.task,
                    completed: false,
                    date: args.date,
                    time: args.time,
                });
                setActiveTab('todo');
            }
            break;

        case 'sendChatMessage':
            if (args.message) {
                setActiveTab('chatbot');
                handleSendMessage(args.message);
            }
            break;

        default:
            console.warn('Unknown voice command:', command);
    }
  };

  if (!isAuthenticated) {
    return <AuthPage onLoginSuccess={handleLoginSuccess} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard 
          transactions={allTransactions} 
          onAddTransaction={(tx) => {
            if (jobs.length > 0) {
              handleAddTransactionToJob(jobs[0].id, tx);
            }
          }} 
        />;
      case 'income':
        return <IncomePage jobs={jobs} onAddTransactionToJob={handleAddTransactionToJob} onAddJob={handleAddJob} onEditJob={handleEditJob} />;
      case 'ai-assistant':
        return <AIAssistant transactions={allTransactions} transactionContext={transactionContext} setTransactionContext={handleSetTransactionContext} />;
      case 'chatbot':
        return <ChatbotPage 
                    transactionContext={transactionContext} 
                    isWakingUp={isInitialBotMessageLoading} 
                    messages={messages}
                    onSendMessage={handleSendMessage}
                    isChatLoading={isChatLoading}
                />;
      case 'todo':
        return <TodoPage todos={todos} setTodos={setTodos} />;
      default:
        return <Dashboard 
                  transactions={allTransactions} 
                  onAddTransaction={(tx) => {
                    if (jobs.length > 0) {
                      handleAddTransactionToJob(jobs[0].id, tx);
                    }
                  }} 
                />;
    }
  };

  return (
    <div className="flex h-screen bg-background text-text-primary">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onLogout={handleLogout} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background p-6">
          {renderContent()}
        </main>
        <VoiceAssistant onCommand={handleVoiceCommand} />
      </div>
    </div>
  );
};

export default App;
