// swagger.js
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Node.js Express MS SQL API',
      version: '1.0.0',
      description: 'A scalable Node.js application with Express, MS SQL (multiple DBs), Redis, JWT, and CRUD operations for Users, Employees, Departments (mssql), Tasks (Sequelize), Blog Posts (public creation, admin review/publish with file upload), and Products (Sequelize).',
    },
    servers: [
      {
        url: 'http://localhost:4001/api',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token in the format: `Bearer YOUR_TOKEN`',
        },
      },
      schemas: {
        UserRegister: {
          type: 'object',
          required: ['username', 'email', 'password'],
          properties: {
            username: { type: 'string', example: 'testuser' },
            email: { type: 'string', format: 'email', example: 'test@example.com' },
            password: { type: 'string', format: 'password', example: 'password123' },
            role: { type: 'string', enum: ['user', 'admin'], default: 'user', example: 'user' },
          },
        },
        UserLogin: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'test@example.com' },
            password: { type: 'string', format: 'password', example: 'password123' },
          },
        },
        Department: {
          type: 'object',
          required: ['departmentName'],
          properties: {
            departmentId: { type: 'integer', readOnly: true, example: 1 },
            departmentName: { type: 'string', example: 'Engineering' },
            location: { type: 'string', example: 'Building A' },
          },
        },
        Employee: {
          type: 'object',
          required: ['firstName', 'lastName', 'email'],
          properties: {
            employeeId: { type: 'integer', readOnly: true, example: 101 },
            firstName: { type: 'string', example: 'John' },
            lastName: { type: 'string', example: 'Doe' },
            email: { type: 'string', format: 'email', example: 'john.doe@example.com' },
            phoneNumber: { type: 'string', example: '123-456-7890' },
            hireDate: { type: 'string', format: 'date', example: '2023-01-15' },
            jobTitle: { type: 'string', example: 'Software Engineer' },
            salary: { type: 'number', format: 'float', example: 75000.00 },
            departmentId: { type: 'integer', example: 1 },
          },
        },
        Task: {
          type: 'object',
          required: ['title'],
          properties: {
            taskId: { type: 'integer', readOnly: true, example: 1 },
            title: { type: 'string', example: 'Implement user authentication' },
            description: { type: 'string', example: 'Develop JWT-based authentication for the API.' },
            status: { type: 'string', enum: ['Pending', 'InProgress', 'Completed', 'Cancelled'], default: 'Pending', example: 'InProgress' },
            dueDate: { type: 'string', format: 'date', example: '2025-12-31' },
            assignedToEmployeeId: { type: 'integer', example: 101, description: 'ID of the employee assigned to this task' },
            createdAt: { type: 'string', format: 'date-time', readOnly: true },
            updatedAt: { type: 'string', format: 'date-time', readOnly: true },
            assignee: {
              type: 'object',
              properties: {
                EmployeeId: { type: 'integer', example: 101 },
                FirstName: { type: 'string', example: 'John' },
                LastName: { type: 'string', example: 'Doe' },
                Email: { type: 'string', format: 'email', example: 'john.doe@example.com' }
              }
            }
          },
        },
        BlogPost: {
          type: 'object',
          required: ['title', 'authorName'],
          properties: {
            postId: { type: 'integer', readOnly: true, example: 1 },
            title: { type: 'string', example: 'My Awesome Blog Post' },
            content: { type: 'string', example: 'This is the detailed content of the blog post.' },
            authorName: { type: 'string', example: 'Jane Doe' },
            status: { type: 'string', enum: ['Draft', 'Published', 'Rejected'], default: 'Draft', example: 'Published' },
            filePath: { type: 'string', example: 'uploads/blogs/blogImage-1678888888888-12345.png', description: 'Relative path to the uploaded image file' },
            createdAt: { type: 'string', format: 'date-time', readOnly: true },
            publishedAt: { type: 'string', format: 'date-time', nullable: true, readOnly: true },
            updatedAt: { type: 'string', format: 'date-time', readOnly: true },
          },
        },
        Product: {
          type: 'object',
          required: ['name', 'price', 'stock'],
          properties: {
            productId: { type: 'integer', readOnly: true, example: 1 },
            name: { type: 'string', example: 'Laptop Pro X' },
            description: { type: 'string', example: 'High-performance laptop for professionals.' },
            price: { type: 'number', format: 'float', example: 1299.99 },
            stock: { type: 'integer', example: 50 },
            category: { type: 'string', example: 'Electronics' },
            imageUrl: { type: 'string', format: 'uri', example: 'http://example.com/images/laptop-pro-x.jpg' },
            createdAt: { type: 'string', format: 'date-time', readOnly: true },
            updatedAt: { type: 'string', format: 'date-time', readOnly: true },
          },
        },
        Complaint: {
          type: 'object',
          required: ['title', 'reportedBy', 'contactEmail'],
          properties: {
            complaintId: { type: 'integer', readOnly: true, example: 1 },
            mongoDocId: { type: 'string', readOnly: true, example: '60c72b2f9b1d8c001f8e4d5a', description: 'MongoDB document ID' },
            title: { type: 'string', example: 'Broken AC in Office' },
            description: { type: 'string', example: 'The air conditioning unit in room 305 is not working, making it very hot.' },
            status: { type: 'string', enum: ['Open', 'InProgress', 'Resolved', 'Closed'], default: 'Open', example: 'Open' },
            reportedBy: { type: 'string', example: 'Alice Smith' },
            contactEmail: { type: 'string', format: 'email', example: 'alice.smith@example.com' },
            createdAt: { type: 'string', format: 'date-time', readOnly: true },
            updatedAt: { type: 'string', format: 'date-time', readOnly: true },
          },
        },
        CandidateInterview: {
          type: 'object',
          required: ['candidateName', 'interviewerName', 'interviewDate'],
          properties: {
            _id: { type: 'string', readOnly: true, example: '60c72b2f9b1d8c001f8e4d5b', description: 'MongoDB document ID' },
            candidateName: { type: 'string', example: 'Jane Doe' },
            interviewerName: { type: 'string', example: 'Robert Johnson' },
            interviewDate: { type: 'string', format: 'date-time', example: '2024-10-27T10:00:00Z' },
            status: { type: 'string', enum: ['Scheduled', 'Completed', 'Canceled', 'No Show'], default: 'Scheduled', example: 'Scheduled' },
            notes: { type: 'string', example: 'Candidate demonstrated strong technical skills, but communication could be improved.' },
            score: { type: 'number', minimum: 0, maximum: 10, example: 8.5 },
            feedback: { type: 'string', example: 'Recommend for a second-round interview.' },
            createdAt: { type: 'string', format: 'date-time', readOnly: true },
            updatedAt: { type: 'string', format: 'date-time', readOnly: true },
          },
        },
        // --- NEW: AI Prompt Schema for request body ---
        AIPrompt: {
          type: 'object',
          required: ['message'],
          properties: {
            message: {
              type: 'string',
              description: 'The prompt message to send to the AI.',
              example: 'How to save water consumption from Muscat, Oman and reduce the water bill?',
            },
            provider: {
              type: 'string',
              description: 'The API provider to send to the AI.',
              example: 'openai',
            },
          },
        },
        // --- NEW: AI Response Schema for response body ---
        AIResponse: {
          type: 'object',
          properties: {
            response: {
              type: 'string',
              description: "The AI's generated response.",
              example: "To save water in Muscat, Oman and reduce your bill, focus on efficient irrigation, fix leaks, and consider greywater recycling.",
            },
          },
        },
      },
    },
    // --- NEW: Global Tags Definition ---
    tags: [
      {
        name: 'AI',
        description: 'API interaction endpoints for AI services.',
      },
      // ... (your existing tags like 'Users', 'Employees', 'Departments', etc.)
    ],
    paths: {
      '/users/logout': {
        post: {
          summary: 'Logout user by invalidating the current JWT',
          tags: ['Users'],
          security: [{
            bearerAuth: [],
          }],
          responses: {
            '200': {
              description: 'Successfully logged out (token invalidated)',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      message: {
                        type: 'string',
                        example: 'Logged out successfully'
                      },
                    },
                  },
                },
              },
            },
            '400': {
              description: 'Bad request (e.g., no token provided)',
            },
            '401': {
              description: 'Authentication token required',
            },
            '403': {
              description: 'Forbidden: Invalid or expired token, or token already revoked',
            },
            '500': {
              description: 'Internal server error',
            },
          },
        },
      },
      // --- NEW: AI Prompt Path ---
      '/ai/prompt': {
        post: {
          summary: 'Get a response from the AI model based on a prompt',
          tags: ['AI'],
          security: [
            {
              bearerAuth: [],
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/AIPrompt', // Reference the new schema
                },
              },
            },
          },
          responses: {
            '200': {
              description: 'Successful AI response',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/AIResponse', // Reference the new schema
                  },
                },
              },
            },
            '400': {
              description: 'Invalid input or missing prompt message',
            },
            '401': {
              description: 'Authentication token required',
            },
            '403': {
              description: 'Invalid or expired token',
            },
            '500': {
              description: 'Internal server error',
            },
          },
        },
      },
      // ... (your existing paths for /users, /employees, /departments, /tasks, /blogs, /products, /complaints, /candidateinterviews)
    },
  },
  apis: ['./routes/*.js', './controllers/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
