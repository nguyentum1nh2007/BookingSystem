import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Room } from '../models/room.model';
import { BookingService } from './booking.service';

@Injectable({
  providedIn: 'root'
})
export class RoomService {
  private http = inject(HttpClient);
  private bookingService = inject(BookingService);
  private roomsUrl = `${environment.supabaseUrl}/rest/v1/rooms`;

  private getHeaders(): HttpHeaders {
    const token = this.bookingService.getAccessToken();
    return new HttpHeaders({
      apikey: environment.supabaseKey,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  getRooms(offset = 0, limit = 10, filterQuery = '', sort = 'id.desc'): Observable<Room[]> {
    const url = `${this.roomsUrl}?select=*${filterQuery}&order=${sort}&offset=${offset}&limit=${limit}`;
    return this.http.get<Room[]>(url, { headers: this.getHeaders() });
  }
  countRooms(filterQuery = ''): Observable<number> {
    const url = `${this.roomsUrl}?select=id${filterQuery}`;
    const countHeaders = this.getHeaders().set('Prefer', 'count=exact');

    return this.http.get<any[]>(url, { headers: countHeaders, observe: 'response' }).pipe(
      map((res) => {
        const contentRange = res.headers.get('content-range');
        if (contentRange) {
          const total = contentRange.split('/')[1];
          const parsed = Number(total);
          if (Number.isFinite(parsed)) {
            return parsed;
          }
        }
        return Array.isArray(res.body) ? res.body.length : 0;
      })
    );
  }
  getRoomById(id: number): Observable<Room | null> {
    const url = `${this.roomsUrl}?id=eq.${id}&select=*`;
    return this.http.get<Room[]>(url, { headers: this.getHeaders() }).pipe(
      map((rooms) => rooms?.[0] || null)
    );
  }

  createRoom(room: Partial<Room>): Observable<Room[]> {
    const headers = this.getHeaders().set('Prefer', 'return=representation');
    return this.http.post<Room[]>(this.roomsUrl, room, { headers });
  }

  updateRoom(id: number, data: Partial<Room>): Observable<Room[]> {
    const headers = this.getHeaders().set('Prefer', 'return=representation');
    return this.http.patch<Room[]>(`${this.roomsUrl}?id=eq.${id}`, data, { headers });
  }

  deleteRoom(id: number): Observable<void> {
    return this.http.delete<void>(`${this.roomsUrl}?id=eq.${id}`, { headers: this.getHeaders() });
  }

  clearCache(): void {
  }
}