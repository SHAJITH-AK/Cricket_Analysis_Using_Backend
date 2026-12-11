const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
    console.log("Content-Type:", req.headers['content-type']);
    console.log("Received Body:", req.body);
    next();
});

app.use(express.static(path.join(__dirname, 'public')));

async function startServer() {

    try {

        // Connect to MySQL server
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'system',
            port: 3306,
            ssl: false,
            allowPublicKeyRetrieval: true
        });
        console.log('MySQL connected successfully');

        // CREATE DATABASE
        await connection.query(
            'CREATE DATABASE IF NOT EXISTS cricket_db'
        );

        console.log('Database created successfully');

        // Select database
        await connection.query('USE cricket_db');

        // CREATE TABLE
        await connection.query(`
            CREATE TABLE IF NOT EXISTS players (
                id INT AUTO_INCREMENT PRIMARY KEY,
                player_name VARCHAR(100) NOT NULL,
                country VARCHAR(50) NOT NULL,
                matches INT NOT NULL DEFAULT 0,
                runs INT NOT NULL DEFAULT 0,
                wickets INT NOT NULL DEFAULT 0,
                batting_average DECIMAL(6,2) DEFAULT 0
            )
        `);

        console.log('Players table created successfully');

        // CREATE - Add player
        app.post('/players', async (req, res) => {

            try {
                const {
                    player_name, country, matches, runs, wickets
                } = req.body;

                if (!player_name?.trim() || !country?.trim() ||
                    !Number.isInteger(matches) || matches < 0 ||
                    !Number.isInteger(runs) || runs < 0 ||
                    !Number.isInteger(wickets) || wickets < 0) {
                    return res.status(400).json({
                        message: 'Invalid player details'
                    });
                }

                const average = matches > 0 ? runs / matches : 0;

                const [result] = await connection.execute(
                    `INSERT INTO players
                    (player_name,country,matches,runs,wickets,batting_average)
                    VALUES(?,?,?,?,?,?)`,
                    [player_name.trim(), country.trim(), matches,
                        runs, wickets, average]
                );

                res.json({
                    message: 'Player added successfully',
                    id: result.insertId
                });

            } catch (err) {
                res.status(500).json({ message: err.message });
            }
        });

        // READ - Display players
        app.get('/players', async (req, res) => {

            try {
                const [rows] = await connection.execute(
                    'SELECT * FROM players ORDER BY id'
                );

                res.json(rows);

            } catch (err) {
                res.status(500).json({ message: err.message });
            }
        });

        // UPDATE - Edit player
        app.put('/players/:id', async (req, res) => {

            try {
                const {
                    player_name, country, matches, runs, wickets
                } = req.body;

                if (!player_name?.trim() || !country?.trim() ||
                    !Number.isInteger(matches) || matches < 0 ||
                    !Number.isInteger(runs) || runs < 0 ||
                    !Number.isInteger(wickets) || wickets < 0) {
                    return res.status(400).json({
                        message: 'Invalid player details'
                    });
                }

                const average = matches > 0 ? runs / matches : 0;

                const [result] = await connection.execute(
                    `UPDATE players SET
                    player_name=?, country=?, matches=?,
                    runs=?, wickets=?, batting_average=?
                    WHERE id=?`,
                    [player_name.trim(), country.trim(), matches,
                        runs, wickets, average, req.params.id]
                );

                if (!result.affectedRows) {
                    return res.status(404).json({
                        message: 'Player not found'
                    });
                }

                res.json({ message: 'Player updated successfully' });

            } catch (err) {
                res.status(500).json({ message: err.message });
            }
        });

        // DELETE - Remove player
        app.delete('/players/:id', async (req, res) => {

            try {
                const [result] = await connection.execute(
                    'DELETE FROM players WHERE id=?',
                    [req.params.id]
                );

                if (!result.affectedRows) {
                    return res.status(404).json({
                        message: 'Player not found'
                    });
                }

                res.json({ message: 'Player deleted successfully' });

            } catch (err) {
                res.status(500).json({ message: err.message });
            }
        });

        // CRICKET DATA ANALYSIS
        app.get('/analysis', async (req, res) => {

            try {
                const [rows] = await connection.execute(`
                    SELECT
                    COUNT(*) AS total_players,
                    COALESCE(SUM(matches),0) AS total_matches,
                    COALESCE(SUM(runs),0) AS total_runs,
                    COALESCE(SUM(wickets),0) AS total_wickets
                    FROM players
                `);

                res.json(rows[0]);

            } catch (err) {
                res.status(500).json({ message: err.message });
            }
        });

        app.listen(3000, () => {
            console.log('Server running at http://localhost:3000');
        });

    } catch (err) {
        console.error('Server startup failed:', err.message);
        process.exitCode = 1;
    }
}

startServer();
