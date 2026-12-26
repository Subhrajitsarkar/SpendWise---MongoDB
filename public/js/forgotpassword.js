function forgotpassword(event) {
    event.preventDefault();

    let userDetails = {
        email: event.target.email.value
    };

    axios.post('/password/forgotpassword', userDetails)
        .then(response => {
            if (response.status === 200) {
                document.body.innerHTML += '<div style="color:green;">Mail successfully sent. Please check your email.<div>';
            } else {
                throw new Error('Something went wrong!');
            }
        })
        .catch(err => {
            document.body.innerHTML += `<div style="color:red;">${err.response?.data?.message || 'An error occurred'}<div>`;
        });
}