// Database connectivity test utility
import { createRecord, getRecord } from '../firebase/database';

export const testDatabaseConnectivity = async () => {
  console.log('🧪 Starting database connectivity test...');
  
  try {
    // Test 1: Try to read from staff
    console.log('🧪 Test 1: Reading from staff...');
    const readResult = await getRecord('staff');
    console.log('🧪 Read result:', readResult);
    
    // Test 2: Try to create a simple test record
    console.log('🧪 Test 2: Creating test record...');
    const testData = {
      name: 'Database Test',
      type: 'test',
      timestamp: Date.now()
    };
    
    const createResult = await createRecord('test', testData);
    console.log('🧪 Create test result:', createResult);
    
    if (createResult.success) {
      console.log('✅ Database connectivity test PASSED');
      return { success: true, message: 'Database is working correctly' };
    } else {
      console.log('❌ Database connectivity test FAILED');
      return { success: false, message: createResult.message };
    }
    
  } catch (error) {
    console.error('🧪 Database test error:', error);
    return { success: false, message: error.message };
  }
};

export const testStaffCreation = async () => {
  console.log('👥 Testing staff creation specifically...');
  
  const testStaffData = {
    name: 'Test Staff Member',
    staffId: 'TEST-001',
    department: 'Testing',
    category: 'test',
    contact: {
      phone: '1234567890',
      email: 'test@example.com'
    },
    status: 'Active'
  };
  
  try {
    const result = await createRecord('staff', testStaffData);
    console.log('👥 Staff creation test result:', result);
    return result;
  } catch (error) {
    console.error('👥 Staff creation test error:', error);
    return { success: false, message: error.message };
  }
};