const express = require('express');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(express.json({ limit: '10mb' }));

console.log('🎯 Starting n8n Executor Orchestrator...');

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    services: ['nodejs-executor', 'python-executor']
  });
});

// Main execution endpoint
app.post('/execute', async (req, res) => {
  const correlationId = uuidv4();

  try {
    const { language = 'nodejs', code, inputData, inputParameters } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'Code is required' });
    }

    console.log(`📝 Executing ${language} code...`);

    // Route to appropriate executor
    const executorUrl = language === 'python' 
      ? process.env.PYTHON_EXECUTOR_URL 
      : process.env.NODEJS_EXECUTOR_URL;

    const response = await axios.post(`${executorUrl}/execute`, {
      code,
      inputData: inputData || [],
      inputParameters: inputParameters || {}
    }, { 
      timeout: 70000,
      headers: { 'X-Correlation-ID': correlationId }
    });

    console.log(`✅ ${language} execution completed`);
    res.json({
      ...response.data,
      correlationId,
      language,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Execution failed:', error.message);

    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ 
        error: error.message,
        correlationId 
      });
    }
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Orchestrator listening on port ${PORT}`);
});