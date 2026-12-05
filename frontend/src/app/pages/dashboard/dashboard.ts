import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { BookService } from '../../services/book.service';
import { BookCopyService } from '../../services/book-copy.service';
import { MemberService } from '../../services/member.service';
import { LoanService } from '../../services/loan.service';
import { ReservationService } from '../../services/reservation.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  totalBooks = 0;
  totalCopies = 0;
  totalMembers = 0;
  activeLoans = 0;
  overdueBooks = 0;
  pendingReservations = 0;
  errorMessage = '';

  constructor(
    private router: Router,
    private bookService: BookService,
    private bookCopyService: BookCopyService,
    private memberService: MemberService,
    private loanService: LoanService,
    private reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.bookService.getBooks().subscribe({
      next: (books) => (this.totalBooks = books.length),
      error: () => (this.errorMessage = 'Could not load books.'),
    });

    this.bookCopyService.getCopies().subscribe({
      next: (copies) => (this.totalCopies = copies.length),
      error: () => (this.errorMessage = 'Could not load book copies.'),
    });

    this.memberService.getMembers().subscribe({
      next: (members) => (this.totalMembers = members.length),
      error: () => (this.errorMessage = 'Could not load members.'),
    });

    this.loanService.getLoans().subscribe({
      next: (loans) => {
        const active = loans.filter((loan) => loan.status === 'Active');
        this.activeLoans = active.length;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        this.overdueBooks = active.filter((loan) => {
          const dueDate = new Date(loan.dueDate);
          dueDate.setHours(0, 0, 0, 0);
          return dueDate < today;
        }).length;
      },
      error: () => (this.errorMessage = 'Could not load loans.'),
    });

    this.reservationService.getReservations().subscribe({
      next: (reservations) => {
        this.pendingReservations = reservations.filter(
          (reservation) => reservation.status === 'Pending'
        ).length;
      },
      error: () => (this.errorMessage = 'Could not load reservations.'),
    });
  }

  navigateTo(path: string, queryParams?: Record<string, string>): void {
    this.router.navigate([path], { queryParams });
  }
}
