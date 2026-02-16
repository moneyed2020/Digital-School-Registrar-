import React from 'react';
import { PROGRESS_COLUMNS } from '../constants';
import { SortField, SortDirection } from '../types';
import { ArrowUpDown } from 'lucide-react';

interface Props {
  onSort: (field: SortField) => void;
  sortField: SortField;
  sortDirection: SortDirection;
  onSelectAll: (checked: boolean) => void;
  allSelected: boolean;
  hasSelection: boolean;
}

const LedgerHeader: React.FC<Props> = ({ onSort, sortField, sortDirection, onSelectAll, allSelected, hasSelection }) => {
  
  const SortIcon = ({ field }: { field: SortField }) => (
    <button onClick={() => onSort(field)} className="ml-1 inline-block hover:text-blue-600 no-print">
      <ArrowUpDown size={12} className={sortField === field ? "text-blue-800" : "text-gray-400"} />
    </button>
  );

  return (
    <thead className="bg-ledger-header text-ledger-text border-b-2 border-ledger-blue text-xs uppercase font-serif tracking-wider">
      {/* Top Most Header - Title spanning pages */}
      <tr className="border-b border-ledger-blue">
        <th colSpan={14} className="py-2 text-center text-lg text-ledger-blue font-bold border-r border-ledger-blue">
          REGISTER OF ADMISSION
        </th>
        <th colSpan={15} className="py-2 text-center text-lg text-ledger-blue font-bold border-r border-ledger-blue">
          PROGRESS AND WITHDRAWAL
        </th>
        <th rowSpan={3} className="w-16 bg-gray-50 border-none no-print">
          {/* Actions Column Header */}
        </th>
      </tr>

      {/* Second Row - Groupings */}
      <tr className="border-b border-ledger-blue text-[10px] text-center">
        {/* Checkbox Column */}
        <th rowSpan={2} className="w-8 border-r border-ledger-blue p-1 no-print align-middle">
          <input 
            type="checkbox" 
            checked={allSelected}
            ref={input => { if (input) input.indeterminate = hasSelection && !allSelected; }}
            onChange={(e) => onSelectAll(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
          />
        </th>

        {/* Photo */}
        <th rowSpan={2} className="w-12 border-r border-ledger-blue p-1">
          Photo
        </th>

        {/* A */}
        <th rowSpan={2} className="w-16 border-r border-ledger-blue p-1">
          A<br/>Admission<br/>Number <SortIcon field="admissionNumber" />
        </th>
        
        {/* B */}
        <th rowSpan={2} className="w-24 border-r border-ledger-blue p-1">
          B<br/>Date of<br/>Admission <SortIcon field="dateOfAdmission" />
        </th>

        {/* C */}
        <th colSpan={2} className="border-r border-ledger-blue p-1">
          C<br/>Name (in full)
        </th>

        {/* D */}
        <th rowSpan={2} className="w-24 border-r border-ledger-blue p-1">
          D<br/>Date of<br/>Birth <SortIcon field="dateOfBirth" />
        </th>

        {/* E */}
        <th rowSpan={2} className="w-10 border-r border-ledger-blue p-1">
          E<br/>Sex
        </th>

        {/* F */}
        <th rowSpan={2} className="w-24 border-r border-ledger-blue p-1">
          F<br/>Religion /<br/>Denom.
        </th>
        
        {/* G - Parent */}
        <th colSpan={2} className="border-r border-ledger-blue p-1 border-l-4 border-l-double">
          G<br/>Parent or Guardian
        </th>

        {/* H */}
        <th rowSpan={2} className="w-32 border-r border-ledger-blue p-1">
          H<br/>Last School<br/>Attended
        </th>

        {/* I */}
        <th rowSpan={2} className="w-16 border-r border-ledger-blue p-1">
          I<br/>Last Class<br/>Prev. School
        </th>

         {/* J - TC Incoming */}
         <th rowSpan={2} className="w-24 border-r border-ledger-blue p-1">
          J<br/>No. of T.C.<br/>(Incoming)
        </th>

        {/* K - Progress */}
        <th colSpan={10} className="border-r border-ledger-blue p-1">
          K<br/>Record of Progress
        </th>

        {/* L */}
        <th rowSpan={2} className="w-24 border-r border-ledger-blue p-1">
          L<br/>Date of<br/>Leaving
        </th>

        {/* M */}
        <th rowSpan={2} className="w-24 border-r border-ledger-blue p-1">
          M<br/>No. of T.C. or<br/>Living Cert.
        </th>

        {/* N */}
        <th rowSpan={2} className="w-24 border-r border-ledger-blue p-1">
          N<br/>No. of<br/>Testimonial
        </th>

        {/* O */}
        <th rowSpan={2} className="w-32 border-r border-ledger-blue p-1">
          O<br/>Remarks
        </th>

         {/* P */}
         <th rowSpan={2} className="w-24 border-r border-ledger-blue p-1">
          P<br/>Phone No.
        </th>
      </tr>

      {/* Third Row - Sub-columns */}
      <tr className="border-b border-ledger-blue text-[9px] text-center">
        {/* C - Subcols */}
        <th className="w-32 border-r border-ledger-line p-1">Surname <SortIcon field="surname" /></th>
        <th className="w-32 border-r border-ledger-blue p-1">Other Names</th>

        {/* G - Subcols */}
        <th className="w-32 border-r border-ledger-line p-1 border-l-4 border-l-double">Name</th>
        <th className="w-40 border-r border-ledger-blue p-1">Address</th>

        {/* K - Progress Subcols */}
        {PROGRESS_COLUMNS.map((col, idx) => (
          <th key={col} className={`w-8 p-1 ${idx === PROGRESS_COLUMNS.length -1 ? 'border-r border-ledger-blue' : 'border-r border-ledger-line'}`}>
            {col}
          </th>
        ))}
      </tr>
    </thead>
  );
};

export default LedgerHeader;