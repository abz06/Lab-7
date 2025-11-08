const ACCESS_KEY = "ZEMUDVf4CcZSkWz3GNDxo6_kZriPbD8NJOVNl3u1q-U";


// DOM elements
const queryInput = document.getElementById("query");
const xhrBtn = document.getElementById("xhr-btn");
const fetchBtn = document.getElementById("fetch-btn");
const asyncBtn = document.getElementById("async-btn");
const resultsDiv = document.getElementById("results");
const statusDiv = document.getElementById("status");

// Button events
xhrBtn.addEventListener("click", () => handleSearch("xhr"));
fetchBtn.addEventListener("click", () => handleSearch("fetch"));
asyncBtn.addEventListener("click", () => handleSearch("async"));

// Press Enter in input -> default to async/await (or pick any)
queryInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleSearch("async");
  }
});

function handleSearch(method) {
  const query = queryInput.value.trim();
  if (!query) {
    showStatus("Please enter a search term.", true);
    return;
  }

  clearResults();
  showStatus(`Searching for "${query}" using ${label(method)}...`);

  if (method === "xhr") {
    searchWithXHR(query);
  } else if (method === "fetch") {
    searchWithFetchPromise(query);
  } else {
    searchWithFetchAsync(query);
  }
}

function buildUrl(query) {
  const perPage = 20;
  return (
    "https://api.unsplash.com/search/photos" +
    `?query=${encodeURIComponent(query)}` +
    `&per_page=${perPage}`
  );
}

function showStatus(message, isError = false) {
  statusDiv.textContent = message;
  statusDiv.style.color = isError ? "red" : "#333";
}

function clearResults() {
  resultsDiv.innerHTML = "";
}

function label(method) {
  if (method === "xhr") return "XMLHttpRequest";
  if (method === "fetch") return "Fetch + Promises";
  if (method === "async") return "Fetch + Async/Await";
  return method;
}

// Render images
function renderImages(data) {
  if (!data.results || data.results.length === 0) {
    showStatus("No images found.", true);
    return;
  }
  showStatus("");

  data.results.forEach((photo) => {
    const card = document.createElement("div");
    card.className = "photo-card";

    const img = document.createElement("img");
    img.src = photo.urls.small;
    img.alt = photo.alt_description || "Unsplash photo";

card.appendChild(img);
resultsDiv.appendChild(card);

  });
}

/* 1) XMLHttpRequest */
function searchWithXHR(query) {
  const url = buildUrl(query);
  const xhr = new XMLHttpRequest();

  xhr.open("GET", url);
  xhr.setRequestHeader("Authorization", "Client-ID " + ACCESS_KEY);

  xhr.onload = function () {
    if (xhr.status === 200) {
      try {
        const data = JSON.parse(xhr.responseText);
        renderImages(data);
      } catch (err) {
        showStatus("Error parsing XHR response.", true);
      }
    } else {
      showStatus("XHR request failed: " + xhr.status, true);
    }
  };

  xhr.onerror = function () {
    showStatus("Network error with XHR.", true);
  };

  xhr.send();
}

/* 2) fetch + Promises */
function searchWithFetchPromise(query) {
  const url = buildUrl(query);

  fetch(url, {
    method: "GET",
    headers: {
      Authorization: "Client-ID " + ACCESS_KEY,
    },
  })
    .then((response) => {
      if (!response.ok) throw new Error("HTTP error " + response.status);
      return response.json();
    })
    .then((data) => renderImages(data))
    .catch((err) => showStatus("Fetch error: " + err.message, true));
}

/* 3) fetch + async/await */
async function searchWithFetchAsync(query) {
  const url = buildUrl(query);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: "Client-ID " + ACCESS_KEY,
      },
    });

    if (!response.ok) throw new Error("HTTP error " + response.status);

    const data = await response.json();
    renderImages(data);
  } catch (err) {
    showStatus("Async/Await error: " + err.message, true);
  }
}
