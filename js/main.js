let users = [];
const form = document.querySelector('.form');
const divUsers = document.querySelector('.divUsers');
const inputName = form.querySelector('#input-name');
const inputEmail = form.querySelector('#input-email');
const inputAge = form.querySelector('#input-age');
const inputPassword = form.querySelector('#input-password');

let editingUser = null;

form.addEventListener('submit', e => {
    handleSubmit(e);
})

document.addEventListener('click', function(e) {
    const button = e.target;
    const div = button.closest('.user');

    if(button.classList.contains('buttonDelete')) {
        if(confirm('Deseja apagar?')) {
            removeUser(div.id);
            render();
        }
    }

    if(button.classList.contains('buttonUpdate')) {
        updateUserForm(div.id);
    }
})

for(let field of form.querySelectorAll('.valid')) {
    field.addEventListener('input', () => {
        checkField(field);
    });
}

function checkField(field) {
    const error = field.parentElement.nextElementSibling;

    if(error && error.classList.contains('error-text')) {
        error.remove();
    }

    if(!field.value) {
        createError(field, `Campo "${field.placeholder}" não pode estar vazio.`);
        return;
    }

    if(field.id === 'input-email') {
        if(!validEmail(field.value)) {
            createError(field, `Campo "${field.placeholder}" inválido.`);
        }
    }
}

function handleSubmit(e) {
    e.preventDefault();
    const valids = validFields();
    const validPass = validPassword();
    if(valids && validPass) {
        if(editingUser === null) {
            const created = createUser();
            if(created) {
                form.reset();
                createMessage('Usuário cadastrado.', 'success');
                render();
            }   
        } else {
            saveEdit();
            form.reset();
            changeButton();
            createMessage('Usuário alterado', 'success');
            render();
        }
        
    }   
}

function validFields() {
    let valid = true;

    for(let errorText of form.querySelectorAll('.error-text')) {
        errorText.remove();
    }
    
    for(let field of form.querySelectorAll('.valid')) {
        const label = field.placeholder;

        if(!field.value) {
            createError(field, `Campo "${label}" não pode estar vázio.`);
            valid = false;
        }

        if(field.classList.contains('input-email')) {
            if(!validEmail(field.value)) {
                createError(field, `Campo "${label}" inválido.`);
                valid = false;
            }
        }        
    }
    return valid;
}

function validPassword() {
    let valid = true;

    const repeatPassword = document.querySelector('#input-repeatPassword');

    if(inputPassword.value.length < 6 || inputPassword.value.length > 12) {
        const label = inputPassword.previousElementSibling.innerText;
        createError(inputPassword, `Campo "${label}" deve ter entre 6 e 12 caracteres.`);
        valid = false;
    }

    if(inputPassword.value !== repeatPassword.value) {
        createError(inputPassword, `Campos Senha e Repetir senha devem ser iguais.`);
        createError(repeatPassword, `Campos Senha e Repetir senha devem ser iguais.`);
        valid = false;
    }
    return valid;
}

function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function createMessage(msg, type) {
    const divMessages = document.querySelector('.messages');

    const icons = {
        success: '✅',
        error: '❌'
    };

    divMessages.innerHTML = `
    <div class="message ${type}">
        ${icons[type]} ${msg}
    </div>
    `;

    setTimeout(() => {
        divMessages.innerHTML = '';
    }, 3000);
}

function createError(field, msg) {
    const nextElement = field.parentElement.nextElementSibling;

    if(nextElement && nextElement.classList.contains('error-text')) {
        return;
    }

    const div = document.createElement('div');
    div.innerHTML = msg;
    div.classList.add('error-text');

    field.parentElement.insertAdjacentElement('afterend', div);
}

function createUser() {
    const user = {
        id: crypto.randomUUID(),    
        name: inputName.value,
        email: inputEmail.value,
        age: inputAge.value,
        password: inputPassword.value
    };
   
    return addUser(user);
}

function saveEdit() {
    const updateUser = users.find(user => {
        return user.id === editingUser.id;
    })

    if(!updateUser) return;

    updateUser.name = inputName.value; 
    updateUser.email = inputEmail.value;
    updateUser.age = inputAge.value;
    updateUser.password = inputPassword.value;

    editingUser = null;
}

function addUser(newUser) {
    const userExists = users.some(user => user.email === newUser.email);

    if(userExists) {
        createMessage('Usuário já cadastrado', 'error');
        return false;
    }

    users.push(newUser);
    return true;
}

function removeUser(id) {
    users = users.filter(user => {
        return user.id !== id;
    });
}

function updateUserForm(id) {
    const updateUser = users.find(user => {
        return user.id === id;
    });
    editingUser = updateUser;
    updateForm(updateUser);
    changeButton();   
}

function changeButton() {
    const button = form.querySelector('button');
    if(editingUser === null) {
        button.innerText = 'Cadastrar';
    } else {
        button.innerText = 'Salvar alterações';
    }   
}

function updateForm(updateUser) {
    for(let field of form.querySelectorAll('.valid')) {
        if(field.id === 'input-name') {
            field.value = updateUser.name;
            field.focus();
        }

        if(field.id === 'input-email') {
            field.value = updateUser.email;
        }

        if(field.id === 'input-age') {
            field.value = updateUser.age;
        }

        if(field.id === 'input-password') {
            field.value = updateUser.password;
        }

        if(field.id === 'input-repeatPassword') {
            field.value = updateUser.password;
        }
    }
}

function render() {
    let html = '';

    users.forEach(user => {
        html += `
        <div id=${user.id} class='user'>
            <h3>${user.name}</h3>
            <p>${user.email}</p>

            <button class='buttonUpdate'>Editar</button>
            <button class='buttonDelete'>Apagar</button>
        </div>`;
    });

    divUsers.innerHTML = html;
    
    saveUsers();
}

function saveUsers() {
    const usersJSON = JSON.stringify(users);
    localStorage.setItem('users', usersJSON);
}

(function loadUsersStorage() {
    try {
        const usersJSON = localStorage.getItem('users');
        const parsedUsers = JSON.parse(usersJSON);
        users = Array.isArray(parsedUsers) ? parsedUsers : [];
    } catch(erro) {
        console.log('Erro ao carregar os usuários:', erro);
        users = [];
    }

    render();
}) ();