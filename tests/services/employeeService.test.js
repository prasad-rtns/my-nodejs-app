// __tests__/services/employeeService.test.js
const employeeService = require('../../services/employeeService');
const employeeQueries = require('../../data/employeeQueries');
const cache = require('../../utils/cache');
const logger = require('../../utils/logger'); // Import logger for mocking if needed

// Mock the dependencies of employeeService
jest.mock('../../data/employeeQueries');
jest.mock('../../utils/cache');
jest.mock('../../utils/logger'); // Mock logger to prevent actual logging during tests

describe('Employee Service', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('createEmployee', () => {
    it('should create an employee and invalidate cache', async () => {
      const employeeData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        jobTitle: 'Developer'
      };
      employeeQueries.createEmployee.mockResolvedValue(1); // Mock successful creation with ID 1

      const result = await employeeService.createEmployee(employeeData);

      expect(employeeQueries.createEmployee).toHaveBeenCalledWith(employeeData);
      expect(cache.deleteCache).toHaveBeenCalledWith('allEmployees');
      expect(result).toEqual({ id: 1, ...employeeData });
    });

    it('should throw an error if employee creation fails', async () => {
      const employeeData = {
        firstName: 'Fail',
        lastName: 'User',
        email: 'fail@example.com',
        jobTitle: 'QA'
      };
      const error = new Error('Database error');
      employeeQueries.createEmployee.mockRejectedValue(error);

      await expect(employeeService.createEmployee(employeeData)).rejects.toThrow('Database error');
      expect(employeeQueries.createEmployee).toHaveBeenCalledWith(employeeData);
      expect(cache.deleteCache).not.toHaveBeenCalled(); // Cache should not be deleted on failure
    });
  });

  describe('getEmployeeById', () => {
    const mockEmployee = {
      employeeId: 1,
      firstName: 'John',
      lastName: 'Doe'
    };

    it('should return employee from cache if available', async () => {
      cache.getCache.mockResolvedValue(mockEmployee);

      const result = await employeeService.getEmployeeById(1);

      expect(cache.getCache).toHaveBeenCalledWith('employee:1');
      expect(employeeQueries.getEmployeeById).not.toHaveBeenCalled();
      expect(result).toEqual(mockEmployee);
    });

    it('should fetch employee from DB and set cache if not in cache', async () => {
      cache.getCache.mockResolvedValue(null); // Not in cache
      employeeQueries.getEmployeeById.mockResolvedValue(mockEmployee); // Found in DB

      const result = await employeeService.getEmployeeById(1);

      expect(cache.getCache).toHaveBeenCalledWith('employee:1');
      expect(employeeQueries.getEmployeeById).toHaveBeenCalledWith(1);
      expect(cache.setCache).toHaveBeenCalledWith('employee:1', mockEmployee, expect.any(Number));
      expect(result).toEqual(mockEmployee);
    });

    it('should return null if employee not found in DB', async () => {
      cache.getCache.mockResolvedValue(null);
      employeeQueries.getEmployeeById.mockResolvedValue(null);

      const result = await employeeService.getEmployeeById(999);

      expect(cache.getCache).toHaveBeenCalledWith('employee:999');
      expect(employeeQueries.getEmployeeById).toHaveBeenCalledWith(999);
      expect(cache.setCache).not.toHaveBeenCalled(); // Cache should not be set for null
      expect(result).toBeNull();
    });
  });

  // Add more tests for getAllEmployees, updateEmployee, deleteEmployee
  // ...
});