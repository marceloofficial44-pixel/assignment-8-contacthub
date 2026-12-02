var openModalBtn = document.getElementById('openModalBtn');
var closeModalBtn = document.getElementById('closeModalBtn');
var cancelModalBtn = document.getElementById('cancelModalBtn');
var contactModal = document.getElementById('contactModal');
var contactForm = document.getElementById('contactForm');

var photoInput = document.getElementById('photoInput');
var avatarPreview = document.getElementById('avatarPreview');
var currentPhoto = '';

var contacts = JSON.parse(localStorage.getItem('myContacts')) || [];

openModalBtn.onclick = function () {
    contactModal.classList.add('show');
};

function closeModal() {
    contactModal.classList.remove('show');
    contactForm.reset();
    currentPhoto = '';
    avatarPreview.innerHTML = '<i class="fa-solid fa-user"></i>';
}

closeModalBtn.onclick = closeModal;
cancelModalBtn.onclick = closeModal;

photoInput.onchange = function (e) {
    var file = e.target.files[0];
    if (file) {
        var reader = new FileReader();
        reader.onload = function (event) {
            currentPhoto = event.target.result;
            avatarPreview.innerHTML = '<img src="' + currentPhoto + '">';
        };
        reader.readAsDataURL(file);
    }
};

contactForm.onsubmit = function (e) {
    e.preventDefault();

    var newContact = {
        id: Date.now(),
        name: document.getElementById('fullName').value,
        phone: document.getElementById('phoneNumber').value,
        email: document.getElementById('emailAddress').value,
        address: document.getElementById('address').value,
        group: document.getElementById('group').value,
        notes: document.getElementById('notes').value,
        favorite: document.getElementById('isFavorite').checked,
        emergency: document.getElementById('isEmergency').checked,
        photo: currentPhoto
    };

    contacts.push(newContact);
    saveData();
    displayContacts();
    closeModal();
};

function saveData() {
    localStorage.setItem('myContacts', JSON.stringify(contacts));
}

function displayContacts(filterText) {
    var container = document.getElementById('contactsContainer');
    var favList = document.getElementById('favList');
    var emgList = document.getElementById('emgList');

    var query = (filterText || '').toLowerCase();
    var filtered = contacts.filter(function (c) {
        return c.name.toLowerCase().includes(query) ||
               c.phone.includes(query) ||
               c.email.toLowerCase().includes(query);
    });

    if (filtered.length === 0) {
        container.innerHTML = 
            '<div class="empty-state">' +
                '<div class="empty-icon"><i class="fa-solid fa-address-book"></i></div>' +
                '<h3>No contacts found</h3>' +
                '<p>Click "Add Contact" to get started</p>' +
            '</div>';
    } else {
        container.innerHTML = '';
        for (var i = 0; i < filtered.length; i++) {
            var c = filtered[i];
            var avatarHtml = c.photo ? '<img src="' + c.photo + '">' : c.name.charAt(0).toUpperCase();
            var groupHtml = c.group ? '<span class="badge">' + c.group + '</span>' : '';
            var favClass = c.favorite ? 'active-fav' : '';
            var emgClass = c.emergency ? 'active-emg' : '';

            container.innerHTML += 
                '<div class="contact-card">' +
                    '<div class="contact-left">' +
                        '<div class="contact-avatar">' + avatarHtml + '</div>' +
                        '<div class="contact-details">' +
                            '<h4>' + c.name + '</h4>' +
                            '<p>' + c.phone + (c.email ? ' • ' + c.email : '') + '</p>' +
                            groupHtml +
                        '</div>' +
                    '</div>' +
                    '<div class="contact-actions">' +
                        '<button class="action-btn ' + favClass + '" onclick="toggleFav(' + c.id + ')"><i class="fa-solid fa-star"></i></button>' +
                        '<button class="action-btn ' + emgClass + '" onclick="toggleEmg(' + c.id + ')"><i class="fa-solid fa-heart-pulse"></i></button>' +
                        '<button class="action-btn delete-btn" onclick="deleteContact(' + c.id + ')"><i class="fa-solid fa-trash"></i></button>' +
                    '</div>' +
                '</div>';
        }
    }

    var favs = contacts.filter(function (c) { return c.favorite; });
    var emgs = contacts.filter(function (c) { return c.emergency; });

    document.getElementById('totalCount').innerText = contacts.length;
    document.getElementById('favCount').innerText = favs.length;
    document.getElementById('emgCount').innerText = emgs.length;
    document.getElementById('subCountText').innerText = 'Manage and organize your ' + contacts.length + ' contacts';

    if (favs.length === 0) {
        favList.innerHTML = '<p class="empty-text">No favorites yet</p>';
    } else {
        favList.innerHTML = '';
        for (var j = 0; j < favs.length; j++) {
            favList.innerHTML += 
                '<div class="mini-contact">' +
                    '<div><strong>' + favs[j].name + '</strong><span>' + favs[j].phone + '</span></div>' +
                '</div>';
        }
    }

    if (emgs.length === 0) {
        emgList.innerHTML = '<p class="empty-text">No emergency contacts</p>';
    } else {
        emgList.innerHTML = '';
        for (var k = 0; k < emgs.length; k++) {
            emgList.innerHTML += 
                '<div class="mini-contact">' +
                    '<div><strong>' + emgs[k].name + '</strong><span>' + emgs[k].phone + '</span></div>' +
                '</div>';
        }
    }
}

function toggleFav(id) {
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            contacts[i].favorite = !contacts[i].favorite;
        }
    }
    saveData();
    displayContacts();
}

function toggleEmg(id) {
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            contacts[i].emergency = !contacts[i].emergency;
        }
    }
    saveData();
    displayContacts();
}

function deleteContact(id) {
    contacts = contacts.filter(function (c) {
        return c.id !== id;
    });
    saveData();
    displayContacts();
}

document.getElementById('searchInput').onkeyup = function (e) {
    displayContacts(e.target.value);
};

displayContacts();