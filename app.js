import express from 'express';
import pool from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ===================================================================================

app.get('/', (req, res) => {
  res.send('Hello World!');
});

// ===================================================================================

// Test database connection and start server
pool.getConnection()
  .then(connection => {
    console.log('Database connected successfully');
    connection.release(); // Release the connection immediately after testing
    app.listen(PORT, () => {
      console.log(`Server is running on Port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Error connecting to the database:', err);
    process.exit(1); // Exit if database connection fails
  });
