export interface MedicalAppointmentDTO {
  id: number;
  profileId: number;
  specialty: string;
  appointmentAt: string;
  location: string;
  reminder: string | null;
}

export interface CreateMedicalAppointmentDTO {
  profileId: number;
  specialty: string;
  appointmentAt: string;
  location: string;
  reminder: string;
}

export interface AgendaMedicationDTO {
  id: number;
  medicationName: string;
  dose: string;
  administrationRoute: string;
  reminderTime: string;
  intervalHours: number;
  startDate: string;
  endDate: string | null;
}
