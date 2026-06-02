import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { ProfileComponent } from './components/user/profile.component';
import { authGuard } from './guards/auth.guard';
import { publicGuard } from './core/guards/public-guard';
import { ClientLayoutComponent } from './components/client-layout/client-layout.component';
import { AppointmentsComponent } from './components/appointments/appointments.component';
import { PetFormComponent } from './components/pets/pet-form/pet-form.component';
import { PetListComponent } from './components/pets/pet-list/pet-list.component';
import { ScheduleAppointmentComponent } from './components/appointments/schedule-appointment.component';
import { AdminLayoutComponent } from './components/admin-layout/admin-layout.component';
import { ClientListComponent } from './components/admin-clients/client-list.component';
import { ClientDetailComponent } from './components/admin-clients/client-detail.component';
import { ClientFormComponent } from './components/admin-clients/client-form.component';
import { VetListComponent } from './components/admin-vets/vet-list.component';
import { VetDetailComponent } from './components/admin-vets/vet-detail.component';
import { VetFormComponent } from './components/admin-vets/vet-form.component';
import { ReceptionistListComponent } from './components/admin-receptionists/receptionist-list.component';
import { ReceptionistFormComponent } from './components/admin-receptionists/receptionist-form.component';
import { ReceptionistDetailComponent } from './components/admin-receptionists/receptionist-detail.component';
import { ServicesListComponent } from './components/admin-services/services-list.component';
import { ServicesFormComponent } from './components/admin-services/services-form.component';
import { roleGuard } from './guards/role.guard';
import { VetLayoutComponent } from './components/vet/vet-layout.component';
import { VetAppointmentsComponent } from './components/vet/vet-appointments.component';
import { PetMedicalHistoryComponent } from './components/vet/pet-medical-history.component';
import { ReceptionistDashboardComponent } from './components/receptionist-dashboard/receptionist-dashboard.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'vet/agenda', redirectTo: 'vet/dashboard', pathMatch: 'full' },
  { path: 'receptionist/dashboard', redirectTo: 'recepcionist/dashboard', pathMatch: 'full' },

  { path: 'login', component: LoginComponent, canActivate: [publicGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [publicGuard] },
  { path: 'forgot-password', component: ForgotPasswordComponent, canActivate: [publicGuard] },
  { path: 'reset-password', component: ResetPasswordComponent, canActivate: [publicGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'recepcionist/dashboard', component: ReceptionistDashboardComponent, canActivate: [authGuard, roleGuard], data: { roles: ['RECEPTIONIST'] } },

  // ADMIN
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'clientes', component: ClientListComponent },
      { path: 'clientes/nuevo', component: ClientFormComponent },
      { path: 'clientes/editar/:id', component: ClientFormComponent },
      { path: 'clientes/:id', component: ClientDetailComponent },
      { path: 'clientes/:id/mascotas/nueva', component: PetFormComponent },
      { path: 'veterinarios', component: VetListComponent },
      { path: 'veterinarios/nuevo', component: VetFormComponent },
      { path: 'veterinarios/editar/:id', component: VetFormComponent },
      { path: 'veterinarios/:id', component: VetDetailComponent },
      { path: 'recepcionistas', component: ReceptionistListComponent },
      { path: 'recepcionistas/nuevo', component: ReceptionistFormComponent },
      { path: 'recepcionistas/editar/:id', component: ReceptionistFormComponent },
      { path: 'recepcionistas/:id', component: ReceptionistDetailComponent },
      { path: 'servicios', component: ServicesListComponent },
      { path: 'servicios/nuevo', component: ServicesFormComponent },
      { path: 'servicios/editar/:id', component: ServicesFormComponent }
    ]
  },

  // CLIENTE
  {
    path: 'client',
    component: ClientLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['CLIENT'] },
    children: [
      { path: '', redirectTo: 'citas', pathMatch: 'full' },
      { path: 'citas', component: AppointmentsComponent },
      { path: 'mascotas', component: PetListComponent },
      { path: 'mascotas/nueva', component: PetFormComponent },
      { path: 'perfil', component: ProfileComponent },
      { path: 'agendar', component: ScheduleAppointmentComponent }
    ]
  },

  // VETERINARIO
  {
    path: 'vet',
    component: VetLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['VET'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: VetAppointmentsComponent },
      { path: 'medical-history/:petId', component: PetMedicalHistoryComponent }
    ]
  },

  { path: '**', redirectTo: '' }
];