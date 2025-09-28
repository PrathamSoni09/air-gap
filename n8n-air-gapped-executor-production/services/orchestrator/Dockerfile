FROM node:18-alpine

# Install curl for health checks
RUN apk add --no-cache curl dumb-init

WORKDIR /app

# Copy package files
COPY package*.json ./

# Use npm install instead of npm ci (no lock file needed)
RUN npm install --only=production && npm cache clean --force

# Copy source code
COPY src/ ./src/

# Create non-root user
RUN addgroup -g 1001 -S executor && \
    adduser -S executor -u 1001 -G executor && \
    mkdir -p logs && \
    chown -R executor:executor /app

USER executor

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

EXPOSE 3000

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "src/index.js"]
