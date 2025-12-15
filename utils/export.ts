import * as FileSystem from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { Expense, Budget, Category } from '@/types'

// Export expenses to CSV
export async function exportExpensesToCSV(expenses: Expense[]) {
  try {
    // Create CSV header
    let csv = 'Date,Description,Amount,Category,Bank Account\n'

    // Add rows
    expenses.forEach((expense) => {
      const date = new Date(expense.date).toLocaleDateString()
      const description = (expense.description || '').replace(/,/g, ';') // Replace commas
      const amount = expense.amount.toFixed(2)
      const category = expense.category?.name || 'Uncategorized'
      const bankAccount = expense.bankAccount?.bankName || 'N/A'

      csv += `${date},${description},${amount},${category},${bankAccount}\n`
    })

    // Save to file
    const fileName = `expenses_${new Date().toISOString().split('T')[0]}.csv`
    const fileUri = FileSystem.documentDirectory + fileName

    await FileSystem.writeAsStringAsync(fileUri, csv, {
      encoding: FileSystem.EncodingType.UTF8,
    })

    // Share the file
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Export Expenses',
        UTI: 'public.comma-separated-values-text',
      })
    } else {
      throw new Error('Sharing is not available on this device')
    }

    return { success: true, fileUri }
  } catch (error: any) {
    console.error('Error exporting expenses to CSV:', error)
    return { success: false, error: error.message }
  }
}

// Export budgets to CSV
export async function exportBudgetsToCSV(budgets: Budget[]) {
  try {
    let csv = 'Budget Name,Total Amount,Period,Start Date,End Date,Active\n'

    budgets.forEach((budget) => {
      const name = budget.name.replace(/,/g, ';')
      const amount = budget.totalAmount.toFixed(2)
      const period = budget.period
      const startDate = new Date(budget.startDate).toLocaleDateString()
      const endDate = new Date(budget.endDate).toLocaleDateString()
      const isActive = budget.isActive ? 'Yes' : 'No'

      csv += `${name},${amount},${period},${startDate},${endDate},${isActive}\n`
    })

    const fileName = `budgets_${new Date().toISOString().split('T')[0]}.csv`
    const fileUri = FileSystem.documentDirectory + fileName

    await FileSystem.writeAsStringAsync(fileUri, csv, {
      encoding: FileSystem.EncodingType.UTF8,
    })

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Export Budgets',
        UTI: 'public.comma-separated-values-text',
      })
    }

    return { success: true, fileUri }
  } catch (error: any) {
    console.error('Error exporting budgets to CSV:', error)
    return { success: false, error: error.message }
  }
}

// Generate simple text report
export async function generateExpenseReport(
  expenses: Expense[],
  startDate: Date,
  endDate: Date
) {
  try {
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)
    const categoryTotals: { [key: string]: number } = {}

    expenses.forEach((expense) => {
      const categoryName = expense.category?.name || 'Uncategorized'
      categoryTotals[categoryName] = (categoryTotals[categoryName] || 0) + expense.amount
    })

    // Create report
    let report = '=== EXPENSE REPORT ===\n\n'
    report += `Period: ${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}\n`
    report += `Total Expenses: ₺${totalExpenses.toFixed(2)}\n`
    report += `Number of Transactions: ${expenses.length}\n\n`
    report += '=== SPENDING BY CATEGORY ===\n\n'

    Object.entries(categoryTotals)
      .sort(([, a], [, b]) => b - a)
      .forEach(([category, amount]) => {
        const percentage = ((amount / totalExpenses) * 100).toFixed(1)
        report += `${category}: ₺${amount.toFixed(2)} (${percentage}%)\n`
      })

    report += '\n=== DETAILED TRANSACTIONS ===\n\n'
    expenses.forEach((expense) => {
      report += `${new Date(expense.date).toLocaleDateString()}: ₺${expense.amount.toFixed(2)} - ${expense.description || 'No description'} (${expense.category?.name || 'Uncategorized'})\n`
    })

    const fileName = `expense_report_${new Date().toISOString().split('T')[0]}.txt`
    const fileUri = FileSystem.documentDirectory + fileName

    await FileSystem.writeAsStringAsync(fileUri, report, {
      encoding: FileSystem.EncodingType.UTF8,
    })

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/plain',
        dialogTitle: 'Expense Report',
      })
    }

    return { success: true, fileUri }
  } catch (error: any) {
    console.error('Error generating expense report:', error)
    return { success: false, error: error.message }
  }
}

// Export all data as JSON backup
export async function exportAllDataAsJSON(data: {
  expenses: Expense[]
  budgets: Budget[]
  categories: Category[]
}) {
  try {
    const jsonData = JSON.stringify(data, null, 2)

    const fileName = `costsense_backup_${new Date().toISOString().split('T')[0]}.json`
    const fileUri = FileSystem.documentDirectory + fileName

    await FileSystem.writeAsStringAsync(fileUri, jsonData, {
      encoding: FileSystem.EncodingType.UTF8,
    })

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: 'Export All Data',
      })
    }

    return { success: true, fileUri }
  } catch (error: any) {
    console.error('Error exporting all data:', error)
    return { success: false, error: error.message }
  }
}
