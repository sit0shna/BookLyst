
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Book, BookService } from '../../services/book.service';

@Component({
  selector: 'app-books',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './books.html',
  styleUrl: './books.css'
})
export class Books implements OnInit {

  constructor(private bookService: BookService, private route: ActivatedRoute) {}

  showForm = false;
  searchText = '';
  isEditing = false;
  editingBookId: number | null = null;

  newBook = {
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    category: '',
    publicationYear: null as number | null
  };

  books: Book[] = [];

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('action') === 'add') {
      this.showForm = true;
    }
    this.loadBooks();
  }

  loadBooks(): void {
    this.bookService.getBooks().subscribe({
      next: (data) => {
        this.books = data;
      },
      error: (error) => {
        console.error('Error loading books:', error);
        alert('Could not load books. Check whether the backend is running.');
      }
    });
  }

  get filteredBooks(): Book[] {
    const search = this.searchText.toLowerCase().trim();

    return this.books.filter(book =>
      book.title.toLowerCase().includes(search) ||
      book.author.toLowerCase().includes(search) ||
      book.isbn.includes(search) ||
      book.category.toLowerCase().includes(search)
    );
  }

  addBook(): void {
    if (!this.validateBook()) return;

    const book: Book = {
      title: this.newBook.title.trim(),
      author: this.newBook.author.trim(),
      isbn: this.newBook.isbn.trim(),
      publisher: this.newBook.publisher.trim(),
      category: this.newBook.category.trim(),
      publicationYear: this.newBook.publicationYear!
    };

    this.bookService.addBook(book).subscribe({
      next: () => {
        this.loadBooks();
        this.resetForm();
      },
      error: (error) => {
        console.error('Error adding book:', error);
        alert('Could not add book. Check the ISBN and try again.');
      }
    });
  }

  editBook(book: Book): void {
    this.isEditing = true;
    this.editingBookId = book.id!;

    this.newBook = {
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      publisher: book.publisher,
      category: book.category,
      publicationYear: book.publicationYear
    };

    this.showForm = true;
  }

  updateBook(): void {
    if (!this.validateBook() || this.editingBookId === null) return;

    const book: Book = {
      title: this.newBook.title.trim(),
      author: this.newBook.author.trim(),
      isbn: this.newBook.isbn.trim(),
      publisher: this.newBook.publisher.trim(),
      category: this.newBook.category.trim(),
      publicationYear: this.newBook.publicationYear!
    };

    this.bookService.updateBook(this.editingBookId, book).subscribe({
      next: () => {
        this.loadBooks();
        this.resetForm();
      },
      error: (error) => {
        console.error('Error updating book:', error);
        alert('Could not update book.');
      }
    });
  }

  deleteBook(id: number): void {
    if (!confirm('Are you sure you want to delete this book?')) return;

    this.bookService.deleteBook(id).subscribe({
      next: () => this.loadBooks(),
      error: (error) => {
        console.error('Error deleting book:', error);
        alert('Could not delete book.');
      }
    });
  }

  validateBook(): boolean {
    if (
      !this.newBook.title.trim() ||
      !this.newBook.author.trim() ||
      !this.newBook.isbn.trim() ||
      !this.newBook.publisher.trim() ||
      !this.newBook.category.trim() ||
      this.newBook.publicationYear === null
    ) {
      alert('Please fill in all fields.');
      return false;
    }

    return true;
  }

  resetForm(): void {
    this.newBook = {
      title: '',
      author: '',
      isbn: '',
      publisher: '',
      category: '',
      publicationYear: null
    };

    this.isEditing = false;
    this.editingBookId = null;
    this.showForm = false;
  }
}
