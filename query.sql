
USE AnalyticsDB;
GO

-- Create the UserActivityLog table for analytics
CREATE TABLE UserActivityLog (
    LogId INT PRIMARY KEY IDENTITY(1,1),   -- Unique ID for each log entry
    UserId INT,                            -- ID of the user performing the activity (can be NULL if not authenticated)
    ActivityType NVARCHAR(50) NOT NULL,    -- Type of activity (e.g., 'login', 'logout', 'view_product', 'purchase')
    Details NVARCHAR(MAX),                 -- JSON or text field for additional activity details
    IPAddress NVARCHAR(45),                -- IP address from which the activity originated
    Timestamp DATETIME DEFAULT GETDATE()   -- Timestamp of the activity
);
GO


USE NodeJSDemoDB;
GO

-- Create the Users table
CREATE TABLE Users (
    UserId INT PRIMARY KEY IDENTITY(1,1), -- Auto-incrementing primary key
    Username NVARCHAR(50) NOT NULL UNIQUE, -- User's chosen username, must be unique
    Email NVARCHAR(100) NOT NULL UNIQUE,  -- User's email, must be unique and used for login
    PasswordHash NVARCHAR(255) NOT NULL,  -- Stores the hashed password
    Role NVARCHAR(50) DEFAULT 'user',     -- User's role (e.g., 'user', 'admin')
    CreatedAt DATETIME DEFAULT GETDATE(), -- Timestamp for when the user was created
    UpdatedAt DATETIME DEFAULT GETDATE()  -- Timestamp for last update
);
GO
-- Create stored procedures for user management
USE NodeJSDemoDB; -- Or your main database name
CREATE PROCEDURE GetUserById
    @UserId INT
AS
BEGIN
    SELECT UserId, Username, Email, Role FROM Users WHERE UserId = @UserId;
END;

CREATE PROCEDURE CreateUser
    @Username NVARCHAR(50),
    @Email NVARCHAR(100),
    @PasswordHash NVARCHAR(255),
    @Role NVARCHAR(50)
AS
BEGIN
    INSERT INTO Users (Username, Email, PasswordHash, Role)
    VALUES (@Username, @Email, @PasswordHash, @Role);

    SELECT SCOPE_IDENTITY() AS UserId; -- To return the newly created ID
END;


USE NodeJSDemoDB; -- Or your main database name
GO

-- Stored procedure to get a user by their email address
CREATE PROCEDURE GetUserByEmail
    @Email NVARCHAR(100)
AS
BEGIN
    -- It's important to select the PasswordHash here for login verification.
    SELECT
        UserId,
        Username,
        Email,
        PasswordHash,
        Role
    FROM
        Users
    WHERE
        Email = @Email;
END;
GO

-- Use the database where you want to create these tables and procedures
USE NodeJSDemoDB; -- Or your main database name

-- Create Departments Table
CREATE TABLE Departments (
    DepartmentId INT IDENTITY(1,1) PRIMARY KEY,
    DepartmentName NVARCHAR(100) NOT NULL UNIQUE,
    Location NVARCHAR(100)
);

-- Create Employees Table
CREATE TABLE Employees (
    EmployeeId INT IDENTITY(1,1) PRIMARY KEY,
    FirstName NVARCHAR(50) NOT NULL,
    LastName NVARCHAR(50) NOT NULL,
    Email NVARCHAR(100) UNIQUE,
    PhoneNumber NVARCHAR(20),
    HireDate DATE NOT NULL DEFAULT GETDATE(),
    JobTitle NVARCHAR(100),
    Salary DECIMAL(10, 2),
    DepartmentId INT,
    FOREIGN KEY (DepartmentId) REFERENCES Departments(DepartmentId)
);

-- Stored Procedures for Employee CRUD

-- SP_CreateEmployee
CREATE PROCEDURE SP_CreateEmployee
    @FirstName NVARCHAR(50),
    @LastName NVARCHAR(50),
    @Email NVARCHAR(100),
    @PhoneNumber NVARCHAR(20) = NULL,
    @HireDate DATE = NULL,
    @JobTitle NVARCHAR(100) = NULL,
    @Salary DECIMAL(10, 2) = NULL,
    @DepartmentId INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO Employees (FirstName, LastName, Email, PhoneNumber, HireDate, JobTitle, Salary, DepartmentId)
    VALUES (@FirstName, @LastName, @Email, @PhoneNumber, ISNULL(@HireDate, GETDATE()), @JobTitle, @Salary, @DepartmentId);
    SELECT SCOPE_IDENTITY() AS EmployeeId;
END;
GO

-- SP_GetEmployeeById
CREATE PROCEDURE SP_GetEmployeeById
    @EmployeeId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        e.EmployeeId,
        e.FirstName,
        e.LastName,
        e.Email,
        e.PhoneNumber,
        e.HireDate,
        e.JobTitle,
        e.Salary,
        e.DepartmentId,
        d.DepartmentName
    FROM
        Employees e
    LEFT JOIN
        Departments d ON e.DepartmentId = d.DepartmentId
    WHERE
        e.EmployeeId = @EmployeeId;
