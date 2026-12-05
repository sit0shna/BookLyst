import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { Loan, LoanService } from '../../services/loan.service';
import { Member, MemberService } from '../../services/member.service';
import { BookCopy, BookCopyService } from '../../services/book-copy.service';

@Component({
  selector: 'app-loans',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './loans.html',
  styleUrl: './loans.css'
})
export class Loans implements OnInit {
  showForm = false;
  searchText = '';
  isEditing = false;
  editingLoanId: number | null = null;
  loading = false;
  errorMessage = '';
  returnMode = false;

  members: Member[] = [];
  bookCopies: BookCopy[] = [];
  loans: Loan[] = [];

  newLoan = {
    memberName: '',
    copyId: '',
    bookTitle: '',
    borrowDate: '',
    dueDate: ''
  };

  constructor(
    private loanService: LoanService,
    private memberService: MemberService,
    private bookCopyService: BookCopyService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const action = this.route.snapshot.queryParamMap.get('action');

    if (action === 'issue') {
      this.showForm = true;
    }

    if (action === 'return') {
      this.returnMode = true;
    }

    this.loadData();
  }

  get availableCopies(): BookCopy[] {
    return this.bookCopies.filter(copy =>
      copy.status === 'Available' ||
      (this.isEditing && copy.copyId === this.newLoan.copyId)
    );
  }

  get filteredLoans(): Loan[] {
    const search = this.searchText.toLowerCase().trim();

    return this.loans.filter(loan => {
      const matchesSearch =
        loan.memberName.toLowerCase().includes(search) ||
        loan.bookTitle.toLowerCase().includes(search) ||
        loan.copyId.toLowerCase().includes(search) ||
        this.getLoanStatus(loan).toLowerCase().includes(search);

      const matchesReturnMode =
        !this.returnMode || loan.status === 'Active';

      return matchesSearch && matchesReturnMode;
    });
  }

  loadData(): void {
    this.loading = true;
    this.errorMessage = '';

    let completed = 0;
    const finish = () => {
      completed++;
      if (completed === 3) this.loading = false;
    };

    this.loanService.getLoans().subscribe({
      next: data => { this.loans = data; finish(); },
      error: error => {
        console.error(error);
        this.errorMessage = 'Could not load loans.';
        finish();
      }
    });

    this.memberService.getMembers().subscribe({
      next: data => { this.members = data; finish(); },
      error: error => {
        console.error(error);
        this.errorMessage = 'Could not load members.';
        finish();
      }
    });

    this.bookCopyService.getCopies().subscribe({
      next: data => { this.bookCopies = data; finish(); },
      error: error => {
        console.error(error);
        this.errorMessage = 'Could not load book copies.';
        finish();
      }
    });
  }

  getLoanStatus(loan: Loan): string {
    if (loan.status === 'Returned') return 'Returned';

    const today = new Date();
    const localToday = new Date(
      today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split('T')[0];

    return loan.dueDate < localToday ? 'Overdue' : 'Active';
  }

  onCopySelected(): void {
    const selected = this.bookCopies.find(
      copy => copy.copyId === this.newLoan.copyId
    );

    this.newLoan.bookTitle = selected?.bookTitle ?? '';
  }

  validateLoan(): boolean {
    if (
      !this.newLoan.memberName ||
      !this.newLoan.copyId ||
      !this.newLoan.bookTitle ||
      !this.newLoan.borrowDate ||
      !this.newLoan.dueDate
    ) {
      alert('Please fill in all fields.');
      return false;
    }

    if (this.newLoan.dueDate < this.newLoan.borrowDate) {
      alert('Due date cannot be earlier than borrow date.');
      return false;
    }

    return true;
  }

  addLoan(): void {
    if (!this.validateLoan()) return;

    const loan: Loan = {
      ...this.newLoan,
      status: 'Active'
    };

    this.loanService.addLoan(loan).subscribe({
      next: () => {
        this.resetForm();
        this.loadData();
      },
      error: error => {
        console.error(error);
        alert(error.error?.message || 'Could not issue this book. Check copy availability.');
      }
    });
  }

  editLoan(loan: Loan): void {
    if (loan.status === 'Returned' || loan.id === undefined) return;

    this.isEditing = true;
    this.editingLoanId = loan.id;
    this.newLoan = {
      memberName: loan.memberName,
      copyId: loan.copyId,
      bookTitle: loan.bookTitle,
      borrowDate: loan.borrowDate,
      dueDate: loan.dueDate
    };

    this.showForm = true;
  }

  updateLoan(): void {
    if (!this.validateLoan() || this.editingLoanId === null) return;

    const loan: Loan = {
      ...this.newLoan,
      status: 'Active'
    };

    this.loanService.updateLoan(this.editingLoanId, loan).subscribe({
      next: () => {
        this.resetForm();
        this.loadData();
      },
      error: error => {
        console.error(error);
        alert(error.error?.message || 'Could not update this loan.');
      }
    });
  }

  returnLoan(loan: Loan): void {
    if (loan.id === undefined || loan.status === 'Returned') return;
    if (!confirm('Mark this book as returned?')) return;

    this.loanService.returnLoan(loan.id).subscribe({
      next: () => this.loadData(),
      error: error => {
        console.error(error);
        alert(error.error?.message || 'Could not return this book.');
      }
    });
  }

  deleteLoan(id: number | undefined): void {
    if (id === undefined) return;
    if (!confirm('Are you sure you want to delete this loan?')) return;

    this.loanService.deleteLoan(id).subscribe({
      next: () => this.loadData(),
      error: error => {
        console.error(error);
        alert(error.error?.message || 'Could not delete this loan.');
      }
    });
  }

  resetForm(): void {
    this.newLoan = {
      memberName: '',
      copyId: '',
      bookTitle: '',
      borrowDate: '',
      dueDate: ''
    };

    this.isEditing = false;
    this.editingLoanId = null;
    this.showForm = false;
  }
}
