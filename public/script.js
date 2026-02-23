document.getElementById('shorten-form').addEventListener('submit', async (e) => {
    e.preventDefault(); // Stop the form from navigating the page

    // document.getElementById('specify_id_from_html_tag')
    // Grabs and stores the input of the Long URL the user input.
    const url = document.getElementById('longurl').value;

    // API Call (POST method to add long url with randomized short code to DB)
    // fetch() returns a Response object. It represents the raw HTTP response. The body
    // stream hasn't been read yet at that point.
    const response = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
    });

    // .json() reads the body stream to completion and parses it from a JSON string into
    // a JS object you can actually use.
    const data = await response.json();
    // HTML tag where we are going to input our result.
    const resultEl = document.getElementById('result');

    // If we have a valid response (OK STATUS)
    if (response.ok) {
        // Use template literals `` so that we can embed JavaScript expressions with ${} inside a string.
        const shortUrl = `${window.location.origin}/${data.shortCode}`;
        // innerHTML treats the string you assign as actual HTML and parses it into real DOM elements.
        resultEl.innerHTML = `Your short URL: <a href="${shortUrl}" target="_blank">${shortUrl}</a>`;
        loadUrls();
    } else {
        resultEl.textContent = `Error: ${data.error}`;
    };
});

// Fetch and Render Table
async function loadUrls() {
    // Call the GET all API endpoint
    const response = await fetch('/api/urls');
    const data = await response.json();

    // Table Body HTML element
    const tbody = document.getElementById('url-list');
    // Initially clear the tably body
    tbody.innerHTML = '';

    // data.result is the array of rows from database.
    // forEach() is an array method that runs a function once for each item in the array.
    data.result.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.shortcode}</td>
            <td>${row.url}</td>
            <td>${row.access_count}</td>
            <td><button onclick="deleteUrl('${row.shortcode}')">Delete</button></td>
            <td><button onclick="openModal('${row.shortcode}')">Update</button></td>
        `;
        tbody.appendChild(tr);
    });
};

async function deleteUrl(shortCode) {
    await fetch(`/api/shorten/${shortCode}`, {method: 'DELETE' });
    loadUrls();
};

async function updateUrl(shortCode, newUrl) {
    await fetch(`/api/shorten/${shortCode}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newURL: newUrl })
    });
    loadUrls();
};

function openModal(shortCode) {
    const modal = document.getElementById('input-modal');
    modal.showModal();

    document.getElementById('cancel-btn').onclick = () => modal.close();

    document.getElementById('confirm-btn').onclick = () => {
        const newUrl = document.getElementById('new-url').value;
        updateUrl(shortCode, newUrl);
        modal.close();
    }
};

loadUrls();
