const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

/* 🔐 LOGIN API */
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const sql = "SELECT * FROM admin WHERE username=? AND password=?";

    db.query(sql, [username, password], (err, result) => {
        if (err) return res.status(500).json(err);

        if (result.length > 0) {
            res.json({ success: true });
        } else {
            res.json({ success: false });
        }
    });
});


/* 👤 ADD EMPLOYEE API */
app.post("/add-employee", (req, res) => {
    const { name, department, designation, basic, hra, allowance } = req.body;

    const sql = `
        INSERT INTO employees
        (emp_name, department, designation, basic_pay, hra, allowance)
        VALUES (?,?,?,?,?,?)
    `;

    db.query(sql, [name, department, designation, basic, hra, allowance],
        (err) => {
            if (err) {
                console.log(err);
                res.status(500).send("Error");
            } else {
                res.send("Employee Added");
            }
        }
    );
});


/* 📋 FETCH EMPLOYEES */
app.get("/employees", (req, res) => {
    const sql = `
        SELECT emp_id, emp_name, department, designation, basic_pay, hra, allowance 
        FROM employees
    `;

    db.query(sql, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});


/* 💰 CALCULATE SALARY (FIXED NAME) */
app.get("/calculate-salary-employees", (req, res) => {
    const sql = `
        SELECT emp_name,
               department,
               designation,
               basic_pay,
               hra,
               allowance,
               (basic_pay + hra + allowance) AS gross_salary
        FROM employees
    `;

    db.query(sql, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});


/* 📅 ADD ATTENDANCE */
app.post("/add-attendance", (req, res) => {

    const { emp_id, month, days_present } = req.body;

    const sql = `
        INSERT INTO attendance (emp_id, month, days_present)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [emp_id, month, days_present], (err) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: "DB Error" });
        }
        res.json({ message: "success" });
    });
});


/* 📅 FETCH ATTENDANCE */
app.get("/attendance", (req, res) => {

    const sql = `
        SELECT e.emp_name, a.month, a.days_present
        FROM attendance a
        JOIN employees e ON a.emp_id = e.emp_id
    `;

    db.query(sql, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});


/* 💵 FETCH PAYROLL */
app.get("/payroll", (req, res) => {

    const sql = `
        SELECT 
            e.emp_name, 
            p.month, 
            p.gross_salary, 
            p.net_salary
        FROM payroll p
        JOIN employees e ON p.emp_id = e.emp_id
    `;

    db.query(sql, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});


/* ⚙️ GENERATE PAYROLL */
app.post("/generate-payroll", (req, res) => {

    const sql = `
        INSERT INTO payroll (emp_id, month, gross_salary, net_salary)
        SELECT 
            e.emp_id,
            a.month,
            (e.basic_pay + e.hra + e.allowance) AS gross_salary,
            ((e.basic_pay + e.hra + e.allowance) * a.days_present / 30) AS net_salary
        FROM employees e
        JOIN attendance a ON e.emp_id = a.emp_id
    `;

    db.query(sql, (err) => {
        if (err) {
            console.log(err);
            res.status(500).send("Error generating payroll");
        } else {
            res.send("Payroll Generated Successfully");
        }
    });
});


/* 📊 REPORT API (FINAL FIX) */
app.get("/report", (req, res) => {

    const sql = `
        SELECT 
            e.emp_name,
            e.department,
            e.designation,
            IFNULL(p.gross_salary, 0) AS gross_salary
        FROM employees e
        LEFT JOIN payroll p ON e.emp_id = p.emp_id
    `;

    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: "DB Error" });
        }
        res.json(result);
    });
});


/* 🚀 START SERVER */
app.listen(3000, () => {
    console.log("Server running on port 3000");
});