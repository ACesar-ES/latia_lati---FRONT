import { Routes } from '@angular/router';
import { Clinicalrecordcomponent } from './components/clinicalrecordcomponent/clinicalrecordcomponent';
import { Clinicalrecordlistcomponent } from './components/clinicalrecordcomponent/clinicalrecordlistcomponent/clinicalrecordlistcomponent';
import { Clinicalrecordinsertcomponent } from './components/clinicalrecordcomponent/clinicalrecordinsertcomponent/clinicalrecordinsertcomponent';
import { Clinicalrecordupdatecomponent } from './components/clinicalrecordcomponent/clinicalrecordupdatecomponent/clinicalrecordupdatecomponent';
import { Logincomponent } from './components/logincomponent/logincomponent';
import { Landingcomponent } from './components/landingcomponent/landingcomponent';
import { RegistroComponent } from './components/registrocomponent/registrocomponent';
import { RecuperarComponent } from './components/recuperarcomponent/recuperarcomponent';
import { Healthprofilecomponent } from './components/healthprofilecomponent/healthprofilecomponent';
import { Healthprofileupdatecomponent } from './components/healthprofilecomponent/healthprofileupdatecomponent/healthprofileupdatecomponent';
import { Healthprofilelistcomponent } from './components/healthprofilecomponent/healthprofilelistcomponent/healthprofilelistcomponent';
import { Medicationscomponent } from './components/medicationscomponent/medicationscomponent';
import { Medicationslistcomponent } from './components/medicationscomponent/medicationslistcomponent/medicationslistcomponent';
import { Medicationsinsertcomponent } from './components/medicationscomponent/medicationsinsertcomponent/medicationsinsertcomponent';
import { Medicationsupdatecomponent } from './components/medicationscomponent/medicationsupdatecomponent/medicationsupdatecomponent';
import { Settingscomponent } from './components/settingscomponent/settingscomponent';
import { Laticomponent } from './components/laticomponent/laticomponent';
import { Homecomponent } from './components/homecomponent/homecomponent';
import { Familycomponent } from './components/familycomponent/familycomponent';
import { Familyaddcomponent } from './components/familycomponent/familyaddcomponent/familyaddcomponent';
import { Profileswitchcomponent } from './components/profileswitchcomponent/profileswitchcomponent';
import { Schedulecomponent } from './components/schedulecomponent/schedulecomponent';
import { Agendalistcomponent } from './components/schedulecomponent/agendalistcomponent/agendalistcomponent';
import { Appointmentformcomponent } from './components/schedulecomponent/appointmentformcomponent/appointmentformcomponent';
import { Appointmentdetailcomponent } from './components/schedulecomponent/appointmentdetailcomponent/appointmentdetailcomponent';
import { Evolutioncomponent } from './components/evolutioncomponent/evolutioncomponent';
import { Ocrcomponent } from './components/ocrcomponent/ocrcomponent';

import { Medicaldocumentscomponent } from './components/medicaldocumentscomponent/medicaldocumentscomponent';
import { Medicaldocumentslistcomponent } from './components/medicaldocumentscomponent/medicaldocumentslistcomponent/medicaldocumentslistcomponent';
import { Medicaldocumentsinsertcomponent } from './components/medicaldocumentscomponent/medicaldocumentsinsertcomponent/medicaldocumentsinsertcomponent';
import { Medicaldocumentsupdatecomponent } from './components/medicaldocumentscomponent/medicaldocumentsupdatecomponent/medicaldocumentsupdatecomponent';
import { Dashboardcomponent } from './components/dashboardcomponent/dashboardcomponent';

