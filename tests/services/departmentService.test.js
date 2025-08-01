// __tests__/services/departmentService.test.js
const departmentService = require('../../services/departmentService');
const departmentQueries = require('../../data/departmentQueries');
const cache = require('../../utils/cache');
const logger = require('../../utils/logger'); // Import logger for mocking if needed

// Mock the dependencies of departmentService
jest.mock('../../data/departmentQueries');
jest.mock('../../utils/cache');
jest.mock('../../utils/logger'); // Mock logger to prevent actual logging during tests

describe('Department Service', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('createDepartment', () => {
    it('should create a department and invalidate cache', async () => {
      const departmentData = {
        departmentName: 'HR',
        location: 'Floor 1'
      };
      departmentQueries.createDepartment.mockResolvedValue(1); // Mock successful creation with ID 1

      const result = await departmentService.createDepartment(departmentData);

      expect(departmentQueries.createDepartment).toHaveBeenCalledWith(departmentData);
      expect(cache.deleteCache).toHaveBeenCalledWith('allDepartments');
      expect(result).toEqual({ id: 1, ...departmentData });
    });

    it('should throw an error if department creation fails', async () => {
      const departmentData = {
        departmentName: 'Invalid',
        location: 'Unknown'
      };
      const error = new Error('Database error during creation');
      departmentQueries.createDepartment.mockRejectedValue(error);

      await expect(departmentService.createDepartment(departmentData)).rejects.toThrow('Database error during creation');
      expect(departmentQueries.createDepartment).toHaveBeenCalledWith(departmentData);
      expect(cache.deleteCache).not.toHaveBeenCalled(); // Cache should not be deleted on failure
    });
  });

  describe('getDepartmentById', () => {
    const mockDepartment = {
      departmentId: 1,
      departmentName: 'HR',
      location: 'Floor 1'
    };

    it('should return department from cache if available', async () => {
      cache.getCache.mockResolvedValue(mockDepartment);

      const result = await departmentService.getDepartmentById(1);

      expect(cache.getCache).toHaveBeenCalledWith('department:1');
      expect(departmentQueries.getDepartmentById).not.toHaveBeenCalled();
      expect(result).toEqual(mockDepartment);
    });

    it('should fetch department from DB and set cache if not in cache', async () => {
      cache.getCache.mockResolvedValue(null); // Not in cache
      departmentQueries.getDepartmentById.mockResolvedValue(mockDepartment); // Found in DB

      const result = await departmentService.getDepartmentById(1);

      expect(cache.getCache).toHaveBeenCalledWith('department:1');
      expect(departmentQueries.getDepartmentById).toHaveBeenCalledWith(1);
      expect(cache.setCache).toHaveBeenCalledWith('department:1', mockDepartment, expect.any(Number));
      expect(result).toEqual(mockDepartment);
    });

    it('should return null if department not found in DB', async () => {
      cache.getCache.mockResolvedValue(null);
      departmentQueries.getDepartmentById.mockResolvedValue(null);

      const result = await departmentService.getDepartmentById(999);

      expect(cache.getCache).toHaveBeenCalledWith('department:999');
      expect(departmentQueries.getDepartmentById).toHaveBeenCalledWith(999);
      expect(cache.setCache).not.toHaveBeenCalled(); // Cache should not be set for null
      expect(result).toBeNull();
    });
  });

  describe('getAllDepartments', () => {
    const mockDepartments = [{
      departmentId: 1,
      departmentName: 'HR'
    }, {
      departmentId: 2,
      departmentName: 'Finance'
    }];

    it('should return all departments from cache if available', async () => {
      cache.getCache.mockResolvedValue(mockDepartments);

      const result = await departmentService.getAllDepartments();

      expect(cache.getCache).toHaveBeenCalledWith('allDepartments');
      expect(departmentQueries.getAllDepartments).not.toHaveBeenCalled();
      expect(result).toEqual(mockDepartments);
    });

    it('should fetch all departments from DB and set cache if not in cache', async () => {
      cache.getCache.mockResolvedValue(null); // Not in cache
      departmentQueries.getAllDepartments.mockResolvedValue(mockDepartments); // Found in DB

      const result = await departmentService.getAllDepartments();

      expect(cache.getCache).toHaveBeenCalledWith('allDepartments');
      expect(departmentQueries.getAllDepartments).toHaveBeenCalled();
      expect(cache.setCache).toHaveBeenCalledWith('allDepartments', mockDepartments, expect.any(Number));
      expect(result).toEqual(mockDepartments);
    });

    it('should return empty array if no departments found in DB', async () => {
      cache.getCache.mockResolvedValue(null);
      departmentQueries.getAllDepartments.mockResolvedValue([]);

      const result = await departmentService.getAllDepartments();

      expect(cache.getCache).toHaveBeenCalledWith('allDepartments');
      expect(departmentQueries.getAllDepartments).toHaveBeenCalled();
      expect(cache.setCache).not.toHaveBeenCalled(); // Cache should not be set for empty array
      expect(result).toEqual([]);
    });
  });

  describe('updateDepartment', () => {
    it('should update a department and invalidate caches', async () => {
      const departmentId = 1;
      const updateData = {
        location: 'New Building'
      };
      departmentQueries.updateDepartment.mockResolvedValue(true); // Mock successful update

      const result = await departmentService.updateDepartment(departmentId, updateData);

      expect(departmentQueries.updateDepartment).toHaveBeenCalledWith(departmentId, updateData);
      expect(cache.deleteCache).toHaveBeenCalledWith(`department:${departmentId}`);
      expect(cache.deleteCache).toHaveBeenCalledWith('allDepartments');
      expect(result).toBe(true);
    });

    it('should return false if department not found for update', async () => {
      const departmentId = 999;
      const updateData = {
        location: 'Nowhere'
      };
      departmentQueries.updateDepartment.mockResolvedValue(false); // Mock not found

      const result = await departmentService.updateDepartment(departmentId, updateData);

      expect(departmentQueries.updateDepartment).toHaveBeenCalledWith(departmentId, updateData);
      expect(cache.deleteCache).not.toHaveBeenCalled(); // Cache not invalidated if not found
      expect(result).toBe(false);
    });
  });

  describe('deleteDepartment', () => {
    it('should delete a department and invalidate caches', async () => {
      const departmentId = 1;
      departmentQueries.deleteDepartment.mockResolvedValue(true); // Mock successful deletion

      const result = await departmentService.deleteDepartment(departmentId);

      expect(departmentQueries.deleteDepartment).toHaveBeenCalledWith(departmentId);
      expect(cache.deleteCache).toHaveBeenCalledWith(`department:${departmentId}`);
      expect(cache.deleteCache).toHaveBeenCalledWith('allDepartments');
      expect(result).toBe(true);
    });

    it('should return false if department not found for deletion', async () => {
      const departmentId = 999;
      departmentQueries.deleteDepartment.mockResolvedValue(false); // Mock not found

      const result = await departmentService.deleteDepartment(departmentId);

      expect(departmentQueries.deleteDepartment).toHaveBeenCalledWith(departmentId);
      expect(cache.deleteCache).not.toHaveBeenCalled(); // Cache not invalidated if not found
      expect(result).toBe(false);
    });
  });
});