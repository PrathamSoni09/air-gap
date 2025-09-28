const http = require('http');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

console.log('🚀 Node.js Executor Agent starting...');

const server = http.createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/execute') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const { code, inputData, inputParameters } = JSON.parse(body);
        console.log('📝 Executing Node.js code...');

        const executionId = uuidv4();
        const tempDir = `/tmp/execution_${executionId}`;

        if (!fs.existsSync(tempDir)) {
          fs.mkdirSync(tempDir, { recursive: true });
        }

        const wrappedCode = `
          const inputData = ${JSON.stringify(inputData || [])};
          const inputParameters = ${JSON.stringify(inputParameters || {})};

          const $input = {
            all: () => inputData,
            first: () => inputData[0] || null,
            last: () => inputData[inputData.length - 1] || null
          };

          process.chdir('${tempDir}');

          async function executeUserCode() {
            ${code}
          }

          executeUserCode().then(result => {
            console.log('__RESULT_START__');
            console.log(JSON.stringify(result || null));
            console.log('__RESULT_END__');
          }).catch(error => {
            console.error('Error:', error.message);
            process.exit(1);
          });
        `;

        const tempFile = path.join(tempDir, 'script.js');
        fs.writeFileSync(tempFile, wrappedCode);

        exec(`node ${tempFile}`, { 
          timeout: 60000,
          cwd: tempDir,
          maxBuffer: 10 * 1024 * 1024
        }, (error, stdout, stderr) => {
          // Cleanup
          try {
            fs.rmSync(tempDir, { recursive: true, force: true });
          } catch (e) {}

          if (error) {
            console.error('❌ Execution failed:', error.message);
            res.writeHead(500);
            res.end(JSON.stringify({ 
              success: false,
              error: error.message,
              stderr: stderr
            }));
          } else {
            const resultMatch = stdout.match(/__RESULT_START__(.*?)__RESULT_END__/s);
            if (resultMatch) {
              try {
                const result = JSON.parse(resultMatch[1].trim());
                console.log('✅ Execution successful');
                res.writeHead(200);
                res.end(JSON.stringify({ 
                  success: true, 
                  result,
                  logs: stderr ? stderr.split('\n').filter(l => l.trim()) : []
                }));
              } catch (parseError) {
                res.writeHead(500);
                res.end(JSON.stringify({ 
                  success: false,
                  error: 'Failed to parse result'
                }));
              }
            } else {
              res.writeHead(500);
              res.end(JSON.stringify({ 
                success: false,
                error: 'No result found'
              }));
            }
          }
        });

      } catch (error) {
        console.error('❌ Request error:', error.message);
        res.writeHead(400);
        res.end(JSON.stringify({ success: false, error: error.message }));
      }
    });

  } else if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200);
    res.end(JSON.stringify({ 
      status: 'healthy',
      runtime: 'nodejs',
      version: process.version,
      features: ['ffmpeg', 'imagemagick', 'sox'],
      timestamp: new Date().toISOString()
    }));

  } else {
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

server.listen(3000, '0.0.0.0', () => {
  console.log('🎯 Node.js Executor listening on port 3000');
  console.log('📦 Available tools: ffmpeg, imagemagick, sox');
});