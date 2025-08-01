Here's how to integrate Elasticsearch, Kibana, and Filebeat (the recommended log shipper) into your current project with Docker Compose.

Core Components for Logging
Your Node.js Application: Produces logs (currently to logs/ files via utils/logger.js).

Filebeat: A lightweight shipper that reads log files from your application container's file system and sends them to Elasticsearch.

Elasticsearch: Stores and indexes the logs, making them searchable.

Kibana: Provides the web UI for searching, analyzing, and visualizing your logs.

Step-by-Step Implementation
1. Modify docker-compose.yml
You'll add Elasticsearch, Kibana, and Filebeat services to your existing docker-compose.yml.

YAML

version: '3.8'

services:
  # Your existing Node.js application service
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - '3000:3000'
    volumes:
      - .:/app
      - /app/node_modules # To prevent host node_modules from overriding container ones
      - ./logs:/app/logs # Mount the logs directory to persist logs
    environment:
      - NODE_ENV=development
      - PORT=3000
      - DB_HOST=db
      - MONGO_URI=mongodb://mongodb:27017/your_project_db
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      # Add other environment variables as needed
    depends_on:
      - db
      - mongodb
      - redis
      - elasticsearch # Your app doesn't directly depend on ES for logging, but good to start ES first.
    networks:
      - app-network

  # Your existing SQL Server (assuming 'db')
  db:
    # ... (your existing SQL Server configuration)
    networks:
      - app-network

  # Your existing MongoDB service
  mongodb:
    # ... (your existing MongoDB configuration)
    networks:
      - app-network

  # Your existing Redis service
  redis:
    # ... (your existing Redis configuration)
    networks:
      - app-network

  # Elasticsearch Service for Logging
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.14.0 # Use a specific, recent version
    container_name: elasticsearch
    environment:
      - discovery.type=single-node # For single-node development setup
      - xpack.security.enabled=false # Disable security for easy local dev setup (DO NOT USE IN PROD)
      - ES_JAVA_OPTS=-Xms512m -Xmx512m # Adjust memory as needed for your machine
    ports:
      - '9200:9200'
      - '9300:9300'
    volumes:
      - esdata:/usr/share/elasticsearch/data # Persist ES data
    networks:
      - app-network

  # Kibana Service
  kibana:
    image: docker.elastic.co/kibana/kibana:8.14.0 # Match ES version
    container_name: kibana
    ports:
      - '5601:5601'
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200 # Connects to the elasticsearch service by name
    depends_on:
      - elasticsearch
    networks:
      - app-network

  # Filebeat Service for Log Shipping
  filebeat:
    image: docker.elastic.co/beats/filebeat:8.14.0 # Match ES/Kibana version
    container_name: filebeat
    user: root # Needed to read host-mounted logs, be careful in production
    volumes:
      - ./filebeat/filebeat.yml:/usr/share/filebeat/filebeat.yml:ro # Mount Filebeat config
      - ./logs:/app/logs:ro # Mount your application's log directory
      - /var/lib/docker/containers:/var/lib/docker/containers:ro # For auto-discovery of container logs (optional but useful)
      - /var/run/docker.sock:/var/run/docker.sock:ro # For auto-discovery (optional but useful)
    command: filebeat -e -strict.perms=false # -e for logging to stderr, -strict.perms=false for dev
    depends_on:
      - elasticsearch # Filebeat sends logs to Elasticsearch
    networks:
      - app-network

volumes:
  esdata: # Define the volume for Elasticsearch data

networks:
  app-network:
    driver: bridge
Important Notes for docker-compose.yml:

Security (xpack.security.enabled=false): This disables security for easy local setup. NEVER use this in production. For production, you'd enable security, generate certificates, and configure users/passwords.

Memory (ES_JAVA_OPTS): Adjust Xms and Xmx values for Elasticsearch based on your machine's available RAM. Too low will cause crashes, too high will starve your host.

