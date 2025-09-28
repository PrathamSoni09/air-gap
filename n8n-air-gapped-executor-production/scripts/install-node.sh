#!/bin/bash
set -e

echo "🚀 Installing n8n Air-Gapped Code Executor..."

# Check requirements
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is required but not installed"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required but not installed"
    exit 1
fi

# Install n8n node
echo "📦 Installing n8n custom node..."
cd n8n-node
npm install -g .
cd ..

echo "✅ Installation complete!"
echo ""
echo "Next steps:"
echo "1. Start services: make start"
echo "2. Open n8n and look for 'Air-Gapped Code Executor' node"
echo "3. Test with the example code included"
echo ""
echo "Services will be available at:"
echo "- Orchestrator: http://localhost:3000"
echo "- Node.js Executor: http://localhost:3001"
echo "- Python Executor: http://localhost:3002"
