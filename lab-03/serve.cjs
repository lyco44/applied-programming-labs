const http = require('node:http');
const { readFile } = require('node:fs/promises');
const path = require('node:path');

const port = Number(process.env.PORT || 3003);
const files = {
  '/': ['index.html', 'text/html'],
  '/main.js': ['main.js', 'text/javascript'],
  '/api.js': ['api.js', 'text/javascript'],
  '/utils.js': ['utils.js', 'text/javascript'],
};

http.createServer(async (request, response) => {
  const file = files[request.url];
  if (!Array.isArray(file)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const [name, type] = file;
    const body = await readFile(path.join(__dirname, name));
    response.writeHead(200, { 'Content-Type': type + '; charset=utf-8' }).end(body);
  } catch {
    response.writeHead(500).end('Помилка читання файлу');
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
