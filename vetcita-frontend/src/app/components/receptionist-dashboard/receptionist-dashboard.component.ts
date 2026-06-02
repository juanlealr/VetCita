﻿import { Component, OnInit, ChangeDetectorRef } from '@angular/core';


import { Router } from '@angular/router';


import { CommonModule } from '@angular/common';


import { FormsModule } from '@angular/forms';


import { AdminDashboardService, DashboardMetrics } from '../../services/admin-dashboard.service';


import { AuthService } from '../../services/auth.service';


import { AppointmentService } from '../../services/appointment.service';

import Swal from 'sweetalert2';

import { UserService } from '../../services/user.service';


import { PetService } from '../../services/pet.service';





@Component({


  selector: 'app-receptionist-dashboard',


  standalone: true,


  imports: [CommonModule, FormsModule],


  template: `


    <div class="min-h-screen bg-gradient-to-r from-[#e6f8fb] to-white flex">





        <aside class="fixed left-0 top-0 bottom-0 w-[260px] bg-[#0e7688] text-white shadow-2xl overflow-hidden flex flex-col z-20">


          <div class="px-6 pb-8 pt-10">


            <div class="flex items-center gap-4">


              <div class="relative">


                <div class="h-20 w-20 rounded-full border border-white/10 bg-slate-300 p-1">


                  <div class="h-full w-full rounded-full bg-slate-400 flex items-center justify-center text-3xl text-slate-700 overflow-hidden">


                    <span *ngIf="(currentUser$ | async)?.foto; else initials">


                      <img [src]="(currentUser$ | async)?.foto" alt="Avatar" class="h-full w-full rounded-full object-cover" />


                    </span>


                    <ng-template #initials>


                      <span>{{ ((currentUser$ | async)?.name || 'R')[0] || 'R' }}</span>


                    </ng-template>


                  </div>


                </div>


              </div>


              <div>


                <p class="text-xs uppercase tracking-[0.24em] text-slate-200/80">Bienvenido</p>


                <h2 class="text-2xl font-bold text-white">{{ (currentUser$ | async)?.name || 'Recepcionista' }}</h2>


                <p class="mt-1 text-sm text-slate-200">{{ translateRole(role) }}</p>


              </div>


            </div>


            <div class="mt-6 rounded-[2rem] border border-white/10 bg-white/5 p-4">


              <p class="text-sm text-slate-200/80">Tarea rápida</p>


              <p class="mt-1 text-sm text-slate-200">Revisa tus citas del día y gestiona el flujo de recepción.</p>


            </div>


          </div>





            <nav class="flex-1 px-4 py-8 space-y-4">


            <button type="button" (click)="setActiveSection('dashboard')" [ngClass]="activeSection === 'dashboard' ? 'bg-[#2dd8e1] text-slate-900 shadow-lg shadow-cyan-500/20' : 'bg-white/10 text-white/90 hover:bg-white/20'" class="flex w-full items-center gap-3 rounded-[1.75rem] px-4 py-3 transition duration-200">


              <span class="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-6 w-6">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 9.75L12 4.5l8.25 5.25v10.5A2.25 2.25 0 0118 22.5H6a2.25 2.25 0 01-2.25-2.25V9.75z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 22.5V12h6v10.5" />
                </svg>
              </span>


              <span class="font-semibold">Dashboard</span>


            </button>


            <button type="button" (click)="setActiveSection('today')" [ngClass]="activeSection === 'today' ? 'bg-[#2dd8e1] text-slate-900 shadow-lg shadow-cyan-500/20' : 'bg-white/10 text-white/90 hover:bg-white/20'" class="flex w-full items-center gap-3 rounded-[1.75rem] px-4 py-3 transition duration-200">


              <span class="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-6 w-6">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 2.25V5.625M17.25 2.25V5.625M4.5 8.25h15A2.25 2.25 0 0121.75 10.5v11.25A2.25 2.25 0 0119.5 24H4.5A2.25 2.25 0 012.25 21.75V10.5A2.25 2.25 0 014.5 8.25z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 13.5h9M7.5 16.5h9" />
                </svg>
              </span>


              <span>Citas del día</span>


            </button>


            <button type="button" (click)="setActiveSection('upcoming')" [ngClass]="activeSection === 'upcoming' ? 'bg-[#2dd8e1] text-slate-900 shadow-lg shadow-cyan-500/20' : 'bg-white/10 text-white/90 hover:bg-white/20'" class="flex w-full items-center gap-3 rounded-[1.75rem] px-4 py-3 transition duration-200">


              <span class="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-6 w-6">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.75v4.5l2.25 2.25" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 2.25a9.75 9.75 0 100 19.5 9.75 9.75 0 000-19.5z" />
                </svg>
              </span>


              <span>Próximas citas</span>


            </button>


            <button type="button" (click)="setActiveSection('calendar')" [ngClass]="activeSection === 'calendar' ? 'bg-[#2dd8e1] text-slate-900 shadow-lg shadow-cyan-500/20' : 'bg-white/10 text-white/90 hover:bg-white/20'" class="flex w-full items-center gap-3 rounded-[1.75rem] px-4 py-3 transition duration-200">


              <span class="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-6 w-6">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 2.25V5.625M17.25 2.25V5.625M4.5 7.5h15A2.25 2.25 0 0121.75 9.75v11.25A2.25 2.25 0 0119.5 23.25H4.5A2.25 2.25 0 012.25 21V9.75A2.25 2.25 0 014.5 7.5z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 12h9M7.5 15h9" />
                </svg>
              </span>


              <span>Calendario</span>


            </button>


          </nav>





          <div class="p-6 border-t border-white/10">


            <button (click)="logout()" class="flex w-full items-center justify-center gap-3 rounded-[1.75rem] bg-white/10 px-5 py-3 text-white font-semibold shadow-lg shadow-white/10 transition hover:bg-white/20">


              <span class="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-red-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-5 w-5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V7.125A2.25 2.25 0 0013.5 4.875h-7.5A2.25 2.25 0 003.75 7.125v9.75A2.25 2.25 0 006 19.125h7.5A2.25 2.25 0 0015.75 16.875V15" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 12h9m0 0L17.25 8.625M20.25 12l-3 3.375" />
                </svg>
              </span>

              Cerrar sesión


            </button>


          </div>


        </aside>





        <main class="flex-1 min-h-screen ml-[260px] p-6">


          <section *ngIf="activeSection === 'dashboard'" id="dashboard">


            <div *ngIf="isLoading" class="rounded-[1.75rem] bg-white p-8 shadow-md border border-slate-200 text-slate-500 text-center">
              Cargando información...
            </div>


            <div *ngIf="!isLoading" class="grid grid-cols-12 gap-6">


              <div class="col-span-12 lg:col-span-8">


                  <div class="rounded-[1.75rem] bg-[#f7fbff] p-6 shadow-md border border-slate-200" style="min-height:220px;">


                  <div class="flex items-center justify-between">


                    <div>


                      <p class="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">Agenda</p>


                      <h2 class="mt-1 text-2xl font-bold text-slate-900">Agenda de recepción</h2>


                      <p class="mt-2 text-sm text-slate-500">Vista rápida de tus citas y próximas tareas.</p>


                    </div>


                    <div class="inline-flex items-center gap-3">


                      <div class="inline-flex items-center rounded-xl bg-emerald-50 px-4 py-2 text-emerald-800 font-semibold">Citas del día <span class="ml-3 rounded-full bg-white px-3 py-1 text-slate-700 text-sm">{{ metrics?.citasDelDia ?? '--' }}</span></div>


                      <div class="inline-flex items-center rounded-xl bg-amber-50 px-4 py-2 text-amber-800 font-semibold">Próximas <span class="ml-3 rounded-full bg-white px-3 py-1 text-slate-700 text-sm">{{ metrics?.proximasCitas ?? '--' }}</span></div>


                      <div class="inline-flex items-center rounded-xl bg-sky-50 px-4 py-2 text-sky-700 font-semibold">Calendario</div>


                    </div>


                  </div>





                  <div class="mt-6 grid gap-4 lg:grid-cols-2">


                    <div class="rounded-lg bg-[#e9f9ff] p-4 h-full" style="min-height:160px;">


                      <p class="text-sm text-slate-500">{{ dashboardDateLabel }}</p>


                      <div class="mt-4 rounded-lg bg-white p-4 shadow-inner border border-slate-200">


                        <ng-container *ngIf="metrics?.citasHoy?.length; else noCitasHoy">
                          <div *ngFor="let cita of metrics?.citasHoy; let i = index" [ngClass]="{ 'border-t pt-3 mt-3': i > 0 }">
                            <div class="flex items-center justify-between" *ngIf="i === 0">
                              <div>
                                <p class="font-semibold text-slate-900">{{ cita.petName }} · {{ cita.time }}</p>
                                <p class="text-sm text-slate-500">{{ cita.ownerName }} · {{ cita.vetName }}</p>
                              </div>
                              <span class="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700 text-sm font-semibold" *ngIf="cita.status === 'CONFIRMED' || cita.status === 'Confirmada'">Confirmada</span>
                              <span class="rounded-full bg-amber-50 px-3 py-1 text-amber-800 text-sm font-semibold" *ngIf="cita.status === 'PENDING' || cita.status === 'Pendiente'">Pendiente</span>
                              <span class="rounded-full bg-slate-100 px-3 py-1 text-slate-700 text-sm font-semibold" *ngIf="cita.status && cita.status !== 'CONFIRMED' && cita.status !== 'Confirmada' && cita.status !== 'PENDING' && cita.status !== 'Pendiente'">{{ getStatusLabel(cita.status) }}</span>
                            </div>
                            <div *ngIf="i > 0" class="border-t pt-3">
                              <p class="font-semibold text-slate-900">{{ cita.petName }} · {{ cita.time }}</p>
                              <p class="text-sm text-slate-500">{{ cita.ownerName }} · {{ cita.vetName }}</p>
                              <span class="inline-flex mt-2 items-center rounded-full bg-amber-50 px-3 py-1 text-amber-800 text-sm font-semibold" *ngIf="cita.status === 'PENDING' || cita.status === 'Pendiente'">Pendiente</span>
                              <span class="inline-flex mt-2 items-center rounded-full bg-emerald-100 px-3 py-1 text-emerald-700 text-sm font-semibold" *ngIf="cita.status === 'CONFIRMED' || cita.status === 'Confirmada'">Confirmada</span>
                              <span class="inline-flex mt-2 items-center rounded-full bg-slate-100 px-3 py-1 text-slate-700 text-sm font-semibold" *ngIf="cita.status && cita.status !== 'CONFIRMED' && cita.status !== 'Confirmada' && cita.status !== 'PENDING' && cita.status !== 'Pendiente'">{{ getStatusLabel(cita.status) }}</span>
                            </div>
                          </div>
                        </ng-container>
                        <ng-template #noCitasHoy>
                          <div class="text-slate-500">No hay citas programadas para hoy.</div>
                        </ng-template>


                      </div>


                    </div>





                    <div class="rounded-lg bg-[#f7fbff] p-4 border border-slate-200" style="min-height:160px;">


                      <p class="text-sm text-slate-500">Resumen rápido</p>


                      <div class="mt-4 grid gap-3">


                        <div class="rounded-lg bg-slate-50 p-4">


                          <p class="text-xs uppercase text-slate-400">Programadas</p>


                          <p class="mt-2 font-semibold text-blue-800">{{ getStatusCount('SCHEDULED') }}</p>


                        </div>


                        <div class="rounded-lg bg-slate-50 p-4">


                          <p class="text-xs uppercase text-slate-400">Confirmadas</p>


                          <p class="mt-2 font-semibold text-emerald-800">{{ getStatusCount('CONFIRMED') }}</p>


                        </div>


                        <div class="rounded-lg bg-slate-50 p-4">


                          <p class="text-xs uppercase text-slate-400">Canceladas</p>


                          <p class="mt-2 font-semibold text-rose-700">{{ getStatusCount('CANCELLED') }}</p>


                        </div>


                      </div>


                    </div>


                  </div>


                </div>


              </div>





              <div class="col-span-12 lg:col-span-4">


                <div class="rounded-[1.75rem] bg-[#f7fbff] p-6 shadow-md border border-slate-200">


                  <h3 class="font-semibold text-slate-900">Últimas citas</h3>


                  <div class="mt-4 space-y-3">


                    <div *ngFor="let c of metrics?.ultimasCitas || []" class="rounded-lg bg-slate-50 p-3">


                      <p class="font-semibold text-slate-900">{{ c.petName }} ({{ c.date }})</p>


                      <p class="text-sm text-slate-500">{{ c.vetName }}</p>


                    </div>


                  </div>


                </div>


              </div>


            </div>


          </section>





          <section *ngIf="activeSection === 'today'" id="today" class="rounded-[2rem] bg-[#ecfeff] p-6 shadow-[0_20px_50px_rgba(14,165,233,0.12)] border border-cyan-200">


            <div class="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">


              <div>


                <h2 class="text-xl font-bold text-slate-900">Citas del día</h2>


                <p class="text-sm text-slate-500">Revisa las citas programadas para hoy.</p>


              </div>


              <span class="inline-flex items-center rounded-full bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-800">


                {{ metrics?.citasHoy?.length ?? 0 }} citas hoy


              </span>


            </div>





            <div *ngIf="isLoading" class="text-slate-500">Cargando citas del día...</div>


            <div *ngIf="!isLoading && (!metrics?.citasHoy || metrics?.citasHoy?.length === 0)" class="text-slate-500">No hay citas programadas para hoy.</div>





            <div class="space-y-4" *ngIf="!isLoading && metrics?.citasHoy?.length">


              <div *ngFor="let cita of metrics?.citasHoy" class="rounded-[2rem] border border-cyan-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">


                <div class="flex flex-col gap-4">


                  <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">


                    <div class="flex items-start gap-4">


                      <span class="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-cyan-50 text-cyan-600 text-lg">📅</span>


                      <div>


                        <p class="font-semibold text-slate-900">{{ cita.time }} · {{ cita.petName }} ({{ cita.petSpecies }})</p>


                        <p class="mt-1 text-sm text-slate-500">Veterinario: {{ cita.vetName }}</p>


                        <p class="mt-1 text-sm text-slate-500">Dueño: {{ cita.ownerName || 'Desconocido' }}</p>


                      </div>


                    </div>


                    <span class="rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]"


                      [ngClass]="getStatusClass(cita.status)">


                      {{ getStatusLabel(cita.status) }}


                    </span>


                  </div>


                  <div class="grid gap-3 sm:grid-cols-2">


                    <div class="rounded-3xl bg-slate-50 p-4">


                      <p class="text-xs uppercase tracking-[0.24em] text-slate-400">Servicio</p>


                      <p class="mt-2 text-sm font-semibold text-slate-900">{{ cita.serviceName || 'Servicio' }}</p>


                    </div>


                    <div class="rounded-3xl bg-slate-50 p-4">


                      <p class="text-xs uppercase tracking-[0.24em] text-slate-400">Descripción</p>


                      <p class="mt-2 text-sm text-slate-700">{{ cita.notes || 'Sin descripción' }}</p>


                    </div>

                  <div class="mt-4 flex flex-wrap gap-3">
                    <button type="button" (click)="markAsInProgress(cita)" class="inline-flex h-10 items-center justify-center rounded-full bg-emerald-50 px-4 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100">
                      Confirmar llegada
                    </button>
                    <button type="button" (click)="markAsMissed(cita)" class="inline-flex h-10 items-center justify-center rounded-full bg-rose-50 px-4 text-sm font-semibold text-rose-700 transition hover:bg-rose-100">
                      Marcar inasistencia
                    </button>
                  </div>


                </div>


              </div>


            </div>


          </div>
          </section>





          <section *ngIf="activeSection === 'upcoming'" id="upcoming" class="rounded-[2rem] bg-[#ecfeff] p-6 shadow-[0_20px_50px_rgba(14,165,233,0.12)] border border-cyan-200">


            <div class="mb-6 grid gap-4 xl:grid-cols-[1.5fr_0.85fr]">


              <div>


                <h2 class="text-xl font-bold text-slate-900">Próximas citas</h2>


                <p class="text-sm text-slate-500">Revisa las citas agendadas y filtra por el estado real de cada cita.</p>


              </div>


              <div class="grid gap-3">


                <div class="relative">


                  <span class="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">🔍</span>


                  <input


                    type="text"


                    class="w-full rounded-full border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 shadow-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"


                    placeholder="Buscar cita por nombre, mascota o veterinario..."


                    [value]="searchQuery"


                    (input)="searchQuery = $any($event.target).value"


                  />


                </div>


                <div class="flex flex-wrap items-center gap-3">


                  <span class="inline-flex items-center rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">Total: {{ filteredUpcomingCitas.length }}</span>


                </div>


              </div>


            </div>





            <div class="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">


              <span class="inline-flex items-center justify-between rounded-full bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800">


                Programadas


                <span class="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700">{{ getStatusCount('SCHEDULED') }}</span>


              </span>


              


              <span class="inline-flex items-center justify-between rounded-full bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">


                Canceladas


                <span class="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700">{{ getStatusCount('CANCELLED') }}</span>


              </span>


              <span class="inline-flex items-center justify-between rounded-full bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700">


                Finalizadas


                <span class="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700">{{ getStatusCount('COMPLETED') }}</span>


              </span>


            </div>





            <div *ngIf="isLoading" class="text-slate-500">Cargando próximas citas...</div>


            <div *ngIf="!isLoading && filteredUpcomingCitas.length === 0" class="text-slate-500">No hay citas que coincidan con los filtros actuales.</div>





            <div class="space-y-4" *ngIf="!isLoading && filteredUpcomingCitas.length">


              <div *ngFor="let cita of filteredUpcomingCitas" class="rounded-[2rem] border border-cyan-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">


                <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">


                  <div class="flex items-start gap-4">


                    <span class="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-cyan-50 text-cyan-600 text-lg">📅</span>


                    <div>


                      <p class="font-semibold text-slate-900">{{ cita.petName }} · {{ cita.date }} · {{ cita.time }}</p>


                      <p class="mt-1 text-sm text-slate-500">Veterinario: {{ cita.vetName || 'Sin veterinario' }}</p>


                      <p class="mt-1 text-sm text-slate-500">Dueño: {{ cita.ownerName || 'Sin dueño' }}</p>


                      <p class="mt-2 text-sm text-slate-500">Servicio: {{ cita.serviceName || 'Consulta general' }}</p>


                    </div>


                  </div>


                  <div class="flex flex-col items-start gap-3 sm:items-end">


                    <span class="rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]"


                      [ngClass]="getStatusClass(cita.status)">


                      {{ getStatusLabel(cita.status) }}


                    </span>


                    <div class="flex gap-2">


                      <button type="button" (click)="openEditAppointmentModal(cita)" class="inline-flex h-10 items-center justify-center rounded-full bg-cyan-50 px-4 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-100">✏</button>


                      


                      <button type="button" (click)="cancelAppointment(cita)" class="inline-flex h-10 items-center justify-center rounded-full bg-rose-50 px-4 text-sm font-semibold text-rose-700 transition hover:bg-rose-100">✖</button>


                    </div>


                  </div>


                </div>


              </div>


            </div>





          </section>





          <section *ngIf="activeSection === 'calendar'" id="calendar" class="space-y-6">


            <div class="rounded-[2rem] bg-[#f0f9ff] p-6 shadow-[0_20px_50px_rgba(14,165,233,0.12)] border border-cyan-200">


              <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">


                <div>


                  <p class="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-700">Calendario</p>


                  <h1 class="mt-3 text-3xl font-bold text-slate-900">Agenda de Recepción</h1>


                  <p class="mt-2 text-slate-500">Una vista de calendario para la gestión diaria.</p>


                </div>


                <div class="flex flex-col gap-3 sm:flex-row sm:items-center">


                  <button type="button" (click)="openCreateAppointmentModal()" class="inline-flex items-center gap-2 rounded-full bg-cyan-600 px-5 py-3 text-white font-semibold shadow-lg shadow-cyan-200 hover:bg-cyan-700 transition">


                    <span class="text-lg">+</span>


                    Nueva cita


                  </button>


                  <button class="inline-flex items-center rounded-full bg-white px-4 py-3 text-slate-700 hover:bg-slate-100 transition">


                    Recepcionista


                  </button>


                </div>


              </div>





              <div class="mt-8 rounded-[1.75rem] bg-slate-50 p-6 shadow-inner shadow-slate-950/10 border border-slate-200/80">


                <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">


                  <div>


                    <h2 class="text-lg font-semibold text-slate-900">{{ currentMonthYearLabel }}</h2>


                  </div>


                  <div class="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">


                    <button type="button" (click)="prevCalendarMonth()" class="rounded-full px-3 py-2 text-slate-500 hover:bg-slate-100">←</button>


                    <button type="button" (click)="goToCurrentMonth()" class="rounded-full px-3 py-2 text-slate-500 hover:bg-slate-100">Hoy</button>


                    <button type="button" (click)="nextCalendarMonth()" class="rounded-full px-3 py-2 text-slate-500 hover:bg-slate-100">→</button>


                  </div>


                </div>





                <div class="mt-6 grid grid-cols-7 gap-3 text-center text-sm font-semibold text-slate-500">


                  <span class="text-slate-400">Lun</span>


                  <span class="text-slate-400">Mar</span>


                  <span class="text-slate-400">Mié</span>


                  <span class="text-slate-400">Jue</span>


                  <span class="text-slate-400">Vie</span>


                  <span class="text-slate-400">Sáb</span>


                  <span class="text-slate-400">Dom</span>


                </div>





                <div class="mt-4 grid grid-cols-7 auto-rows-[5rem] gap-3 text-sm text-slate-600">


                  <span *ngFor="let day of calendarGridDays"


                    (click)="selectCalendarDate(day)"


                    class="relative rounded-3xl p-4 transition border border-slate-200/70 min-h-[5rem]"


                    [class.cursor-pointer]="day.isCurrentMonth"


                    [class.cursor-default]="!day.isCurrentMonth"


                    [class.bg-slate-100]="day.isCurrentMonth && !day.isToday && !day.isSelected"


                    [class.text-slate-900]="day.isCurrentMonth && !day.isToday"


                    [class.text-slate-300]="!day.isCurrentMonth"


                    [class.font-semibold]="day.isCurrentMonth || day.isToday"


                    [class.bg-cyan-700]="day.isToday"


                    [class.text-white]="day.isToday"


                    [class.shadow-lg]="day.isToday"


                    [class.border-2]="day.isToday"


                    [class.border-cyan-700]="day.isToday || day.isSelected"


                    [class.shadow-md]="day.isSelected">


                    {{ day.label || ' ' }}


                    <span *ngIf="hasPendingAppointments(day)" class="absolute bottom-2 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-amber-400"></span>


                  </span>


                </div>


              </div>


            </div>





            <div class="rounded-[1.75rem] bg-white p-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)] border border-slate-200/80">


              <div class="flex items-center justify-between gap-4">


                <div>


                  <p class="text-sm text-slate-500">Citas pendientes</p>


                  <h3 class="mt-2 text-xl font-semibold text-slate-900">{{ selectedCalendarDate ? ('Citas pendientes para ' + selectedCalendarDate) : 'Haz clic en un día' }}</h3>


                </div>


                <span class="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">


                  {{ selectedDayPendingAppointments.length }} {{ selectedDayPendingAppointments.length === 1 ? 'cita' : 'citas' }}


                </span>


              </div>


              <div class="mt-4 space-y-3">


                <div *ngIf="!selectedCalendarDate" class="rounded-3xl border border-slate-200 p-4 text-slate-500">Selecciona un día del calendario para ver las citas pendientes del día.</div>


                <div *ngIf="selectedCalendarDate && selectedDayLoading" class="rounded-3xl border border-slate-200 p-4 text-slate-500">Cargando citas pendientes...</div>


                <div *ngIf="selectedCalendarDate && !selectedDayLoading && selectedDayPendingAppointments.length === 0" class="rounded-3xl border border-slate-200 p-4 text-slate-500">No hay citas pendientes en este día.</div>


                <div *ngFor="let pending of selectedDayPendingAppointments" class="rounded-3xl border border-cyan-100 bg-cyan-50 p-4">


                  <div class="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">


                    <div>


                      <p class="font-semibold text-slate-900">{{ pending.time }} · {{ pending.petName }} ({{ pending.serviceName || 'Servicio' }})</p>


                      <p class="mt-1 text-sm text-slate-600">Dueño: {{ pending.ownerName || 'No registrado' }}</p>


                      <p class="text-sm text-slate-600">Veterinario: {{ pending.vetName || 'Por asignar' }}</p>


                      <p *ngIf="pending.notes" class="mt-2 text-sm text-slate-500">Notas: {{ pending.notes }}</p>


                    </div>


                    <span class="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">


                      {{ getStatusLabel(pending.status) }}


                    </span>


                  </div>


                </div>


              </div>


            </div>


          </section>





          <div *ngIf="showCreateAppointmentModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">


            <div class="w-full max-w-3xl rounded-[2rem] bg-white shadow-2xl border border-slate-200 overflow-hidden">


              <div class="flex items-center justify-between bg-cyan-600 px-6 py-4 text-white">


                <div>


                  <h2 class="text-xl font-bold">{{ isEditingAppointment ? 'Editar cita' : 'Crear nueva cita' }}</h2>


                  <p class="text-sm text-cyan-100">{{ isEditingAppointment ? 'Selecciona servicio, veterinario, fecha y hora.' : 'Selecciona cliente, mascota, servicio, veterinario, fecha y hora.' }}</p>


                  <p *ngIf="isEditingAppointment" class="mt-1 text-sm text-cyan-100/90">Editando: {{ editingAppointmentSummary }}</p>


                </div>


                <button (click)="closeCreateAppointmentModal()" class="rounded-full bg-white/10 p-2 hover:bg-white/20 transition">


                  <span class="text-xl leading-none">×</span>


                </button>


              </div>


              <div class="p-6 space-y-6">


                <div *ngIf="!isEditingAppointment" class="grid gap-4 lg:grid-cols-2">


                  <div>


                    <label class="block text-sm font-semibold text-slate-700 mb-2">Cliente</label>


                    <select name="client" [(ngModel)]="scheduleForm.clientId" (ngModelChange)="onClientChange()" [disabled]="isEditingAppointment" class="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 outline-none">


                      <option value="">Selecciona un cliente</option>


                      <option *ngFor="let client of clients" [value]="client.id">{{ client.firstName }} {{ client.lastName }}</option>


                    </select>


                  </div>


                  <div>


                    <label class="block text-sm font-semibold text-slate-700 mb-2">Mascota</label>


                    <select name="pet" [(ngModel)]="scheduleForm.petId" [disabled]="isEditingAppointment || !clientPets.length" class="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 outline-none">


                      <option value="">Selecciona una mascota</option>


                      <option *ngFor="let pet of clientPets" [value]="pet.id">{{ pet.name }} · {{ pet.species }}</option>


                    </select>


                    <p *ngIf="clientPetsError" class="mt-2 text-sm text-rose-600">


                      {{ clientPetsError }}


                    </p>


                    <p *ngIf="!clientPetsError && scheduleForm.clientId && !clientPets.length" class="mt-2 text-sm text-rose-600">


                      Este cliente no tiene mascotas registradas o no se pudieron cargar.


                    </p>


                  </div>


                </div>


                <div class="grid gap-4 lg:grid-cols-2">


                  <div>


                    <label class="block text-sm font-semibold text-slate-700 mb-2">Servicio</label>


                    <select name="service" [(ngModel)]="scheduleForm.serviceId" (ngModelChange)="onServiceChange()" class="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 outline-none">


                      <option value="">Selecciona un servicio</option>


                      <option *ngFor="let service of services" [value]="service.id">{{ service.name }}</option>


                    </select>


                  </div>


                  <div>


                    <label class="block text-sm font-semibold text-slate-700 mb-2">Veterinario</label>


                    <select name="vet" [(ngModel)]="scheduleForm.vetId" (ngModelChange)="onVetChange()" [disabled]="!vets.length" class="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 outline-none">


                      <option value="">Selecciona un veterinario</option>


                      <option *ngFor="let vet of vets" [value]="vet.id">DR. {{ vet.name }} · {{ vet.specialty }}</option>


                    </select>


                    <p *ngIf="vetsError" class="mt-2 text-sm text-rose-600">{{ vetsError }}</p>


                    <p *ngIf="!vetsError && scheduleForm.serviceId && !vets.length" class="mt-2 text-sm text-rose-600">No hay veterinarios disponibles para este servicio.</p>


                  </div>


                </div>


                <div class="grid gap-4 lg:grid-cols-2">


                  <div>


                    <label class="block text-sm font-semibold text-slate-700 mb-2">Fecha</label>


                    <input name="date" type="date" [(ngModel)]="scheduleForm.date" (ngModelChange)="onDateChange()" [min]="minScheduleDate" [disabled]="!scheduleForm.vetId" class="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 outline-none" />


                  </div>


                  <div>


                    <label class="block text-sm font-semibold text-slate-700 mb-2">Hora</label>


                    <div class="grid grid-cols-3 gap-3">


                      <button type="button" *ngFor="let time of availableTimes" (click)="selectScheduleTime(time)" class="rounded-3xl border px-3 py-2 text-sm font-semibold transition-colors"


                        [class.bg-cyan-600]="scheduleForm.time === time"


                        [class.text-white]="scheduleForm.time === time"


                        [class.border-slate-300]="scheduleForm.time !== time"


                        [class.bg-slate-100]="scheduleForm.time !== time"


                        [class.text-slate-700]="scheduleForm.time !== time">


                        {{ time }}


                      </button>


                    </div>


                    <p *ngIf="!availableTimes.length && scheduleForm.date && scheduleForm.vetId" class="mt-2 text-sm text-rose-500">No hay horas disponibles para esta fecha.</p>


                  </div>


                </div>


                <div class="rounded-[1.5rem] bg-slate-50 p-4 border border-slate-200">


                  <p class="text-sm uppercase tracking-[0.24em] text-slate-400">Resumen</p>


                  <p class="mt-2 text-slate-700">Cliente: {{ selectedClientName() || 'No seleccionado' }}</p>


                  <p class="mt-1 text-slate-700">Mascota: {{ selectedPetName() || 'No seleccionada' }}</p>


                  <p class="mt-1 text-slate-700">Veterinario: {{ selectedVetName() || 'No seleccionado' }}</p>


                  <p class="mt-1 text-slate-700">Servicio: {{ selectedServiceName() || 'No seleccionado' }}</p>


                  <p class="mt-1 text-slate-700">Fecha y hora: {{ scheduleForm.date || '---' }} {{ scheduleForm.time || '' }}</p>


                </div>


                <div class="flex flex-col gap-3 sm:flex-row sm:justify-end">


                  <button type="button" (click)="closeCreateAppointmentModal()" class="w-full rounded-full border border-slate-300 px-6 py-3 text-slate-700 hover:bg-slate-100 transition">Cancelar</button>


                  <button type="button" (click)="confirmCreateAppointment()" [disabled]="!canCreateSchedule() || scheduleLoading" class="w-full rounded-full bg-cyan-600 px-6 py-3 text-white font-semibold transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:bg-slate-300">


                    {{ scheduleLoading ? (isEditingAppointment ? 'Guardando...' : 'Creando...') : (isEditingAppointment ? 'Guardar cambios' : 'Crear') }}


                  </button>


                </div>


              </div>


            </div>


          </div>


        </main>


    </div>


  `


})


