import { randomBytes } from 'crypto';
import express from 'express';
import pool from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public')); // Express Middlewar that serves static assets (HTML)

// ===================================================================================

app.get('/api/health', (req, res) => {
  res.send('Endpoint Healthy!');
});

app.get('/:shortCode', async (req, res) => {
  const shortcode = req.params.shortCode;
  const query = 'SELECT * FROM urls WHERE shortcode = ?';
  const values = [shortcode];

  try {
    const [result] = await pool.query(query, values);

    if (result.length > 0) {
      console.log('URL Found');

      await pool.query('UPDATE urls SET access_count = access_count + 1 WHERE shortcode = ?', [shortcode]);

      const url = result[0]['url'];
      res.redirect(302, url);
    } else {
      res.status(404).send('Shortened URL not found.');
    }
  } catch (error) {
    res.status(500).json({ error: 'Error finding URL in Database '});
  };
});

app.post('/api/shorten', async (req, res) => {
  const { url } = req.body;
  const query = 'INSERT INTO urls (url, shortCode) VALUES (?, ?)';

  if (!url) {
    return res.status(400).json({ error: 'URL and shortCode is required.' });
  };

  const shortCode = randomBytes(4).toString('hex');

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
      await pool.query('UPDATE urls SET access_count = access_count + 1 WHERE shortcode = ?', [shortCode]);
      console.log('Shortened URL found.');
      res.status(200).json({
        id: result[0]["id"],
        url: result[0]["url"],
        shortCode,
        createdAt: result[0]["createdAt"],
        updatedAt: result[0]["updatedAt"]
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

app.delete('/api/shorten/:url', async (req, res) => {
  const shortCode = req.params.url;
  const query = 'DELETE FROM urls WHERE shortcode = ?';
  const values = [shortCode];

  try {
    const [result] = await pool.query(query, values);

    if (result.affectedRows > 0) {
      console.log('URL Deleted from Database.');
      res.status(204).end();
    } else {
      console.log('URL not found in Database.');
      res.status(404).json({ error: 'URL not found in Database.' });
    };

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error deleting row.' });
  };

});

app.get('/api/shorten/:url/stats', async (req, res) => {
  const shortCode = req.params.url;
  const query = 'SELECT * FROM urls WHERE shortcode = ?';

  try {
    const [result] = await pool.query(query, [shortCode]);

    if (result.length > 0) {
      console.log('Shortened URL found.');
      res.status(200).json({
        id: result[0]["id"],
        url: result[0]["url"],
        shortCode,
        createdAt: result[0]["createdAt"],
        updatedAt: result[0]["updatedAt"],
        access_count: result[0]["access_count"]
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

app.get('/api/urls', async (req, res) => {
  const query = 'SELECT * FROM urls';

  try {
    const [result] = await pool.query(query);

    if (result.length > 0) {
      res.status(200).json({
        result
      });
    } else {
      res.status(200).json({ result: [] });
    };
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching row from Database.'});
  };

})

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
