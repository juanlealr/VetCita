package co.edu.vetcita.appointments.service;

import co.edu.vetcita.appointments.domain.Appointment;
import co.edu.vetcita.appointments.domain.AppointmentStatus;
import co.edu.vetcita.appointments.dto.AppointmentRequestDTO;
import co.edu.vetcita.appointments.dto.AppointmentResponseDTO;
import co.edu.vetcita.appointments.dto.AppointmentUpdateDTO;
import co.edu.vetcita.appointments.dto.DashboardMetricsDTO;
import co.edu.vetcita.appointments.repository.AppointmentRepository;
import co.edu.vetcita.pets.PetModuleApi;
import co.edu.vetcita.pets.PetInfo;
import co.edu.vetcita.services.MedicalServiceModuleApi;
import co.edu.vetcita.users.UserServiceApi;
import co.edu.vetcita.vets.VetModuleApi;
import co.edu.vetcita.appointments.repository.MedicalRecordRepository;
import co.edu.vetcita.appointments.domain.MedicalRecord;
import co.edu.vetcita.appointments.dto.MedicalRecordDTO;
import co.edu.vetcita.appointments.dto.MedicalRecordRequestDTO;
import co.edu.vetcita.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    @SuppressWarnings("unused")
    private static final Logger logger = LoggerFactory.getLogger(AppointmentService.class);

    private final AppointmentRepository appointmentRepository;
    private final JwtService jwtService;
    private final PetModuleApi petModuleApi;
    private final MedicalServiceModuleApi medicalServiceModuleApi;
    private final VetModuleApi vetModuleApi;
    private final MedicalRecordRepository medicalRecordRepository;
    private final UserServiceApi userServiceApi;

    private static final List<LocalTime> STANDARD_TIME_SLOTS = List.of(
            LocalTime.of(8, 0), LocalTime.of(9, 0), LocalTime.of(10, 0), LocalTime.of(11, 0),
            LocalTime.of(14, 0), LocalTime.of(15, 0), LocalTime.of(16, 0)
    );

    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    public AppointmentResponseDTO createAppointment(AppointmentRequestDTO request, String token) {
        String jwt = normalizeToken(token);
        Long userId = jwtService.extractUserId(jwt);
        String userRole = jwtService.extractRole(jwt);

        Long clientId = userId;
        if (userRole != null && (userRole.contains("RECEPTIONIST") || userRole.contains("ADMIN"))) {
            clientId = request.getClientId();
            if (clientId == null) {
                throw new IllegalArgumentException("El ID del cliente es obligatorio para crear una cita como recepcionista.");
            }
        }

        List<String> availableTimes = getAvailableTimes(request.getVetId(), request.getDate(), null);
        String requestedTimeStr = request.getTime().format(TIME_FORMATTER);

        if (!availableTimes.contains(requestedTimeStr)) {
            throw new IllegalStateException("Lo sentimos, esta hora ya fue reservada o no es válida.");
        }

        Appointment appointment = Appointment.builder()
                .petId(request.getPetId())
                .clientId(clientId)
                .vetId(request.getVetId())
                .serviceId(request.getServiceId())
                .appointmentDate(request.getDate())
                .appointmentTime(request.getTime())
                .status(AppointmentStatus.SCHEDULED)
                .build();

        Appointment savedAppointment = appointmentRepository.save(appointment);
        return mapToDTO(savedAppointment);
    }

    public List<AppointmentResponseDTO> getMyClientAppointments(String token) {
        String jwt = normalizeToken(token);
        Long clientId = jwtService.extractUserId(jwt);
        return appointmentRepository.findByClientIdOrderByAppointmentDateDescAppointmentTimeDesc(clientId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<String> getAvailableTimes(Long vetId, LocalDate date, Long excludeAppointmentId) {
        List<LocalTime> occupiedTimes = appointmentRepository.findOccupiedTimesByVetAndDateExcluding(
                vetId, date, excludeAppointmentId);

        List<String> occupiedStrings = occupiedTimes.stream()
                .map(t -> t.format(TIME_FORMATTER))
                .collect(Collectors.toList());

        return STANDARD_TIME_SLOTS.stream()
                .map(slot -> slot.format(TIME_FORMATTER))
                .filter(time -> !occupiedStrings.contains(time))
                .collect(Collectors.toList());
    }

    @Transactional
    public void cancelAppointment(Long appointmentId, String token) {
        String jwt = normalizeToken(token);
        Long userId = jwtService.extractUserId(jwt);
        String userRole = jwtService.extractRole(jwt);

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Cita no encontrada"));

        if (!hasPermissionToModify(userId, userRole, appointment)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para cancelar esta cita.");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);
    }

    @Transactional
    public void confirmAppointment(Long appointmentId, String token) {
        String jwt = normalizeToken(token);
        Long userId = jwtService.extractUserId(jwt);
        String userRole = jwtService.extractRole(jwt);

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Cita no encontrada"));

        if (!hasPermissionToModify(userId, userRole, appointment)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para confirmar esta cita.");
        }

        if (appointment.getStatus() == AppointmentStatus.CANCELLED || appointment.getStatus() == AppointmentStatus.COMPLETED || appointment.getStatus() == AppointmentStatus.MISSED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "No se puede confirmar esta cita.");
        }

        try {
            appointment.setStatus(AppointmentStatus.CONFIRMED);
            appointmentRepository.save(appointment);
        } catch (Exception e) {
            System.err.println("Error confirmando cita ID: " + appointmentId);
            System.err.println("Estado actual: " + appointment.getStatus());
            System.err.println("Error detalles: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Transactional
    public void startAppointment(Long appointmentId, String token) {
        String jwt = normalizeToken(token);
        Long userId = jwtService.extractUserId(jwt);
        String userRole = jwtService.extractRole(jwt);

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Cita no encontrada"));

        if (!hasPermissionToModify(userId, userRole, appointment)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para iniciar esta cita.");
        }

        try {
            appointment.setStatus(AppointmentStatus.IN_PROGRESS);
            appointmentRepository.save(appointment);
        } catch (Exception e) {
            System.err.println("Error iniciando cita ID: " + appointmentId);
            System.err.println("Estado actual: " + appointment.getStatus());
            System.err.println("Error detalles: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Transactional
    public void missAppointment(Long appointmentId, String token) {
        String jwt = normalizeToken(token);
        Long userId = jwtService.extractUserId(jwt);
        String userRole = jwtService.extractRole(jwt);

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Cita no encontrada"));

        if (!hasPermissionToModify(userId, userRole, appointment)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para marcar esta cita como no asistida.");
        }

        try {
            appointment.setStatus(AppointmentStatus.MISSED);
            appointmentRepository.save(appointment);
        } catch (Exception e) {
            System.err.println("Error marcando cita como perdida ID: " + appointmentId);
            System.err.println("Estado actual: " + appointment.getStatus());
            System.err.println("Error detalles: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    private String normalizeToken(String token) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authorization token inválido o ausente.");
        }
        return token.startsWith("Bearer ") ? token.substring(7) : token;
    }

    private boolean hasPermissionToModify(Long userId, String userRole, Appointment appointment) {
        boolean isReceptionist = userRole != null && userRole.contains("RECEPTIONIST");
        boolean isAdmin = userRole != null && userRole.contains("ADMIN");
        boolean isOwner = userId != null && appointment.getClientId() != null && appointment.getClientId().equals(userId);
        return isOwner || isReceptionist || isAdmin;
    }

    @Transactional
    public AppointmentResponseDTO updateAppointment(AppointmentUpdateDTO dto, String token) {
        String jwt = normalizeToken(token);
        Long clientId = jwtService.extractUserId(jwt);

        Appointment appointment = appointmentRepository.findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("Cita no encontrada con id: " + dto.getId()));

        String userRole = jwtService.extractRole(jwt);
        if (!hasPermissionToModify(clientId, userRole, appointment)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para modificar esta cita.");
        }

        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new IllegalStateException("No se puede modificar una cita cancelada.");
        }

        boolean isAvailable = appointmentRepository.isTimeSlotAvailableExcludingSelf(
                dto.getVetId(),
                dto.getDate(),
                dto.getTime(),
                dto.getId()
        );
        if (!isAvailable) {
            throw new IllegalStateException("El horario seleccionado no está disponible.");
        }

        appointment.setServiceId(dto.getServiceId());
        appointment.setVetId(dto.getVetId());
        appointment.setAppointmentDate(dto.getDate());
        appointment.setAppointmentTime(dto.getTime());

        Appointment updatedAppointment = appointmentRepository.save(appointment);
        return mapToDTO(updatedAppointment);
    }

    private AppointmentResponseDTO mapToDTO(Appointment appointment) {
        PetInfo petInfo = petModuleApi.getPetInfo(appointment.getPetId());
        String serviceName = medicalServiceModuleApi.getServiceName(appointment.getServiceId());
        String vetName = vetModuleApi.getVetName(appointment.getVetId());
        String ownerName = userServiceApi.getUserName(appointment.getClientId());

        return AppointmentResponseDTO.builder()
                .id(appointment.getId())
                .petId(appointment.getPetId())
                .serviceId(appointment.getServiceId())
                .vetId(appointment.getVetId())
                .date(appointment.getAppointmentDate())
                .time(appointment.getAppointmentTime())
                .status(appointment.getStatus())
                .petName(petInfo.name())
                .petSpecies(petInfo.species())
                .serviceName(serviceName)
                .vetName(vetName)
                .clientName(ownerName)
                .ownerName(ownerName)
                .notes(appointment.getNotes())
                .build();
    }

    public List<AppointmentResponseDTO> getAppointmentsByVet(Long vetId, String token) {
        String jwt = normalizeToken(token);
        Long requesterId = jwtService.extractUserId(jwt);
        String userRole = jwtService.extractRole(jwt);

        if (vetId == null) {
            if (userRole != null && userRole.contains("VET")) {
                vetId = requesterId;
            } else {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vet id no proporcionado");
            }
        }

        return getAppointmentsByVet(vetId);
    }

    public MedicalRecordDTO getOrCreateMedicalRecord(Long appointmentId, String token) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cita no encontrada"));

        MedicalRecord record = medicalRecordRepository.findByAppointmentId(appointmentId)
                .orElseGet(() -> {
                    MedicalRecord r = MedicalRecord.builder().appointment(appointment).build();
                    return medicalRecordRepository.save(r);
                });

        return mapToMedicalRecordDTO(record);
    }

    public MedicalRecordDTO saveMedicalRecord(Long appointmentId, MedicalRecordRequestDTO request, String token) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cita no encontrada"));

        MedicalRecord record = medicalRecordRepository.findByAppointmentId(appointmentId)
                .orElseGet(() -> MedicalRecord.builder().appointment(appointment).build());

        record.setDiagnosis(request.getDiagnosis());
        record.setTreatment(request.getTreatment());
        record.setObservations(request.getObservations());
        record.setVetNotes(request.getVetNotes());

        MedicalRecord saved = medicalRecordRepository.save(record);
        return mapToMedicalRecordDTO(saved);
    }

    public List<MedicalRecordDTO> getPetMedicalHistory(Long petId, String token) {
        return medicalRecordRepository.findAll().stream()
                .filter(r -> r.getAppointment() != null && r.getAppointment().getPetId() != null && r.getAppointment().getPetId().equals(petId))
                .map(this::mapToMedicalRecordDTO)
                .collect(Collectors.toList());
    }

    private MedicalRecordDTO mapToMedicalRecordDTO(MedicalRecord record) {
        return MedicalRecordDTO.builder()
                .id(record.getId())
                .appointmentId(record.getAppointment() != null ? record.getAppointment().getId() : null)
                .appointmentDate(record.getAppointment() != null ? record.getAppointment().getAppointmentDate() : null)
                .appointmentTime(record.getAppointment() != null ? record.getAppointment().getAppointmentTime() : null)
                .diagnosis(record.getDiagnosis())
                .treatment(record.getTreatment())
                .observations(record.getObservations())
                .vetNotes(record.getVetNotes())
                .build();
    }

    public List<AppointmentResponseDTO> getAppointmentsByVet(Long vetId) {
        return appointmentRepository.findByVetIdOrderByAppointmentDateAscAppointmentTimeAsc(vetId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponseDTO> getPendingAppointmentsForMonth(int year, int month) {
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        return appointmentRepository
                .findByAppointmentDateBetweenAndStatusOrderByAppointmentTimeAsc(startDate, endDate, AppointmentStatus.PENDING)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponseDTO> getPendingAppointmentsByDate(LocalDate date) {
        return appointmentRepository
                .findByAppointmentDateAndStatusOrderByAppointmentTimeAsc(date, AppointmentStatus.PENDING)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponseDTO> getAppointmentsByDate(LocalDate date) {
        return appointmentRepository
                .findByAppointmentDateAndStatusNot(date, AppointmentStatus.CANCELLED)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public DashboardMetricsDTO getAdminDashboardMetrics() {
        long citasHoy = appointmentRepository.countAppointmentsToday();
        long proximas = appointmentRepository.countUpcomingAppointments();
        long totalClientes = userServiceApi.countTotalClients();
        long totalMascotas = petModuleApi.countTotalPets();

        List<AppointmentResponseDTO> citasHoyList = appointmentRepository
                .findByAppointmentDateAndStatusNot(LocalDate.now(), AppointmentStatus.CANCELLED)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());

        List<AppointmentResponseDTO> ultimasCitas = appointmentRepository
                .findTop5ByStatusNotOrderByAppointmentDateDescAppointmentTimeDesc(AppointmentStatus.CANCELLED)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());

        List<AppointmentResponseDTO> upcomingCitas = appointmentRepository
                .findByAppointmentDateAfterAndStatusNotOrderByAppointmentDateAscAppointmentTimeAsc(LocalDate.now(), AppointmentStatus.CANCELLED)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());

        long programadas = appointmentRepository.countByStatus(AppointmentStatus.SCHEDULED);
        long confirmadas = appointmentRepository.countByStatus(AppointmentStatus.CONFIRMED);
        long pendientes = appointmentRepository.countByStatus(AppointmentStatus.PENDING);
        long canceladas = appointmentRepository.countByStatus(AppointmentStatus.CANCELLED);
        long finalizadas = appointmentRepository.countByStatus(AppointmentStatus.COMPLETED);

        return DashboardMetricsDTO.builder()
                .citasDelDia(citasHoy)
                .citasHoy(citasHoyList)
                .proximasCitas(proximas)
                .upcomingCitas(upcomingCitas)
                .totalClientes(totalClientes)
                .totalMascotas(totalMascotas)
                .programadas(programadas)
                .confirmadas(confirmadas)
                .pendientes(pendientes)
                .canceladas(canceladas)
                .finalizadas(finalizadas)
                .ultimasCitas(ultimasCitas)
                .build();
    }
}