import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  createAppointment(appointmentData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/appointments`, appointmentData);
  }

  updateAppointment(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/appointments/${id}`, data);
  }

  getServices(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/services`);
  }

  getVetsByService(serviceId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/vets/service/${serviceId}`);
  }

  getAvailableTimes(vetId: number, date: string): Observable<string[]> {
    const params = new HttpParams()
      .set('vetId', vetId.toString())
      .set('date', date);

    return this.http.get<string[]>(`${this.baseUrl}/appointments/available-times`, { params });
  }

  getMyAppointments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/appointments/my-appointments`);
  }

  cancelAppointment(appointmentId: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/appointments/${appointmentId}/cancel`, {});
  }

  confirmAppointment(appointmentId: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/appointments/${appointmentId}/confirm`, {});
  }

  startAppointment(appointmentId: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/appointments/${appointmentId}/in-progress`, {});
  }

  missAppointment(appointmentId: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/appointments/${appointmentId}/missed`, {});
  }

  updateAppointmentStatus(id: number, status: string): Observable<any> {
    // Convenience wrapper: delegate to updateAppointment with minimal payload
    return this.updateAppointment(id, { status });
  }

  getPendingAppointmentsForMonth(year: number, month: number): Observable<any[]> {
    const params = new HttpParams()
      .set('year', year.toString())
      .set('month', month.toString());

    return this.http.get<any[]>(`${this.baseUrl}/appointments/admin/pending-appointments/month`, { params });
  }

  getPendingAppointmentsByDate(date: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/appointments/admin/pending-appointments/date/${date}`);
  }

  getAppointmentsByDate(date: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/appointments/admin/appointments/date/${date}`);
  }

  getVetAppointments(vetId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/appointments/vet/${vetId}`);
  }
  
}