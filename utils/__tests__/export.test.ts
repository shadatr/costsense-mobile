import * as FileSystem from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import {
  exportExpensesToCSV,
  exportBudgetsToCSV,
  generateExpenseReport,
  exportAllDataAsJSON,
} from '../export'

jest.mock('expo-file-system')
jest.mock('expo-sharing')

describe('Export utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(FileSystem.writeAsStringAsync as jest.Mock).mockResolvedValue(undefined)
    ;(Sharing.isAvailableAsync as jest.Mock).mockResolvedValue(true)
    ;(Sharing.shareAsync as jest.Mock).mockResolvedValue(undefined)
  })

  describe('exportExpensesToCSV', () => {
    it('should export expenses to CSV', async () => {
      const expenses = [
        {
          id: '1',
          amount: 100,
          description: 'Test expense',
          date: '2024-01-01',
          category: { name: 'Food', icon: '🍔' },
          bankAccount: { bankName: 'Test Bank' },
        },
      ] as any

      const result = await exportExpensesToCSV(expenses)

      expect(result.success).toBe(true)
      expect(FileSystem.writeAsStringAsync).toHaveBeenCalled()
      expect(Sharing.shareAsync).toHaveBeenCalled()
    })

    it('should handle expenses without description or bank account', async () => {
      const expenses = [
        {
          id: '1',
          amount: 100,
          description: null,
          date: '2024-01-01',
          category: { name: 'Food' },
          bankAccount: null,
        },
      ] as any

      const result = await exportExpensesToCSV(expenses)

      expect(result.success).toBe(true)
    })

    it('should handle export errors', async () => {
      ;(FileSystem.writeAsStringAsync as jest.Mock).mockRejectedValue(
        new Error('Write failed')
      )

      const result = await exportExpensesToCSV([])

      expect(result.success).toBe(false)
      expect(result.error).toBeDefined()
    })
  })

  describe('exportBudgetsToCSV', () => {
    it('should export budgets to CSV', async () => {
      const budgets = [
        {
          id: '1',
          name: 'Monthly Budget',
          totalAmount: 1000,
          period: 'monthly',
          startDate: '2024-01-01',
          endDate: '2024-01-31',
          isActive: true,
        },
      ] as any

      const result = await exportBudgetsToCSV(budgets)

      expect(result.success).toBe(true)
      expect(FileSystem.writeAsStringAsync).toHaveBeenCalled()
      expect(Sharing.shareAsync).toHaveBeenCalled()
    })
  })

  describe('generateExpenseReport', () => {
    it('should generate expense report', async () => {
      const expenses = [
        {
          id: '1',
          amount: 100,
          description: 'Groceries',
          date: '2024-01-01',
          category: { name: 'Food', icon: '🍔' },
        },
        {
          id: '2',
          amount: 50,
          description: 'Gas',
          date: '2024-01-02',
          category: { name: 'Transport', icon: '🚗' },
        },
      ] as any

      const startDate = new Date('2024-01-01')
      const endDate = new Date('2024-01-31')

      const result = await generateExpenseReport(expenses, startDate, endDate)

      expect(result.success).toBe(true)
      expect(FileSystem.writeAsStringAsync).toHaveBeenCalled()

      const reportContent = (FileSystem.writeAsStringAsync as jest.Mock).mock.calls[0][1]
      expect(reportContent).toContain('EXPENSE REPORT')
      expect(reportContent).toContain('Total Expenses: ₺150.00')
      expect(reportContent).toContain('Food')
      expect(reportContent).toContain('Transport')
    })

    it('should calculate category percentages correctly', async () => {
      const expenses = [
        {
          id: '1',
          amount: 75,
          description: 'Food',
          date: '2024-01-01',
          category: { name: 'Food' },
        },
        {
          id: '2',
          amount: 25,
          description: 'Gas',
          date: '2024-01-02',
          category: { name: 'Transport' },
        },
      ] as any

      const result = await generateExpenseReport(
        expenses,
        new Date(),
        new Date()
      )

      const reportContent = (FileSystem.writeAsStringAsync as jest.Mock).mock.calls[0][1]
      expect(reportContent).toContain('75.0%') // Food is 75%
      expect(reportContent).toContain('25.0%') // Transport is 25%
    })
  })

  describe('exportAllDataAsJSON', () => {
    it('should export all data as JSON', async () => {
      const data = {
        expenses: [{ id: '1', amount: 100 }] as any,
        budgets: [{ id: '1', totalAmount: 1000 }] as any,
        categories: [{ id: '1', name: 'Food' }] as any,
      }

      const result = await exportAllDataAsJSON(data)

      expect(result.success).toBe(true)
      expect(FileSystem.writeAsStringAsync).toHaveBeenCalled()

      const jsonContent = (FileSystem.writeAsStringAsync as jest.Mock).mock.calls[0][1]
      const parsedData = JSON.parse(jsonContent)
      expect(parsedData).toEqual(data)
    })
  })
})
