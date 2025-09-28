# n8n Air-Gapped Code Executor - Production Build

A production-ready, self-hosted code execution service for n8n that provides full system access with ffmpeg, ImageMagick, and complete package ecosystems. Designed as a **YepCode alternative** with zero subscription costs.

## 🚀 Quick Start

```bash
# 1. Extract and setup
unzip n8n-air-gapped-executor-production.zip
cd n8n-air-gapped-executor-production

# 2. Configure environment
cp .env.example .env
# Edit .env with your settings

# 3. Build and start
make build-prod
make start-prod

# 4. Install n8n node
make install-node

# 5. Test integration
make test
```

## 🎯 What This Provides

- **🔒 Full System Access**: Run ffmpeg, ImageMagick, sox, and any system commands
- **📦 Complete Package Ecosystems**: Access to full npm and pip libraries offline
- **🎬 Media Processing**: Video/audio conversion, image manipulation, file processing
- **🌐 Air-Gapped Operation**: Works completely offline after initial setup
- **⚡ High Performance**: Docker-based execution with resource controls
- **🛡️ Production Security**: Sandboxed execution with proper isolation
- **📊 Monitoring & Logging**: Health checks, metrics, structured logging

## 🔧 macOS 10.15 Compatibility

This build is specifically tested on macOS 10.15 (Catalina) with:
- Intel VT-x virtualization support
- Docker Desktop for Mac
- Homebrew package management

## 📚 Documentation

- **Installation**: docs/INSTALLATION.md
- **API Reference**: docs/API.md
- **Examples**: docs/EXAMPLES.md
- **Troubleshooting**: docs/TROUBLESHOOTING.md

## 🎬 Example Usage

```javascript
// Video processing with ffmpeg
const { exec } = require('child_process');

await new Promise((resolve, reject) => {
  exec('ffmpeg -i input.mp4 -vf scale=1280:720 output.mp4', 
    (error) => error ? reject(error) : resolve()
  );
});
```

## 📞 Support

For issues and questions:
- Check docs/TROUBLESHOOTING.md
- Run `make health` to check service status
- View logs with `make logs`

---

**🎉 Your complete YepCode alternative - no subscriptions, unlimited usage!**