END;
GO

-- SP_GetAllEmployees
CREATE PROCEDURE SP_GetAllEmployees
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        e.EmployeeId,
        e.FirstName,
        e.LastName,
        e.Email,
        e.PhoneNumber,
        e.HireDate,
        e.JobTitle,
        e.Salary,
        e.DepartmentId,
        d.DepartmentName
    FROM
        Employees e
    LEFT JOIN
        Departments d ON e.DepartmentId = d.DepartmentId;
END;
GO

-- SP_UpdateEmployee
CREATE PROCEDURE SP_UpdateEmployee
    @EmployeeId INT,
    @FirstName NVARCHAR(50),
    @LastName NVARCHAR(50),
    @Email NVARCHAR(100),
    @PhoneNumber NVARCHAR(20) = NULL,
    @HireDate DATE = NULL,
    @JobTitle NVARCHAR(100) = NULL,
    @Salary DECIMAL(10, 2) = NULL,
    @DepartmentId INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Employees
    SET
        FirstName = @FirstName,
        LastName = @LastName,
        Email = @Email,
        PhoneNumber = @PhoneNumber,
        HireDate = ISNULL(@HireDate, HireDate), -- Keep existing if NULL is passed
        JobTitle = @JobTitle,
        Salary = @Salary,
        DepartmentId = @DepartmentId
    WHERE
        EmployeeId = @EmployeeId;
    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

-- SP_DeleteEmployee
CREATE PROCEDURE SP_DeleteEmployee
    @EmployeeId INT
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM Employees
    WHERE EmployeeId = @EmployeeId;
    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO


-- Use the database where you want to create these tables
USE NodeJSDemoDB; -- Or your main database name

-- Create Tasks Table
CREATE TABLE Tasks (
    TaskId INT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(255) NOT NULL,
    Description NVARCHAR(MAX),
    Status NVARCHAR(50) DEFAULT 'Pending' CHECK (Status IN ('Pending', 'InProgress', 'Completed', 'Cancelled')),
    DueDate DATE,
    AssignedToEmployeeId INT, -- Foreign key to Employees table
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (AssignedToEmployeeId) REFERENCES Employees(EmployeeId)
);

-- Use the database where you want to create this table
USE NodeJSDemoDB; -- Or your main database name

-- Create BlogPosts Table
CREATE TABLE BlogPosts (
    PostId INT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(255) NOT NULL,
    Content NVARCHAR(MAX),
    AuthorName NVARCHAR(100) NOT NULL,
    Status NVARCHAR(50) DEFAULT 'Draft' CHECK (Status IN ('Draft', 'Published', 'Rejected')),
    FilePath NVARCHAR(255), -- Path to the uploaded file (e.g., image)
    CreatedAt DATETIME DEFAULT GETDATE(),
    PublishedAt DATETIME NULL, -- Timestamp when the post is published
    UpdatedAt DATETIME DEFAULT GETDATE()
);

-- Use the database where you want to create this table
USE NodeJSDemoDB; -- Or your main database name

-- Create Products Table
-- Use the database where you want to create these tables
USE NodeJSDemoDB; -- Or your main database name

-- Create Products Table
CREATE TABLE Products (
    ProductId INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(255) NOT NULL UNIQUE, -- Product name should ideally be unique
    Description NVARCHAR(MAX),
    Price DECIMAL(18, 2) NOT NULL,
    Stock INT NOT NULL DEFAULT 0,
    Category NVARCHAR(100),
    ImageUrl NVARCHAR(255), -- Optional: path to product image
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);

-- Drop the old ImageUrl column from Products table
-- IMPORTANT: Only run this if you have an existing ImageUrl column and want to replace it.
-- If you're starting fresh, you can skip this ALTER TABLE.
IF COL_LENGTH('Products', 'ImageUrl') IS NOT NULL
BEGIN
    ALTER TABLE Products
    DROP COLUMN ImageUrl;
END;

-- Create ProductImages Table
CREATE TABLE ProductImages (
    ImageId INT IDENTITY(1,1) PRIMARY KEY,
    ProductId INT NOT NULL,
    ImageUrl NVARCHAR(255) NOT NULL, -- Path to the uploaded image file
    IsPrimary BIT DEFAULT 0, -- Optional: to mark one image as primary
    CreatedAt DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (ProductId) REFERENCES Products(ProductId) ON DELETE CASCADE -- Cascade delete images if product is deleted
);

-- Use the database where you want to create this table
USE NodeJSDemoDB; -- Or your main database name

-- Create Complaints Table (MS SQL - Source of Truth for Reads)
CREATE TABLE Complaints (
    ComplaintId INT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(255) NOT NULL,
    Description NVARCHAR(MAX),
    Status NVARCHAR(50) NOT NULL DEFAULT 'Open' CHECK (Status IN ('Open', 'InProgress', 'Resolved', 'Closed')),
    ReportedBy NVARCHAR(100),
    ContactEmail NVARCHAR(100),
    -- We'll store the MongoDB _id here to link records
    MongoDocId NVARCHAR(24) UNIQUE, -- MongoDB ObjectId is 24 hex characters
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);