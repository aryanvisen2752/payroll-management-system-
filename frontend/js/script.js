function login() {

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {

        if (data.success) {
            window.location.href = "dashboard.html";
        } else {
            alert("Invalid Credentials");
        }

    })
    .catch(err => {
        console.log(err);
        alert("Server Error");
    });
}


function logout() {
    window.location.href = "index.html";
}
function addEmployee() {
    fetch("http://localhost:3000/add-employee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: document.getElementById("name").value,
            department: document.getElementById("department").value,
            designation: document.getElementById("designation").value,
            basic: document.getElementById("basic").value,
            hra: document.getElementById("hra").value,
            allowance: document.getElementById("allowance").value
        })
    })
    .then(res => res.text())
    .then(msg => {
        alert(msg);
        window.location.href = "dashboard.html";
    });
}
document.addEventListener("DOMContentLoaded", () => {

    fetch("http://localhost:3000/employees")
        .then(res => res.json())
        .then(data => {

            document.getElementById("totalEmp").innerText = data.length;

            let totalSalary = 0;
            let rows = "";

            data.forEach(emp => {
                totalSalary += emp.gross_salary;

                rows += `
                <tr>
                    <td>${emp.emp_name}</td>
                    <td>${emp.department}</td>
                    <td>${emp.designation}</td>
                    <td>₹ ${emp.gross_salary}</td>
                </tr>`;
            });

            document.getElementById("empTable").innerHTML = rows;
            document.getElementById("totalPayroll").innerText = "₹ " + totalSalary;
        });
});
