// 1. Importera rätt funktioner från Realtime Database SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import {
  getDatabase,
  serverTimestamp,
  ref,
  set,
  update,
  onValue,
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-database.js";

// Variabler
let books = [];
let sortCol = "title";
let sortDirection = 1;

const firebaseConfig = {
  apiKey: "AIzaSyBpeOEMP8KZ92_ryqkVL_3-UNgeJU5VKDs",
  authDomain: "readinglist-5c130.firebaseapp.com",
  databaseURL:
    "https://readinglist-5c130-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "readinglist-5c130",
  storageBucket: "readinglist-5c130.firebasestorage.app",
  messagingSenderId: "905935269280",
  appId: "1:905935269280:web:af0f8892aeaf47880c88c5",
};

// 2. Initiera appen och hämta databasreferensen
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// 3. Uppdaterad funktion med ny syntax
function createBook(author, title, favorite) {
  // Skapa ett id
  const guid = crypto.randomUUID();

  // Vi använder ref(databas, sökväg) och skickar det till set()
  set(ref(database, "books/" + guid), {
    id: guid,
    ts: serverTimestamp(),
    author,
    title,
    favorite,
  })
    .then(() => {
      console.log("Data sparad!");
    })
    .catch((error) => {
      console.error("Fel vid skrivning: ", error);
    });
}

function deleteBook(id) {
  console.log("Detete", id);
  set(ref(database, "books/" + id), null)
    .then(() => {
      console.log("Data raderad!");
    })
    .catch((error) => {
      console.error("Fel vid radera: ", error);
    });
}

function toggleFavorite(id, favorite) {
  console.log("favorite", id, favorite);
  update(ref(database, "books/" + id), {
    favorite: !favorite,
  })
    .then(() => {
      console.log("Data raderad!");
    })
    .catch((error) => {
      console.error("Fel vid radera: ", error);
    });
}

function renderBook(book) {
  const bookRow = document.createElement("tr");
  bookRow.classList.add("book");

  const titleCol = document.createElement("td");
  titleCol.textContent = book.title;
  bookRow.appendChild(titleCol);

  const authorCol = document.createElement("td");
  authorCol.textContent = book.author;
  bookRow.appendChild(authorCol);

  const dateCol = document.createElement("td");
  const dateObject = new Date(book.ts);
  dateCol.textContent = dateObject.toLocaleString("sv-SE");
  bookRow.appendChild(dateCol);

  const favCol = document.createElement("td");
  bookRow.appendChild(favCol);

  const favBtn = document.createElement("button");
  favBtn.classList.add("favorite-btn");

//   favBtn.innerHTML = book.favorite
//     ? '<i data-lucide="star" size="18" fill="gold" color="gold"></i>'
//     : '<i data-lucide="star" size="18" color="gray"></i>';
    favBtn.innerHTML = book.favorite
    ? '<span class="gold">★</span>'
    : '<span>☆</span>';

  favBtn.dataset.id = book.id;
  favBtn.addEventListener("click", () =>
    toggleFavorite(book.id, book.favorite),
  );

  favCol.appendChild(favBtn);

  const actionCol = document.createElement("td");
  bookRow.appendChild(actionCol);

  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("delete-btn");
  deleteBtn.innerHTML = '🗑';
  actionCol.appendChild(deleteBtn);
  deleteBtn.addEventListener("click", () => deleteBook(book.id));

  return bookRow;
}

function renderBooks() {
  // rensa #books div
  const gallery = document.querySelector("#books");
  gallery.innerHTML = "";

  let filteredBooks = [...books];

  const filterOnFavorites = document.getElementById("filter-favorites").checked;
  if (filterOnFavorites) {
    filteredBooks = filteredBooks.filter((book) => {
      return book.favorite;
    });
  }
  filteredBooks.sort((a, b) => {
    const valA = a[sortHeader];
    const valB = b[sortHeader];

    // Om vi sorterar datum (siffror)
    if (typeof valA === "number") {
      return (valA - valB) * sortDirection;
    }

    // Om vi sorterar text (strängar)
    // localeCompare hanterar svenska tecken (Å, Ä, Ö) korrekt
    return String(valA).localeCompare(String(valB), "sv") * sortDirection;
  });

  filteredBooks.forEach((book) => {
    const bookDiv = renderBook(book);
    gallery.appendChild(bookDiv);
  });
  lucide.createIcons();
}

// Hämta och lyssna efter data
onValue(
  ref(database, "books"),
  (snapshot) => {
    const data = snapshot.val();

    books = Object.values(data);
    renderBooks();
  },
  (error) => {
    console.error("Kunde inte läsa data:", error);
  },
);

document.getElementById("add").addEventListener("click", (e) => {
  e.preventDefault();
  const bookTitle = document.getElementById("book-title").value;
  const bookAuthor = document.getElementById("book-author").value;
  const bookFavorite = document.getElementById("book-favorite").checked;

  createBook(bookAuthor, bookTitle, bookFavorite);
});

document.getElementById("filter-favorites").addEventListener("change", (e) => {
  renderBooks();
});

function sortHeader(e) {
  if (sortHeader !== e.target.dataset.column) {
    sortDirection = 1;
  } else {
    sortDirection *= -1;
  }
  sortHeader = e.target.dataset.column;
  renderBooks();
  console.log({sortHeader, sortDirection});
}

document.querySelectorAll(".sortable").forEach((th) => {
  th.addEventListener("click", sortHeader);
});
