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