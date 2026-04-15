require('dotenv').config();
const express = require('express');
const sql = require('mssql');

const app = express();

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    server: process.env.DB_HOST,
    database: process.env.DB_NAME,
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

// 🔹 Simple health check
app.get('/', (req, res) => {
    res.send('MSSQL File Service Running');
});

// 🔹 Download file by ID
app.get('/file/:id', async (req, res) => {
    const fileId = req.params.id;

    try {
        await sql.connect(dbConfig);

        const result = await sql.query`
            SELECT file_name, file_data 
            FROM Documents 
            WHERE id = ${fileId}
        `;

        if (!result.recordset.length) {
            return res.status(404).send('File not found');
        }

        const file = result.recordset[0];

        // headers for download
        res.setHeader(
            'Content-Disposition',
            `attachment; filename="${file.file_name}"`
        );

        res.send(file.file_data); // buffer
    } catch (err) {
        console.error(err);
        res.status(500).send('Error fetching file');
    } finally {
        sql.close();
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});