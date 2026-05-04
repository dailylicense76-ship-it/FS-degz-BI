import * as XLSX from 'xlsx';
import { AccountEntry, FSReport } from '../types';

export async function processExcelFile(file: File): Promise<{
  report: FSReport;
  sheets: string[];
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheets = workbook.SheetNames;
        
        const report: FSReport = {
          assets: [],
          liabilities: [],
          equity: [],
          revenue: [],
          expenses: []
        };

        // If the user has 6 sheets, they might be Assets, Liabilities, Equity, Revenue, Expenses, and a Summary/TB
        // We'll try to guess based on sheet names or just process all if it's one big TB
        
        sheets.forEach(sheetName => {
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];
          
          // Check if sheet name implies a specific quarter
          const sheetQuarterStr = sheetName.match(/Q[1-4]/i)?.[0];
          const sheetQuarter = sheetQuarterStr ? parseInt(sheetQuarterStr.substring(1)) : null;

          jsonData.forEach(row => {
            const name = String(row.Name || row['Account Name'] || row.account || row.Description || '');
            if (!name || name === 'undefined' || name.toLowerCase().includes('total')) return;

            const category = determineCategory(row, sheetName);
            const code = String(row.Code || row['Account Code'] || row.id || '');
            
            // Look for this account in the existing report to merge quarterly data
            const targetList = report[category.toLowerCase() + 's' as keyof FSReport] as AccountEntry[];
            let entry = targetList.find(e => e.name === name || (code && e.code === code));

            if (!entry) {
              entry = {
                code: code,
                name: name,
                category: category,
                q1: 0, q2: 0, q3: 0, q4: 0
              };
              targetList.push(entry);
            }

            // Assign balance to the correct quarter
            const q1Val = Number(row.Q1 || row.q1 || row.Balance || row.Amount || 0);
            const q2Val = Number(row.Q2 || row.q2 || 0);
            const q3Val = Number(row.Q3 || row.q3 || 0);
            const q4Val = Number(row.Q4 || row.q4 || 0);

            if (sheetQuarter && sheetQuarter >= 1 && sheetQuarter <= 4) {
              const key = `q${sheetQuarter}` as 'q1' | 'q2' | 'q3' | 'q4';
              entry[key] = q1Val || q2Val || q3Val || q4Val || 0;
            } else {
              if (q1Val) entry.q1 = q1Val;
              if (q2Val) entry.q2 = q2Val;
              if (q3Val) entry.q3 = q3Val;
              if (q4Val) entry.q4 = q4Val;
            }
          });
        });

        resolve({ report, sheets });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

function determineCategory(row: any, sheetName: string): AccountEntry['category'] {
  const normSheet = sheetName.toLowerCase();
  const normCategory = String(row.Category || row.type || '').toLowerCase();
  
  if (normSheet.includes('asset') || normCategory.includes('asset')) return 'Asset';
  if (normSheet.includes('liab') || normCategory.includes('liab')) return 'Liability';
  if (normSheet.includes('equit') || normCategory.includes('equit')) return 'Equity';
  if (normSheet.includes('rev') || normSheet.includes('inc') || normCategory.includes('rev') || normCategory.includes('inc')) return 'Revenue';
  if (normSheet.includes('exp') || normCategory.includes('exp')) return 'Expense';
  
  // Default logic based on common COA numbering if available
  const code = String(row.Code || row['Account Code'] || '');
  if (code.startsWith('1')) return 'Asset';
  if (code.startsWith('2')) return 'Liability';
  if (code.startsWith('3')) return 'Equity';
  if (code.startsWith('4')) return 'Revenue';
  if (code.startsWith('5') || code.startsWith('6') || code.startsWith('7') || code.startsWith('8') || code.startsWith('9')) return 'Expense';

  return 'Asset'; // Default fallback
}