export class ReceptionistDashboardComponent implements OnInit {


  metrics?: DashboardMetrics;


  isLoading: boolean = true;


  activeSection: 'dashboard' | 'today' | 'upcoming' | 'calendar' = 'dashboard';


  role: string | null = null;


  searchQuery: string = '';





  showCreateAppointmentModal: boolean = false;


  scheduleLoading: boolean = false;


  editingAppointmentId: number | null = null;


  editingAppointmentSummary: string = '';


  minScheduleDate: string = '';


  currentCalendarDate: Date = new Date();


  currentMonth: number = this.currentCalendarDate.getMonth();


  currentYear: number = this.currentCalendarDate.getFullYear();


  monthNames: string[] = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];


  calendarGridDays: Array<{ label: string; isCurrentMonth: boolean; isToday?: boolean; isSelected?: boolean }> = [];


  selectedCalendarDate: string | null = null;


  selectedDayPendingAppointments: any[] = [];


  selectedDayLoading: boolean = false;


  pendingAppointmentsByDay: Record<number, any[]> = {};


  clients: any[] = [];


  clientPets: any[] = [];


  clientPetsError: string | null = null;


  services: any[] = [];


  vets: any[] = [];


  vetsError: string | null = null;


  availableTimes: string[] = [];


  scheduleForm = {


    clientId: '',


    petId: '',


    serviceId: '',


    vetId: '',


    date: '',


    time: ''


  };





  get currentUser$() {


    return this.authService.currentUser$;


  }





  get isEditingAppointment(): boolean {


    return this.editingAppointmentId !== null;


  }





  get currentMonthYearLabel(): string {


    return `Agenda de ${this.monthNames[this.currentMonth]} de ${this.currentYear}`;


  }





  get dashboardDateLabel(): string {
    const now = new Date();
    const formatted = new Intl.DateTimeFormat('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(now);
    return `Agenda: ${formatted}`;
  }
  constructor(


    private dashboardService: AdminDashboardService,


    private authService: AuthService,


    private appointmentService: AppointmentService,


    private userService: UserService,


    private petService: PetService,


    private router: Router,


    private cdr: ChangeDetectorRef


  ) {}





  ngOnInit(): void {


    this.role = this.authService.getUserRole();


    this.dashboardService.getMetrics().subscribe({


      next: (data) => {


        this.metrics = data;


        this.isLoading = false;


        this.cdr.detectChanges();


      },


      error: () => {


        this.isLoading = false;


        this.cdr.detectChanges();


      }


    });





    this.loadClients();


    this.loadServices();


    this.minScheduleDate = this.getTodayLocalDate();


    this.initializeCalendar();


  }





  private initializeCalendar(): void {


    this.currentCalendarDate = this.getLocalToday();


    this.currentMonth = this.currentCalendarDate.getMonth();


    this.currentYear = this.currentCalendarDate.getFullYear();


    this.selectedCalendarDate = null;


    this.selectedDayPendingAppointments = [];


    this.loadPendingAppointmentsForMonth(this.currentYear, this.currentMonth);


    this.buildCalendarDays(this.currentYear, this.currentMonth);


  }





  prevCalendarMonth(): void {


    if (this.currentMonth === 0) {


      this.currentMonth = 11;


      this.currentYear -= 1;


    } else {


      this.currentMonth -= 1;


    }


    this.selectedCalendarDate = null;


    this.selectedDayPendingAppointments = [];


    this.loadPendingAppointmentsForMonth(this.currentYear, this.currentMonth);


    this.buildCalendarDays(this.currentYear, this.currentMonth);


  }





  nextCalendarMonth(): void {


    if (this.currentMonth === 11) {


      this.currentMonth = 0;


      this.currentYear += 1;


    } else {


      this.currentMonth += 1;


    }


    this.selectedCalendarDate = null;


    this.selectedDayPendingAppointments = [];


    this.loadPendingAppointmentsForMonth(this.currentYear, this.currentMonth);


    this.buildCalendarDays(this.currentYear, this.currentMonth);


  }





  goToCurrentMonth(): void {


    this.initializeCalendar();


  }





  private getTodayLocalDate(): string {


    const today = new Date();


    return this.formatLocalDate(today.getFullYear(), today.getMonth(), today.getDate());


  }





  private getLocalToday(): Date {


    const now = new Date();


    return new Date(now.getFullYear(), now.getMonth(), now.getDate());


  }





    private formatLocalDate(year: number, month: number, day: number): string {


    const paddedMonth = String(month + 1).padStart(2, '0');


    const paddedDay = String(day).padStart(2, '0');


    return `${year}-${paddedMonth}-${paddedDay}`;


  }





  private buildCalendarDays(year: number, month: number): void {


    const firstOfMonth = new Date(year, month, 1);


    const daysInMonth = new Date(year, month + 1, 0).getDate();


    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0


    const today = this.getLocalToday();


    const todayIso = this.formatLocalDate(today.getFullYear(), today.getMonth(), today.getDate());





    this.calendarGridDays = [];


    for (let i = 0; i < startOffset; i++) {


      this.calendarGridDays.push({ label: '', isCurrentMonth: false });


    }


    for (let day = 1; day <= daysInMonth; day++) {


      const dateIso = this.formatLocalDate(year, month, day);


      this.calendarGridDays.push({


        label: `${day}`,


        isCurrentMonth: true,


        isToday: dateIso === todayIso,


        isSelected: this.selectedCalendarDate === dateIso


      });


    }


    const totalCells = this.calendarGridDays.length;


    const trailingEmpty = (7 - (totalCells % 7)) % 7;


    for (let i = 0; i < trailingEmpty; i++) {


      this.calendarGridDays.push({ label: '', isCurrentMonth: false });


    }


  }





  private loadPendingAppointmentsForMonth(year: number, month: number): void {


    this.appointmentService.getPendingAppointmentsForMonth(year, month + 1).subscribe({


      next: (appointments) => {


        this.pendingAppointmentsByDay = {};


        console.log('loadPendingAppointmentsForMonth: received', appointments);
        appointments.forEach((item) => {


          const [yearStr, monthStr, dayPart] = item.date.split('T')[0].split('-');


          const dateYear = Number(yearStr);


          const dateMonth = Number(monthStr) - 1;


          const dateDay = Number(dayPart);


          if (dateYear === year && dateMonth === month) {


            const day = dateDay;


            if (!this.pendingAppointmentsByDay[day]) {


              this.pendingAppointmentsByDay[day] = [];


            }


            this.pendingAppointmentsByDay[day].push(item);


          }


        });


        if (this.selectedCalendarDate) {


          const selectedDay = Number(this.selectedCalendarDate.split('-')[2]);


          this.selectedDayPendingAppointments = this.pendingAppointmentsByDay[selectedDay] || [];
          console.log('selectedCalendarDate', this.selectedCalendarDate, 'selectedDayPendingAppointments', this.selectedDayPendingAppointments);


        }


      },


      error: () => {


        this.pendingAppointmentsByDay = {};


      }


    });


  }





  private loadPendingAppointmentsForSelectedDay(): void {


    if (!this.selectedCalendarDate) {


      this.selectedDayPendingAppointments = [];


      return;


    }





    const selectedDay = Number(this.selectedCalendarDate.split('-')[2]);


    const localAppointments = this.pendingAppointmentsByDay[selectedDay] || [];


    this.selectedDayPendingAppointments = localAppointments;


    if (localAppointments.length > 0) {


      this.selectedDayLoading = false;


      return;


    }




    this.selectedDayLoading = true;
    this.cdr.detectChanges();


    console.log('loadPendingAppointmentsForSelectedDay: localAppointments', localAppointments);
    this.appointmentService.getPendingAppointmentsByDate(this.selectedCalendarDate!).subscribe({


      next: (appointments) => {


        if (appointments && appointments.length > 0) {
          console.log('getPendingAppointmentsByDate returned', appointments);
          this.selectedDayPendingAppointments = [...appointments];
          this.selectedDayLoading = false;
          this.cdr.detectChanges();
        } else {
          // fallback: fetch all appointments for the date (non-cancelled)
          console.log('getPendingAppointmentsByDate returned empty, calling getAppointmentsByDate');
          this.appointmentService.getAppointmentsByDate(this.selectedCalendarDate!).subscribe({
            next: (allAppointments) => {
              console.log('getAppointmentsByDate returned', allAppointments);
              this.selectedDayPendingAppointments = allAppointments.length ? [...allAppointments] : localAppointments;
              this.selectedDayLoading = false;
              this.cdr.detectChanges();
            },
            error: () => {
              this.selectedDayPendingAppointments = localAppointments;
              this.selectedDayLoading = false;
              this.cdr.detectChanges();
            }
          });
        }


      },


      error: () => {


        this.selectedDayPendingAppointments = localAppointments;
        this.selectedDayLoading = false;
        this.cdr.detectChanges();


      }


    });


  }





  selectCalendarDate(day: { label: string; isCurrentMonth: boolean }): void {


    if (!day.isCurrentMonth || !day.label) {


      return;


    }





    this.selectedCalendarDate = this.formatLocalDate(this.currentYear, this.currentMonth, Number(day.label));


    this.buildCalendarDays(this.currentYear, this.currentMonth);


    this.loadPendingAppointmentsForSelectedDay();


  }





  hasPendingAppointments(day: { label: string; isCurrentMonth: boolean }): boolean {


    if (!day.isCurrentMonth || !day.label) {


      return false;


    }


    return !!this.pendingAppointmentsByDay[Number(day.label)]?.length;


  }





  setActiveSection(section: 'dashboard' | 'today' | 'upcoming' | 'calendar'): void {


    this.activeSection = section;


  }





  openCreateAppointmentModal(): void {


    this.resetScheduleForm();


    this.showCreateAppointmentModal = true;


  }





  openEditAppointmentModal(cita: any): void {


    this.editingAppointmentId = cita.id;


    this.editingAppointmentSummary = `${cita.ownerName || 'Cliente'} · ${cita.petName || 'Mascota'} · ${cita.serviceName || 'Servicio'} · ${cita.vetName || 'Veterinario'}`;


    this.scheduleForm = {


      clientId: cita.clientId ? cita.clientId.toString() : '',


      petId: cita.petId ? cita.petId.toString() : '',


      serviceId: cita.serviceId ? cita.serviceId.toString() : '',


      vetId: cita.vetId ? cita.vetId.toString() : '',


      date: cita.date || '',


      time: cita.time || ''


    };


    this.availableTimes = [];

    if (this.scheduleForm.serviceId) {
      this.loadVetsForService(Number(this.scheduleForm.serviceId));
    }





    if (this.scheduleForm.vetId && this.scheduleForm.date) {


      this.appointmentService.getAvailableTimes(Number(this.scheduleForm.vetId), this.scheduleForm.date).subscribe({


        next: (times) => {


          this.availableTimes = times;


          if (this.scheduleForm.time && !this.availableTimes.includes(this.scheduleForm.time)) {


            this.availableTimes = [this.scheduleForm.time, ...this.availableTimes];


          }


          this.cdr.detectChanges();


        },


        error: () => {


          this.availableTimes = this.scheduleForm.time ? [this.scheduleForm.time] : [];


          this.cdr.detectChanges();


        }


      });


    }





    this.showCreateAppointmentModal = true;


  }





  closeCreateAppointmentModal(): void {


    this.showCreateAppointmentModal = false;


    this.resetScheduleForm();


  }





  resetScheduleForm(): void {


    this.editingAppointmentId = null;


    this.editingAppointmentSummary = '';


    this.scheduleForm = {


      clientId: '',


      petId: '',


      serviceId: '',


      vetId: '',


      date: '',


      time: ''


    };


    this.clientPets = [];


    this.vets = [];


    this.availableTimes = [];


    this.scheduleLoading = false;


  }





  loadClients(): void {


    this.userService.getAllClients().subscribe({


      next: (clients) => {


        this.clients = clients;


      },


      error: () => {


        this.clients = [];


      }


    });


  }





  loadServices(): void {


    this.appointmentService.getServices().subscribe({


      next: (services) => {


        this.services = services;


      },


      error: () => {


        this.services = [];


      }


    });


  }





  onClientChange(): void {


    this.scheduleForm.petId = '';


    this.scheduleForm.serviceId = '';


    this.scheduleForm.vetId = '';


    this.scheduleForm.date = '';


    this.scheduleForm.time = '';


    this.clientPets = [];


    this.clientPetsError = null;


    this.vets = [];


    this.availableTimes = [];


    if (!this.scheduleForm.clientId) {


      return;


    }

    const clientId = Number(this.scheduleForm.clientId);
    if (!clientId || Number.isNaN(clientId)) {
      this.clientPetsError = 'Seleccione un cliente válido para cargar sus mascotas.';
      return;
    }

    this.petService.getPetsByClientId(clientId).subscribe({


      next: (pets) => {


        this.clientPets = pets;


      },


      error: (err) => {


        console.error('Error cargando mascotas del cliente:', err);


        this.clientPets = [];


        const serverMessage = err?.error?.message || err?.message;
        if (err?.status === 403) {


          this.clientPetsError = 'No tiene permiso para ver las mascotas de este cliente.';


        } else if (serverMessage) {
          this.clientPetsError = `Error al cargar mascotas: ${serverMessage}`;
        } else {


          this.clientPetsError = 'Error al cargar mascotas. Revisa la conexión o intenta de nuevo.';


        }


      }


    });


  }





  onServiceChange(): void {


    this.scheduleForm.vetId = '';


    this.scheduleForm.date = '';


    this.scheduleForm.time = '';


    this.vets = [];


    this.vetsError = null;


    this.availableTimes = [];


    if (!this.scheduleForm.serviceId) {


      return;


    }


    this.appointmentService.getVetsByService(Number(this.scheduleForm.serviceId)).subscribe({


      next: (vets) => {


        this.vets = vets;


      },


      error: (err) => {


        console.error('Error cargando veterinarios por servicio:', err);


        this.vets = [];


        if (err?.status === 403) {


          this.vetsError = 'No tiene permiso para ver veterinarios.';


        } else {


          this.vetsError = 'Error al cargar veterinarios. Revisa la conexión o intenta de nuevo.';


        }


      }


    });


  }





  private loadVetsForService(serviceId: number): void {
    this.vetsError = null;
    this.appointmentService.getVetsByService(serviceId).subscribe({
      next: (vets) => {
        this.vets = vets;
      },
      error: (err) => {
        console.error('Error cargando veterinarios por servicio:', err);
        this.vets = [];
        if (err?.status === 403) {
          this.vetsError = 'No tiene permiso para ver veterinarios.';
        } else {
          this.vetsError = 'Error al cargar veterinarios. Revisa la conexión o intenta de nuevo.';
        }
      }
    });
  }

  onVetChange(): void {


    this.scheduleForm.date = '';


    this.scheduleForm.time = '';


    this.availableTimes = [];


  }





  onDateChange(): void {


    this.scheduleForm.time = '';


    if (!this.scheduleForm.date || !this.scheduleForm.vetId) {


      this.availableTimes = [];


      return;


    }


    this.availableTimes = [];


    this.appointmentService.getAvailableTimes(Number(this.scheduleForm.vetId), this.scheduleForm.date).subscribe({


      next: (times) => {


        this.availableTimes = times;


      },


      error: () => {


        this.availableTimes = [];


      }


    });


  }





  selectScheduleTime(time: string): void {


    this.scheduleForm.time = time;


  }





  selectedClientName(): string {


    return this.clients.find(client => client.id === Number(this.scheduleForm.clientId))?.firstName || '';


  }





  selectedPetName(): string {


    return this.clientPets.find(pet => pet.id === Number(this.scheduleForm.petId))?.name || '';


  }





  selectedVetName(): string {


    return this.vets.find(vet => vet.id === Number(this.scheduleForm.vetId))?.name || '';


  }





  selectedServiceName(): string {


    return this.services.find(service => service.id === Number(this.scheduleForm.serviceId))?.name || '';


  }





  canCreateSchedule(): boolean {


    if (this.isEditingAppointment) {


      return !!(this.scheduleForm.serviceId && this.scheduleForm.vetId && this.scheduleForm.date && this.scheduleForm.time);


    }


    return !!(this.scheduleForm.clientId && this.scheduleForm.petId && this.scheduleForm.serviceId && this.scheduleForm.vetId && this.scheduleForm.date && this.scheduleForm.time);


  }





  confirmCreateAppointment(): void {


    if (!this.canCreateSchedule()) {


      return;


    }





    if (this.isEditingAppointment && this.editingAppointmentId !== null) {


      this.saveEditedAppointment();


      return;


    }





    this.scheduleLoading = true;


    const appointmentPayload = {


      clientId: Number(this.scheduleForm.clientId),


      petId: Number(this.scheduleForm.petId),


      serviceId: Number(this.scheduleForm.serviceId),


      vetId: Number(this.scheduleForm.vetId),


      date: this.scheduleForm.date,


      time: this.scheduleForm.time


    };





    this.appointmentService.createAppointment(appointmentPayload).subscribe({


      next: () => {


        this.scheduleLoading = false;


        this.closeCreateAppointmentModal();


        this.refreshDashboardAppointments();


        Swal.fire({
          icon: 'success',
          title: '¡Cita creada!',
          text: 'La cita se ha creado correctamente.',
          confirmButtonColor: '#0e7490'
        });


      },


      error: () => {


        this.scheduleLoading = false;


        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo crear la cita. Intenta de nuevo.',
          confirmButtonColor: '#0e7490'
        });


      }


    });


  }





  private saveEditedAppointment(): void {


    this.scheduleLoading = true;


    const updateData = {


      id: this.editingAppointmentId!,


      serviceId: Number(this.scheduleForm.serviceId),


      vetId: Number(this.scheduleForm.vetId),


      date: this.scheduleForm.date,


      time: this.scheduleForm.time


    };





    this.appointmentService.updateAppointment(this.editingAppointmentId!, updateData).subscribe({


      next: () => {


        this.scheduleLoading = false;


        this.closeCreateAppointmentModal();


        this.refreshDashboardAppointments();


        Swal.fire({
          icon: 'success',
          title: '¡Cita actualizada!',
          text: 'Los cambios se han guardado correctamente.',
          confirmButtonColor: '#0e7490'
        });


      },


      error: () => {


        this.scheduleLoading = false;


        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo actualizar la cita. Intenta de nuevo.',
          confirmButtonColor: '#0e7490'
        });


      }


    });


  }





  get upcomingCitas() {
    const source = this.metrics?.upcomingCitas?.length ? this.metrics.upcomingCitas : this.metrics?.ultimasCitas ?? [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return source.filter(cita => {
      if (cita.status?.toUpperCase() === 'MISSED') {
        return false;
      }
      const citaDate = this.parseLocalDate(cita.date);
      if (!citaDate) {
        return false;
      }
      return citaDate > today;
    });
  }

  private refreshDashboardAppointments(): void {
    this.dashboardService.getMetrics().subscribe({
      next: (data) => {
        this.metrics = data;
      },
      error: () => {
        // keep existing metrics if refresh fails
      }
    });

    this.loadPendingAppointmentsForMonth(this.currentYear, this.currentMonth);
    if (this.selectedCalendarDate) {
      this.loadPendingAppointmentsForSelectedDay();
    }
  }

  private parseLocalDate(dateString: string | undefined): Date | null {
    if (!dateString) {
      return null;
    }
    const parts = dateString.split('-').map(part => Number(part));
    if (parts.length !== 3 || parts.some(isNaN)) {
      return null;
    }
    const [year, month, day] = parts;
    return new Date(year, month - 1, day);
  }





  get filteredUpcomingCitas() {


    if (!this.upcomingCitas.length) {


      return [];


    }





    const query = this.searchQuery.trim().toLowerCase();


    return this.upcomingCitas.filter(cita => {


      




      if (!query) {


        return true;


      }





      const haystack = [


        cita.petName,


        cita.vetName,


        cita.ownerName,


        cita.serviceName


      ]


        .filter(Boolean)


        .join(' ')


        .toLowerCase();





      return haystack.includes(query);


    });


  }





  private extractErrorMessage(error: any, fallback: string): string {


    if (error?.error?.message) {


      return error.error.message;


    }


    if (typeof error?.error === 'string') {


      return error.error;


    }


    if (error?.message) {


      return error.message;


    }


    if (typeof error === 'string') {


      return error;


    }


    return fallback;


  }





  cancelAppointment(cita: any): void {


    Swal.fire({
      title: '¿Estás seguro? ',
      text: `Cancelarás la cita de ${cita.petName} programada para ${cita.date} a las ${cita.time}.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No, mantener',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280'
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }


      this.appointmentService.cancelAppointment(cita.id).subscribe({


        next: () => {


          Swal.fire({
            icon: 'success',
            title: '¡Cita cancelada!',
            text: 'La cita ha sido cancelada correctamente.',
            confirmButtonColor: '#0e7490'
          });


          this.refreshMetrics();


        },


        error: (err) => {


          console.error('Error cancelando cita:', err);


          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.extractErrorMessage(err, 'No se pudo cancelar la cita. Intenta de nuevo.'),
            confirmButtonColor: '#0e7490'
          });


        }


      });
    });


  }





  confirmAppointment(cita: any): void {


    Swal.fire({
      title: 'Confirmar cita',
      text: `¿Deseas confirmar la cita de ${cita.petName} para ${cita.date} a las ${cita.time}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, confirmar',
      cancelButtonText: 'No',
      confirmButtonColor: '#0e7490',
      cancelButtonColor: '#6b7280'
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }


      this.appointmentService.confirmAppointment(cita.id).subscribe({


        next: () => {


          Swal.fire({
            icon: 'success',
            title: '¡Cita confirmada!',
            text: 'La cita se ha confirmado correctamente.',
            confirmButtonColor: '#0e7490'
          });


          this.refreshMetrics();


        },


        error: (err) => {


          console.error('Error confirmando cita:', err);


          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.extractErrorMessage(err, 'No se pudo confirmar la cita. Intenta de nuevo.'),
            confirmButtonColor: '#0e7490'
          });


        }
      });
    });

  }

  private updateAppointmentStatus(cita: any, status: string, title: string, text: string): void {
    Swal.fire({
      title,
      text,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, actualizar',
      cancelButtonText: 'No, cancelar',
      confirmButtonColor: '#0e7490',
      cancelButtonColor: '#6b7280'
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.appointmentService.updateAppointment(cita.id, { status }).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: '¡Estado actualizado!',
            text: `La cita ha pasado a estado ${this.getStatusLabel(status)}.`,
            confirmButtonColor: '#0e7490'
          });
          this.refreshMetrics();
        },
        error: (err) => {
          console.error(`Error actualizando estado de cita a ${status}:`, err);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.extractErrorMessage(err, 'No se pudo actualizar el estado de la cita. Intenta de nuevo.'),
            confirmButtonColor: '#0e7490'
          });
        }
      });
    });
  }

  markAsInProgress(cita: any): void {
    Swal.fire({
      title: 'Confirmar llegada',
      text: `¿Deseas marcar la cita de ${cita.petName} como en curso?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, confirmar llegada',
      cancelButtonText: 'No, cancelar',
      confirmButtonColor: '#0e7490',
      cancelButtonColor: '#6b7280'
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.appointmentService.startAppointment(cita.id).subscribe({
        next: () => {
          cita.status = 'IN_PROGRESS';
          Swal.fire({
            icon: 'success',
            title: 'Llegada confirmada',
            text: 'La cita se ha pasado a estado en curso.',
            confirmButtonColor: '#0e7490'
          });
          this.cdr.detectChanges();
          this.refreshMetrics();
        },
        error: (err) => {
          console.error('Error iniciando la cita:', err);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.extractErrorMessage(err, 'No se pudo confirmar la llegada. Intenta de nuevo.'),
            confirmButtonColor: '#0e7490'
          });
        }
      });
    });
  }

  markAsMissed(cita: any): void {
    Swal.fire({
      title: 'Marcar inasistencia',
      text: `¿Deseas marcar la cita de ${cita.petName} como perdida?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, marcar inasistencia',
      cancelButtonText: 'No, cancelar',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280'
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.appointmentService.missAppointment(cita.id).subscribe({
        next: () => {
          cita.status = 'MISSED';
          Swal.fire({
            icon: 'success',
            title: 'Cita marcada como perdida',
            text: 'La cita se ha registrado como no asistida.',
            confirmButtonColor: '#0e7490'
          });
          this.cdr.detectChanges();
          this.refreshMetrics();
        },
        error: (err) => {
          console.error('Error marcando inasistencia:', err);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.extractErrorMessage(err, 'No se pudo marcar la inasistencia. Intenta de nuevo.'),
            confirmButtonColor: '#0e7490'
          });
        }
      });
    });
  }

  canUpdateAttendance(status?: string): boolean {
    const normalized = status?.toUpperCase() ?? '';
    return ['SCHEDULED', 'PENDING', 'CONFIRMED'].includes(normalized);
  }





  refreshMetrics(): void {


    this.dashboardService.getMetrics().subscribe({


      next: (data) => {


        this.metrics = data;


        this.cdr.detectChanges();


      },


      error: (err) => {


        console.error('Error actualizando métricas:', err);


      }


    });


  }





  canConfirm(status?: string): boolean {


    const normalized = status?.toUpperCase() ?? '';


    return normalized === 'SCHEDULED' || normalized === 'PENDING';


  }





  getStatusCount(status: string): number {


    if (!this.metrics) {


      return 0;


    }





    return this.upcomingCitas.filter(cita => cita.status?.toUpperCase() === status).length;


  }





  translateRole(role: string | null): string {


    const normalized = role ? role.replace('ROLE_', '').toUpperCase() : '';


    const roleMap: Record<string, string> = {


      RECEPTIONIST: 'Recepcionista',


      ADMIN: 'Administrador',


      VET: 'Veterinario',


      CLIENT: 'Cliente'


    };


    return roleMap[normalized] || 'Recepcionista';


  }





  getStatusLabel(status?: string): string {


    const statusMap: Record<string, string> = {


      SCHEDULED: 'Programada',


      CONFIRMED: 'Confirmada',


      PENDING: 'Pendiente',


      CANCELLED: 'Cancelada',


      COMPLETED: 'Finalizada',


      IN_PROGRESS: 'En curso',


      MISSED: 'Perdida'


    };


    return status ? statusMap[status.toUpperCase()] || status : 'Programada';


  }





  getStatusClass(status?: string): string {


    const normalized = status ? status.toUpperCase() : 'SCHEDULED';


    return {


      'SCHEDULED': 'bg-slate-100 text-slate-600',


      'CONFIRMED': 'bg-emerald-100 text-emerald-700',


      'PENDING': 'bg-amber-100 text-amber-800',


      'CANCELLED': 'bg-rose-100 text-rose-700',


      'COMPLETED': 'bg-slate-100 text-slate-600',


      'IN_PROGRESS': 'bg-sky-100 text-sky-700',


      'MISSED': 'bg-red-100 text-rose-700'


    }[normalized] || 'bg-slate-100 text-slate-600';


  }





  logout(): void {


    this.authService.logout();


    this.router.navigate(['/login']);


  }


}





