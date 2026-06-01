import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VetWorkService } from '../../services/vet-work.service';
import { AppointmentService } from '../../services/appointment.service';
import { ModalService, ModalData } from '../../services/modal.services';
import { MedicalRecordModalComponent } from './medical-record-modal.component';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';

@Component({
  selector: 'app-vet-appointments',
  standalone: true,
  imports: [CommonModule, MedicalRecordModalComponent],
  template: `
    <div>
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-slate-800">Mis citas de hoy</h1>
        <p class="text-sm text-slate-500 mt-1">{{ todayDate | date:'EEEE, d MMMM yyyy' }}</p>
      </div>

      @if (loading) {
        <div class="flex justify-center items-center py-12">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600"></div>
          <span class="ml-3 text-slate-500">Cargando citas...</span>
        </div>
      } @else if (todayAppointments.length === 0) {
        <div class="text-center py-12 bg-white rounded-xl border border-slate-200">
          <div class="text-4xl mb-3">📋</div>
          <p class="text-slate-500">No tienes citas programadas para hoy</p>
        </div>
      } @else {
        <div class="space-y-4">
          @for (appt of todayAppointments; track appt.id) {
            <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition">
              <!-- Cabecera -->
              <div class="px-5 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap justify-between items-center gap-2">
                <div class="flex items-center gap-3">
                  <div class="flex items-center gap-2">
                    <span class="text-slate-400 text-sm">🕒</span>
                    <span class="font-medium text-slate-700">{{ appt.time }}</span>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-xs font-medium" [ngClass]="getStatusBadgeClass(appt.status)">
                    {{ getStatusText(appt.status) }}
                  </span>
                </div>

                <!-- Botón iniciar consulta (solo si está CONFIRMED) -->
                @if (appt.status === 'CONFIRMED') {
                  <button (click)="startAppointment(appt.id, appt)" 
                          [disabled]="!canStartAppointment(appt)"
                          [class.opacity-50]="!canStartAppointment(appt)"
                          [class.cursor-not-allowed]="!canStartAppointment(appt)"
                          class="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-sm rounded-lg hover:bg-emerald-100 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Iniciar consulta
                  </button>
                }

                <!-- Botones para finalizar cita (solo si está IN_PROGRESS y tiene historial) -->
                @if (appt.status === 'IN_PROGRESS' && hasMedicalRecord(appt)) {
                  <div class="flex gap-2">
                    <button (click)="finalizeAppointment(appt.id, 'COMPLETED')"
                            class="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 text-sm rounded-lg hover:bg-green-100 transition">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                      </svg>
                      Finalizada
                    </button>
                    <button (click)="finalizeAppointment(appt.id, 'MISSED')"
                            class="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 text-sm rounded-lg hover:bg-red-100 transition">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      No asistió
                    </button>
                  </div>
                }
              </div>

              <!-- Cuerpo -->
              <div class="p-5">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <div class="flex items-center gap-2">
                      <span class="text-xl">🐾</span>
                      <span class="font-semibold text-slate-800">{{ appt.petName }}</span>
                      <span class="text-xs text-slate-400">({{ appt.petSpecies }})</span>
                    </div>
                    <div class="flex items-center gap-2 text-sm text-slate-600">
                      <span>👤</span>
                      <span>{{ appt.clientName }}</span>
                      <span class="text-slate-400">{{ appt.clientPhone }}</span>
                    </div>
                    <div class="flex items-center gap-2 text-sm text-slate-600">
                      <span>🏥</span>
                      <span>{{ appt.serviceName }}</span>
                    </div>
                  </div>

                  <div class="flex flex-wrap gap-2 justify-start md:justify-end items-center">
                    <button (click)="openMedicalRecord(appt.id, appt)"
                            [disabled]="appt.status !== 'IN_PROGRESS'"
                            class="flex items-center gap-2 px-3 py-2 rounded-lg transition"
                            [class.bg-sky-50]="appt.status === 'IN_PROGRESS'"
                            [class.text-sky-700]="appt.status === 'IN_PROGRESS'"
                            [class.bg-gray-100]="appt.status !== 'IN_PROGRESS'"
                            [class.text-gray-400]="appt.status !== 'IN_PROGRESS'"
                            [class.cursor-not-allowed]="appt.status !== 'IN_PROGRESS'">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span class="text-sm">Historial</span>
                    </button>

                    <button (click)="viewPetMedicalHistory(appt.petId)"
                            class="flex items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      <span class="text-sm">Historial mascota</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>

    @if (showModal) {
      <app-medical-record-modal 
        [appointmentId]="selectedAppointmentId!" 
        [canEdit]="canEditMedicalRecord(getAppointmentById(selectedAppointmentId!))"
        (closed)="onModalClosed()">
      </app-medical-record-modal>
    }
  `,
  styles: []
})
export class VetAppointmentsComponent implements OnInit, OnDestroy {
  appointments: any[] = [];
  todayAppointments: any[] = [];
  loading = true;
  showModal = false;
  selectedAppointmentId: number | null = null;
  todayDate: Date = new Date();
  private modalSubscription!: Subscription;
  private medicalRecordExistsMap: Map<number, boolean> = new Map();

