// middlewares/authMiddleware.js
const jwt = require('../utils/jwt');
const logger = require('../utils/logger');
const config = require('config'); // <-- IMPORT CONFIG
const tokenBlacklist = require('../utils/tokenBlacklist'); // <-- NEW: Import tokenBlacklist

const roleHierarchy = config.get('roles.hierarchy'); // <-- GET THE ROLE HIERARCHY

const authenticateToken = async  (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    logger.warn('Authentication token missing.');
    return res.status(401).json({ message: 'Authentication token required' });
  }

//   try {
//     const user = jwt.verifyToken(token);
//     req.user = user; // Attach user payload to request (e.g., { id, username, role })
//     next();
//   } catch (err) {
//     logger.warn('Invalid or expired authentication token:', err.message);
//     return res.status(403).json({ message: 'Invalid or expired token' });
//   }
  try {
    // Check if the token is blacklisted first
    const blacklisted = await tokenBlacklist.isBlacklisted(token); // <-- NEW CHECK
    if (blacklisted) {
      logger.warn('Attempted to use a blacklisted token.');
      return res.status(403).json({ message: 'Forbidden: Token has been revoked' });
    }

    const user = jwtUtil.verifyToken(token); // Use jwtUtil here
    req.user = user; // Attach user payload to request (e.g., { id, username, role, exp })
    req.token = token; // <-- NEW: Attach the token itself to the request for logout
    next();
  } catch (err) {
    logger.warn('Invalid or expired authentication token:', err.message);
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

/**
 * Middleware to authorize access based on user roles and a defined role hierarchy.
 * @param {string[]} rolesAllowed - An array of roles that are allowed to access the resource.
 * If empty, it means any authenticated user can access.
 */
const authorizeRoles = (rolesAllowed = []) => { // Default to an empty array
  return (req, res, next) => {
    // If no specific roles are provided, any authenticated user can access.
    // This is useful for endpoints that just require a valid token but no specific role.
    if (rolesAllowed.length === 0) {
      if (!req.user || !req.user.id) { // Ensure user payload exists from authenticateToken
        logger.warn('Authorization attempt for unauthenticated user on route with no specific roles.');
        return res.status(401).json({ message: 'Unauthorized: Authentication required' });
      }
      return next();
    }

    if (!req.user || !req.user.role) {
      logger.warn('Authorization attempt without user role attached to request.');
      return res.status(401).json({ message: 'Unauthorized: User role not found' });
    }

    const userRole = req.user.role;

    /**
     * Recursively checks if the current user's role or any role it inherits from
     * is among the required roles.
     * @param {string} currentUserRole - The role of the current user.
     * @param {string[]} requiredRoles - The roles explicitly allowed for the resource.
     * @returns {boolean} True if the user has the required role (or a higher one in hierarchy), false otherwise.
     */
    const userHasRequiredRole = (currentUserRole, requiredRoles) => {
      // 1. Direct match: If the user's role is directly one of the required roles
      if (requiredRoles.includes(currentUserRole)) {
        return true;
      }

      // 2. Hierarchy check: Check if the user's role inherits any of the required roles
      const rolesInheritedByCurrentUser = roleHierarchy[currentUserRole];

      if (rolesInheritedByCurrentUser && rolesInheritedByCurrentUser.length > 0) {
        // Recursively check each role that the current user's role inherits from
        for (const inheritedRole of rolesInheritedByCurrentUser) {
          if (userHasRequiredRole(inheritedRole, requiredRoles)) {
            return true;
          }
        }
      }
      return false; // No direct match or inherited role found
    };

    if (userHasRequiredRole(userRole, rolesAllowed)) {
      return next(); // User has sufficient permissions
    }

    // If no permission, log and send 403
    logger.warn(`Forbidden: User '${req.user.username}' with role '${userRole}' tried to access a resource requiring roles: ${rolesAllowed.join(', ')}`);
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  };
};

module.exports = {
  authenticateToken,
  authorizeRoles
};