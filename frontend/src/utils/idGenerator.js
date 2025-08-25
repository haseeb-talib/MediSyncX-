/**
 * SIMPLE ID GENERATOR
 * 
 * Each module has its own independent ID system starting from 1.
 * IDs are assigned based on the next available sequential number,
 * accounting for gaps created by deletions.
 * 
 * ID Format: PREFIX-NUMBER
 * Examples:
 * - P-01, P-02, P-03 (Patients)
 * - A-01, A-02, A-03 (Appointments)
 * - LT-01, LT-02, LT-03 (Lab Tests)
 * - ST-01, ST-02, ST-03 (Staff)
 */

// Generate ID based on next available sequential number
export const generateNextId = (existingData, prefix) => {
  console.log('generateNextId called with:', { existingData, prefix });
  
  if (!existingData || existingData.length === 0) {
    console.log('No existing data, returning:', `${prefix}-01`);
    return `${prefix}-01`;
  }

  // Extract numeric parts from existing IDs and find the highest number
  const numericIds = existingData
    .map(item => {
      const id = item.testId || item.patientId || item.appointmentId || item.staffId || item.expenseId || item.id;
      console.log('Processing item:', item, 'ID found:', id);
      if (!id) return 0;
      
      // Extract number from format like "LT-02", "P-01", etc.
      const match = id.match(new RegExp(`${prefix}-(\\d+)`));
      const num = match ? parseInt(match[1]) : 0;
      console.log('Extracted number:', num);
      return num;
    })
    .filter(num => num > 0);

  console.log('Numeric IDs found:', numericIds);

  if (numericIds.length === 0) {
    console.log('No valid numeric IDs, returning:', `${prefix}-01`);
    return `${prefix}-01`;
  }

  // Find the highest number and increment
  const maxId = Math.max(...numericIds);
  const nextNumber = maxId + 1;
  const result = `${prefix}-${nextNumber.toString().padStart(2, '0')}`;
  
  console.log('Max ID:', maxId, 'Next number:', nextNumber, 'Result:', result);
  return result;
};

// Specific ID generators for each entity type
export const generatePatientId = (patients) => {
  return generateNextId(patients, 'P');
};

// Generate unified EX ID for both staff and accounts
export const generateUnifiedEXId = (staff, accounts, expenses) => {
  const allEXEntities = [];
  
  // Add staff with EX IDs
  if (staff && Array.isArray(staff)) {
    staff.forEach(item => {
      const id = item.staffId || item.id;
      if (id && /^EX-\d+$/.test(id)) {
        allEXEntities.push({ id });
      }
    });
  }
  
  // Add accounts with EX IDs
  if (accounts && Array.isArray(accounts)) {
    accounts.forEach(item => {
      const id = item.id;
      if (id && /^EX-\d+$/.test(id)) {
        allEXEntities.push({ id });
      }
    });
  }
  
  // Add expenses with EX IDs
  if (expenses && Array.isArray(expenses)) {
    expenses.forEach(item => {
      const id = item.id;
      if (id && /^EX-\d+$/.test(id)) {
        allEXEntities.push({ id });
      }
    });
  }
  
  return generateNextId(allEXEntities, 'EX');
};

export const generateStaffId = (staff, accounts, expenses) => {
  return generateUnifiedEXId(staff, accounts, expenses);
};

export const generateAppointmentId = (appointments) => {
  return generateNextId(appointments, 'A');
};

export const generateLabTestId = (labTests) => {
  return generateNextId(labTests, 'LT');
};

export const generateBloodBankId = (bloodBanks) => {
  return generateNextId(bloodBanks, 'BB');
};

export const generateAccountId = (accounts, staff, expenses) => {
  return generateUnifiedEXId(staff, accounts, expenses);
};

export const generateSettingId = (settings) => {
  return generateNextId(settings, 'SET');
};

export const generateExpenseId = (expenses) => {
  console.log('generateExpenseId called with:', expenses);
  
  // If no expenses exist, start with EX-01
  if (!expenses || expenses.length === 0) {
    console.log('No expenses exist, returning: EX-01');
    return 'EX-01';
  }

  // Extract all expense ID numbers that match the EX-XX format
  const expenseNumbers = expenses
    .map(expense => {
      const id = expense.id;
      console.log('Processing expense ID:', id);
      
      if (!id || typeof id !== 'string') {
        console.log('Invalid ID, skipping:', id);
        return 0;
      }
      
      // Match EX-XX format where XX is one or more digits
      const match = id.match(/^EX-(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        console.log('Extracted expense number:', num);
        return num;
      }
      
      console.log('ID does not match EX-XX format, skipping:', id);
      return 0;
    })
    .filter(num => num > 0);

  console.log('Valid expense numbers found:', expenseNumbers);

  // If no valid expense IDs found, start with EX-01
  if (expenseNumbers.length === 0) {
    console.log('No valid expense IDs found, returning: EX-01');
    return 'EX-01';
  }

  // Find the highest number and add 1
  const maxNumber = Math.max(...expenseNumbers);
  const nextNumber = maxNumber + 1;
  const result = `EX-${nextNumber.toString().padStart(2, '0')}`;
  
  console.log('Max expense number:', maxNumber, 'Next number:', nextNumber, 'Generated ID:', result);
  return result;
};
