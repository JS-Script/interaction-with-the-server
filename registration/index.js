// Получаем элементы формы
const form = document.getElementById('registerForm');
const username = document.getElementById('username');
const email = document.getElementById('email');
const password = document.getElementById('password');
const confirmPassword = document.getElementById('confirmPassword');

// Элементы для ошибок
const usernameError = document.getElementById('usernameError');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');

// Функция валидации email
function validateEmail(email) {
    const re = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/;
    return re.test(email);
}

// Функция проверки имени пользователя
function validateUsername(value) {
    return value.trim().length >= 3;
}

// Функция проверки пароля
function validatePassword(value) {
    return value.length >= 6;
}

// Функция проверки совпадения паролей
function validateConfirmPassword(passwordValue, confirmValue) {
    return passwordValue === confirmValue;
}

// Функция показа загрузки
function showLoading(button) {
    button.disabled = true;
    const originalText = button.textContent;
    button.innerHTML = 'Регистрация... <span class="loading"></span>';
    return originalText;
}

// Функция скрытия загрузки
function hideLoading(button, originalText) {
    button.disabled = false;
    button.textContent = originalText;
}

// Функция перенаправления на страницу успеха
function redirectToSuccess(userData) {
    // Сохраняем данные пользователя в sessionStorage для страницы успеха
    sessionStorage.setItem('registeredUser', JSON.stringify(userData));
    // Перенаправляем на страницу успеха
    window.location.href = 'success.html';
}

// Обработчик ввода для имени пользователя
username.addEventListener('input', function() {
    if (this.value.trim() === '') {
        usernameError.classList.remove('show');
    } else if (!validateUsername(this.value)) {
        usernameError.classList.add('show');
        this.classList.add('error');
    } else {
        usernameError.classList.remove('show');
        this.classList.remove('error');
    }
});

// Обработчик ввода для email
email.addEventListener('input', function() {
    if (this.value === '') {
        emailError.classList.remove('show');
    } else if (!validateEmail(this.value)) {
        emailError.classList.add('show');
        this.classList.add('error');
    } else {
        emailError.classList.remove('show');
        this.classList.remove('error');
    }
});

// Обработчик ввода для пароля
password.addEventListener('input', function() {
    if (this.value === '') {
        passwordError.classList.remove('show');
    } else if (!validatePassword(this.value)) {
        passwordError.classList.add('show');
        this.classList.add('error');
    } else {
        passwordError.classList.remove('show');
        this.classList.remove('error');
    }
    
    // Проверяем подтверждение пароля, если там что-то есть
    if (confirmPassword.value !== '') {
        if (!validateConfirmPassword(this.value, confirmPassword.value)) {
            confirmPasswordError.classList.add('show');
            confirmPassword.classList.add('error');
        } else {
            confirmPasswordError.classList.remove('show');
            confirmPassword.classList.remove('error');
        }
    }
});

// Обработчик ввода для подтверждения пароля
confirmPassword.addEventListener('input', function() {
    if (this.value === '') {
        confirmPasswordError.classList.remove('show');
    } else if (!validateConfirmPassword(password.value, this.value)) {
        confirmPasswordError.classList.add('show');
        this.classList.add('error');
    } else {
        confirmPasswordError.classList.remove('show');
        this.classList.remove('error');
    }
});

// Отправка данных на сервер
async function sendToServer(userData) {
    // URL вашего сервера (замените на реальный)
    const API_URL = 'http://localhost:3000/api/register';
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: userData.username,
                email: userData.email,
                password: userData.password, // В реальном проекте пароль нужно хешировать!
                registeredAt: userData.registeredAt
            })
        });
        
        if (!response.ok) {
            throw new Error('Ошибка сервера');
        }
        
        const result = await response.json();
        console.log('Данные отправлены на сервер:', result);
        return { success: true, data: result };
    } catch (error) {
        console.error('Ошибка при отправке на сервер:', error);
        return { success: false, error: error.message };
    }
}

// Обработчик отправки формы
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    let isValid = true;
    
    // Валидация имени пользователя
    if (!validateUsername(username.value)) {
        usernameError.classList.add('show');
        username.classList.add('error');
        isValid = false;
    } else {
        usernameError.classList.remove('show');
        username.classList.remove('error');
    }
    
    // Валидация email
    if (!validateEmail(email.value)) {
        emailError.classList.add('show');
        email.classList.add('error');
        isValid = false;
    } else {
        emailError.classList.remove('show');
        email.classList.remove('error');
    }
    
    // Валидация пароля
    if (!validatePassword(password.value)) {
        passwordError.classList.add('show');
        password.classList.add('error');
        isValid = false;
    } else {
        passwordError.classList.remove('show');
        password.classList.remove('error');
    }
    
    // Валидация подтверждения пароля
    if (!validateConfirmPassword(password.value, confirmPassword.value)) {
        confirmPasswordError.classList.add('show');
        confirmPassword.classList.add('error');
        isValid = false;
    } else {
        confirmPasswordError.classList.remove('show');
        confirmPassword.classList.remove('error');
    }
    
    // Если все данные валидны
    if (isValid) {
        const submitButton = form.querySelector('button[type="submit"]');
        const originalButtonText = showLoading(submitButton);
        
        // Создаем объект с данными пользователя
        const userData = {
            username: username.value.trim(),
            email: email.value,
            password: password.value, // В реальном приложении пароль нужно хешировать!
            registeredAt: new Date().toISOString()
        };
        
        // Отправляем данные на сервер
        const serverResponse = await sendToServer(userData);
        
        if (serverResponse.success) {
            // Сохраняем в localStorage для резервного копирования
            localStorage.setItem('user', JSON.stringify(userData));
            
            // Перенаправляем на страницу успеха
            redirectToSuccess(userData);
        } else {
            // Если сервер не ответил, показываем ошибку
            alert('Ошибка при регистрации: ' + serverResponse.error + '\nПопробуйте позже.');
            hideLoading(submitButton, originalButtonText);
        }
    } else {
        // Прокручиваем к первой ошибке
        const firstError = document.querySelector('.error-message.show');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
});

// Очистка классов ошибок при фокусе на поле
document.querySelectorAll('input').forEach(input => {
    input.addEventListener('focus', function() {
        this.classList.remove('error');
        const errorId = this.id + 'Error';
        const errorElement = document.getElementById(errorId);
        if (errorElement) {
            errorElement.classList.remove('show');
        }
    });
});