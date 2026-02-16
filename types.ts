export enum Gender {
  Male = 'M',
  Female = 'F'
}

export interface Student {
  id: string; // Unique ID for React keys
  admissionNumber: string; // Col A
  dateOfAdmission: string; // Col B
  surname: string; // Col C Part 1
  otherNames: string; // Col C Part 2
  middleName: string; // New Field
  photo?: string; // Student Photo (Base64)
  dateOfBirth: string; // Col D
  sex: Gender; // Col E
  religion: string; // Col F (Exemption/Religion)
  parentName: string; // Col G Name
  parentAddress: string; // Col G Address
  lastSchool: string; // Col H
  lastClass: string; // Col I
  transferCertificateNo: string; // Col J (Incoming TC)
  
  // Progress Record (Col K - Standard/Year I to X)
  progress: Record<string, string>; 
  
  dateOfLeaving: string; // Col L
  leavingCertificateNo: string; // Col M (Outgoing TC/Living Cert) - Replaces Cause
  testimonialNo: string; // Col N
  remarks: string; // Col O
  phoneNumber: string; // Col P
}

export type SortField = keyof Student | 'surname' | 'admissionNumber' | 'dateOfAdmission';
export type SortDirection = 'asc' | 'desc';
