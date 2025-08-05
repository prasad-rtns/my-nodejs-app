// middlewares/authMiddleware.js
const jwtUtil = require('../utils/jwt');
const logger = require('../utils/logger');
const config = require('config');
const tokenBlacklist = require('../utils/tokenBlacklist');

const roleHierarchy = config.get('roles.hierarchy');

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    logger.warn('Authentication token missing.');
    return res.status(401).json({ message: 'Authentication token required' });
  }

  logger.info(`authenticateToken:token ${token} found.`);
  
  // This is the correct place for all the token-related logic
  try {
    // Check if the token is blacklisted first
    const blacklisted = await tokenBlacklist.isBlacklisted(token);
    if (blacklisted) {
      logger.warn('Attempted to use a blacklisted token.');
      return res.status(403).json({ message: 'Forbidden: Token has been revoked' });
    }

    const user = jwtUtil.verifyToken(token); // Use jwtUtil here
    logger.info(`jwtUtil_verifyToken:userJSON ${JSON.stringify(user)} found.`);
    req.user = user; // Attach user payload to request (e.g., { id, username, role, exp })
    req.token = token;
    
    // The ONLY successful exit path: call next() here.
    next();
  } catch (err) {
    logger.warn('Invalid or expired authentication token:', err.message);
    return res.status(403).json({ message: 'Auth_1: Invalid or expired token' });
  }
};

/**
 * Middleware to authorize access based on user roles and a defined role hierarchy.
 * @param {string[]} rolesAllowed - An array of roles that are allowed to access the resource.
 */
const authorizeRoles = (rolesAllowed = []) => {
  return (req, res, next) => {
    if (rolesAllowed.length === 0) {
      if (!req.user || !req.user.id) {
        logger.warn('Authorization attempt for unauthenticated user on route with no specific roles.');
        return res.status(401).json({ message: 'Unauthorized: Authentication required' });
      }
      return next();
    }

    // Now, req.user is guaranteed to be set if the authenticateToken middleware was successful
    logger.info(`authorizeRoles:user ${JSON.stringify(req.user)} found.`);
    logger.info(`authorizeRoles:Id ${req.user.id} found`);
    logger.info(`authorizeRoles:Role ${req.user.role} found`);
    
    if (!req.user || !req.user.role) {
      logger.warn('Authorization attempt without user role attached to request.');
      return res.status(401).json({ message: 'Unauthorized: User role not found' });
    }

    const userRole = req.user.role;
    
    const userHasRequiredRole = (currentUserRole, requiredRoles) => {
      if (requiredRoles.includes(currentUserRole)) {
        return true;
      }
      const rolesInheritedByCurrentUser = roleHierarchy[currentUserRole];
      if (rolesInheritedByCurrentUser && rolesInheritedByCurrentUser.length > 0) {
        for (const inheritedRole of rolesInheritedByCurrentUser) {
          if (userHasRequiredRole(inheritedRole, requiredRoles)) {
            return true;
          }
        }
      }
      return false;
    };

    if (userHasRequiredRole(userRole, rolesAllowed)) {
      return next();
    }

    logger.warn(`Forbidden: User with role '${userRole}' tried to access a resource requiring roles: ${rolesAllowed.join(', ')}`);
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  };
};

module.exports = {
  authenticateToken,
  authorizeRoles
};
