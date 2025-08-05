Add sections for Employee and Department APIs:

Diff

 # Scalable Node.js Application with Multiple MS SQL Databases & Docker

 This project provides a robust, scalable, and maintainable Node.js application built with Express.js, featuring **multiple MS SQL database connections**, Redis caching, JWT authentication, and Docker for containerization. It follows a layered architecture (Controller, Service, Data), incorporates robust error handling, logging, and performance profiling.

 ## Features

 * **Node.js & Express.js:** Fast, unopinionated, and minimalist web framework.
 * **Multiple MS SQL Database Connections:** Seamlessly connect and interact with different MS SQL databases (e.g., `mainDb`, `analyticsDb`) from a single application.
 * **Stored Procedure Calls:** Efficiently execute MS SQL stored procedures for data operations.
+* **Employee Management (CRUD):** Full CRUD operations for employees using MS SQL Stored Procedures.
+* **Department Management (CRUD):** Full CRUD operations for departments using direct MS SQL queries.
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
+│   └── candidateInterviewController.js  <-- NEW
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
+│   └── candidateInterviewQueries.js     <-- NEW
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
+│   └── candidateInterviewModel.js       <-- NEW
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
+│   └── candidateInterviewRoutes.js      <-- NEW
 ├── services/
 │   ├── userService.js
 │   ├── employeeService.js
 │   ├── departmentService.js
 │   ├── taskService.js
 │   ├── blogPostService.js
 │   ├── productService.js
 │   ├── complaintService.js
+│   └── candidateInterviewService.js     <-- NEW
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
## Getting Started

### Prerequisites

* **Node.js** (v18 or higher recommended)
* **npm** or **Yarn**
* **Docker Desktop** (or Docker Engine and Docker Compose)

### 1. Clone the Repository

```
git clone <your-repository-url>
cd your-nodejs-app
```
2. Configure Environment Variables
Create a .env file in the root directory based on the provided .env.example. This file will hold sensitive information and environment-specific settings.

Bash

cp .env.example .env
Edit the .env file and fill in your actual database credentials and other secrets. Ensure your database passwords are strong and keep them secure!

3. Install Dependencies
Bash

npm install
npm install swagger-ui-express swagger-jsdoc
npm install sequelize tedious
npm install multer
npm install mongoose
# or
yarn install
4. Database Setup (MS SQL Server)
The docker-compose.yml file sets up two separate MS SQL Server containers. You'll need to:

Connect to mssql_main_db (via host port 1433):

Create a database named NodeJSDemoDB.

Create a Users table with columns like UserId INT IDENTITY(1,1) PRIMARY KEY, Username NVARCHAR(50), Email NVARCHAR(100), PasswordHash NVARCHAR(255), Role NVARCHAR(50).

Create the stored procedures GetUserById and CreateUser as demonstrated in the data/userQueries.js section of the code explanation.

Create the Users table (if not already present).

Create the Departments table.

Create the Employees table.

Create the stored procedures GetUserById, CreateUser, SP_CreateEmployee, SP_GetEmployeeById, SP_GetAllEmployees, SP_UpdateEmployee, and SP_DeleteEmployee.

Refer to the SQL script provided in the "Database Setup (MS SQL)" section of the project code for exact table and stored procedure definitions.

Connect to mssql_analytics_db (via host port 1434):

Create a database named AnalyticsDB.

Create any tables and stored procedures (e.g., GetDailyActiveUsers) required for your analytics data, matching the calls in data/userQueries.js.

You can use SQL Server Management Studio (SSMS) or Azure Data Studio to connect to these instances.

5. Run with Docker Compose
This command will build your Node.js application image, and start all services (Node.js app, two MS SQL instances, Redis cache).

Bash

docker-compose up --build
The application will be accessible at http://localhost:3000.

6. Test the API
Use tools like Postman, Insomnia, or curl to test the API endpoints.

Example Endpoints:

User Management:

POST http://localhost:3000/api/users/register

POST http://localhost:3000/api/users/login

