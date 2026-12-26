async function saveExpense(event) {
    try {
        event.preventDefault();
        const price = event.target.price.value;
        const product = event.target.product.value;
        const category = event.target.category.value;
        const date = new Date().toISOString(); // Store timestamp

        const token = localStorage.getItem('token');
        if (!token) {
            alert('User not authenticated. Please login.');
            return;
        }

        const obj = { price, product, category, date };

        await axios.post('/expense/add-expense', obj, { headers: { Authorization: token } });
        document.getElementById('formId').reset(); // Clear form fields
        displayExpense(); // Refresh the expense list
    } catch (err) {
        console.log('Error:', err.message);
    }
}


//save the number of expenses per page preference
function saveExpensesPerPagePreference(event) {
    event.preventDefault();
    const expensesPerPage = document.getElementById('expensesPerPage').value;
    localStorage.setItem('expensesPerPage', expensesPerPage);
    displayExpense(); // Refresh the expense list with the new preference
}

// Add a dropdown for selecting the number of expenses per page
const expensesPerPageDropdown = document.createElement("select");
expensesPerPageDropdown.id = 'expensesPerPage';
expensesPerPageDropdown.innerHTML = `
    <option value="5">5</option>
    <option value="10">10</option>
    <option value="20">20</option>
    <option value="30">30</option>
    <option value="40">40</option>
`;
expensesPerPageDropdown.addEventListener("change", saveExpensesPerPagePreference);
// Append the dropdown above the expense list
document.getElementById('ulId').parentNode.insertBefore(expensesPerPageDropdown, document.getElementById('ulId'));




// Function to display expenses with pagination
async function displayExpense() {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            alert('User not authenticated. Please login.');
            return;
        }

        const response = await axios.get('/expense/get-expense', { headers: { Authorization: token } });
        const expenses = response.data.data;

        // Store all expenses in local storage
        localStorage.setItem('allExpenses', JSON.stringify(expenses));

        // Get the user's preferred number of expenses per page
        const expensesPerPage = parseInt(localStorage.getItem('expensesPerPage')) || 10;

        // Set initial page number
        const currentPage = parseInt(localStorage.getItem('currentPage')) || 1;

        // Call function to display paginated expenses
        displayPaginatedExpenses(expenses, expensesPerPage, currentPage);

    } catch (err) {
        console.log('Error:', err.message);
    }
}

function displayPaginatedExpenses(expenses, expensesPerPage, currentPage) {
    const startIndex = (currentPage - 1) * expensesPerPage;
    const endIndex = startIndex + expensesPerPage;

    const paginatedExpenses = expenses.slice(startIndex, endIndex);

    const show = document.getElementById('ulId');
    show.innerHTML = ''; // Clear existing items

    paginatedExpenses.forEach(data => {
        show.innerHTML += `<li>${new Date(data.date).toLocaleDateString()} - ${data.price} - ${data.product} - ${data.category}
            <button onclick="deleteExpense('${data._id}')">Delete</button>
        </li>`;
    });

    updatePaginationControls(expenses.length, expensesPerPage, currentPage);
}

function updatePaginationControls(totalItems, itemsPerPage, currentPage) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginationContainer = document.getElementById("pagination");
    paginationContainer.innerHTML = `
        <button onclick="changePage('prev')" ${currentPage === 1 ? "disabled" : ""}>Previous</button>
        <span> Page ${currentPage} of ${totalPages} </span>
        <button onclick="changePage('next')" ${currentPage >= totalPages ? "disabled" : ""}>Next</button>
    `;
}


// Function to display the filtered expenses
function displayFilteredExpenses(filteredExpenses) {
    const show = document.getElementById('ulId');
    show.innerHTML = '';

    filteredExpenses.forEach(data => {
        show.innerHTML += `<li>${new Date(data.date).toLocaleDateString()} - ${data.price} - ${data.product} - ${data.category}
            <button onclick="deleteExpense('${data._id}')">Delete</button>
        </li>`;
    });
}

// Add event listener to the dropdown filter
const filterDropdown = document.createElement("select");
filterDropdown.innerHTML = `
    <option value="all">All</option>
    <option value="daily">Daily</option>
    <option value="weekly">Weekly</option>
    <option value="monthly">Monthly</option>
`;
filterDropdown.addEventListener("change", function () {
    filterExpenses(this.value);
});

// Append filter dropdown above expense list
document.getElementById('ulId').parentNode.insertBefore(filterDropdown, document.getElementById('ulId'));

// Function to filter expenses based on the selected period
function filterExpenses(period) {
    const allExpenses = JSON.parse(localStorage.getItem('allExpenses')) || [];
    const now = new Date();//The now variable stores the current date and time using the Date object

    let filteredExpenses = allExpenses.filter(exp => {
        const expenseDate = new Date(exp.date);// Convert expense date string to a Date object
        if (period === "daily") {
            return now.toDateString() === expenseDate.toDateString();
        } else if (period === "weekly") {
            const weekAgo = new Date();
            weekAgo.setDate(now.getDate() - 7);
            return expenseDate >= weekAgo;
        } else if (period === "monthly") {
            return now.getMonth() === expenseDate.getMonth() && now.getFullYear() === expenseDate.getFullYear();
        }
        return true; // Show all by default
    });

    displayFilteredExpenses(filteredExpenses);
}