import { Familyshellcomponent } from './components/familycomponent/familyshellcomponent/familyshellcomponent';
import { Familylistcomponent } from './components/familycomponent/familylistcomponent/familylistcomponent';
import { Familyinsertcomponent } from './components/familycomponent/familyinsertcomponent/familyinsertcomponent';
import { Familyupdatecomponent } from './components/familycomponent/familyupdatecomponent/familyupdatecomponent';
import { Familyprofilecomponent } from './components/familycomponent/familyprofilecomponent/familyprofilecomponent';
import { Familygenerationcomponent } from './components/familycomponent/familygenerationcomponent/familygenerationcomponent';
import { Familybackgroundcomponent } from './components/familycomponent/familybackgroundcomponent/familybackgroundcomponent';
import { Familyhelpcomponent } from './components/familycomponent/familyhelpcomponent/familyhelpcomponent';
import { Emergencycontactcomponent } from './components/emergencycontactcomponent/emergencycontactcomponent';
import { Emergencycontactlistcomponent } from './components/emergencycontactcomponent/emergencycontactlistcomponent/emergencycontactlistcomponent';
import { Emergencycontactinsertcomponent } from './components/emergencycontactcomponent/emergencycontactinsertcomponent/emergencycontactinsertcomponent';
import { Emergencycontactupdatecomponent } from './components/emergencycontactcomponent/emergencycontactupdatecomponent/emergencycontactupdatecomponent';
import { Emergencycardcomponent } from './components/emergencycontactcomponent/emergencycardcomponent/emergencycardcomponent';
import { ReportCountClinicalRecordsByMedicalCondition } from './components/dashboardcomponent/report-count-clinical-records-by-medical-condition/report-count-clinical-records-by-medical-condition';
import { ReportCountEmergencyContactsByRelationship } from './components/dashboardcomponent/report-count-emergency-contacts-by-relationship/report-count-emergency-contacts-by-relationship';
import { ReportCountEmergencyContactsByProfile } from './components/dashboardcomponent/report-count-emergency-contacts-by-profile/report-count-emergency-contacts-by-profile';
import { ReportCountFamilyRelationshipsByType } from './components/dashboardcomponent/report-count-family-relationships-by-type/report-count-family-relationships-by-type';
import { ReportCountFamilyRelationshipsByProfile } from './components/dashboardcomponent/report-count-family-relationships-by-profile/report-count-family-relationships-by-profile';
import { authGuard, guestGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { Medicalconditioncomponent } from './components/medicalconditioncomponent/medicalconditioncomponent';
import { Medicalconditionlistcomponent } from './components/medicalconditioncomponent/medicalconditionlistcomponent/medicalconditionlistcomponent';
import { Medicalconditioninsertcomponent } from './components/medicalconditioncomponent/medicalconditioninsertcomponent/medicalconditioninsertcomponent';
import { Medicalconditionupdatecomponent } from './components/medicalconditioncomponent/medicalconditionupdatecomponent/medicalconditionupdatecomponent';
import { Userlistcomponent } from './components/usercomponent/userlistcomponent/userlistcomponent';
import { Userinsertcomponent } from './components/usercomponent/userinsertcomponent/userinsertcomponent';
import { Userupdatecomponent } from './components/usercomponent/userupdatecomponent/userupdatecomponent';
import { Usercomponent } from './components/usercomponent/usercomponent';
import { Clinicalrecorddetailcomponent } from './components/clinicalrecordcomponent/clinicalrecorddetailcomponent/clinicalrecorddetailcomponent';
import { Examresultscomponent } from './components/examresultscomponent/examresultscomponent';
import { Examresultslistcomponent } from './components/examresultscomponent/examresultslistcomponent/examresultslistcomponent';
import { Treatmentcomponent } from './components/treatmentcomponent/treatmentcomponent';
import { Treatmentlistcomponent } from './components/treatmentcomponent/treatmentlistcomponent/treatmentlistcomponent';
import { ReportCountClinicalRecordsByRecordType } from './components/dashboardcomponent/report-count-clinicalrecords-by-recordtype/report-count-clinicalrecords-by-recordtype';

export const routes: Routes = [
  // 1. Rutas públicas
  {
    path: '',
    component: Landingcomponent,
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: Logincomponent,
    canActivate: [guestGuard],
  },
  {
    path: 'registro',
    component: RegistroComponent,
    canActivate: [guestGuard],
  },
  {
    path: 'recuperar',
    component: RecuperarComponent,
  },

  // 2. Rutas protegidas (requieren sesión)
  {
    path: 'inicio',
    component: Homecomponent,
    canActivate: [authGuard],
  },
  {
    path: 'usuario',
    component: Usercomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DOCTOR'] },
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Userlistcomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
      { path: 'insertar', component: Userinsertcomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
      { path: 'actualizar/:id', component: Userupdatecomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
    ],
  },
  {
    path: 'historial',
    component: Clinicalrecordcomponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Clinicalrecordlistcomponent },
      { path: 'insertar', component: Clinicalrecordinsertcomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
      { path: 'actualizar/:id', component: Clinicalrecordupdatecomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
      { path: 'detalle/:id', component: Clinicalrecorddetailcomponent },
    ],
  },
  {
    path: 'resultados-examen',
    component: Examresultscomponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [{ path: '', component: Examresultslistcomponent }],
  },
  {
    path: 'condicionmedica',
    component: Medicalconditioncomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DOCTOR'] },
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Medicalconditionlistcomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
      { path: 'insertar', component: Medicalconditioninsertcomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
      { path: 'actualizar/:id', component: Medicalconditionupdatecomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
    ],
  },
  {
    path: 'familia',
    component: Familycomponent,
    canActivate: [authGuard],
  },
  {
    path: 'familia/agregar',
    component: Familyaddcomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'PACIENTE', 'USER'] },
  },
  {
    path: 'familia',
    component: Familyshellcomponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: 'listar', component: Familylistcomponent },
      { path: 'insertar', component: Familyinsertcomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'PACIENTE', 'USER'] } },
      { path: 'actualizar/:id', component: Familyupdatecomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'PACIENTE', 'USER'] } },
      { path: 'perfil/:id', component: Familyprofilecomponent },
      { path: 'generaciones', component: Familygenerationcomponent },
      { path: 'antecedentes', component: Familybackgroundcomponent },
      { path: 'ayuda', component: Familyhelpcomponent },
    ],
  },
  {
    path: 'cambiar-perfil',
    component: Profileswitchcomponent,
    canActivate: [authGuard],
  },
  {
    path: 'agenda',
    component: Schedulecomponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', component: Agendalistcomponent },
      { path: 'nueva', component: Appointmentformcomponent },
      { path: 'cita/:id', component: Appointmentdetailcomponent },
    ],
  },
  {
    path: 'tratamientos',
    component: Treatmentcomponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [{ path: '', component: Treatmentlistcomponent }],
  },
  {
    path: 'medicamentos',
    component: Medicationscomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DOCTOR'] },
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Medicationslistcomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
      { path: 'insertar', component: Medicationsinsertcomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
      { path: 'actualizar/:id', component: Medicationsupdatecomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
    ],
  },
  {
    path: 'documentos',
    component: Medicaldocumentscomponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Medicaldocumentslistcomponent },
      { path: 'insertar', component: Medicaldocumentsinsertcomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
      { path: 'actualizar/:id', component: Medicaldocumentsupdatecomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTOR'] } },
    ],
  },
  {
    path: 'ocr',
    component: Ocrcomponent,
    canActivate: [authGuard],
  },
  {
    path: 'evolucion',
    component: Evolutioncomponent,
    canActivate: [authGuard],
  },
  {
    path: 'lati',
    component: Laticomponent,
    canActivate: [authGuard],
  },
  {
    path: 'reportes',
    component: Dashboardcomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DOCTOR'] },
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'reporte01', pathMatch: 'full' },
      { path: 'reporte01', component: ReportCountClinicalRecordsByMedicalCondition },
      { path: 'clinicalrecords-recordtype', component: ReportCountClinicalRecordsByRecordType },
      { path: 'contactos-parentesco', component: ReportCountEmergencyContactsByRelationship },
      { path: 'contactos-perfil', component: ReportCountEmergencyContactsByProfile },
      { path: 'familia-parentesco', component: ReportCountFamilyRelationshipsByType },
      { path: 'familia-perfil', component: ReportCountFamilyRelationshipsByProfile },
    ],
  },
  {
    path: 'ajustes',
    component: Settingscomponent,
    canActivate: [authGuard],
  },
  {
    path: 'perfil',
    component: Healthprofilecomponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Healthprofilelistcomponent },
      { path: 'actualizar', component: Healthprofileupdatecomponent },
    ],
  },
  {
    path: 'contactos',
    component: Emergencycontactcomponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Emergencycontactlistcomponent },
      { path: 'insertar', component: Emergencycontactinsertcomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'PACIENTE', 'USER'] } },
      { path: 'actualizar/:id', component: Emergencycontactupdatecomponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'PACIENTE', 'USER'] } },
      { path: 'fichas', component: Emergencycardcomponent },
    ],
  },
  {
    path: '**',
    redirectTo: 'inicio',
  },
];
