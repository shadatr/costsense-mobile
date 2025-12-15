// User Types
export interface User {
  id: string
  email: string
  name: string | null
  image: string | null
  createdAt: string
}

export interface UserPreferences {
  id: string
  userId: string
  currency: string
  language: string
  notificationsEnabled: boolean
  emailNotifications: boolean
  pushNotifications: boolean
  budgetAlerts: boolean
  theme: string
}

// Category Types
export interface Category {
  id: string
  name: string
  icon: string | null
  color: string | null
  userId: string
  isDefault: boolean
}

// Expense Types
export interface Expense {
  id: string
  userId: string
  amount: number
  description: string | null
  date: string
  categoryId: string
  bankAccountId: string | null
  isRecurring: boolean
  recurrencePattern: string | null
  category?: Category
  bankAccount?: BankAccount
  createdAt: string
  updatedAt: string
}

// Budget Types
export interface Budget {
  id: string
  userId: string
  name: string
  totalAmount: number
  period: string
  startDate: string
  endDate: string
  isActive: boolean
  categoryBudgets?: CategoryBudget[]
  createdAt: string
  updatedAt: string
}

export interface CategoryBudget {
  id: string
  budgetId: string
  categoryId: string
  amount: number
  category?: Category
}

// Bank Account Types
export interface BankAccount {
  id: string
  userId: string
  bankName: string
  accountNumber: string
  accountType: string
  balance: number
  currency: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// Analytics Types
export interface DashboardSummary {
  totalExpenses: number
  budgetUsage: number
  totalIncome: number
  categoryBreakdown: CategoryBreakdown[]
  recentExpenses: Expense[]
}

export interface CategoryBreakdown {
  category: string
  amount: number
  percentage: number
  color: string
}

export interface MonthlyTrend {
  month: string
  monthName: string
  totalExpenses: number
  budgetAmount: number
  budgetUsage: number
}

// API Response Types
export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface ApiError {
  error: string
  message?: string
  details?: string[]
}

// Form Types
export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export interface ExpenseForm {
  amount: string
  description: string
  date: Date
  categoryId: string
  bankAccountId: string
  isRecurring: boolean
  recurrencePattern: 'daily' | 'weekly' | 'monthly' | 'yearly'
}

export interface CategoryForm {
  name: string
  icon: string
  color: string
}

export interface BudgetForm {
  name: string
  totalAmount: string
  period: 'weekly' | 'monthly' | 'yearly'
  startDate: Date
  endDate: Date
  categoryBudgets: Array<{
    categoryId: string
    amount: string
  }>
}

export interface BankAccountForm {
  bankName: string
  accountNumber: string
  accountType: 'checking' | 'savings' | 'credit'
  balance: string
  currency: string
}
