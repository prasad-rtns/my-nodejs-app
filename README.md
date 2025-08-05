# Scalable Node.js Application with Multiple MS SQL Databases & Docker

This project provides a robust, scalable, and maintainable Node.js application built with Express.js, featuring **multiple MS SQL database connections**, Redis caching, JWT authentication, and Docker for containerization. It follows a layered architecture (Controller, Service, Data), incorporates robust error handling, logging, and performance profiling.

## Features

* **Node.js & Express.js:** Fast, unopinionated, and minimalist web framework.
* **Multiple MS SQL Database Connections:** Seamlessly connect and interact with different MS SQL databases (e.g., mainDb, analyticsDb) from a single application.
* **Stored Procedure Calls:** Efficiently execute MS SQL stored procedures for data operations.
* **Employee Management (CRUD):** Full CRUD operations for employees using MS SQL Stored Procedures.
* **Department Management (CRUD):** Full CRUD operations for departments using direct MS SQL queries.
* **Redis Caching:** Improve performance and reduce database load for frequently accessed data.
* **JWT Authentication:** Secure API endpoints with JSON Web Tokens for user authentication and authorization.
* **Layered Architecture:** Clear separation of concerns with Controllers, Services, and Data (Queries/DB Connections) layers.
* **Centralized Error Handling:** Global error middleware to catch and manage application errors consistently.
* **Winston Logger:** Configurable logging for different environments and log levels.
* **Request Profiler:** Middleware to measure and log API request execution times.
* **Middleware:** Custom middleware for request logging, authentication, and authorization.
* **Joi Validation:** Robust input validation for incoming request payloads.
* **Docker & Docker Compose:** Containerize the entire application stack (Node.js app, MS SQL instances, Redis) for consistent development and deployment environments.
* **Graceful Shutdown:** Ensures proper cleanup and database connection closure on application termination.

## Project Structure

```bash
my-nodejs-app/
├── config/
│   ├── default.js
│   └── development.js
├── controllers/
│   ├── userController.js
│   ├── employeeController.js
│   ├── departmentController.js
│   ├── taskController.js
│   ├── blogPostController.js
│   ├── productController.js
│   ├── complaintController.js
│   └── candidateInterviewController.js  <-- NEW
├── data/
│   ├── dbConnections.js
│   ├── sequelize.js
│   ├── mongoConnection.js
│   ├── userQueries.js
│   ├── employeeQueries.js
│   ├── departmentQueries.js
│   ├── taskQueries.js
│   ├── blogPostQueries.js
│   ├── productQueries.js
│   ├── complaintQueries.js
│   └── candidateInterviewQueries.js     <-- NEW
├── middlewares/
│   ├── authMiddleware.js
│   ├── errorHandler.js
│   ├── profiler.js
│   └── requestLogger.js
├── models/
│   ├── userModel.js
│   ├── employeeModel.js
│   ├── departmentModel.js
│   ├── taskModel.js
│   ├── blogPostModel.js
│   ├── productModel.js
│   ├── complaintModel.js
│   └── candidateInterviewModel.js       <-- NEW
├── public/
│   └── errors/
│       ├── 404.html
│       └── 500.html
│   └── uploads/
│       ├── blogs/
│       └── products/
├── routes/
│   ├── userRoutes.js
│   ├── employeeRoutes.js
│   ├── departmentRoutes.js
│   ├── taskRoutes.js
│   ├── blogPostRoutes.js
│   ├── productRoutes.js
│   ├── complaintRoutes.js
│   └── candidateInterviewRoutes.js      <-- NEW
├── services/
│   ├── userService.js
│   ├── employeeService.js
│   ├── departmentService.js
│   ├── taskService.js
│   ├── blogPostService.js
│   ├── productService.js
│   ├── complaintService.js
│   └── candidateInterviewService.js     <-- NEW
├── utils/
│   ├── cache.js
│   ├── jwt.js
│   ├── logger.js
│   ├── tokenBlacklist.js
│   └── upload.js
├── .dockerignore
├── .env.example
├── Dockerfile
├── docker-compose.yml
├── package.json
├── server.js
└── swagger.js
```

## Department Management (Direct Queries)

### POST `/api/departments`
**Headers:** Authorization: Bearer `<ADMIN_JWT>`
```json
{
    "departmentName": "Engineering",
    "location": "Building A"
}
```

### GET `/api/departments`
**Headers:** Authorization: Bearer `<JWT>`

### GET `/api/departments/:id`
**Headers:** Authorization: Bearer `<JWT>`

### PUT `/api/departments/:id`
**Headers:** Authorization: Bearer `<ADMIN_JWT>`
```json
{
    "location": "Building B"
}
```

### DELETE `/api/departments/:id`
**Headers:** Authorization: Bearer `<ADMIN_JWT>`

## Employee Management (Stored Procedures)

### POST `/api/employees`
**Headers:** Authorization: Bearer `<ADMIN_JWT>`
```json
{
    "firstName": "Jane",
    "lastName": "Doe",
    "email": "jane.doe@example.com",
    "phoneNumber": "555-123-4567",
    "jobTitle": "Software Engineer",
    "salary": 75000.00,
    "departmentId": 1
}
```

### GET `/api/employees`
**Headers:** Authorization: Bearer `<JWT>`

### GET `/api/employees/:id`
**Headers:** Authorization: Bearer `<JWT>`

### PUT `/api/employees/:id`
**Headers:** Authorization: Bearer `<ADMIN_JWT>`
```json
{
    "salary": 80000.00
}
```

### DELETE `/api/employees/:id`
**Headers:** Authorization: Bearer `<ADMIN_JWT>`

```bash
docker-compose down
docker-compose build --no-cache
docker-compose up
npx kill-port 3000
```