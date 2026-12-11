
const mysql = require('mysql2');

// Connect to MySQL server
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'system'
});

// Create database and table
connection.connect((err) => {

    if (err) {
        console.log('MySQL connection failed:', err.message);
        return;
    }

    console.log('MySQL server connected successfully');

    // CREATE DATABASE
    connection.query(
        'CREATE DATABASE IF NOT EXISTS cricket_db',
        (err) => {

            if (err) {
                console.log('Database creation failed:', err.message);
                return;
            }

            console.log('Database created successfully');

            // Select database
            connection.changeUser(
                { database: 'cricket_db' },
                (err) => {

                    if (err) {
                        console.log(err.message);
                        return;
                    }

                    // CREATE TABLE
                    const sql = `
                        CREATE TABLE IF NOT EXISTS players (
                            id INT AUTO_INCREMENT PRIMARY KEY,
                            player_name VARCHAR(100) NOT NULL,
                            country VARCHAR(50) NOT NULL,
                            matches INT NOT NULL DEFAULT 0,
                            runs INT NOT NULL DEFAULT 0,
                            wickets INT NOT NULL DEFAULT 0,
                            batting_average DECIMAL(6,2) DEFAULT 0
                        )
                    `;

                    connection.query(sql, (err) => {

                        if (err) {
                            console.log('Table creation failed:', err.message);
                            return;
                        }

                        console.log('Players table created successfully');

                    });

                }
            );

        }
    );

});

module.exports = connection;
