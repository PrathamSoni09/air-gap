FROM node:18-alpine

# Install system tools
RUN apk add --no-cache \
    ffmpeg \
    imagemagick \
    sox \
    curl \
    python3 \
    py3-pip \
    bash

WORKDIR /app

# Copy package files
COPY package*.json ./

# Use npm install instead of npm ci
RUN npm install --only=production && npm cache clean --force

# Pre-install common packages globally
RUN npm install -g \
    lodash@4.17.21 \
    moment@2.29.4 \
    axios@0.27.2 \
    sharp@0.32.6 \
    fluent-ffmpeg@2.1.2 \
    fs-extra@10.1.0

# Copy source code
COPY src/ ./src/

# Create non-root user
RUN adduser -D -s /bin/sh executor
USER executor

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

EXPOSE 3000
CMD ["node", "src/executor-agent.js"]