  constructor(
    private vetWorkService: VetWorkService,
    private appointmentService: AppointmentService,
    private modalService: ModalService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadAppointments();
    this.modalSubscription = this.modalService.modalState$.subscribe((data: ModalData | null) => {
      this.showModal = !!data;
      this.selectedAppointmentId = data?.appointmentId || null;
    });
  }

  ngOnDestroy(): void {
    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }
  }

  filterTodayAppointments(): void {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    this.todayAppointments = this.appointments.filter(appt => {
      return appt.date === todayStr;
    });
    
    // Ordenar por hora
    this.todayAppointments.sort((a, b) => {
      return a.time.localeCompare(b.time);
    });
  }

  hasAppointmentInProgress(): boolean {
    return this.todayAppointments.some(appt => appt.status === 'IN_PROGRESS');
  }

  hasEarlierAppointmentsNotStarted(currentAppt: any): boolean {
    const currentTime = currentAppt.time;
    
    return this.todayAppointments.some(appt => {
      return appt.status === 'CONFIRMED' && 
             appt.time < currentTime && 
             appt.id !== currentAppt.id;
    });
  }

  canStartAppointment(appt: any): boolean {
    if (appt.status !== 'CONFIRMED') {
      return false;
    }
    
    if (this.hasAppointmentInProgress()) {
      return false;
    }
    
    if (this.hasEarlierAppointmentsNotStarted(appt)) {
      return false;
    }
    
    return true;
  }

  loadAppointments(): void {
    this.vetWorkService.getMyAppointments().subscribe({
      next: (data) => {
        this.appointments = data;
        this.loadMedicalRecordStatus();
        this.filterTodayAppointments();
        this.loading = false;
      },
      error: () => {
        Swal.fire('Error', 'No se pudieron cargar las citas', 'error');
        this.loading = false;
      }
    });
  }

  loadMedicalRecordStatus(): void {
    this.appointments.forEach(appt => {
      this.vetWorkService.getMedicalRecord(appt.id).subscribe({
        next: (record: any) => {
          const hasContent = !!(record && (record.diagnosis || record.treatment || record.observations || record.vetNotes));
          this.medicalRecordExistsMap.set(appt.id, hasContent);
        },
        error: () => {
          this.medicalRecordExistsMap.set(appt.id, false);
        }
      });
    });
  }

  getAppointmentById(id: number): any {
    return this.appointments.find(a => a.id === id);
  }

  hasMedicalRecord(appt: any): boolean {
    return this.medicalRecordExistsMap.get(appt.id) || false;
  }

  canEditMedicalRecord(appt: any): boolean {
    if (!appt) return false;
    return appt.status === 'IN_PROGRESS';
  }

  startAppointment(appointmentId: number, appointment: any): void {
    if (appointment.status !== 'CONFIRMED') {
      Swal.fire({
        title: 'No se puede iniciar',
        text: 'Esta cita no está confirmada. Solo puedes iniciar citas en estado "Confirmada".',
        icon: 'warning',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    if (!this.canStartAppointment(appointment)) {
      let errorMessage = '';
      if (this.hasAppointmentInProgress()) {
        errorMessage = 'No puedes iniciar una nueva cita porque ya tienes una consulta en curso. Finaliza la cita actual primero.';
      } else if (this.hasEarlierAppointmentsNotStarted(appointment)) {
        errorMessage = 'No puedes iniciar esta cita porque hay citas confirmadas para una hora anterior que aún no han sido atendidas. Debes atenderlas en orden.';
      }
      
      Swal.fire({
        title: 'No se puede iniciar la consulta',
        text: errorMessage,
        icon: 'warning',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    Swal.fire({
      title: '¿Iniciar consulta?',
      text: 'La cita pasará a estado "En consulta" y podrás editar el historial clínico.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Iniciar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.appointmentService.updateAppointmentStatus(appointmentId, 'IN_PROGRESS').subscribe({
          next: () => {
            Swal.fire('Iniciada', 'La consulta ha comenzado', 'success');
            this.loadAppointments();
          },
          error: () => {
            Swal.fire('Error', 'No se pudo iniciar la consulta', 'error');
          }
        });
      }
    });
  }

  finalizeAppointment(appointmentId: number, newStatus: string): void {
    const statusText = newStatus === 'COMPLETED' ? 'Finalizada' : 'No asistió';
    const statusIcon = newStatus === 'COMPLETED' ? '✅' : '❌';

    Swal.fire({
      title: `¿Marcar cita como ${statusText}?`,
      text: `Una vez marcada, no podrás cambiarla.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: `${statusIcon} Sí, marcar`,
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.appointmentService.updateAppointmentStatus(appointmentId, newStatus).subscribe({
          next: () => {
            Swal.fire('Actualizado', `La cita ha sido marcada como ${statusText}`, 'success');
            this.loadAppointments();
          },
          error: () => {
            Swal.fire('Error', 'No se pudo actualizar el estado', 'error');
            this.loadAppointments();
          }
        });
      }
    });
  }

  openMedicalRecord(appointmentId: number, appointment: any): void {
    if (appointment.status !== 'IN_PROGRESS') {
      Swal.fire('No permitido', 'Primero debes iniciar la consulta', 'warning');
      return;
    }
    this.modalService.open({ appointmentId });
  }

  viewPetMedicalHistory(petId: number): void {
    this.router.navigate(['/vet/medical-history', petId]);
  }

  onModalClosed(): void {
    this.loadAppointments();
  }

  getStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      'SCHEDULED': 'Programada',
      'PENDING': 'Pendiente',
      'CONFIRMED': 'Confirmada',
      'IN_PROGRESS': 'En consulta',
      'COMPLETED': 'Finalizada',
      'MISSED': 'No asistió',
      'CANCELLED': 'Cancelada'
    };
    return statusMap[status] || status;
  }

  getStatusBadgeClass(status: string): string {
    const classMap: Record<string, string> = {
      'SCHEDULED': 'bg-blue-100 text-blue-700',
      'PENDING': 'bg-yellow-100 text-yellow-700',
      'CONFIRMED': 'bg-green-100 text-green-700',
      'IN_PROGRESS': 'bg-purple-100 text-purple-700',
      'COMPLETED': 'bg-emerald-100 text-emerald-700',
      'MISSED': 'bg-red-100 text-red-700',
      'CANCELLED': 'bg-gray-100 text-gray-700'
    };
    return classMap[status] || 'bg-gray-100 text-gray-700';
  }
}