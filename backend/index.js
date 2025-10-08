const express = require('express');
const cors = require('cors');
const { connectDatabase } = require('./database/database');
const routes = require('./routes/route');

async function start() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  await connectDatabase();

  app.use(routes);

  const port = process.env.PORT || 4000;
  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});


