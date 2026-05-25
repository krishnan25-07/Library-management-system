const addBooksection = document.querySelector('.add-book-section');
const toggleFormBtn = document.querySelector('#toggle-form');
const typeSelect = document.getElementById('type');
const ebookDetails = document.getElementById('ebook-details');
const bookForm = document.getElementById('book-form');
const bookList = document.getElementById('book-list');

let books = [];


class Book {
    constructor(title, author) {
        this.title = title;
        this.author = author;
        this.id = Date.now();
        this.type = 'physical';
        this.available = true;
        this.borrower = null;
    }
    borrow(borrowerName) {
        this.borrower = borrowerName;
        this.available = false;
    }
    markReturn() {
        this.borrower = null;
        this.available = true; 
    }

    getHTML() {
        const bookCard = document.createElement('div');
        bookCard.classList.add('book-card');
        bookCard.setAttribute('data-id', this.id);

        const statusText = this.available ? 'Status: Available' : `Status: Borrowed by ${this.borrower}`;
        const actionButton = this.available 
            ? `<button class="btn btn-borrow">Borrow</button>` 
            : `<button class="btn btn-return">Return</button>`;

        bookCard.innerHTML = `
            <h3 class="book-title">${this.title}</h3>
            <div class="book-meta">Author: ${this.author}</div>
            <div class="book-meta">${statusText}</div>
            <div class="book-actions">
                ${actionButton}
                <button class="btn btn-remove">Remove</button>
            </div>
        `;
        return bookCard;
    }
}

class Ebook extends Book {
    constructor(title, author, fileSize) {
        super(title, author);
        this.type = 'ebook';
        this.fileSize = fileSize; 
    }
    borrow(borrowerName) {
        super.borrow(borrowerName);
    }
    markReturn() {
        super.markReturn();
    }
    getHTML() {
        const bookCard = document.createElement('div');
        bookCard.classList.add('book-card', 'ebook'); 
        bookCard.setAttribute('data-id', this.id);

        const statusText = !this.available ? `Downloaded by: ${this.borrower}` : 'Status: Digital Copy Available';
        const actionButton = !this.available
            ? `<button class="btn btn-return">Return Copy</button>`
            : `<button class="btn btn-borrow">Download</button>`; 

        bookCard.innerHTML = `
            <h3 class="book-title">${this.title} <span class="badge">E-Book</span></h3>
            <div class="book-meta">Author: ${this.author}</div>
            <div class="book-meta">File Size: ${this.fileSize} MB</div>
            <div class="book-meta">${statusText}</div>
            <div class="book-actions">
                ${actionButton}
                <button class="btn btn-remove">Remove</button>
            </div>
        `;
        return bookCard;
    }
}


function borrowBooks(bookId, bookBorrower) {
    const matchedBook = books.find(book => book.id === Number(bookId));
    if (matchedBook) {
        matchedBook.borrow(bookBorrower);
        saveBooks();
        displayBooks();
    }
}

function returnBooks(bookId) {
    const matchedBook = books.find(book => book.id === Number(bookId));
    if (matchedBook) {
        matchedBook.markReturn();
        saveBooks();
        displayBooks();
    }
}

function removeBooks(bookId) {
    const targetIndex = books.findIndex(book => book.id === Number(bookId));
    if (targetIndex !== -1) {
        books.splice(targetIndex, 1);
        saveBooks(); 
        displayBooks();
    }
}

function saveBooks() {
    localStorage.setItem('booksArray', JSON.stringify(books));
}

function loadBooks() {
    const storedData = localStorage.getItem('booksArray');
    if (storedData !== null) {
        const bookObjects = JSON.parse(storedData);
        
        books = bookObjects.map(obj => {
            let instantiatedBook;
            if (obj.type === 'ebook') {
                instantiatedBook = new Ebook(obj.title, obj.author, obj.fileSize);
            } else {
                instantiatedBook = new Book(obj.title, obj.author);
            }
            instantiatedBook.id = obj.id;
            instantiatedBook.available = obj.available;
            instantiatedBook.borrower = obj.borrower;
            return instantiatedBook;
        });
    }
}



function displayBooks() {
    bookList.innerHTML = '';

    if (books.length === 0) {
        bookList.innerHTML = '<p class="no-books">No Books Found</p>';
        return;
    }

    books.forEach((book) => {
         bookList.appendChild(book.getHTML());
    });

    document.querySelectorAll('.btn-borrow').forEach((button) => {
        button.addEventListener('click', (event) => {
            const bookCard = event.target.closest('.book-card');
            const bookId = bookCard.getAttribute('data-id');
            const matchedBook = books.find(b => b.id === Number(bookId));
            
            const promptMsg = matchedBook.type === 'ebook' ? "Enter your name to download:" : "Enter borrower's name:";
            const bookBorrower = prompt(promptMsg);
            
            if (bookBorrower && bookBorrower.trim() !== "") {
                borrowBooks(bookId, bookBorrower);
            }
        });
    });

    document.querySelectorAll('.btn-return').forEach((button) => {
        button.addEventListener('click', (event) => {
            const bookCard = event.target.closest('.book-card');
            const bookId = bookCard.getAttribute('data-id');
            returnBooks(bookId);
        });
    });
    
    document.querySelectorAll('.btn-remove').forEach((button) => {
        button.addEventListener('click', (event) => {
            if (confirm("Are you sure you want to remove this book?")) {
                const bookCard = event.target.closest('.book-card');
                const bookId = bookCard.getAttribute('data-id');
                removeBooks(bookId);
            }
        });
    });
}



if (toggleFormBtn && addBooksection) {
     toggleFormBtn.addEventListener('click', () => {
         const currentDisplay = window.getComputedStyle(addBooksection).display;
         if (currentDisplay === 'none') {
             addBooksection.style.display = 'block';
             toggleFormBtn.textContent = 'Hide Form';
         } else {
             addBooksection.style.display = 'none';
             toggleFormBtn.textContent = 'Add New Book';
         }
    });
}

if (typeSelect && ebookDetails) {
    typeSelect.addEventListener('change', () => {
         
         if (typeSelect.value.toLowerCase() === 'ebook') {
             ebookDetails.style.display = 'block';
         } else {
             ebookDetails.style.display = 'none';
         }
    });
}

bookForm.addEventListener('submit', (event) => {
    event.preventDefault();
    
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
    const type = typeSelect.value.toLowerCase(); 

    let newBook;
    if (type === 'ebook') {
        const fileSize = document.getElementById('file-size').value; 
        newBook = new Ebook(title, author, fileSize);
    } else {
        newBook = new Book(title, author);
    }

    books.push(newBook);
    saveBooks();    
    displayBooks();

    if (ebookDetails) ebookDetails.style.display = 'none'; 
    bookForm.reset(); 
});


loadBooks();
displayBooks();