GET http://localhost:3000/api/users/1 (Protected)

GET http://localhost:3000/api/users/analytics?date=2025-07-31 (Protected, Analytics DB)

+* Department Management (Direct Queries):

POST http://localhost:3000/api/departments (Protected, Admin role)

   ```json
   {
       "departmentName": "Engineering",
       "location": "Building A"
   }
   ```
GET http://localhost:3000/api/departments (Protected, Admin/User role)

GET http://localhost:3000/api/departments/1 (Protected, Admin/User role)

PUT http://localhost:3000/api/departments/1 (Protected, Admin role)

   ```json
   {
       "location": "Building B"
   }
   ```
DELETE http://localhost:3000/api/departments/1 (Protected, Admin role)

+* Employee Management (Stored Procedures):

POST http://localhost:3000/api/employees (Protected, Admin role)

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
GET http://localhost:3000/api/employees (Protected, Admin/User role)

GET http://localhost:3000/api/employees/1 (Protected, Admin/User role)

PUT http://localhost:3000/api/employees/1 (Protected, Admin role)

   ```json
   {
       "salary": 80000.00
   }
   ```
DELETE http://localhost:3000/api/employees/1 (Protected, Admin role)

Development
For local development with hot-reloading:

Uncomment the volumes section for the app service in docker-compose.yml.

The command for the app service is already set to npm run dev.

Run docker-compose up --build.


1.5. How to Access Swagger UI
After running your application (docker-compose up --build), open your browser and navigate to:

http://localhost:3000/api-docs

You will see the interactive API documentation.


How to Test ERROR
Start your application: docker-compose up --build (or npm start, npm run dev).

Test 404: Go to http://localhost:3000/nonexistent-route in your browser. You should see your custom 404 page.

Test 500: To simulate a 500 error, you can temporarily add a route that explicitly throws an error before your error handler:

JavaScript

// In server.js, before the 404 handler
app.get('/test-500', (req, res, next) => {
  // Simulate an internal server error
  const error = new Error('This is a simulated internal server error.');
  error.status = 500; // Or just let it default to 500
  next(error); // Pass the error to the error handling middleware
});
Then, go to http://localhost:3000/test-500 in your browser. You should see your custom 500 page.


## Explanation of Hybrid Approach and Key Points
Hybrid Data Access:

User, Employee, Department CRUD operations still use the mssql package with direct queries or stored procedures via data/dbConnections.js.

Task CRUD operations now exclusively use Sequelize via data/sequelize.js and data/taskQueries.js.

Sequelize Initialization (data/sequelize.js):

A new Sequelize instance is created, configured to connect to your mainDb.

The Task model is defined with DataTypes mapping to your MS SQL table columns.

A "dummy" Employee model is created only for association purposes. It doesn't perform CRUD operations itself but allows Sequelize to understand the AssignedToEmployeeId foreign key relationship. This is crucial for eager loading (include: { model: Employee, as: 'assignee' }) when fetching tasks.

connectSequelize() and closeSequelizeConnection() are provided for managing the Sequelize connection lifecycle.

server.js Updates:

Both initializeDatabaseConnections() (for mssql pools) and connectSequelize() are called in Promise.all during application startup to ensure all database connections are ready.

Similarly, both closeAllConnections() and closeSequelizeConnection() are called during graceful shutdown.

Logging: A dedicated sequelizeLogger is created to log Sequelize's verbose output (e.g., generated SQL queries) to a separate logs/sequelize.log file, keeping your main combined.log cleaner.

Swagger Documentation: The swagger.js file is updated with the Task schema and the JSDoc comments in routes/taskRoutes.js will generate the API documentation for the new endpoints.



How to Test the Blog API
Ensure DB Table is Created: Run the SQL script for the BlogPosts table.

Start your application: docker-compose up --build

Create a Public Blog Post (with or without file):

Endpoint: POST http://localhost:3000/api/blogs/public

Headers: No Authorization header needed.

Body (multipart/form-data):

title: "My Awesome Public Post"

