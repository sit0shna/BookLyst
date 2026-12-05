import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Reservation {
  id?: number;
  memberName: string;
  bookTitle: string;
  reservationDate: string;
  status: 'Pending' | 'Fulfilled' | 'Cancelled';
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {

  private readonly apiUrl = 'http://localhost:8080/api/reservations';

  constructor(private http: HttpClient) {}

  getReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.apiUrl);
  }

  getReservationById(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.apiUrl}/${id}`);
  }

  addReservation(reservation: Reservation): Observable<Reservation> {
    return this.http.post<Reservation>(this.apiUrl, reservation);
  }

  updateReservation(id: number, reservation: Reservation): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.apiUrl}/${id}`, reservation);
  }

  fulfillReservation(id: number): Observable<Reservation> {
    return this.http.put<Reservation>(
      `${this.apiUrl}/${id}/fulfill`,
      {}
    );
  }

  cancelReservation(id: number): Observable<Reservation> {
    return this.http.put<Reservation>(
      `${this.apiUrl}/${id}/cancel`,
      {}
    );
  }

  deleteReservation(id: number): Observable<string> {
    return this.http.delete(
      `${this.apiUrl}/${id}`,
      { responseType: 'text' }
    );
  }
}
