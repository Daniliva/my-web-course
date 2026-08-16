// Book catalog data (in a real project this would come from a server)
var books = [
  { id: 1, title: "Dune", author: "Frank Herbert", genre: "scifi", genreName: "Science Fiction", year: 1965, rating: 4.8 },
  { id: 2, title: "The Witcher: The Last Wish", author: "Andrzej Sapkowski", genre: "fantasy", genreName: "Fantasy", year: 1993, rating: 4.6 },
  { id: 3, title: "Crime and Punishment", author: "Fyodor Dostoevsky", genre: "classic", genreName: "Classic", year: 1866, rating: 4.7 },
  { id: 4, title: "Murder on the Orient Express", author: "Agatha Christie", genre: "detective", genreName: "Detective", year: 1934, rating: 4.5 },
  { id: 5, title: "Sapiens", author: "Yuval Noah Harari", genre: "nonfiction", genreName: "Non-fiction", year: 2011, rating: 4.4 },
  { id: 6, title: "The Hitchhiker's Guide to the Galaxy", author: "Douglas Adams", genre: "scifi", genreName: "Science Fiction", year: 1979, rating: 4.6 },
  { id: 7, title: "The Hobbit", author: "J.R.R. Tolkien", genre: "fantasy", genreName: "Fantasy", year: 1937, rating: 4.9 },
  { id: 8, title: "The Master and Margarita", author: "Mikhail Bulgakov", genre: "classic", genreName: "Classic", year: 1967, rating: 4.9 },
  { id: 9, title: "A Study in Scarlet", author: "Arthur Conan Doyle", genre: "detective", genreName: "Detective", year: 1887, rating: 4.3 },
  { id: 10, title: "A Game of Thrones", author: "George R. R. Martin", genre: "fantasy", genreName: "Fantasy", year: 1996, rating: 4.7 }
];

// Store favorite book IDs
var favorites = [];

// Get page elements once
var grid = document.getElementById("catalogGrid");
var searchInput = document.getElementById("searchInput");
var genreSelect = document.getElementById("genreSelect");
var sortSelect = document.getElementById("sortSelect");
var favoritesOnly = document.getElementById("favoritesOnly");
var resultCount = document.getElementById("resultCount");
var favoritesCount = document.getElementById("favoritesCount");
var emptyMessage = document.getElementById("emptyMessage");
var resetBtn = document.getElementById("resetBtn");

function isFavorite(id) {
  return favorites.indexOf(id) !== -1;
}

// Filter and sort books based on current filter values
function getFilteredBooks() {
  var query = searchInput.value.toLowerCase();
  var genre = genreSelect.value;

  var result = books.filter(function (book) {
    var matchesSearch = book.title.toLowerCase().indexOf(query) !== -1 ||
                         book.author.toLowerCase().indexOf(query) !== -1;
    var matchesGenre = genre === "all" || book.genre === genre;
    var matchesFav = !favoritesOnly.checked || isFavorite(book.id);
    return matchesSearch && matchesGenre && matchesFav;
  });

  var sortValue = sortSelect.value;
  if (sortValue === "title") {
    result.sort(function (a, b) { return a.title.localeCompare(b.title); });
  } else if (sortValue === "year-desc") {
    result.sort(function (a, b) { return b.year - a.year; });
  } else if (sortValue === "year-asc") {
    result.sort(function (a, b) { return a.year - b.year; });
  } else if (sortValue === "rating") {
    result.sort(function (a, b) { return b.rating - a.rating; });
  }

  return result;
}

// Render book cards on the page
function renderBooks() {
  var filtered = getFilteredBooks();
  grid.innerHTML = "";

  for (var i = 0; i < filtered.length; i++) {
    var book = filtered[i];
    var heart = isFavorite(book.id) ? "♥" : "♡";

    var card = document.createElement("div");
    card.className = "book-card";
    // Build card HTML (simpler approach with innerHTML)
    card.innerHTML =
      '<div class="book-cover">' + book.title.charAt(0) + '</div>' +
      '<h3>' + book.title + '</h3>' +
      '<p class="book-author">' + book.author + '</p>' +
      '<p class="book-meta">' + book.genreName + ' · ' + book.year + '</p>' +
      '<div class="book-footer">' +
      '<span>★ ' + book.rating.toFixed(1) + '</span>' +
      '<button class="favorite-btn" data-id="' + book.id + '">' + heart + '</button>' +
      '</div>';

    grid.appendChild(card);
  }

  resultCount.textContent = filtered.length;
  favoritesCount.textContent = favorites.length;
  emptyMessage.style.display = filtered.length === 0 ? "block" : "none";
}

// Click heart icon to add/remove from favorites
grid.addEventListener("click", function (e) {
  if (!e.target.classList.contains("favorite-btn")) return;

  var id = Number(e.target.getAttribute("data-id"));
  var index = favorites.indexOf(id);

  if (index === -1) {
    favorites.push(id);
  } else {
    favorites.splice(index, 1);
  }

  renderBooks();
});

// Event listeners for filters
searchInput.addEventListener("input", renderBooks);
genreSelect.addEventListener("change", renderBooks);
sortSelect.addEventListener("change", renderBooks);
favoritesOnly.addEventListener("change", renderBooks);

resetBtn.addEventListener("click", function () {
  searchInput.value = "";
  genreSelect.value = "all";
  sortSelect.value = "title";
  favoritesOnly.checked = false;
  renderBooks();
});

// Initial render on page load
renderBooks();
