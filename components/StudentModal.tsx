import React, { useState, useEffect, useRef } from 'react';
import { Student, Gender } from '../types';
import { PROGRESS_COLUMNS } from '../constants';
import { X, Camera, Upload, Trash2, AlertCircle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (student: Student) => void;
  initialData?: Student | null;
}

const emptyStudent: Student = {
  id: '',
  admissionNumber: '',
  dateOfAdmission: '',
  surname: '',
  otherNames: '',
  middleName: '',
  photo: '',
  dateOfBirth: '',
  sex: Gender.Male,
  religion: '',
  parentName: '',
  parentAddress: '',
  lastSchool: '',
  lastClass: '',
  transferCertificateNo: '',
  progress: {},
  dateOfLeaving: '',
  leavingCertificateNo: '',
  testimonialNo: '',
  remarks: '',
  phoneNumber: ''
};

const StudentModal: React.FC<Props> = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState<Student>(emptyStudent);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCameraStream = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  };

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData ? { ...initialData } : { ...emptyStudent, id: crypto.randomUUID() });
      setErrors({});
      setIsCameraOpen(false);
    }
    // Cleanup function to stop camera stream if modal closes
    return () => stopCameraStream();
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleProgressChange = (col: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      progress: { ...prev.progress, [col]: value }
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.admissionNumber.trim()) newErrors.admissionNumber = "Admission Number is required";
    if (!formData.dateOfAdmission) newErrors.dateOfAdmission = "Date of Admission is required";
    if (!formData.surname.trim()) newErrors.surname = "Surname is required";
    if (!formData.otherNames.trim()) newErrors.otherNames = "Other Names are required";
    if (!formData.dateOfBirth) newErrors.dateOfBirth = "Date of Birth is required";
    if (!formData.parentName.trim()) newErrors.parentName = "Parent Name is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
      onClose();
    }
  };

  // Camera Functions
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOpen(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please ensure you have allowed camera permissions.");
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          setFormData(prev => ({ ...prev, photo: dataUrl }));
          stopCameraStream();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setFormData(prev => ({ ...prev, photo: '' }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto no-print">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b bg-gray-50 rounded-t-lg">
          <h2 className="text-xl font-bold text-gray-800">
            {initialData ? 'Edit Student Record' : 'New Admission Entry'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1">
          
          {/* Photo Section */}
          <div className="mb-6 bg-gray-50 p-4 rounded border border-gray-200">
             <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3 border-b pb-1">Student Photo</h3>
             <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                
                {/* Preview Area */}
                <div className="flex-shrink-0">
                  {isCameraOpen ? (
                    <div className="relative w-32 h-32 sm:w-40 sm:h-40 bg-black rounded overflow-hidden">
                       <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
                       <button type="button" onClick={capturePhoto} className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-white text-black text-xs font-bold px-2 py-1 rounded shadow hover:bg-gray-200">
                         Capture
                       </button>
                    </div>
                  ) : (
                    <div className="w-32 h-32 sm:w-40 sm:h-40 bg-gray-200 border-2 border-dashed border-gray-400 rounded flex items-center justify-center overflow-hidden relative group">
                        {formData.photo ? (
                          <>
                             <img src={formData.photo} alt="Student" className="w-full h-full object-cover" />
                             <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                                <button type="button" onClick={removePhoto} className="text-white opacity-0 group-hover:opacity-100 bg-red-600 p-1 rounded-full hover:bg-red-700 transition" title="Remove Photo">
                                    <Trash2 size={16} />
                                </button>
                             </div>
                          </>
                        ) : (
                          <span className="text-gray-400 text-xs text-center px-2">No Photo<br/>Available</span>
                        )}
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="flex flex-col gap-3 w-full max-w-xs">
                    {!isCameraOpen && (
                        <button type="button" onClick={startCamera} className="flex items-center justify-center w-full px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            <Camera size={16} className="mr-2" /> Take Photo
                        </button>
                    )}
                    {isCameraOpen && (
                        <button type="button" onClick={stopCameraStream} className="flex items-center justify-center w-full px-4 py-2 bg-gray-500 text-white text-sm font-medium rounded hover:bg-gray-600 focus:outline-none">
                            <X size={16} className="mr-2" /> Cancel Camera
                        </button>
                    )}
                    
                    <div className="relative">
                        <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileUpload} 
                            className="hidden" 
                            ref={fileInputRef}
                        />
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="flex items-center justify-center w-full px-4 py-2 bg-white text-gray-700 text-sm font-medium rounded border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            <Upload size={16} className="mr-2" /> Upload Image
                        </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Supported formats: JPG, PNG. Max size: 5MB.</p>
                </div>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
             {/* Section 1: Admission Info */}
             <div className="md:col-span-3">
               <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide mb-2 border-b pb-1">Admission Details (Cols A-J)</h3>
             </div>
             
             <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">A. Admission No. <span className="text-red-500">*</span></label>
                <input 
                  name="admissionNumber" 
                  value={formData.admissionNumber} 
                  onChange={handleChange} 
                  className={`w-full border rounded p-2 focus:ring-2 focus:ring-blue-500 ${errors.admissionNumber ? 'border-red-500 bg-red-50' : ''}`}
                />
                {errors.admissionNumber && <p className="text-red-500 text-xs mt-1 flex items-center"><AlertCircle size={10} className="mr-1"/>{errors.admissionNumber}</p>}
             </div>
             <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">B. Date of Admission <span className="text-red-500">*</span></label>
                <input 
                  type="date" 
                  name="dateOfAdmission" 
                  value={formData.dateOfAdmission} 
                  onChange={handleChange} 
                  className={`w-full border rounded p-2 focus:ring-2 focus:ring-blue-500 ${errors.dateOfAdmission ? 'border-red-500 bg-red-50' : ''}`}
                />
                {errors.dateOfAdmission && <p className="text-red-500 text-xs mt-1 flex items-center"><AlertCircle size={10} className="mr-1"/>{errors.dateOfAdmission}</p>}
             </div>
             <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">H. Previous School</label>
                <input name="lastSchool" value={formData.lastSchool} onChange={handleChange} className="w-full border rounded p-2" placeholder="If any" />
             </div>
             <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">I. Last Class</label>
                <input name="lastClass" value={formData.lastClass} onChange={handleChange} className="w-full border rounded p-2" />
             </div>
             <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">J. TC No. (Incoming)</label>
                <input name="transferCertificateNo" value={formData.transferCertificateNo} onChange={handleChange} className="w-full border rounded p-2" placeholder="Transfer Cert No." />
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Section 2: Personal Details */}
            <div className="md:col-span-3">
               <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide mb-2 border-b pb-1">Personal Details (Cols C-F)</h3>
             </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">C. Surname <span className="text-red-500">*</span></label>
              <input 
                name="surname" 
                value={formData.surname} 
                onChange={handleChange} 
                className={`w-full border rounded p-2 ${errors.surname ? 'border-red-500 bg-red-50' : ''}`}
              />
              {errors.surname && <p className="text-red-500 text-xs mt-1 flex items-center"><AlertCircle size={10} className="mr-1"/>{errors.surname}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">C. Other Names <span className="text-red-500">*</span></label>
              <input 
                name="otherNames" 
                value={formData.otherNames} 
                onChange={handleChange} 
                className={`w-full border rounded p-2 ${errors.otherNames ? 'border-red-500 bg-red-50' : ''}`}
                placeholder="First Name" 
              />
              {errors.otherNames && <p className="text-red-500 text-xs mt-1 flex items-center"><AlertCircle size={10} className="mr-1"/>{errors.otherNames}</p>}
            </div>
             <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">C. Middle Name</label>
              <input name="middleName" value={formData.middleName} onChange={handleChange} className="w-full border rounded p-2" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">D. Date of Birth <span className="text-red-500">*</span></label>
                <input 
                  type="date" 
                  name="dateOfBirth" 
                  value={formData.dateOfBirth} 
                  onChange={handleChange} 
                  className={`w-full border rounded p-2 ${errors.dateOfBirth ? 'border-red-500 bg-red-50' : ''}`}
                />
                {errors.dateOfBirth && <p className="text-red-500 text-xs mt-1 flex items-center"><AlertCircle size={10} className="mr-1"/>{errors.dateOfBirth}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">E. Sex</label>
                <select name="sex" value={formData.sex} onChange={handleChange} className="w-full border rounded p-2">
                  <option value={Gender.Male}>Male</option>
                  <option value={Gender.Female}>Female</option>
                </select>
              </div>
            </div>
            
            <div className="col-span-2">
               <label className="block text-xs font-semibold text-gray-600 mb-1">F. Religion</label>
               <input name="religion" value={formData.religion} onChange={handleChange} className="w-full border rounded p-2" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
             {/* Section 3: Parent/Guardian */}
             <div className="md:col-span-2">
               <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide mb-2 border-b pb-1">Parent / Guardian (Col G, P)</h3>
             </div>
             <div>
               <label className="block text-xs font-semibold text-gray-600 mb-1">G. Full Name <span className="text-red-500">*</span></label>
               <input 
                 name="parentName" 
                 value={formData.parentName} 
                 onChange={handleChange} 
                 className={`w-full border rounded p-2 ${errors.parentName ? 'border-red-500 bg-red-50' : ''}`}
               />
               {errors.parentName && <p className="text-red-500 text-xs mt-1 flex items-center"><AlertCircle size={10} className="mr-1"/>{errors.parentName}</p>}
             </div>
             <div>
               <label className="block text-xs font-semibold text-gray-600 mb-1">P. Phone Number</label>
               <input name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} className="w-full border rounded p-2" />
             </div>
             <div className="md:col-span-2">
               <label className="block text-xs font-semibold text-gray-600 mb-1">G. Address</label>
               <textarea name="parentAddress" value={formData.parentAddress} onChange={handleChange} className="w-full border rounded p-2 h-16" />
             </div>
          </div>

          <div className="mb-6">
             {/* Section 4: Progress */}
             <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide mb-2 border-b pb-1">K. Record of Progress</h3>
             <div className="grid grid-cols-5 gap-2">
                {PROGRESS_COLUMNS.map(col => (
                  <div key={col}>
                    <label className="block text-[10px] font-bold text-gray-500 text-center">{col}</label>
                    <input 
                      type="text" 
                      value={formData.progress[col] || ''} 
                      onChange={(e) => handleProgressChange(col, e.target.value)}
                      className="w-full border rounded p-1 text-center"
                      placeholder="-"
                    />
                  </div>
                ))}
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Section 5: Withdrawal */}
            <div className="md:col-span-3">
               <h3 className="text-sm font-bold text-red-800 uppercase tracking-wide mb-2 border-b pb-1">Withdrawal & Remarks (Cols L-O)</h3>
             </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">L. Date of Leaving</label>
              <input type="date" name="dateOfLeaving" value={formData.dateOfLeaving} onChange={handleChange} className="w-full border rounded p-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">M. TC/Leaving Cert No</label>
              <input name="leavingCertificateNo" value={formData.leavingCertificateNo} onChange={handleChange} className="w-full border rounded p-2" placeholder="Leaving Cert No." />
            </div>
             <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">N. Testimonial No</label>
              <input name="testimonialNo" value={formData.testimonialNo} onChange={handleChange} className="w-full border rounded p-2" />
            </div>
             <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-gray-600 mb-1">O. Remarks</label>
              <input name="remarks" value={formData.remarks} onChange={handleChange} className="w-full border rounded p-2" />
            </div>
          </div>

        </form>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 rounded-b-lg flex justify-end space-x-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-white border rounded hover:bg-gray-100">Cancel</button>
          <button type="button" onClick={(e) => handleSubmit(e as any)} className="px-4 py-2 text-white bg-blue-800 rounded hover:bg-blue-900">Save Record</button>
        </div>
      </div>
    </div>
  );
};

export default StudentModal;