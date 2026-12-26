async function signup(event) {
    try {
        event.preventDefault()
        let name = event.target.name.value;
        let email = event.target.email.value;
        let password = event.target.password.value;

        let obj = { name, email, password }

        let response = await axios.post('/user/signup', obj)

        if (response.status === 201)
            window.location.href = '/login';
    }
    catch (err) {
        document.body.innerHTML += `<div>${err}</div>`
    }
}