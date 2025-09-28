FROM python:3.9-slim

# Install system dependencies
RUN apt-get update && apt-get install -y \
    ffmpeg \
    imagemagick \
    sox \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python packages
RUN pip install --no-cache-dir \
    opencv-python-headless==4.5.5.64 \
    Pillow==9.5.0 \
    numpy==1.21.6 \
    pandas==1.3.5 \
    requests==2.28.2

WORKDIR /app

# Copy source code
COPY src/ ./src/

# Create non-root user
RUN useradd -m -s /bin/bash executor
USER executor

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

EXPOSE 3000
CMD ["python3", "src/executor-agent.py"]