content: "This is some great content for my blog."

authorName: "Public User"

blogImage: (Select an image file from your computer)

Expected Response: 201 Created with a message like "Blog post submitted for review" and the created post details (status will be "Draft").

You can omit the blogImage field if you don't want to upload a file.

View Public Blog Posts:

Endpoint: GET http://localhost:3000/api/blogs

Headers: No Authorization header needed.

Expected Response: An empty array initially, because no posts are "Published" yet.

Login as Admin:

POST http://localhost:3000/api/users/login with your admin credentials to get a JWT.

View Draft Blog Posts (Admin Only):

Endpoint: GET http://localhost:3000/api/blogs?status=Draft

Headers: Authorization: Bearer <ADMIN_JWT_TOKEN>

Expected Response: A list of your newly created draft posts.

Publish a Blog Post (Admin Only):

Get the postId of a draft post from the previous step.

Endpoint: PUT http://localhost:3000/api/blogs/<POST_ID>/publish

Headers: Authorization: Bearer <ADMIN_JWT_TOKEN>

Body: (Empty)

Expected Response: 200 OK with { "message": "Blog post published successfully" }.

View Public Blog Posts Again:

Endpoint: GET http://localhost:3000/api/blogs

Headers: No Authorization header needed.

Expected Response: Your published blog post should now appear in the list.

Access Uploaded File: If you uploaded an image, you can access it directly via http://localhost:3000/uploads/blogs/<FILENAME>. The filename will be in the filePath field of the blog post response.


5. How to Test the Product API with Multiple Files
Ensure DB Table is Created: Run the SQL script for the ProductImages table and ensure ImageUrl is dropped from Products.

Start your application: docker-compose up --build

Login as Admin: Get a JWT.

Create a Product with Multiple Images (Admin Only):

Endpoint: POST http://localhost:3000/api/products

Headers: Authorization: Bearer <ADMIN_JWT_TOKEN>

Body (multipart/form-data):

name: "Luxury Smartwatch"

description: "Advanced smartwatch with health tracking."

price: 299.99

stock: 50

category: "Wearables"

productImages: (Select multiple image files from your computer, e.g., watch1.jpg, watch2.png)

Expected Response: 201 Created. The product object in the response should now include an images array with details about the uploaded files.

Get Product by ID (User or Admin):

Get the productId from the create response.

Endpoint: GET http://localhost:3000/api/products/<PRODUCT_ID>

Headers: Authorization: Bearer <USER_OR_ADMIN_JWT_TOKEN>

Expected Response: 200 OK with the product and its associated images array.

Update a Product (Admin Only):

Endpoint: PUT http://localhost:3000/api/products/<PRODUCT_ID>

Headers: Authorization: Bearer <ADMIN_JWT_TOKEN>

Body (multipart/form-data):

description: "Updated description for the smartwatch."

stock: 45

productImages: (Select new image files to add, e.g., watch3.jpeg)

deleteImageIds: [<IMAGE_ID_1>, <IMAGE_ID_2>] (Replace with actual ImageIds from the images array of the product you want to delete). Remember to send this as a JSON string!

Expected Response: 200 OK. Verify by fetching the product again. The description/stock should be updated, new images added, and specified images deleted
Contributing


5. How to Test the Complaint API
Ensure DB Tables are Created:

Run the SQL script for the Complaints table in your mssql_main_db.

The MongoDB Complaint collection will be created automatically by Mongoose when the first document is inserted.

Start your application:

Bash

docker-compose up --build
Important: Ensure mongodb service starts successfully. If you enable authentication in docker-compose.yml, make sure MONGO_URI in app service's environment variables is updated correctly.

Login as a User (or Admin):

POST http://localhost:3000/api/users/login to get a JWT.

Create a Complaint (User or Admin):

Endpoint: POST http://localhost:3000/api/complaints

Headers: Authorization: Bearer <JWT_TOKEN>

Body (JSON):

JSON

