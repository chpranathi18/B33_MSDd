[
  { "id": 1, "title": "Atomic Habits", "author": "James Clear", "available": true },
  { "id": 2, "title": "Deep Work", "author": "Cal Newport", "available": false }
]
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// Path to JSON file
const dataPath = path.join(__dirname, 'books.json');

// Helper function: read books from file
function readBooks() {
  try {
    const data = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading books.json:', error);
    return [];
  }
}

// Helper function: write books to file
function writeBooks(books) {
  try {
    fs.writeFileSync(dataPath, JSON.stringify(books, null, 2));
  } catch (error) {
    console.error('Error writing books.json:', error);
  }
}

// ✅ GET /books - return all books
app.get('/books', (req, res) => {
  const books = readBooks();
  res.json(books);
});

// ✅ BONUS: GET /books/available - return only available books
app.get('/books/available', (req, res) => {
  const books = readBooks();
  const availableBooks = books.filter(book => book.available === true);
  res.json(availableBooks);
});

// ✅ POST /books - add a new book
app.post('/books', (req, res) => {
  const { title, author, available } = req.body;

  if (!title || !author || available === undefined) {
    return res.status(400).json({ error: 'Please provide title, author, and availability' });
  }

  const books = readBooks();
  const newId = books.length > 0 ? books[books.length - 1].id + 1 : 1;
  const newBook = { id: newId, title, author, available };

  books.push(newBook);
  writeBooks(books);

  res.status(201).json(newBook);
});

// ✅ PUT /books/:id - update a book by ID
app.put('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { title, author, available } = req.body;

  const books = readBooks();
  const index = books.findIndex(b => b.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Book not found' });
  }

  if (title !== undefined) books[index].title = title;
  if (author !== undefined) books[index].author = author;
  if (available !== undefined) books[index].available = available;

  writeBooks(books);
  res.json(books[index]);
});

// ✅ DELETE /books/:id - delete a book by ID
app.delete('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const books = readBooks();
  const index = books.findIndex(b => b.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Book not found' });
  }

  const deletedBook = books.splice(index, 1);
  writeBooks(books);

  res.json({ message: 'Book deleted successfully', deleted: deletedBook[0] });
});

// ✅ Start the server
const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));