Version Matching: Ensure Elasticsearch, Kibana, and Filebeat versions are compatible (ideally, use the exact same major.minor version).

Log Volume (./logs:/app/logs): We're mounting your application's logs/ directory so Filebeat (running in its own container) can access the log files written by your Node.js app. The :ro means read-only for Filebeat.

Filebeat User: user: root for Filebeat is often necessary in development to access host-mounted volumes, but it's a security concern in production. Consider specific user/group permissions or a different log shipping strategy (e.g., using a logging driver for Docker containers).

2. Create filebeat.yml
Create a new directory named filebeat at the root of your project, and inside it, create filebeat.yml:

YAML

# filebeat/filebeat.yml
filebeat.inputs:
- type: filestream
  id: your-app-logs # Unique ID for this input
  enabled: true
  paths:
    - /app/logs/*.log # Path inside the Filebeat container where your app's logs are mounted
  fields:
    application: your-project-name # Custom field to identify your app's logs
    environment: ${NODE_ENV:development} # Dynamically get NODE_ENV from app or default

  processors:
    - decode_json_fields:
        fields: ["message"] # Assuming your log messages might contain JSON strings
        target: "json"
        overwrite_keys: true
        add_error: true
    - add_host_metadata: ~
    - add_docker_metadata: ~ # If you're using Docker for your app too
    - add_process_metadata:
        match_pids: ["/var/run/docker.sock"] # For Docker process metadata
    - add_fields:
        target: ''
        fields:
          service.name: your-nodejs-app # Another way to identify your service

output.elasticsearch:
  hosts: ["elasticsearch:9200"] # Connects to the elasticsearch service within the Docker network
  username: "elastic" # Only if xpack.security.enabled=true in ES (not in this example)
  password: "changeme" # Only if xpack.security.enabled=true in ES (not in this example)
  # Uncomment and configure if you enable security on Elasticsearch:
  # protocol: https
  # ssl.verification_mode: none # For self-signed certs in dev, DO NOT USE IN PROD
  # ssl.certificate_authorities: ["/etc/ssl/certs/ca.crt"] # Path to your CA cert if using SSL/TLS

# Setup Kibana dashboards and index patterns automatically
setup.kibana:
  host: "kibana:5601" # Connects to the kibana service within the Docker network
  # Uncomment and configure if you enable security on Kibana:
  # username: "elastic"
  # password: "changeme"
Explanation for filebeat.yml:

filebeat.inputs: Defines where Filebeat should look for logs.

type: filestream: Modern, robust way to read log files.

paths: Point to the logs directory inside the Filebeat container, which is mounted from your host.

fields: Adds custom fields to each log entry for easier filtering and searching in Kibana (e.g., application, environment).

processors: Allows you to enrich or transform log data.

decode_json_fields: Crucial if your logger outputs JSON strings within the log message. It will parse them into proper JSON objects in Elasticsearch.

add_docker_metadata, add_host_metadata, add_process_metadata: Automatically add useful info about the host and Docker containers that generated the logs (requires mounting Docker socket).

output.elasticsearch: Where Filebeat sends the processed logs. hosts: ["elasticsearch:9200"] uses the service name in Docker Compose.

setup.kibana: Filebeat can automatically load default dashboards and index patterns into Kibana, making setup easier.

3. (Highly Recommended) Modify utils/logger.js for JSON Output
For the best experience in Kibana, your logs should be structured, ideally in JSON format. If your utils/logger.js currently outputs plain text, modify it to output JSON. Assuming you're using winston:

JavaScript

// utils/logger.js (example with Winston)
const winston = require('winston');
const path = require('path');

const logDir = path.join(__dirname, '../logs'); // Ensure this path is correct relative to your app root

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info', // Default to info level
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }), // Include stack traces for errors
    winston.format.json() // Output logs in JSON format
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(), // Colors for console readability
        winston.format.simple() // Simple format for console (not JSON)
      )
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error'
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log')
    })
  ]
});

module.exports = logger;
With winston.format.json(), your combined.log and error.log files will contain entries like:

JSON

{"timestamp":"2025-08-01 10:30:00","level":"info","message":"User logged in: user123","service":"auth"}
{"timestamp":"2025-08-01 10:30:05","level":"error","message":"Failed to connect to DB","stack":"Error: connect ECONNREFUSED ..."}
Filebeat's decode_json_fields processor in filebeat.yml can help parse non-JSON logs, but having the logger directly output JSON is cleaner and more robust.

4. Update Your Node.js App's Dockerfile
Ensure your Node.js Dockerfile correctly copies your logs directory or creates it and ensures permissions. The VOLUME instruction in Dockerfile is mainly for defining mount points; the docker-compose.yml volumes will handle the actual mounting.

Make sure your app has write permissions to /app/logs inside its container.

Dockerfile

# Dockerfile (for your Node.js app)
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy application code
COPY . .

# Ensure logs directory exists and has correct permissions
RUN mkdir -p logs && chmod -R 777 logs # Or more restrictive permissions if possible

EXPOSE 3000

CMD ["npm", "start"]
5. Bring Up the Stack
Ensure vm.max_map_count is set: Elasticsearch requires a higher vm.max_map_count setting on the host system.

On Linux: sudo sysctl -w vm.max_map_count=262144 (add to /etc/sysctl.conf to make it permanent)

On Docker Desktop (Windows/macOS): Go to Docker Desktop settings -> Resources -> Advanced, and increase the "Memory" allocation for Docker Engine.

Navigate to your project root in your terminal where docker-compose.yml resides.

Run Docker Compose:

Bash

docker compose down # Stop any old containers
docker compose up -d # Start services in detached mode
This will pull the images, set up the containers, and start them. Watch the logs for errors.

6. Access Kibana and Verify Logs
Once all services are up (this might take a few minutes for Elasticsearch to initialize), open your browser and go to http://localhost:5601.

Kibana Setup:

If this is the first time, Kibana might ask you to set up the default user and password if you enabled security (which we disabled for this local example).

Go to Stack Management (left sidebar) -> Index Management. You should see an index named like filebeat-8.14.0-YYYY.MM.DD (or similar, depending on the Filebeat version and default index pattern).

Go to Stack Management -> Index Patterns (or "Data Views" in newer Kibana versions). Click "Create data view."

Enter filebeat-* as the index pattern name. It should show a match.

Select @timestamp as the time field.

Create the index pattern.

Explore Logs:

Go to Analytics -> Discover (left sidebar).

Select the filebeat-* index pattern.

Adjust the time range (e.g., "Last 15 minutes" or "Last 1 hour") to see your incoming logs.

You should now see your application logs, with fields parsed correctly, including level, message, timestamp, application, environment, and any Docker metadata.

Searching Logs in Kibana UI
Once your logs are flowing into Kibana, you can use the Discover interface for powerful searches:

Natural Language-like Questions:

"Show me all error logs from my authentication service."

Kibana Query: level: error AND service.name: your-nodejs-app AND message: "authentication"

"What were the warnings related to database connections in the last 24 hours?"

Kibana Query: level: warn AND message: "database connection" (adjust time filter to "Last 24 hours")

"Find all requests from IP address 192.168.1.100." (Assuming you log IP address, e.g., client.ip: 192.168.1.100)

Kibana Query: client.ip: "192.168.1.100"

Keyword Queries:

Specific log level: level: error

Message content: message: "failed to save"

Combination: level: warn AND application: your-project-name

Excluding terms: NOT message: "health check"

Field existence: _exists_:stack (find all logs with a stack trace)

Wildcard: user.name: user*

Range queries (if numeric fields are indexed): response_time_ms: [500 TO *] (response times greater than or equal to 500ms)

You can combine these with logical operators (AND, OR, NOT) and parentheses for complex queries. Kibana's query bar supports KQL (Kibana Query Language) which is very intuitive.

This setup provides a robust foundation for centralized log management, which is invaluable for production-ready applications.