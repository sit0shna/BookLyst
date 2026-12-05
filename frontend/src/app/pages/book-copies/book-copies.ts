import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookCopy, BookCopyService } from '../../services/book-copy.service';

@Component({
  selector: 'app-book-copies',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './book-copies.html',
  styleUrl: './book-copies.css'
})
export class BookCopies implements OnInit {

  showForm = false;
  searchText = '';
  isEditing = false;
  editingCopyId: number | null = null;
  loading = false;
  errorMessage = '';

  newCopy = {
    copyId: '',
    bookTitle: '',
    status: 'Available',
    shelfLocation: ''
  };

  copies: BookCopy[] = [];

  constructor(private bookCopyService: BookCopyService) {}

  ngOnInit(): void {
    this.loadCopies();
  }

  get filteredCopies(): BookCopy[] {
    const search = this.searchText.toLowerCase().trim();

    return this.copies.filter(copy =>
      copy.copyId.toLowerCase().includes(search) ||
      copy.bookTitle.toLowerCase().includes(search) ||
      copy.status.toLowerCase().includes(search) ||
      copy.shelfLocation.toLowerCase().includes(search)
    );
  }

  loadCopies(): void {
    this.loading = true;
    this.errorMessage = '';

    this.bookCopyService.getCopies().subscribe({
      next: (data) => {
        this.copies = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading book copies:', error);
        this.errorMessage = 'Unable to load book copies. Please check the backend.';
        this.loading = false;
      }
    });
  }

  addCopy(): void {
    if (!this.validateCopy()) return;

    const copy: BookCopy = {
      copyId: this.newCopy.copyId.trim(),
      bookTitle: this.newCopy.bookTitle.trim(),
      status: this.newCopy.status,
      shelfLocation: this.newCopy.shelfLocation.trim()
    };

    this.bookCopyService.addCopy(copy).subscribe({
      next: () => {
        this.resetForm();
        this.loadCopies();
      },
      error: (error) => {
        console.error('Error adding book copy:', error);
        alert('Unable to add book copy. Check whether the Copy ID already exists.');
      }
    });
  }

  editCopy(copy: BookCopy): void {
    if (copy.id === undefined) return;

    this.isEditing = true;
    this.editingCopyId = copy.id;

    this.newCopy = {
      copyId: copy.copyId,
      bookTitle: copy.bookTitle,
      status: copy.status,
      shelfLocation: copy.shelfLocation
    };

    this.showForm = true;
  }

  updateCopy(): void {
    if (!this.validateCopy() || this.editingCopyId === null) return;

    const copy: BookCopy = {
      copyId: this.newCopy.copyId.trim(),
      bookTitle: this.newCopy.bookTitle.trim(),
      status: this.newCopy.status,
      shelfLocation: this.newCopy.shelfLocation.trim()
    };

    this.bookCopyService.updateCopy(this.editingCopyId, copy).subscribe({
      next: () => {
        this.resetForm();
        this.loadCopies();
      },
      error: (error) => {
        console.error('Error updating book copy:', error);
        alert('Unable to update book copy.');
      }
    });
  }

  validateCopy(): boolean {
    if (
      !this.newCopy.copyId.trim() ||
      !this.newCopy.bookTitle.trim() ||
      !this.newCopy.shelfLocation.trim()
    ) {
      alert('Please fill in all fields.');
      return false;
    }

    const duplicate = this.copies.some(copy =>
      copy.copyId.toLowerCase() === this.newCopy.copyId.trim().toLowerCase() &&
      copy.id !== this.editingCopyId
    );

    if (duplicate) {
      alert('This Copy ID already exists.');
      return false;
    }

    return true;
  }

  resetForm(): void {
    this.newCopy = {
      copyId: '',
      bookTitle: '',
      status: 'Available',
      shelfLocation: ''
    };

    this.isEditing = false;
    this.editingCopyId = null;
    this.showForm = false;
  }

  deleteCopy(id: number | undefined): void {
    if (id === undefined) return;

    if (!confirm('Are you sure you want to delete this book copy?')) return;

    this.bookCopyService.deleteCopy(id).subscribe({
      next: () => this.loadCopies(),
      error: (error) => {
        console.error('Error deleting book copy:', error);
        alert('Unable to delete book copy.');
      }
    });
  }
}
