#!/usr/bin/env python3
import http.server
import json
import subprocess
import tempfile
import os
import sys
import uuid
import shutil

print("🚀 Python Executor Agent starting...")

class ExecutorHandler(http.server.BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        if self.path == '/health':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()

            health_data = {
                'status': 'healthy',
                'runtime': 'python',
                'version': sys.version,
                'features': ['ffmpeg', 'imagemagick', 'opencv'],
                'timestamp': __import__('datetime').datetime.now().isoformat()
            }
            self.wfile.write(json.dumps(health_data).encode())
        else:
            self.send_error(404)

    def do_POST(self):
        if self.path == '/execute':
            try:
                content_length = int(self.headers['Content-Length'])
                post_data = self.rfile.read(content_length)
                data = json.loads(post_data.decode())

                code = data.get('code', '')
                input_data = data.get('inputData', [])
                input_parameters = data.get('inputParameters', {})

                print("📝 Executing Python code...")

                execution_id = str(uuid.uuid4())
                temp_dir = f"/tmp/execution_{execution_id}"
                os.makedirs(temp_dir, exist_ok=True)

                context_code = f'''
import json
import sys
import os
from datetime import datetime

os.chdir('{temp_dir}')

input_data = {json.dumps(input_data)}
input_parameters = {json.dumps(input_parameters)}

class InputHelper:
    def __init__(self, data):
        self.data = data or []

    def all(self):
        return self.data

    def first(self):
        return self.data[0] if self.data else None

    def last(self):
        return self.data[-1] if self.data else None

$input = InputHelper(input_data)

try:
{chr(10).join("    " + line for line in code.splitlines())}

    print("__RESULT_START__")
    if "result" in locals():
        print(json.dumps(result))
    else:
        print("null")
    print("__RESULT_END__")
except Exception as e:
    print(f"Error: {{str(e)}}", file=sys.stderr)
    sys.exit(1)
'''

                script_path = os.path.join(temp_dir, 'script.py')
                with open(script_path, 'w') as f:
                    f.write(context_code)

                try:
                    result = subprocess.run(
                        [sys.executable, script_path],
                        capture_output=True,
                        text=True,
                        timeout=60,
                        cwd=temp_dir
                    )

                    shutil.rmtree(temp_dir, ignore_errors=True)

                    if result.returncode == 0:
                        import re
                        result_match = re.search(r'__RESULT_START__(.*?)__RESULT_END__', result.stdout, re.DOTALL)

                        if result_match:
                            try:
                                execution_result = json.loads(result_match.group(1).strip())
                                print("✅ Execution successful")

                                response = {
                                    'success': True,
                                    'result': execution_result,
                                    'logs': result.stderr.split('\n') if result.stderr else []
                                }

                                self.send_response(200)
                                self.send_header('Content-Type', 'application/json')
                                self.send_header('Access-Control-Allow-Origin', '*')
                                self.end_headers()
                                self.wfile.write(json.dumps(response).encode())

                            except json.JSONDecodeError:
                                self.send_error_response(500, 'Failed to parse result')
                        else:
                            self.send_error_response(500, 'No result found in output')
                    else:
                        self.send_error_response(500, f'Script failed: {result.stderr}')

                except subprocess.TimeoutExpired:
                    shutil.rmtree(temp_dir, ignore_errors=True)
                    self.send_error_response(500, 'Execution timeout')

            except Exception as e:
                print(f"❌ Request error: {str(e)}")
                self.send_error_response(400, str(e))
        else:
            self.send_error(404)

    def send_error_response(self, code, error):
        response = {'success': False, 'error': error}
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(response).encode())

if __name__ == '__main__':
    server = http.server.HTTPServer(('0.0.0.0', 3000), ExecutorHandler)
    print("🎯 Python Executor listening on port 3000")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("🛑 Shutting down...")
        server.shutdown()