import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BookCopy {
  id?: number;
  copyId: string;
  bookTitle: string;
  status: string;
  shelfLocation: string;
}

@Injectable({
  providedIn: 'root'
})
export class BookCopyService {
  private apiUrl = 'http://localhost:8080/api/book-copies';

  constructor(private http: HttpClient) {}

  getCopies(): Observable<BookCopy[]> {
    return this.http.get<BookCopy[]>(this.apiUrl);
  }

  addCopy(copy: BookCopy): Observable<BookCopy> {
    return this.http.post<BookCopy>(this.apiUrl, copy);
  }

  updateCopy(id: number, copy: BookCopy): Observable<BookCopy> {
    return this.http.put<BookCopy>(`${this.apiUrl}/${id}`, copy);
  }

  deleteCopy(id: number): Observable<string> {
    return this.http.delete(this.apiUrl + '/' + id, {
      responseType: 'text'
    });
  }
}
