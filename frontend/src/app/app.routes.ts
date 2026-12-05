import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home').then(m => m.Home)
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard').then(m => m.Dashboard)
  },
  {
    path: 'books',
    loadComponent: () =>
      import('./pages/books/books').then(m => m.Books)
  },
  {
    path: 'book-copies',
    loadComponent: () =>
      import('./pages/book-copies/book-copies').then(m => m.BookCopies)
  },
  {
    path: 'loans',
    loadComponent: () =>
      import('./pages/loans/loans').then(m => m.Loans)
  },
  {
    path: 'reservations',
    loadComponent: () =>
      import('./pages/reservations/reservations').then(m => m.Reservations)
  },
  {
    path: 'members',
    loadComponent: () =>
      import('./members/members').then(m => m.Members)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
