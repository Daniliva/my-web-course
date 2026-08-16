# REST API Design - Library Catalog

**Topic:** Catalog (Library - books, authors, categories)

**Base URL:** `https://api.library.example.com/v1`

## 1. Requirements

### Functional

- Get a list of books with filters, search, and pagination.
- Get/create/update/delete a single book.
- Get list of authors and a single author.
- Create/update/delete an author.
- Get list of categories (a category can have a parent category for hierarchy).
- Create/update/delete a category.
- Get all books by a specific author and all books in a specific category.
- Filter books by category, author, language, year, availability, and search by title.
- Sort lists by various fields.
- User authenticates and receives a JWT token for subsequent requests.
- Regular users can only read; librarians can modify data.

### Non-Functional

- Average response time should not exceed 1 second.
- API is stateless (all state carried in the JWT token) so multiple server copies can handle requests.
- All traffic over HTTPS only.
- API version in the path (`/v1`), so later `/v2` won't break old clients.
- Dates always in ISO 8601 format.
- All errors in the same format for easy client handling.

## 2. Data Model

**Category**
- id
- name
- description
- parentCategoryId (can be null for top-level categories)

**Author**
- id
- firstName, lastName
- bio
- birthDate

**Book**
- id
- title
- isbn
- publicationYear
- language
- categoryId (references Category)
- authorIds (list of author IDs; a book can have multiple authors)
- totalCopies
- availableCopies

**Relationships:** A book belongs to one category but can have multiple authors. Categories can be nested (self-referencing via parentCategoryId).

**Constraints:** Cannot delete a category if books still exist in it (returns 409 error). Cannot delete an author if they are the sole author of a book.

## 3. Richardson Maturity Model

- **Level 1** — Each resource has its own URI: `/books`, `/authors`, `/categories`.
- **Level 2** — Different HTTP methods (GET/POST/PATCH/DELETE) for different actions, not everything via POST.
- **Level 3 (HATEOAS)** — Response includes `_links` to related resources so clients don't hardcode URLs.

Example response for `GET /v1/books/{id}`:

```json
{
  "id": "b1",
  "title": "Dune",
  "publicationYear": 1965,
  "_links": {
    "self": { "href": "/v1/books/b1" },
    "category": { "href": "/v1/categories/c1" },
    "authors": [{ "href": "/v1/authors/a1" }]
  }
}
```

## 4. Endpoint List

| Method | Path | Description | Access |
|---|---|---|---|
| POST | /v1/auth/login | Login, get token | anyone |
| POST | /v1/auth/refresh | Refresh access token | anyone |
| GET | /v1/books | List books (with filters and pages) | authenticated |
| POST | /v1/books | Create book | librarian |
| GET | /v1/books/{id} | Get book | authenticated |
| PATCH | /v1/books/{id} | Update book | librarian |
| DELETE | /v1/books/{id} | Delete book | librarian |
| GET | /v1/authors | List authors | authenticated |
| POST | /v1/authors | Create author | librarian |
| GET | /v1/authors/{id} | Get author | authenticated |
| GET | /v1/authors/{id}/books | Get books by author | authenticated |
| GET | /v1/categories | List categories | authenticated |
| POST | /v1/categories | Create category | librarian |
| GET | /v1/categories/{id} | Get category | authenticated |
| GET | /v1/categories/{id}/books | Get books in category | authenticated |

**Query filters for `GET /v1/books`:**
- `category` - filter by category id
- `author` - filter by author id
- `language` - ISO 639-1 code
- `yearFrom`, `yearTo` - publication year range
- `available` - only books with available copies
- `search` - free-text search on title
- `sort` - sort fields (e.g., `sort=-year,title`)

### Detailed example: `POST /v1/books`

- **Who can call:** librarian only, needs token.
- **Request body:** title, isbn, categoryId, authorIds, totalCopies (required).
- **Success:** 201 Created, Location header points to new book.
- **Errors:**
  - 409 if isbn already exists
  - 404 if category or author doesn't exist
  - 422 if totalCopies is negative
  - 401 if no token
  - 403 if token role is not librarian

## 5. Status Codes

| Code | When used |
|---|---|
| 200 | Successful GET / PATCH |
| 201 | Resource created (POST) |
| 204 | Successful delete (DELETE), no body |
| 400 | Malformed request (e.g., invalid JSON) |
| 401 | Missing/invalid/expired token |
| 403 | Token valid but role insufficient |
| 404 | Resource not found |
| 409 | Conflict (e.g., duplicate isbn) |
| 422 | Valid format but validation fails (e.g., negative quantity) |
| 429 | Too many requests |
| 500 | Server error |

**Important:** 400 is only for syntax errors; 401 is for authentication. These are often confused, so explicitly distinguishing them.

## 6. Error Format

All errors follow the same format:

```json
{
  "status": 422,
  "error": "Validation failed",
  "message": "Field totalCopies cannot be negative",
  "path": "/v1/books"
}
```

## 7. Authentication

Uses JWT (JSON Web Token).

1. User sends username and password to `POST /v1/auth/login`.
2. Server returns `accessToken` (15 min lifetime) and `refreshToken` (30 day lifetime).
3. Each request includes `Authorization: Bearer <accessToken>`.
4. When accessToken expires, refresh via `POST /v1/auth/refresh` without re-entering password.

Token payload example:

```json
{
  "sub": "user123",
  "role": "librarian",
  "exp": 1723623300
}
```

- No token or invalid token → 401
- Valid token but wrong role → 403
- Rate limit on `/auth/login` — 100 requests per minute per IP (prevents brute force)

## 8. Pagination

All endpoints returning collections (books, authors, categories, author's books, category's books) support pagination via `page` and `size` parameters.

Example: `GET /v1/books?page=2&size=20`

Response:

```json
{
  "items": [ ... ],
  "page": 2,
  "size": 20,
  "totalItems": 57,
  "totalPages": 3
}
```

Defaults: page=1, size=20. Max size=100. Requesting a page beyond totalPages returns empty items array (200 OK, not 404).

## 9. Caching

- **Single resources** (`GET /v1/books/{id}`, etc.) — cached with ETag for 60 seconds. Client sends `If-None-Match` header; unchanged resource returns 304 Not Modified.
- **Collections** (`GET /v1/books`, etc.) — weaker cache (15 seconds) with ETag, since lists change more often.
- **Sub-resource collections** (`GET /v1/authors/{id}/books`) — same as collections.
- **Mutations** (POST/PATCH/PUT/DELETE) — never cached; these change state.
- **Auth endpoints** (`POST /v1/auth/login`, `/auth/refresh`) — never cached; stale tokens are unsafe.
