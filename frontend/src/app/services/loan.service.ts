import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Loan {
  id?: number;
  memberName: string;
  copyId: string;
  bookTitle: string;
  borrowDate: string;
  dueDate: string;
  status: 'Active' | 'Returned';
}

@Injectable({ providedIn: 'root' })
export class LoanService {
  private apiUrl = 'http://localhost:8080/api/loans';

  constructor(private http: HttpClient) {}

  getLoans(): Observable<Loan[]> {
    return this.http.get<Loan[]>(this.apiUrl);
  }

  addLoan(loan: Loan): Observable<Loan> {
    return this.http.post<Loan>(this.apiUrl, loan);
  }

  updateLoan(id: number, loan: Loan): Observable<Loan> {
    return this.http.put<Loan>(`${this.apiUrl}/${id}`, loan);
  }

  returnLoan(id: number): Observable<Loan> {
    return this.http.put<Loan>(`${this.apiUrl}/${id}/return`, {});
  }

  deleteLoan(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      responseType: 'text'
    });
  }
}
