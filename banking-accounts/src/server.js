const express = require('express');
const pool = require('./config/db');

const app = express();
const PORT = 8000;

app.use(express.json());

app.get('/', (req, res) => {
    
    res.json({
        message : "Banking API is working"
    })
});

app.get('/test-db', async (req, res) => {
    const result = await pool.query('SELECT NOW()');
    console.log(result);
    
    res.json({
        dataBase : result.rows[0]
    });
});

app.listen(PORT, () => {
    console.log(`Server is listening on Port `);
})