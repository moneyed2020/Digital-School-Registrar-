import React, { useState, useEffect, useMemo } from 'react';
import { Student, SortField, SortDirection } from './types';
import { INITIAL_STUDENTS, PROGRESS_COLUMNS } from './constants';
import LedgerHeader from './components/LedgerHeader';
import StudentModal from './components/StudentModal';
import { Plus, Download, Printer, Search, Sparkles, AlertCircle, Trash2, Filter, X, Pencil, User, CheckSquare, Settings2 } from 'lucide-react';
import { generateRegisterInsights } from './services/geminiService';

function App() {
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('school_register_data');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Date Filters State
  const [showFilters, setShowFilters] = useState(false);
  const [dateFilters, setDateFilters] = useState({
    admissionStart: '',
    admissionEnd: '',
    dobStart: '',
    dobEnd: ''
  });
  
  // Sorting State
  const [sortField, setSortField] = useState<SortField>('admissionNumber');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Insights State
  const [insights, setInsights] = useState<string | null>(null);
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  const [showInsightModal, setShowInsightModal] = useState(false);

  useEffect(() => {
    localStorage.setItem('school_register_data', JSON.stringify(students));
  }, [students]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const processedStudents = useMemo(() => {
    let result = [...students];

    // Text Search
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(s => 
        s.surname.toLowerCase().includes(lower) || 
        s.otherNames.toLowerCase().includes(lower) ||
        s.middleName.toLowerCase().includes(lower) ||
        s.admissionNumber.includes(lower) ||
        s.parentName.toLowerCase().includes(lower)
      );
    }

    // Date Filters
    if (dateFilters.admissionStart) {
      result = result.filter(s => s.dateOfAdmission >= dateFilters.admissionStart);
    }
    if (dateFilters.admissionEnd) {
      result = result.filter(s => s.dateOfAdmission <= dateFilters.admissionEnd);
    }
    if (dateFilters.dobStart) {
      result = result.filter(s => s.dateOfBirth >= dateFilters.dobStart);
    }
    if (dateFilters.dobEnd) {
      result = result.filter(s => s.dateOfBirth <= dateFilters.dobEnd);
    }

    // Sort
    result.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      // Handle numbers specifically for admission number if they look like numbers
      if (sortField === 'admissionNumber') {
          const numA = parseInt(valA as string);
          const numB = parseInt(valB as string);
          if (!isNaN(numA) && !isNaN(numB)) {
             return sortDirection === 'asc' ? numA - numB : numB - numA;
          }
      }
      
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [students, searchTerm, sortField, sortDirection, dateFilters]);

  // Selection Logic
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = new Set(processedStudents.map(s => s.id));
      setSelectedIds(allIds);
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedIds);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedIds(newSelected);
  };

  const handleBatchDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedIds.size} selected records?`)) {
      setStudents(prev => prev.filter(s => !selectedIds.has(s.id)));
      setSelectedIds(new Set());
    }
  };

  const handleBatchEditRemarks = () => {
     const remark = prompt("Enter new remark for selected students:", "Promoted");
     if (remark !== null) {
        setStudents(prev => prev.map(s => selectedIds.has(s.id) ? { ...s, remarks: remark } : s));
        setSelectedIds(new Set());
     }
  };

  const handleSaveStudent = (student: Student) => {
    if (editingStudent) {
      setStudents(prev => prev.map(s => s.id === student.id ? student : s));
    } else {
      setStudents(prev => [...prev, student]);
    }
    setEditingStudent(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this record?')) {
      setStudents(prev => prev.filter(s => s.id !== id));
      if (selectedIds.has(id)) {
        const newSelected = new Set(selectedIds);
        newSelected.delete(id);
        setSelectedIds(newSelected);
      }
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDateFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setDateFilters({
      admissionStart: '',
      admissionEnd: '',
      dobStart: '',
      dobEnd: ''
    });
    setSearchTerm('');
  };

  const handleExportCSV = () => {
    const headers = [
      'Adm No', 'Date Joined', 'Surname', 'Other Names', 'Middle Name', 'DOB', 'Sex', 'Religion',
      'Parent Name', 'Parent Address', 'Prev School', 'Prev Class', 'TC Incoming No',
      ...PROGRESS_COLUMNS.map(c => `Class ${c}`),
      'Date Left', 'TC Outgoing No', 'Testimonial No', 'Remarks', 'Phone'
    ];

    const rows = students.map(s => [
      s.admissionNumber, s.dateOfAdmission, s.surname, s.otherNames, s.middleName, s.dateOfBirth, s.sex, s.religion,
      s.parentName, `"${s.parentAddress}"`, s.lastSchool, s.lastClass, s.transferCertificateNo,
      ...PROGRESS_COLUMNS.map(c => s.progress[c] || ''),
      s.dateOfLeaving, s.leavingCertificateNo, s.testimonialNo, `"${s.remarks}"`, s.phoneNumber
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "school_register.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGenerateInsights = async () => {
    setIsLoadingInsights(true);
    setShowInsightModal(true);
    const result = await generateRegisterInsights(students);
    setInsights(result);
    setIsLoadingInsights(false);
  };

  const allSelected = processedStudents.length > 0 && selectedIds.size === processedStudents.length;

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-900 pb-20">
      
      {/* Top Navigation Bar - No Print */}
      <nav className="bg-blue-900 text-white shadow-md no-print sticky top-0 z-30">
        <div className="container mx-auto px-4 py-3 flex flex-col md:flex-row justify-between items-center space-y-3 md:space-y-0">
          <div className="flex items-center space-x-2">
            <div className="bg-white text-blue-900 p-1.5 rounded font-serif font-bold text-xl">R</div>
            <div>
              <h1 className="text-lg font-bold leading-tight flex items-center gap-2">
                School Admission Register
              </h1>
              <p className="text-xs text-blue-200">Digital Ledger System</p>
            </div>
          </div>
          
          <div className="flex items-center w-full md:w-auto space-x-2">
            <div className="relative flex-grow md:flex-grow-0">
              <Search className="absolute left-2 top-2.5 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search name, adm no..." 
                className="pl-8 pr-3 py-2 rounded bg-blue-800 text-white placeholder-blue-300 focus:outline-none focus:ring-1 focus:ring-white w-full md:w-64 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`px-3 py-2 rounded flex items-center text-sm transition border ${showFilters ? 'bg-blue-700 border-blue-600' : 'bg-transparent border-blue-700 hover:bg-blue-800'}`}
              title="Filter by Date"
            >
              <Filter size={16} className="mr-1" />
              <span className="hidden sm:inline">Filter</span>
            </button>
            
            <button 
              onClick={() => { 
                  setEditingStudent(null); 
                  setIsModalOpen(true); 
              }}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded flex items-center text-sm transition"
            >
              <Plus size={16} className="mr-1" /> 
              New Entry
            </button>
          </div>
        </div>
      </nav>

      {/* Filter Panel - Collapsible */}
      {showFilters && (
        <div className="bg-blue-800 text-white p-4 shadow-inner no-print border-t border-blue-700">
           <div className="container mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end text-sm">
                <div>
                  <label className="block text-xs text-blue-200 mb-1">Admission Date From</label>
                  <input 
                    type="date" 
                    name="admissionStart" 
                    value={dateFilters.admissionStart} 
                    onChange={handleFilterChange}
                    className="w-full p-1.5 rounded bg-blue-700 border border-blue-600 text-white placeholder-blue-400 focus:ring-1 focus:ring-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-blue-200 mb-1">Admission Date To</label>
                  <input 
                    type="date" 
                    name="admissionEnd" 
                    value={dateFilters.admissionEnd} 
                    onChange={handleFilterChange}
                    className="w-full p-1.5 rounded bg-blue-700 border border-blue-600 text-white placeholder-blue-400 focus:ring-1 focus:ring-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-blue-200 mb-1">Date of Birth From</label>
                  <input 
                    type="date" 
                    name="dobStart" 
                    value={dateFilters.dobStart} 
                    onChange={handleFilterChange}
                    className="w-full p-1.5 rounded bg-blue-700 border border-blue-600 text-white placeholder-blue-400 focus:ring-1 focus:ring-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-blue-200 mb-1">Date of Birth To</label>
                  <input 
                    type="date" 
                    name="dobEnd" 
                    value={dateFilters.dobEnd} 
                    onChange={handleFilterChange}
                    className="w-full p-1.5 rounded bg-blue-700 border border-blue-600 text-white placeholder-blue-400 focus:ring-1 focus:ring-white focus:outline-none"
                  />
                </div>
                <div>
                  <button onClick={clearFilters} className="w-full py-1.5 px-3 bg-blue-600 hover:bg-blue-500 rounded text-white flex items-center justify-center transition border border-blue-500">
                    <X size={14} className="mr-1" /> Clear All Filters
                  </button>
                </div>
              </div>
           </div>
        </div>
      )}

      {/* Action Toolbar - No Print */}
      <div className="bg-white border-b border-gray-200 p-2 no-print shadow-sm">
        <div className="container mx-auto flex justify-between items-center">
          <div className="text-sm text-gray-500">
            Showing <span className="font-bold text-gray-800">{processedStudents.length}</span> records
          </div>
          <div className="flex space-x-2">
            <button onClick={handleGenerateInsights} className="text-purple-700 hover:bg-purple-50 px-3 py-1.5 rounded text-sm flex items-center border border-purple-200">
              <Sparkles size={14} className="mr-1" /> AI Insights
            </button>
            <button onClick={handleExportCSV} className="text-gray-700 hover:bg-gray-100 px-3 py-1.5 rounded text-sm flex items-center border border-gray-300">
              <Download size={14} className="mr-1" /> Export CSV
            </button>
            <button onClick={() => window.print()} className="text-gray-700 hover:bg-gray-100 px-3 py-1.5 rounded text-sm flex items-center border border-gray-300">
              <Printer size={14} className="mr-1" /> Print Ledger
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area - Scrollable Table */}
      <main className="p-4 md:p-8 print:p-0">
        <div className="bg-ledger-paper shadow-lg print:shadow-none overflow-x-auto border border-gray-300 print:border-none min-h-[800px]">
          <table className="w-full border-collapse min-w-[1400px]">
            
            <LedgerHeader 
              onSort={handleSort} 
              sortField={sortField} 
              sortDirection={sortDirection}
              onSelectAll={handleSelectAll}
              allSelected={allSelected}
              hasSelection={selectedIds.size > 0}
            />

            <tbody className="text-sm font-mono text-ledger-text">
              {processedStudents.map((student, index) => {
                const isSelected = selectedIds.has(student.id);
                return (
                  <tr 
                    key={student.id} 
                    className={`group hover:bg-blue-50 cursor-pointer print:hover:bg-transparent ${isSelected ? 'bg-blue-50' : ''}`}
                    onClick={() => { setEditingStudent(student); setIsModalOpen(true); }}
                  >
                    {/* Checkbox Cell */}
                    <td className="border-r border-b border-ledger-line p-1 text-center no-print" onClick={(e) => e.stopPropagation()}>
                       <input 
                         type="checkbox" 
                         checked={isSelected}
                         onChange={(e) => handleSelectRow(student.id, e.target.checked)}
                         className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                       />
                    </td>

                    <td className="border-r border-b border-ledger-line p-1 text-center">
                      <div className="flex justify-center items-center h-8 w-8 mx-auto overflow-hidden rounded-full bg-gray-200 border border-gray-300">
                        {student.photo ? (
                          <img src={student.photo} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <User size={16} className="text-gray-400" />
                        )}
                      </div>
                    </td>
                    <td className="border-r border-b border-ledger-line p-1 text-center font-bold text-blue-900">{student.admissionNumber}</td>
                    <td className="border-r border-b border-ledger-line p-1 text-center">{student.dateOfAdmission}</td>
                    <td className="border-r border-b border-ledger-line p-1 font-serif uppercase pl-2">{student.surname}</td>
                    <td className="border-r border-b border-ledger-blue p-1 pl-2">{student.otherNames} {student.middleName}</td>
                    <td className="border-r border-b border-ledger-line p-1 text-center">{student.dateOfBirth}</td>
                    <td className="border-r border-b border-ledger-line p-1 text-center">{student.sex}</td>
                    <td className="border-r border-b border-ledger-line p-1 pl-2 text-xs truncate max-w-[80px]">{student.religion}</td>
                    
                    {/* Parent G */}
                    <td className="border-r border-b border-ledger-line p-1 border-l-4 border-l-double pl-2 truncate max-w-[120px]" title={student.parentName}>{student.parentName}</td>
                    <td className="border-r border-b border-ledger-blue p-1 pl-2 text-xs truncate max-w-[150px]" title={student.parentAddress}>{student.parentAddress}</td>
                    
                    <td className="border-r border-b border-ledger-line p-1 pl-2 text-xs truncate max-w-[100px]">{student.lastSchool}</td>
                    <td className="border-r border-b border-ledger-line p-1 text-center">{student.lastClass}</td>
                    <td className="border-r border-b border-ledger-blue p-1 text-center text-xs">{student.transferCertificateNo}</td>

                    {/* Progress K */}
                    {PROGRESS_COLUMNS.map((col, idx) => (
                      <td key={col} className={`border-b p-1 text-center ${idx === PROGRESS_COLUMNS.length -1 ? 'border-r border-ledger-blue' : 'border-r border-ledger-line'}`}>
                        {student.progress[col]}
                      </td>
                    ))}

                    <td className="border-r border-b border-ledger-line p-1 text-center text-xs text-red-600">{student.dateOfLeaving}</td>
                    <td className="border-r border-b border-ledger-line p-1 pl-2 text-xs truncate max-w-[100px]">{student.leavingCertificateNo}</td>
                    <td className="border-r border-b border-ledger-line p-1 pl-2 text-xs truncate max-w-[100px]">{student.testimonialNo}</td>
                    <td className="border-r border-b border-ledger-line p-1 pl-2 text-xs truncate max-w-[120px] italic">{student.remarks}</td>
                    <td className="border-r border-b border-ledger-line p-1 text-xs">{student.phoneNumber}</td>
                    
                    {/* Actions Column */}
                    <td className="border-b border-ledger-line p-1 text-center no-print w-16 whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingStudent(student);
                            setIsModalOpen(true);
                          }}
                          className="text-blue-500 hover:text-blue-700 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                          title="Edit Record"
                        >
                          <Pencil size={16} />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(student.id);
                          }}
                          className="text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                          title="Delete Record"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              
              {/* Empty Rows Filler for aesthetic */}
              {Array.from({ length: Math.max(0, 15 - processedStudents.length) }).map((_, i) => (
                <tr key={`empty-${i}`} className="h-8">
                  <td className="border-r border-b border-ledger-line no-print"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-blue"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-line border-l-4 border-l-double"></td>
                  <td className="border-r border-b border-ledger-blue"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-blue"></td>
                  {PROGRESS_COLUMNS.map((col, idx) => (
                    <td key={col} className={`border-b ${idx === PROGRESS_COLUMNS.length -1 ? 'border-r border-ledger-blue' : 'border-r border-ledger-line'}`}></td>
                  ))}
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-r border-b border-ledger-line"></td>
                  <td className="border-b border-ledger-line no-print"></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Floating Batch Action Toolbar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-white text-gray-800 shadow-2xl rounded-full px-6 py-3 flex items-center space-x-4 border border-blue-100 z-40 animate-in slide-in-from-bottom-5">
           <div className="flex items-center space-x-2 border-r pr-4 border-gray-200">
             <div className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
               {selectedIds.size}
             </div>
             <span className="text-sm font-semibold">Selected</span>
           </div>
           
           <button 
             onClick={handleBatchEditRemarks}
             className="flex items-center space-x-1 text-blue-700 hover:text-blue-900 transition text-sm font-medium"
           >
             <Settings2 size={16} />
             <span>Edit Remarks</span>
           </button>

           <div className="w-px h-4 bg-gray-200"></div>

           <button 
             onClick={handleBatchDelete}
             className="flex items-center space-x-1 text-red-600 hover:text-red-800 transition text-sm font-medium"
           >
             <Trash2 size={16} />
             <span>Delete</span>
           </button>

           <div className="w-px h-4 bg-gray-200"></div>

           <button 
             onClick={() => setSelectedIds(new Set())}
             className="text-gray-400 hover:text-gray-600 transition"
             title="Clear Selection"
           >
             <X size={18} />
           </button>
        </div>
      )}

      <StudentModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveStudent}
        initialData={editingStudent}
      />
      
      {/* Edit/Delete Hint - No Print (Only for single edit mode) */}
      {editingStudent && !isModalOpen && (
        <div className="fixed bottom-4 right-4 no-print flex gap-2">
            <button 
                onClick={() => {
                    if (editingStudent) handleDelete(editingStudent.id);
                    setIsModalOpen(false);
                    setEditingStudent(null);
                }}
                className="bg-red-600 text-white px-4 py-2 rounded shadow-lg hover:bg-red-700"
            >
                Delete Record
            </button>
        </div>
      )}

      {/* Insights Modal */}
      {showInsightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 no-print">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="text-lg font-bold text-purple-900 flex items-center">
                        <Sparkles className="mr-2" size={20}/> School Insights (AI)
                    </h3>
                    <button onClick={() => setShowInsightModal(false)}><AlertCircle className="transform rotate-45 text-gray-500 hover:text-gray-800" /></button>
                </div>
                <div className="p-6 overflow-y-auto">
                    {isLoadingInsights ? (
                        <div className="flex flex-col items-center justify-center py-10 space-y-4">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-700"></div>
                            <p className="text-gray-500 animate-pulse">Analyzing admission records...</p>
                        </div>
                    ) : (
                        <div className="prose prose-sm max-w-none text-gray-700">
                             <div dangerouslySetInnerHTML={{ __html: insights ? insights.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') : '' }} />
                             {!insights && <p>No insights available.</p>}
                        </div>
                    )}
                </div>
                 <div className="p-4 border-t bg-gray-50 flex justify-end">
                    <button onClick={() => setShowInsightModal(false)} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 text-gray-800">Close</button>
                </div>
            </div>
        </div>
      )}

    </div>
  );
}

export default App;