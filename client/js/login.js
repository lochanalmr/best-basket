const loginForm = document.getElementById('loginForm');
const loginMessage = document.getElementById('loginMessage');
const loginButton = document.getElementById('loginButton');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    // check browser-side validation
    if (!loginForm.checkValidity()) {
        loginForm.reportValidity();
        return;
    }

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    loginButton.disabled = true;
    loginButton.textContent = 'Logging in...';
    loginMessage.textContent = '';
    loginMessage.className = 'mb-3';

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            loginMessage.textContent = data.message || 'Login failed.';
            loginMessage.classList.add('text-danger');
            return;
        }

        loginMessage.textContent = 'Login successful!';
        loginMessage.classList.add('text-success');

        // redirect to the dashboard
        window.location.href = 'index.html';

    } catch (error) {
        loginMessage.textContent = 'Unable to connect to the server.';
        loginMessage.classList.add('text-danger');

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = 'Log In';
    }
});