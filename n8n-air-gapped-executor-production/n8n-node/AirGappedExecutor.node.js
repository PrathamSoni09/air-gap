const { IExecuteFunctions, INodeType, NodeOperationError } = require('n8n-workflow');
const axios = require('axios');

class AirGappedExecutor {
  description = {
    displayName: 'Air-Gapped Code Executor',
    name: 'airGappedExecutor',
    group: ['transform'],
    version: 1,
    description: 'Execute Node.js/Python code with full system access (ffmpeg, imagemagick, etc.)',
    defaults: {
      name: 'Air-Gapped Executor',
    },
    inputs: ['main'],
    outputs: ['main'],
    properties: [
      {
        displayName: 'Language',
        name: 'language',
        type: 'options',
        options: [
          { name: 'JavaScript (Node.js)', value: 'nodejs' },
          { name: 'Python', value: 'python' },
        ],
        default: 'nodejs',
      },
      {
        displayName: 'Code',
        name: 'code',
        type: 'string',
        typeOptions: { editor: 'code', rows: 15 },
        default: `// Example: Video processing with ffmpeg
const { exec } = require('child_process');
const fs = require('fs');

// Get input from previous n8n nodes
const inputData = $input.all();
console.log('Processing', inputData.length, 'items');

// Create a test video
const videoPath = '/tmp/sample.mp4';
await new Promise((resolve, reject) => {
  exec('ffmpeg -f lavfi -i testsrc=duration=5:size=640x480:rate=30 -y ' + videoPath, 
    (error) => error ? reject(error) : resolve()
  );
});

// Get video information
const videoInfo = await new Promise((resolve, reject) => {
  exec(\`ffmpeg -i "\${videoPath}" -hide_banner 2>&1 | grep Duration\`, 
    (error, stdout) => resolve(stdout ? stdout.trim() : 'No info')
  );
});

return {
  success: true,
  videoPath: videoPath,
  videoInfo: videoInfo,
  inputCount: inputData.length,
  platform: 'Air-Gapped Executor'
};`,
      },
    ],
  };

  async execute() {
    const items = this.getInputData();
    const language = this.getNodeParameter('language', 0);
    const code = this.getNodeParameter('code', 0);

    try {
      console.log(\`🚀 Executing \${language} code...\`);

      const response = await axios.post('http://localhost:3000/execute', {
        language,
        code,
        inputData: items.map(item => item.json),
        inputParameters: {}
      }, { timeout: 70000 });

      if (response.data.success) {
        return [
          [{
            json: {
              result: response.data.result,
              language,
              timestamp: new Date().toISOString()
            }
          }]
        ];
      } else {
        throw new Error(response.data.error || 'Execution failed');
      }

    } catch (error) {
      throw new NodeOperationError(
        this.getNode(),
        \`Code execution failed: \${error.message}\`
      );
    }
  }
}

module.exports = { AirGappedExecutor };