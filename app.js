import express from 'express';
import pool from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ===================================================================================

app.get('/api/health', (req, res) => {
  res.send('Endpoint Healthy!');
});

app.post('/api/shorten', async (req, res) => {
  const { url, shortCode } = req.body;
  const query = 'INSERT INTO urls (url, shortCode) VALUES (?, ?)';

  if (!url || !shortCode) {
    return res.status(400).json({ error: 'URL and shortCode is required.' });
  };

  const values = [url, shortCode];

  try {
    const [result] = await pool.query(query, values);
    console.log('Shortened URL and added to Database.')
    res.status(201).json({
      id: result.insertId,
      url,
      shortCode
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error inserting row into Database. '});
  };

});

app.get('/api/shorten/:url', async (req, res) => {
  const shortCode = req.params.url;
  const query = 'SELECT * FROM urls WHERE shortcode = ?';

  try {
    const [result] = await pool.query(query, [shortCode]);
    
    if (result.length > 0) {
      console.log('Shortened URL found.');
      res.status(200).json({
        url: result[0]["url"]
      });
    } else {
      console.log('Shortened URL not found.');
      res.status(404).send('Shortened URL not found.');
    };
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching row from Database.'});
  };

});

app.put('/api/shorten/:url', async (req, res) => {
  const shortCode = req.params.url;
  const { newURL } = req.body;
  const query = 'UPDATE urls SET url = ? WHERE shortcode = ?';
  const values = [newURL, shortCode];

    if (!newURL || !shortCode) {
    return res.status(400).json({ error: 'New URL and Short Code is required.' });
  };

  try {
    const [result] = await pool.query(query, values);
    console.log('Updated URL');
    res.status(200).json({
      result
    })
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error updating row.'});
  };

});

app.delete('/api/shorten/:url', (req, res) => {
  const shortCode = req.params.url;

});

app.get('/api/shorten/:url/stats', (req, res) => {
  const shortCode = req.params.url;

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