function changePage(direction) {
    let expenses = JSON.parse(localStorage.getItem('allExpenses')) || [];
    let expensesPerPage = parseInt(localStorage.getItem('expensesPerPage')) || 10;
    let currentPage = parseInt(localStorage.getItem('currentPage')) || 1;

    if (direction === 'prev' && currentPage > 1) {
        currentPage--;
    } else if (direction === 'next' && currentPage * expensesPerPage < expenses.length) {
        currentPage++;
    }

    localStorage.setItem('currentPage', currentPage);
    displayPaginatedExpenses(expenses, expensesPerPage, currentPage);
}

function updateItemsPerPage(event) {
    const newItemsPerPage = parseInt(event.target.value);
    localStorage.setItem('expensesPerPage', newItemsPerPage);

    let expenses = JSON.parse(localStorage.getItem('allExpenses')) || [];
    displayPaginatedExpenses(expenses, newItemsPerPage, 1); // Reset to page 1 when changing per-page value
}

// Function to delete an expense
async function deleteExpense(id) {
    try {
        const token = localStorage.getItem('token'); // Get the token from localStorage

        if (!token) {
            alert('User not authenticated. Please login.');
            return;
        }

        // Send DELETE request to the backend
        const response = await axios.delete(`/expense/delete-expense/${id}`, {
            headers: { Authorization: token },
        });

        if (response.status === 200) {
            alert('Expense deleted successfully');
            displayExpense(); // Refresh the expense list
        }
    } catch (err) {
        console.error('Error deleting expense:', err.message);
        alert('Failed to delete expense. Please try again.');
    }
}

// **********************************************************************************************************************************************************************************************************


// Razorpay payment integration
document.getElementById('rzp-button1').onclick = async function (event) {
    event.preventDefault(); // Prevent form submission
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            alert("User is not authenticated. Please log in.");
            return;
        }
        const response = await axios.get('/razorpay/premiummembership', { headers: { Authorization: token } });

        const options = {
            key: response.data.key_id,
            order_id: response.data.order.id,

            //here rzp.onen() comes

            // handler function connects the frontend (payment interface) with the backend (updating the user’s status, processing payment data).
            handler: async function (paymentResponse) {
                const result = await axios.post('/razorpay/updatetransactionstatus',
                    {
                        order_id: paymentResponse.razorpay_order_id,
                        payment_id: paymentResponse.razorpay_payment_id,
                        signature: paymentResponse.razorpay_signature,
                    },
                    { headers: { "Authorization": token } }
                );
                alert('You are now a premium user!');
                document.getElementById('rzp-button1').style.visibility = 'hidden';
                document.getElementById('message').innerHTML = 'You are a premium user now';
                localStorage.setItem('token', result.data.token); // Update the token in localStorage
                showLeaderboard();
            },
        };
        const rzp1 = new Razorpay(options);
        rzp1.open(); // Open Razorpay payment interface

        rzp1.on('payment.failed', function (response) {
            console.log('Payment Failed:', response); // Log payment failure
            alert('Something went wrong with the payment. Please try again!');
        });
    } catch (err) {
        console.error("Error in Razorpay integration:", err.message);
    }
};


// Function to parse JWT token
function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            window
                .atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch (err) {
        console.error("Error parsing token:", err.message);
        return null;
    }
}


// Check premium status on load
function checkPremiumStatus() {
    const token = localStorage.getItem("token");
    if (!token) return;

    let decodedToken = parseJwt(token);
    if (decodedToken && decodedToken.ispremiumuser) {
        document.getElementById('rzp-button1').style.visibility = 'hidden';
        document.getElementById('message').innerHTML = 'You are a premium user now';
        document.getElementById("downloadexpense").disabled = false;
        document.getElementById('show-leaderboard-btn').style.display = 'block'; // Show the leaderboard button
    } else {
        document.getElementById("downloadexpense").disabled = true;
    }
}

// Function to show premium user message
function showPremiumuserMessage() {
    document.getElementById('rzp-button1').style.visibility = 'hidden';
    document.getElementById('message').innerHTML = 'You are a premium user now';
}

// Function to show leaderboard
async function showLeaderboard() {
    const token = localStorage.getItem("token");
    const userLeaderBoardArray = await axios.get('/premium/showLeaderBoard', { headers: { Authorization: token } });

    var leaderboardElem = document.getElementById("leaderboard");
    leaderboardElem.innerHTML = `<h3> Leader Board </h3>`;
    userLeaderBoardArray.data.forEach((userDetails) => {
        leaderboardElem.innerHTML += `<li>Name - ${userDetails.name};  Total Expenses - ${userDetails.totalExpenses}</li>`;
    });
}

// Function to download expenses
async function download() {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            alert('User not authenticated. Please login.');
            return;
        }

        // Send GET request to the backend
        const response = await axios.get('/expense/download', {
            headers: { Authorization: token },
        });

        if (response.status === 200) {
            const fileUrl = response.data.fileURL;

            // Create a temporary anchor element to trigger the download
            const a = document.createElement('a');
            a.href = fileUrl;
            a.setAttribute('download', 'expenses.csv'); // Set the file name
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } else {
            throw new Error(response.data.message);
        }
    } catch (err) {
        console.error('Download error:', err.message);
        alert('Failed to download expenses. Please try again.');
    }
}

// On window load, check premium status and display expenses
window.onload = function () {
    checkPremiumStatus();
    displayExpense();
};