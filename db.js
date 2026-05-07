const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",          // same password you use in MySQL CLI
    database: "payroll_db",
    port: 3306
});

db.connect((err) => {
    if (err) {
        console.log("DB ERROR:", err.message);
    } else {
        console.log("MySQL Connected");
    }
});

module.exports = db;

