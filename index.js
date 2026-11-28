
const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {

  // HOME PAGE
  if (req.url === '/' && req.method === 'GET') {

    res.setHeader('Content-Type', 'text/html');

    res.end(`
      <h1>Enter Your Name</h1>

      <form action="/submit" method="POST">
        <input type="text" name="name" placeholder="Enter your name" required>
        <button type="submit">Submit</button>
      </form>
    `);

  }

  // RECEIVE FORM DATA
  else if (req.url === '/submit' && req.method === 'POST') {

    let dataChunk = [];

    req.on('data', (chunk) => {
      dataChunk.push(chunk);
    });

    req.on('end', () => {

      const data = Buffer.concat(dataChunk).toString();

      const params = new URLSearchParams(data);
      const name = params.get('name') || '';

      // WRITE DATA INTO FILE
      fs.writeFile('data.txt', name, (err) => {

        if (err) {
          console.log(err);
          res.statusCode = 500;
          res.end('Error saving data');
          return;
        }

        console.log('Data saved:', name);

        // REDIRECT WITH 302
        res.writeHead(302, {
          'Location': '/about'
        });

        res.end();

      });

    });

  }

  // ABOUT PAGE
  else if (req.url === '/about' && req.method === 'GET') {

    fs.readFile('data.txt', 'utf8', (err, name) => {

      if (err) {
        res.statusCode = 500;
        res.end('Could not read file');
        return;
      }

      res.setHeader('Content-Type', 'text/html');

      res.end(`
        <h1>Welcome to About Page</h1>
        <h2>Hello, ${name}</h2>
      `);

    });

  }

  else {
    res.statusCode = 404;
    res.end('Page not found');
  }

});

server.listen(3000, () => {
  console.log('Server is running on port 3000');
});
