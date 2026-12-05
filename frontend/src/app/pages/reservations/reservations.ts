import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  Reservation,
  ReservationService
} from '../../services/reservation.service';

import {
  Member,
  MemberService
} from '../../services/member.service';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reservations.html',
  styleUrl: './reservations.css'
})
export class Reservations implements OnInit {

  reservations: Reservation[] = [];
  members: Member[] = [];

  loading = false;
  saving = false;
  errorMessage = '';

  showForm = false;
  isEditing = false;
  editingReservationId: number | null = null;

  searchText = '';

  newReservation = {
    memberName: '',
    bookTitle: '',
    reservationDate: ''
  };

  constructor(
    private reservationService: ReservationService,
    private memberService: MemberService
  ) {}

  ngOnInit(): void {
    this.loadMembers();
    this.loadReservations();
  }

  // Load members for the dropdown
  loadMembers(): void {
    this.memberService.getMembers().subscribe({
      next: (data) => {
        this.members = data;
      },
      error: () => {
        this.errorMessage = 'Unable to load members.';
      }
    });
  }

  // Load reservations from the database
  loadReservations(): void {
    this.loading = true;
    this.errorMessage = '';

    this.reservationService.getReservations().subscribe({
      next: (data) => {
        this.reservations = data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load reservations.';
        this.loading = false;
      }
    });
  }

  // Search reservations
  get filteredReservations(): Reservation[] {
    const search = this.searchText.toLowerCase().trim();

    return this.reservations.filter(reservation =>
      reservation.memberName.toLowerCase().includes(search) ||
      reservation.bookTitle.toLowerCase().includes(search) ||
      reservation.status.toLowerCase().includes(search)
    );
  }

  // Open a new reservation form
  openNewForm(): void {
    this.resetForm();
    this.showForm = true;
  }

  // Create reservation
  addReservation(): void {
    if (!this.validateReservation() || this.saving) {
      return;
    }

    const reservation: Reservation = {
      memberName: this.newReservation.memberName,
      bookTitle: this.newReservation.bookTitle.trim(),
      reservationDate: this.newReservation.reservationDate,
      status: 'Pending'
    };

    this.saving = true;

    this.reservationService.addReservation(reservation).subscribe({
      next: (savedReservation) => {
        this.saving = false;
        this.reservations = [
          ...this.reservations,
          savedReservation
        ];
        this.resetForm();
        alert('Reservation created successfully.');
      },
      error: (error) => {
        this.saving = false;
        alert(error.error?.message || 'Unable to create reservation.');
      }
    });
  }

  // Load reservation details into the form
  editReservation(reservation: Reservation): void {
    if (reservation.id === undefined || reservation.status !== 'Pending') {
      return;
    }

    this.isEditing = true;
    this.editingReservationId = reservation.id;

    this.newReservation = {
      memberName: reservation.memberName,
      bookTitle: reservation.bookTitle,
      reservationDate: reservation.reservationDate
    };

    this.showForm = true;
  }

  // Update reservation
  updateReservation(): void {
    if (
      !this.validateReservation() ||
      this.editingReservationId === null ||
      this.saving
    ) {
      return;
    }

    const reservation: Reservation = {
      memberName: this.newReservation.memberName,
      bookTitle: this.newReservation.bookTitle.trim(),
      reservationDate: this.newReservation.reservationDate,
      status: 'Pending'
    };

    this.saving = true;

    this.reservationService.updateReservation(
      this.editingReservationId,
      reservation
    ).subscribe({
      next: (updatedReservation) => {
        this.saving = false;

        this.reservations = this.reservations.map(item =>
          item.id === updatedReservation.id ? updatedReservation : item
        );

        this.resetForm();
        alert('Reservation updated successfully.');
      },
      error: (error) => {
        this.saving = false;
        alert(error.error?.message || 'Unable to update reservation.');
      }
    });
  }

  // Fulfill reservation
  fulfillReservation(reservation: Reservation): void {
    if (reservation.id === undefined || reservation.status !== 'Pending') {
      return;
    }

    this.reservationService.fulfillReservation(reservation.id).subscribe({
      next: (updatedReservation) => {
        this.reservations = this.reservations.map(item =>
          item.id === updatedReservation.id ? updatedReservation : item
        );
        alert('Reservation fulfilled successfully.');
      },
      error: (error) => {
        alert(error.error?.message || 'Unable to fulfill reservation.');
      }
    });
  }

  // Cancel reservation
  cancelReservation(reservation: Reservation): void {
    if (reservation.id === undefined || reservation.status !== 'Pending') {
      return;
    }

    this.reservationService.cancelReservation(reservation.id).subscribe({
      next: (updatedReservation) => {
        this.reservations = this.reservations.map(item =>
          item.id === updatedReservation.id ? updatedReservation : item
        );
        alert('Reservation cancelled successfully.');
      },
      error: (error) => {
        alert(error.error?.message || 'Unable to cancel reservation.');
      }
    });
  }

  // Delete reservation
  deleteReservation(id: number | undefined): void {
    if (id === undefined) {
      return;
    }

    if (!confirm('Are you sure you want to delete this reservation?')) {
      return;
    }

    this.reservationService.deleteReservation(id).subscribe({
      next: () => {
        this.reservations = this.reservations.filter(
          reservation => reservation.id !== id
        );
        alert('Reservation deleted successfully.');
      },
      error: (error) => {
        alert(error.error?.message || 'Unable to delete reservation.');
      }
    });
  }

  // Validate form fields
  validateReservation(): boolean {
    if (
      !this.newReservation.memberName ||
      !this.newReservation.bookTitle.trim() ||
      !this.newReservation.reservationDate
    ) {
      alert('Please fill in all fields.');
      return false;
    }

    return true;
  }

  // Reset form
  resetForm(): void {
    this.newReservation = {
      memberName: '',
      bookTitle: '',
      reservationDate: ''
    };

    this.isEditing = false;
    this.editingReservationId = null;
    this.showForm = false;
  }
}
