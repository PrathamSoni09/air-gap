# Installation Guide

## Quick Start

1. **Extract the package:**
   ```bash
   unzip n8n-air-gapped-executor-production.zip
   cd n8n-air-gapped-executor-production
   ```

2. **Install dependencies:**
   - Docker and Docker Compose
   - Node.js 16+ and npm
   - n8n (global or local)

3. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your settings
   ```

4. **Build and start:**
   ```bash
   make build
   make start
   ```

5. **Install n8n node:**
   ```bash
   make install-node
   ```

## Requirements

- **macOS 10.15+** (tested on Catalina)
- **Docker Desktop** for Mac
- **Node.js 16+** and npm
- **4GB RAM** minimum
- **10GB storage** for Docker images

## Verification

After installation, verify services are running:

```bash
make health
```

Should show all services as healthy.

## Troubleshooting

- **Services not starting**: Check `make logs`
- **n8n node not appearing**: Restart n8n after installation
- **Execution failures**: Check executor logs with `make logs`

For more help, see TROUBLESHOOTING.md
