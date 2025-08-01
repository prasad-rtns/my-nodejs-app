// __tests__/services/userService.test.js
const userService = require('../../services/userService');
const userQueries = require('../../data/userQueries');
const cache = require('../../utils/cache');
const { hash, compare } = require('bcryptjs'); // Import bcryptjs functions
const jwtUtil = require('../../utils/jwt'); // Import jwtUtil
const logger = require('../../utils/logger'); // Import logger for mocking if needed

// Mock the dependencies of userService
jest.mock('../../data/userQueries');
jest.mock('../../utils/cache');
jest.mock('bcryptjs', () => ({ // Mock bcryptjs directly
  hash: jest.fn(),
  compare: jest.fn(),
}));
jest.mock('../../utils/jwt'); // Mock jwtUtil
jest.mock('../../utils/logger'); // Mock logger to prevent actual logging during tests


describe('User Service', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('createUser', () => {
    it('should create a user, hash password, and invalidate cache', async () => {
      const userData = {
        username: 'newuser',
        email: 'newuser@example.com',
        password: 'Password123!',
        role: 'user'
      };
      hash.mockResolvedValue('hashedPassword123'); // Mock bcrypt hash
      userQueries.createUser.mockResolvedValue(5); // Mock successful creation with ID 5

      const result = await userService.createUser(userData);

      expect(hash).toHaveBeenCalledWith(userData.password, 10);
      expect(userQueries.createUser).toHaveBeenCalledWith(
        userData.username,
        userData.email,
        'hashedPassword123', // Expect hashed password
        userData.role,
        'mainDb'
      );
      expect(cache.deleteCache).toHaveBeenCalledWith(`user_email:${userData.email}`);
      expect(result).toEqual({ id: 5, ...userData, password: userData.password }); // Password is still in returned object as it came in userData
    });

    it('should throw an error if user creation fails', async () => {
      const userData = {
        username: 'failuser',
        email: 'fail@example.com',
        password: 'Password123!',
        role: 'user'
      };
      const error = new Error('DB creation error');
      hash.mockResolvedValue('hashedPassword');
      userQueries.createUser.mockRejectedValue(error);

      await expect(userService.createUser(userData)).rejects.toThrow('DB creation error');
      expect(hash).toHaveBeenCalled();
      expect(userQueries.createUser).toHaveBeenCalled();
      expect(cache.deleteCache).not.toHaveBeenCalled(); // Cache should not be deleted on failure
    });
  });

  describe('getUserById', () => {
    const mockUser = {
      id: 1,
      username: 'john.doe',
      email: 'john.doe@example.com'
    };

    it('should return user from cache if available', async () => {
      cache.getCache.mockResolvedValue(mockUser);

      const result = await userService.getUserById(1);

      expect(cache.getCache).toHaveBeenCalledWith('user:1');
      expect(userQueries.getUserById).not.toHaveBeenCalled();
      expect(result).toEqual(mockUser);
    });

    it('should fetch user from DB and set cache if not in cache', async () => {
      cache.getCache.mockResolvedValue(null); // Not in cache
      userQueries.getUserById.mockResolvedValue(mockUser); // Found in DB

      const result = await userService.getUserById(1);

      expect(cache.getCache).toHaveBeenCalledWith('user:1');
      expect(userQueries.getUserById).toHaveBeenCalledWith(1, 'mainDb');
      expect(cache.setCache).toHaveBeenCalledWith('user:1', mockUser, expect.any(Number));
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found in DB', async () => {
      cache.getCache.mockResolvedValue(null);
      userQueries.getUserById.mockResolvedValue(null);

      const result = await userService.getUserById(999);

      expect(cache.getCache).toHaveBeenCalledWith('user:999');
      expect(userQueries.getUserById).toHaveBeenCalledWith(999, 'mainDb');
      expect(cache.setCache).not.toHaveBeenCalled(); // Cache should not be set for null
      expect(result).toBeNull();
    });
  });

  describe('getUserByEmail', () => {
    const mockUser = {
      id: 1,
      username: 'john.doe',
      email: 'john.doe@example.com',
      passwordHash: 'hashedPassword'
    };

    it('should return user from cache if available', async () => {
      cache.getCache.mockResolvedValue(mockUser);

      const result = await userService.getUserByEmail('john.doe@example.com');

      expect(cache.getCache).toHaveBeenCalledWith('user_email:john.doe@example.com');
      expect(userQueries.getUserByEmail).not.toHaveBeenCalled();
      expect(result).toEqual(mockUser);
    });

    it('should fetch user from DB and set cache if not in cache', async () => {
      cache.getCache.mockResolvedValue(null); // Not in cache
      userQueries.getUserByEmail.mockResolvedValue(mockUser); // Found in DB

      const result = await userService.getUserByEmail('john.doe@example.com');

      expect(cache.getCache).toHaveBeenCalledWith('user_email:john.doe@example.com');
      expect(userQueries.getUserByEmail).toHaveBeenCalledWith('john.doe@example.com', 'mainDb');
      expect(cache.setCache).toHaveBeenCalledWith('user_email:john.doe@example.com', mockUser, expect.any(Number));
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found by email in DB', async () => {
      cache.getCache.mockResolvedValue(null);
      userQueries.getUserByEmail.mockResolvedValue(null);

      const result = await userService.getUserByEmail('nonexistent@example.com');

      expect(cache.getCache).toHaveBeenCalledWith('user_email:nonexistent@example.com');
      expect(userQueries.getUserByEmail).toHaveBeenCalledWith('nonexistent@example.com', 'mainDb');
      expect(cache.setCache).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });

  describe('loginUser', () => {
    const mockUserFromDb = {
      id: 1,
      username: 'testuser',
      email: 'test@example.com',
      passwordHash: 'hashedPassword123',
      role: 'user'
    };
    const mockUserForReturn = {
      id: 1,
      username: 'testuser',
      email: 'test@example.com',
      role: 'user'
    };
    const mockToken = 'mocked.jwt.token';

    it('should return user and token on successful login', async () => {
      // Mock getUserByEmail to return a user
      jest.spyOn(userService, 'getUserByEmail').mockResolvedValue(mockUserFromDb);
      // Mock bcrypt compare to return true (password match)
      compare.mockResolvedValue(true);
      // Mock jwtUtil.generateToken
      jwtUtil.generateToken.mockReturnValue(mockToken);

      const result = await userService.loginUser('test@example.com', 'Password123!');

      expect(userService.getUserByEmail).toHaveBeenCalledWith('test@example.com');
      expect(compare).toHaveBeenCalledWith('Password123!', 'hashedPassword123');
      expect(jwtUtil.generateToken).toHaveBeenCalledWith({ id: 1, username: 'testuser', role: 'user' });
      expect(result).toEqual({ user: mockUserForReturn, token: mockToken });
    });

    it('should return null if user not found', async () => {
      jest.spyOn(userService, 'getUserByEmail').mockResolvedValue(null); // User not found

      const result = await userService.loginUser('nonexistent@example.com', 'anypass');

      expect(userService.getUserByEmail).toHaveBeenCalledWith('nonexistent@example.com');
      expect(compare).not.toHaveBeenCalled(); // No password comparison if user not found
      expect(jwtUtil.generateToken).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('should return null if password does not match', async () => {
      jest.spyOn(userService, 'getUserByEmail').mockResolvedValue(mockUserFromDb); // User found
      compare.mockResolvedValue(false); // Password mismatch

      const result = await userService.loginUser('test@example.com', 'WrongPassword');

      expect(userService.getUserByEmail).toHaveBeenCalledWith('test@example.com');
      expect(compare).toHaveBeenCalledWith('WrongPassword', 'hashedPassword123');
      expect(jwtUtil.generateToken).not.toHaveBeenCalled(); // No token generated on mismatch
      expect(result).toBeNull();
    });

    it('should throw error if getUserByEmail throws', async () => {
      const error = new Error('DB error on user by email');
      jest.spyOn(userService, 'getUserByEmail').mockRejectedValue(error);

      await expect(userService.loginUser('test@example.com', 'Password123!')).rejects.toThrow('DB error on user by email');
      expect(userService.getUserByEmail).toHaveBeenCalledWith('test@example.com');
      expect(compare).not.toHaveBeenCalled();
      expect(jwtUtil.generateToken).not.toHaveBeenCalled();
    });
  });

  describe('getAnalyticsReport', () => {
    const mockReport = [{
      date: '2023-01-01',
      activeUsers: 100
    }];

    it('should retrieve analytics report from user queries', async () => {
      const reportDate = new Date('2023-01-01');
      userQueries.getDailyActiveUsers.mockResolvedValue(mockReport);

      const result = await userService.getAnalyticsReport(reportDate);

      expect(userQueries.getDailyActiveUsers).toHaveBeenCalledWith(reportDate, 'analyticsDb');
      expect(result).toEqual(mockReport);
    });

    it('should throw an error if analytics report retrieval fails', async () => {
      const reportDate = new Date('2023-01-01');
      const error = new Error('Analytics DB error');
      userQueries.getDailyActiveUsers.mockRejectedValue(error);

      await expect(userService.getAnalyticsReport(reportDate)).rejects.toThrow('Analytics DB error');
      expect(userQueries.getDailyActiveUsers).toHaveBeenCalledWith(reportDate, 'analyticsDb');
    });
  });
});