{
    "title": "Leaky Faucet in Bathroom",
    "description": "The faucet in the third-floor bathroom has a continuous drip, wasting water.",
    "reportedBy": "John Doe",
    "contactEmail": "john.doe@example.com"
}
Expected Response: 201 Created with the new complaint details, including complaintId (from MS SQL) and mongoDocId (from MongoDB).

Verification:

Check your MS SQL Complaints table. You should see the new record with ComplaintId and MongoDocId populated.

Connect to your MongoDB container (e.g., using mongosh or MongoDB Compass on localhost:27017). In the NodeJSDemoMongoDB database, you should find a complaints collection with the corresponding document.

Get All Complaints (User or Admin):

Endpoint: GET http://localhost:3000/api/complaints

Headers: Authorization: Bearer <JWT_TOKEN>

Expected Response: 200 OK with a list of complaints. Crucially, this data is retrieved ONLY from MS SQL.

Get Complaint by ID (User or Admin):

Get the complaintId from a previous response.

Endpoint: GET http://localhost:3000/api/complaints/<COMPLAINT_ID>

Headers: Authorization: Bearer <JWT_TOKEN>

Expected Response: 200 OK with the specific complaint's details. Again, this is from MS SQL.

Update a Complaint (User or Admin):

Endpoint: PUT http://localhost:3000/api/complaints/<COMPLAINT_ID>

Headers: Authorization: Bearer <JWT_TOKEN>

Body (JSON):

JSON

{
    "status": "InProgress",
    "description": "Technician assigned, repair scheduled for tomorrow."
}
Expected Response: 200 OK with { "message": "Complaint updated successfully" }.

Verification: Check both MS SQL and MongoDB. The status and description should be updated in both databases.

Delete a Complaint (Admin Only):

Endpoint: DELETE http://localhost:3000/api/complaints/<COMPLAINT_ID>

Headers: Authorization: Bearer <ADMIN_JWT_TOKEN>

Expected Response: 200 OK with { "message": "Complaint deleted successfully" }.

Verification: Check both MS SQL and MongoDB. The record should be deleted from both.


5. How to Test the Candidate Interview API
Start your application:

Bash

docker-compose up --build
Login as an Admin:

Get a JWT from POST http://localhost:3000/api/users/login with an admin user's credentials.

Create an Interview (Admin Only):

Endpoint: POST http://localhost:3000/api/interviews

Headers: Authorization: Bearer <ADMIN_JWT_TOKEN>

Body (JSON):

JSON

{
  "candidateName": "John Doe",
  "interviewerName": "Jane Smith",
  "interviewDate": "2024-10-28T14:30:00Z",
  "notes": "Candidate was on time. Good grasp of fundamental concepts.",
  "score": 7.5
}
Expected Response: 201 Created with the new interview document, including its _id.

Get All Interviews (User or Admin):

Endpoint: GET http://localhost:3000/api/interviews

Headers: Authorization: Bearer <USER_OR_ADMIN_JWT_TOKEN>

Expected Response: 200 OK with a list of interview documents.

Get Interview by ID (User or Admin):

Use the _id from the create response.

Endpoint: GET http://localhost:3000/api/interviews/<_id>

Headers: Authorization: Bearer <USER_OR_ADMIN_JWT_TOKEN>

Expected Response: 200 OK with the specific interview's details.

Update an Interview (Admin Only):

Use the _id from the create response.

Endpoint: PUT http://localhost:3000/api/interviews/<_id>

Headers: Authorization: Bearer <ADMIN_JWT_TOKEN>

Body (JSON):

JSON

{
  "status": "Completed",
  "feedback": "Hired. A great fit for the team."
}
Expected Response: 200 OK with the updated document.

Delete an Interview (Admin Only):

Use the _id from the create response.

Endpoint: DELETE http://localhost:3000/api/interviews/<_id>

Headers: Authorization: Bearer <ADMIN_JWT_TOKEN>

Expected Response: 200 OK with { "message": "Interview deleted successfully" }.

Feel free to open issues or submit pull requests.

License
This project is open-sourced under the MIT License.