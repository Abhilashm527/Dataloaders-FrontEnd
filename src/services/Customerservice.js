import axios from 'axios';

// Get base URL for customer endpoints - same server as auth (port 8082)
const getCustomerBaseURL = () => {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return import.meta.env.VITE_AUTH_BASE_URL || 'http://localhost:8080/api/v1/mockapi';
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env.REACT_APP_AUTH_BASE_URL || 'http://localhost:8080/api/v1/mockapi';
  }
  return 'http://localhost:8080/api/v1/mockapi';
};

const CUSTOMER_BASE_URL = getCustomerBaseURL();

// Helper to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('accessToken');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

class CustomerService {
  // Get all customers
  static async getAllCustomers() {
    try {
      console.log('Fetching customers from:', `${CUSTOMER_BASE_URL}/customer`);
      const response = await axios.get(
        `${CUSTOMER_BASE_URL}/customer`,
        { headers: getAuthHeaders() }
      );
      console.log('Customers loaded:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching customers:', error);
      throw error;
    }
  }

  // Get a single customer by ID
  static async getCustomerById(customerId) {
    try {
      console.log('Fetching customer:', customerId);
      const response = await axios.get(
        `${CUSTOMER_BASE_URL}/customers/${customerId}`,
        { headers: getAuthHeaders() }
      );
      console.log('Customer loaded:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching customer:', error);
      throw error;
    }
  }

  // Create a new customer
  static async createCustomer(customerData) {
    try {
      console.log('Creating customer:', customerData);
      const payload = {
        name: customerData.name,
        phone: customerData.phone || null,
        address: customerData.address || null,
        email: customerData.email || null
      };
      
      const response = await axios.post(
        `${CUSTOMER_BASE_URL}/customer`,
        payload,
        { headers: getAuthHeaders() }
      );
      console.log('Customer created:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  }

  // Update a customer
  static async updateCustomer(customerId, customerData) {
    try {
      console.log('Updating customer:', customerId, customerData);
      const payload = {
        name: customerData.name,
        phone: customerData.phone || null,
        address: customerData.address || null,
        email: customerData.email || null
      };
      
      const response = await axios.put(
        `${CUSTOMER_BASE_URL}/customers/${customerId}`,
        payload,
        { headers: getAuthHeaders() }
      );
      console.log('Customer updated:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  }

  // Delete a customer
  static async deleteCustomer(customerId) {
    try {
      console.log('Deleting customer:', customerId);
      const response = await axios.delete(
        `${CUSTOMER_BASE_URL}/customers/${customerId}`,
        { headers: getAuthHeaders() }
      );
      console.log('Customer deleted');
      return response.data;
    } catch (error) {
      console.error('Error deleting customer:', error);
      throw error;
    }
  }

  // Bulk reorder customers
  static async bulkReorderCustomers(orderData) {
    try {
      console.log('Reordering customers:', orderData);
      const response = await axios.post(
        `${CUSTOMER_BASE_URL}/customers/reorder`,
        { customers: orderData },
        { headers: getAuthHeaders() }
      );
      console.log('Customers reordered');
      return response.data;
    } catch (error) {
      console.error('Error reordering customers:', error);
      throw error;
    }
  }

  // ==================== TRANSACTION METHODS ====================

  // Get all transactions for a customer
  static async getTransactionsByCustomer(customerId) {
    try {
      console.log('Fetching transactions for customer:', customerId);
      const response = await axios.get(
        `${CUSTOMER_BASE_URL}/customers/${customerId}/transactions`,
        { headers: getAuthHeaders() }
      );
      console.log('Transactions loaded:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  }

  // Get transactions by date range
  static async getTransactionsByDateRange(customerId, startDate, endDate) {
    try {
      console.log('Fetching transactions by date range:', { customerId, startDate, endDate });
      const response = await axios.get(
        `${CUSTOMER_BASE_URL}/customers/${customerId}/transactions`,
        {
          headers: getAuthHeaders(),
          params: { startDate, endDate }
        }
      );
      console.log('Transactions loaded:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching transactions by date range:', error);
      throw error;
    }
  }

  // Create a new transaction
  static async createTransaction(customerId, transactionData) {
    try {
      console.log('Creating transaction:', transactionData);
      const payload = {
        date: transactionData.date,
        product: transactionData.product,
        quantity: parseFloat(transactionData.quantity),
        price: parseFloat(transactionData.price),
        total: parseFloat(transactionData.total),
        paymentStatus: transactionData.paymentStatus || 'pending',
        notes: transactionData.notes || null,
        customerId: customerId
      };
      
      const response = await axios.post(
        `${CUSTOMER_BASE_URL}/customers/${customerId}/transactions`,
        payload,
        { headers: getAuthHeaders() }
      );
      console.log('Transaction created:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  }

  // Update a transaction
  static async updateTransaction(transactionId, transactionData) {
    try {
      console.log('Updating transaction:', transactionId, transactionData);
      const payload = {
        date: transactionData.date,
        product: transactionData.product,
        quantity: parseFloat(transactionData.quantity),
        price: parseFloat(transactionData.price),
        total: parseFloat(transactionData.total),
        paymentStatus: transactionData.paymentStatus || 'pending',
        notes: transactionData.notes || null
      };
      
      const response = await axios.put(
        `${CUSTOMER_BASE_URL}/transactions/${transactionId}`,
        payload,
        { headers: getAuthHeaders() }
      );
      console.log('Transaction updated:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  }

  // Delete a transaction
  static async deleteTransaction(transactionId, customerId) {
    try {
      console.log('Deleting transaction:', transactionId);
      const response = await axios.delete(
        `${CUSTOMER_BASE_URL}/transactions/${transactionId}`,
        {
          headers: getAuthHeaders(),
          params: { customerId }
        }
      );
      console.log('Transaction deleted');
      return response.data;
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  }

  // ==================== FINANCIAL METHODS ====================

  // Generate bill for customer
  static async generateBill(customerId, startDate, endDate) {
    try {
      console.log('Generating bill:', { customerId, startDate, endDate });
      const response = await axios.post(
        `${CUSTOMER_BASE_URL}/customers/${customerId}/bill`,
        { startDate, endDate },
        { headers: getAuthHeaders() }
      );
      console.log('Bill generated:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error generating bill:', error);
      throw error;
    }
  }

  // Get customer balance
  static async getCustomerBalance(customerId) {
    try {
      console.log('Fetching customer balance:', customerId);
      const response = await axios.get(
        `${CUSTOMER_BASE_URL}/customers/${customerId}/balance`,
        { headers: getAuthHeaders() }
      );
      console.log('Customer balance:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching customer balance:', error);
      throw error;
    }
  }

  // Record payment
  static async recordPayment(customerId, paymentData) {
    try {
      console.log('Recording payment:', paymentData);
      const payload = {
        amount: parseFloat(paymentData.amount),
        date: paymentData.date,
        method: paymentData.method || 'cash',
        notes: paymentData.notes || null
      };
      
      const response = await axios.post(
        `${CUSTOMER_BASE_URL}/customers/${customerId}/payment`,
        payload,
        { headers: getAuthHeaders() }
      );
      console.log('Payment recorded:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error recording payment:', error);
      throw error;
    }
  }

  // Get payment history
  static async getPaymentHistory(customerId) {
    try {
      console.log('Fetching payment history:', customerId);
      const response = await axios.get(
        `${CUSTOMER_BASE_URL}/customers/${customerId}/payments`,
        { headers: getAuthHeaders() }
      );
      console.log('Payment history loaded:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching payment history:', error);
      throw error;
    }
  }
}

export default CustomerService;