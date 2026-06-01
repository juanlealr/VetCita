package co.edu.vetcita.appointments.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class AppointmentUpdateDTO {
    @NotNull(message = "El ID de la cita es obligatorio")
    private Long id;

    @NotNull(message = "La fecha es obligatoria")
    @FutureOrPresent(message = "La fecha de la cita no puede estar en el pasado")
    private LocalDate date;

    @NotNull(message = "El servicio es obligatorio")
    private Long serviceId;

    @NotNull(message = "El veterinario es obligatorio")
    private Long vetId;

    @NotNull(message = "La hora es obligatoria")
    private LocalTime time;
}