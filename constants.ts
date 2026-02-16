import { Student, Gender } from './types';

export const INITIAL_STUDENTS: Student[] = [
  {
    id: '1',
    admissionNumber: '688',
    dateOfAdmission: '2023-01-10',
    surname: 'Doe',
    otherNames: 'John',
    middleName: 'Quincy',
    photo: '',
    dateOfBirth: '2015-05-15',
    sex: Gender.Male,
    religion: 'Christian',
    parentName: 'Robert Doe',
    parentAddress: '123 Maple St, Springfield',
    lastSchool: 'Primary A',
    lastClass: '4',
    transferCertificateNo: 'TC-2022-001',
    progress: {
      'I': 'P', 'II': 'P', 'III': '', 'IV': '', 'V': '', 'VI': '', 'VII': '', 'VIII': '', 'IX': '', 'X': ''
    },
    dateOfLeaving: '',
    leavingCertificateNo: '',
    testimonialNo: '',
    remarks: 'Good conduct',
    phoneNumber: '555-0101'
  },
  {
    id: '2',
    admissionNumber: '689',
    dateOfAdmission: '2023-01-12',
    surname: 'Smith',
    otherNames: 'Jane',
    middleName: '',
    photo: '',
    dateOfBirth: '2016-02-20',
    sex: Gender.Female,
    religion: 'None',
    parentName: 'Mary Smith',
    parentAddress: '456 Oak Ln, Springfield',
    lastSchool: 'St. Marys',
    lastClass: '3',
    transferCertificateNo: 'TC-2022-045',
    progress: {
      'I': 'P', 'II': 'A', 'III': '', 'IV': '', 'V': '', 'VI': '', 'VII': '', 'VIII': '', 'IX': '', 'X': ''
    },
    dateOfLeaving: '',
    leavingCertificateNo: '',
    testimonialNo: '',
    remarks: 'Excellent in math',
    phoneNumber: '555-0102'
  }
];

export const PROGRESS_COLUMNS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];