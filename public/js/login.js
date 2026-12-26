async function login(event) {
    try {
        event.preventDefault();
        const email = event.target.email.value;
        const password = event.target.password.value;

        const obj = { email, password };

        const response = await axios.post('/user/login', obj);
        if (response.status === 200) {
            alert(response.data.message);
            localStorage.setItem('token', response.data.token);
            window.location.href = '/expense';
        }
    } catch (err) {
        console.error("Login failed:", err);
        document.body.innerHTML += `<div>${err.response ? err.response.data.message : err.message}</div>`;
    }
}

function forgotpassword() {
    window.location.href = "../views/forgotpassword.html";
}