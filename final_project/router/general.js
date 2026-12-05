const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Register a new user
public_users.post("/register", (req,res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (username && password) {
    if (!isValid(username)) {
      users.push({"username": username, "password": password});
      return res.status(200).json({message: "User successfully registered. Now you can login"});
    } else {
      return res.status(404).json({message: "User already exists!"});
    }
  }
  return res.status(404).json({message: "Unable to register user."});
});

// Promise-based data access helpers
function getAllBooks() {
  return new Promise((resolve) => {
    resolve(books);
  });
}

function getBookByISBN(isbn) {
  return new Promise((resolve, reject) => {
    if (books[isbn]) {
      resolve(books[isbn]);
    } else {
      reject({message: "Book not found"});
    }
  });
}

function getBooksByAuthor(author) {
  return new Promise((resolve, reject) => {
    let matchingBooks = [];
    Object.keys(books).forEach((key) => {
      if (books[key].author === author) {
        matchingBooks.push(books[key]);
      }
    });
    if (matchingBooks.length > 0) {
      resolve(matchingBooks);
    } else {
      reject({message: "No books found for the given author"});
    }
  });
}

function getBooksByTitle(title) {
  return new Promise((resolve, reject) => {
    let matchingBooks = [];
    Object.keys(books).forEach((key) => {
      if (books[key].title === title) {
        matchingBooks.push(books[key]);
      }
    });
    if (matchingBooks.length > 0) {
      resolve(matchingBooks);
    } else {
      reject({message: "No books found for the given title"});
    }
  });
}

// Get the book list available in the shop (async/await)
public_users.get('/', async function (req, res) {
  try {
    const allBooks = await getAllBooks();
    return res.status(200).send(JSON.stringify(allBooks, null, 4));
  } catch (error) {
    return res.status(500).json(error);
  }
});

// Get book details based on ISBN (Promise callbacks)
public_users.get('/isbn/:isbn', function (req, res) {
  getBookByISBN(req.params.isbn)
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((error) => res.status(404).json(error));
});

// Get book details based on author (async/await)
public_users.get('/author/:author', async function (req, res) {
  try {
    const matchingBooks = await getBooksByAuthor(req.params.author);
    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
  } catch (error) {
    return res.status(404).json(error);
  }
});

// Get all books based on title (async/await)
public_users.get('/title/:title', async function (req, res) {
  try {
    const matchingBooks = await getBooksByTitle(req.params.title);
    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
  } catch (error) {
    return res.status(404).json(error);
  }
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  }
  return res.status(404).json({message: "Book not found"});
});

// Axios client functions: retrieve book data over HTTP using
// promise callbacks and async/await (used to test the endpoints)
async function fetchAllBooks() {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
}

function fetchBookByISBN(isbn) {
  return axios.get(`${BASE_URL}/isbn/${isbn}`)
    .then((response) => response.data);
}

async function fetchBooksByAuthor(author) {
  const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
  return response.data;
}

async function fetchBooksByTitle(title) {
  const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
  return response.data;
}

module.exports.general = public_users;
module.exports.axiosClient = {fetchAllBooks, fetchBookByISBN, fetchBooksByAuthor, fetchBooksByTitle};
