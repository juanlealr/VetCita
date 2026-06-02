package co.edu.vetcita.appointments.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class DashboardMetricsDTO {
    private long citasDelDia;
    private long proximasCitas;
    private long totalClientes;
    private long totalMascotas;
    private List<AppointmentResponseDTO> ultimasCitas;
    private List<AppointmentResponseDTO> upcomingCitas;
    private List<AppointmentResponseDTO> citasHoy;
    private long programadas;
    private long confirmadas;
    private long pendientes;
    private long canceladas;
    private long finalizadas;
}
