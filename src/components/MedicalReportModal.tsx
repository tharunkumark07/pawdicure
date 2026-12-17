import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Printer,
  Download,
  X,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Pill,
  Stethoscope,
  Scale,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_REPORT_SECTIONS,
  MedicalReportSections,
  downloadPrintableMedicalReportHtml,
  generateReportDocumentId,
} from '../lib/medicalReportExport';
import { Pet } from '../types';
import { BlurImage } from './ui/BlurImage';

interface MedicalReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  petOverride?: Pet;
  initialFocusSection?: keyof MedicalReportSections;
}

export function MedicalReportModal({
  isOpen,
  onClose,
  petOverride,
}: MedicalReportModalProps) {
  const { activePet, householdData, userProfile, showToast } = useApp();
  const pet = petOverride || activePet;

  const [sections, setSections] = useState<MedicalReportSections>(DEFAULT_REPORT_SECTIONS);
  const [avatarError, setAvatarError] = useState(false);

  const petVaccines = useMemo(
    () =>
      (householdData.vaccinationHistory || [])
        .filter((v) => v.petId === pet.id)
        .sort((a, b) => {
          if (a.completed !== b.completed) return a.completed ? -1 : 1;
          return (b.administeredDate || b.dueDate || '').localeCompare(
            a.administeredDate || a.dueDate || ''
          );
        }),
    [householdData.vaccinationHistory, pet.id]
  );

  const petMeds = useMemo(
    () => (householdData.medications || []).filter((m) => m.petId === pet.id),
    [householdData.medications, pet.id]
  );

  const petVisits = useMemo(
    () =>
      (householdData.vetVisits || [])
        .filter((v) => v.petId === pet.id)
        .sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [householdData.vetVisits, pet.id]
  );

  const petWeights = useMemo(
    () =>
      (householdData.weightHistory || [])
        .filter((w) => w.petId === pet.id)
        .sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [householdData.weightHistory, pet.id]
  );

  const petMilestones = useMemo(
    () => (householdData.healthMilestones || []).filter((m) => m.petId === pet.id),
    [householdData.healthMilestones, pet.id]
  );

  if (!isOpen) return null;

  const docId = generateReportDocumentId(pet);
  const generatedLabel = new Date().toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const ownerName =
    userProfile?.preferredName ||
    userProfile?.displayName ||
    userProfile?.name ||
    householdData.userProfile?.name ||
    pet.emergencyContact ||
    'Registered Caregiver';

  const ownerContact =
    userProfile?.phone ||
    pet.emergencyPhone ||
    userProfile?.email ||
    householdData.userProfile?.email ||
    'Not recorded';

  const completedVaccinesCount = petVaccines.filter((v) => v.completed).length;
  const pendingVaccinesCount = petVaccines.filter((v) => !v.completed).length;

  const toggleSection = (key: keyof MedicalReportSections) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    const filename = downloadPrintableMedicalReportHtml({
      pet,
      owner: userProfile || householdData.userProfile,
      vaccines: petVaccines,
      medications: petMeds,
      vetVisits: petVisits,
      weightHistory: petWeights,
      milestones: petMilestones,
      sections,
    });
    showToast(`Exported ${filename}`, 'success', '📄');
  };

  const sectionToggleOptions: Array<{ key: keyof MedicalReportSections; label: string }> = [
    { key: 'vaccines', label: 'Vaccines' },
    { key: 'medications', label: 'Medications' },
    { key: 'vetVisits', label: 'Vet Visits' },
    { key: 'allergiesAndVitals', label: 'Allergies & Vitals' },
    { key: 'weightAndMilestones', label: 'Weight & Milestones' },
  ];

  const modalContent = (
    <div
      className="printable-medical-report-portal fixed inset-0 z-[260] flex flex-col bg-slate-950/75 backdrop-blur-sm print:static print:inset-auto print:block print:bg-white print:backdrop-blur-none"
      role="dialog"
      aria-modal="true"
      aria-label={`${pet.name} Printable Vaccine Passport and Medical History Report`}
    >
      {/* Top Toolbar (Hidden on Print) */}
      <div className="print:hidden bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-xs">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-700 shrink-0" />
            <h2 className="font-heading font-bold text-base sm:text-lg text-slate-900 truncate">
              {pet.name}&apos;s Printable Vaccine Passport &amp; Medical Report
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Preview formatted clinical sheet, choose sections, print/save PDF, or download standalone report.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 text-xs sm:text-sm font-semibold transition flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download HTML</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition flex items-center gap-2 whitespace-nowrap shrink-0 shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close report preview"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Section Filter Controls (Hidden on Print) */}
      <div className="print:hidden bg-slate-100 border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
        <span className="text-xs font-semibold text-slate-600 whitespace-nowrap shrink-0 mr-1">
          Include Sections:
        </span>
        {sectionToggleOptions.map((opt) => {
          const active = sections[opt.key];
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => toggleSection(opt.key)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer border ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-300 hover:text-slate-900'
              }`}
            >
              {active ? '✓ ' : ''}
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Scrollable Document Viewport */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-6 md:p-8 print:overflow-visible print:p-0">
        <article
          id="printable-medical-report-sheet"
          className="max-w-[820px] mx-auto bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 p-5 sm:p-8 md:p-10 space-y-6 print:max-w-none print:shadow-none print:border-0 print:rounded-none print:p-0"
        >
          {/* Clinical Document Header */}
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-slate-900">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl border border-slate-200 bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                {pet.avatarUrl && !avatarError ? (
                  <BlurImage
                    src={pet.avatarUrl}
                    alt={`${pet.name} portrait`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ShieldCheck className="w-8 h-8 text-emerald-700" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  PAWdiCURE Veterinary Clinical Summary
                </p>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 mt-0.5 leading-tight">
                  Vaccine Passport &amp; Medical History
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  {pet.name} · {pet.species} · {pet.breed}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right text-xs text-slate-600 space-y-1 shrink-0">
              <div>
                <span className="font-semibold text-slate-800">Document ID:</span>{' '}
                <span className="font-mono tabular-nums">{docId}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-800">Generated:</span>{' '}
                <span className="font-mono tabular-nums">{generatedLabel}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-800">Clinic:</span>{' '}
                <span>{pet.vetClinic || 'Not specified'}</span>
              </div>
            </div>
          </header>

          {/* Companion Identification & Caregiver Block */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Companion Name
              </div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{pet.name}</div>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Age &amp; Sex
              </div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {pet.age} · {pet.gender}
              </div>
              {pet.dateOfBirth && (
                <div className="text-xs text-slate-500 font-mono tabular-nums">
                  DOB: {pet.dateOfBirth}
                </div>
              )}
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                ISO Microchip ID
              </div>
              <div className="text-sm font-mono tabular-nums font-bold text-slate-900 mt-0.5 break-all">
                {pet.microchipId || 'Not registered'}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Weight &amp; Blood Type
              </div>
              <div className="text-sm font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                {pet.weight} kg · {pet.bloodType || 'N/A'}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Resting Pulse
              </div>
              <div className="text-sm font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                {pet.restingBpm ? `${pet.restingBpm} BPM` : 'Not recorded'}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Health Status
              </div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {pet.healthStatus || 'Active Care'}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Owner / Caregiver
              </div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                {ownerName}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Emergency Contact
              </div>
              <div className="text-sm font-mono tabular-nums font-semibold text-slate-900 mt-0.5 break-all">
                {ownerContact}
              </div>
            </div>
          </section>

          {/* Section 1: Allergies & Conditions */}
          {sections.allergiesAndVitals && (
            <section className="space-y-3 break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-300 pb-1.5">
                <h2 className="font-heading font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700" />
                  <span>Allergies, Sensitivities &amp; Chronic Conditions</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div
                  className={`p-3.5 rounded-xl border ${
                    pet.allergies && pet.allergies.length > 0
                      ? 'bg-red-50 border-red-200 text-red-950'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="font-bold text-xs uppercase tracking-wider mb-1">
                    Known Drug &amp; Food Allergies
                  </div>
                  <p>
                    {pet.allergies && pet.allergies.length > 0
                      ? pet.allergies.join(', ')
                      : 'No known drug or food allergies recorded.'}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border bg-slate-50 border-slate-200 text-slate-700">
                  <div className="font-bold text-xs uppercase tracking-wider text-slate-600 mb-1">
                    Recorded Medical Conditions
                  </div>
                  <p>
                    {pet.medicalConditions && pet.medicalConditions.length > 0
                      ? pet.medicalConditions.join(', ')
                      : 'No chronic medical conditions recorded.'}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Section 2: Vaccine Passport Table */}
          {sections.vaccines && (
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-300 pb-1.5">
                <h2 className="font-heading font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Immunization &amp; Vaccine Passport</span>
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  {completedVaccinesCount} Completed · {pendingVaccinesCount} Due / Predicted
                </span>
              </div>

              {petVaccines.length === 0 ? (
                <p className="text-sm text-slate-500 italic py-4 text-center border border-dashed border-slate-200 rounded-xl">
                  No vaccination records logged for {pet.name}.
                </p>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-300 text-[11px] uppercase tracking-wider text-slate-600">
                        <th className="py-2.5 px-3 font-bold">Vaccine</th>
                        <th className="py-2.5 px-3 font-bold">Status</th>
                        <th className="py-2.5 px-3 font-bold">Administered</th>
                        <th className="py-2.5 px-3 font-bold">Valid / Due</th>
                        <th className="py-2.5 px-3 font-bold">Clinic &amp; Lot / Tag</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {petVaccines.map((vac) => {
                        const statusLabel = vac.completed
                          ? vac.verificationLevel || 'Administered'
                          : vac.status || (vac.isPrediction ? 'Predicted' : 'Due');
                        return (
                          <React.Fragment key={vac.id}>
                            <tr className="break-inside-avoid">
                              <td className="py-2.5 px-3 align-top">
                                <div className="font-bold text-slate-900">{vac.name}</div>
                                <div className="text-xs text-slate-500">
                                  {vac.category || 'Core'}
                                  {vac.manufacturer ? ` · ${vac.manufacturer}` : ''}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 align-top whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                    vac.completed
                                      ? 'text-emerald-800'
                                      : vac.status === 'Overdue' || vac.alert
                                      ? 'text-amber-800'
                                      : 'text-slate-700'
                                  }`}
                                >
                                  {vac.completed ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                  ) : (
                                    <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                                  )}
                                  <span>{statusLabel}</span>
                                </span>
                              </td>
                              <td className="py-2.5 px-3 align-top font-mono tabular-nums text-slate-700 whitespace-nowrap">
                                {vac.administeredDate || '—'}
                              </td>
                              <td className="py-2.5 px-3 align-top font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                                {vac.dueDate || '—'}
                              </td>
                              <td className="py-2.5 px-3 align-top text-slate-700">
                                <div>{vac.vet || pet.vetClinic || 'Not specified'}</div>
                                {(vac.batchNumber || vac.tagNumber) && (
                                  <div className="text-xs font-mono tabular-nums text-slate-500">
                                    {vac.batchNumber ? `Lot: ${vac.batchNumber}` : ''}
                                    {vac.batchNumber && vac.tagNumber ? ' · ' : ''}
                                    {vac.tagNumber ? `Tag: #${vac.tagNumber}` : ''}
                                  </div>
                                )}
                              </td>
                            </tr>
                            {vac.notes && (
                              <tr className="bg-slate-50/70">
                                <td colSpan={5} className="px-3 py-1.5 text-xs text-slate-600">
                                  <span className="font-semibold text-slate-700">Clinical Note:</span>{' '}
                                  {vac.notes}
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* Section 3: Medications & Supplements */}
          {sections.medications && (
            <section className="space-y-3 break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-300 pb-1.5">
                <h2 className="font-heading font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <Pill className="w-4 h-4 text-blue-700" />
                  <span>Active Medications &amp; Preventive Supplements</span>
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  {petMeds.length} Record(s)
                </span>
              </div>

              {petMeds.length === 0 ? (
                <p className="text-sm text-slate-500 italic py-3 text-center border border-dashed border-slate-200 rounded-xl">
                  No active medications or supplements recorded.
                </p>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-300 text-[11px] uppercase tracking-wider text-slate-600">
                        <th className="py-2.5 px-3 font-bold">Medication</th>
                        <th className="py-2.5 px-3 font-bold">Dosage</th>
                        <th className="py-2.5 px-3 font-bold">Schedule</th>
                        <th className="py-2.5 px-3 font-bold">Daily Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {petMeds.map((med) => (
                        <tr key={med.id}>
                          <td className="py-2.5 px-3 align-top">
                            <div className="font-bold text-slate-900">{med.name}</div>
                            {med.notes && <div className="text-xs text-slate-500 mt-0.5">{med.notes}</div>}
                          </td>
                          <td className="py-2.5 px-3 align-top font-mono tabular-nums text-slate-800 whitespace-nowrap">
                            {med.dose}
                          </td>
                          <td className="py-2.5 px-3 align-top text-slate-700">
                            {med.frequency} · {med.schedule}
                          </td>
                          <td className="py-2.5 px-3 align-top text-slate-700 whitespace-nowrap">
                            {med.takenToday ? `Given (${med.lastTakenTime || 'Today'})` : 'Scheduled'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* Section 4: Veterinary Visits & Treatment History */}
          {sections.vetVisits && (
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-300 pb-1.5">
                <h2 className="font-heading font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-purple-700" />
                  <span>Veterinary Visits &amp; Treatment History</span>
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  {petVisits.length} Visit(s)
                </span>
              </div>

              {petVisits.length === 0 ? (
                <p className="text-sm text-slate-500 italic py-3 text-center border border-dashed border-slate-200 rounded-xl">
                  No veterinary clinic visits logged yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {petVisits.map((visit) => (
                    <div
                      key={visit.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2 break-inside-avoid"
                    >
                      <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-2">
                        <div>
                          <div className="font-bold text-sm text-slate-900">{visit.reason}</div>
                          <div className="text-xs text-slate-600">
                            {visit.vetName} · {visit.clinic}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xs font-mono tabular-nums font-semibold text-slate-800">
                            {visit.date}
                          </div>
                          {visit.cost && (
                            <div className="text-xs font-mono tabular-nums text-slate-600">
                              {visit.cost}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-xs sm:text-sm text-slate-700 space-y-1">
                        <div>
                          <span className="font-semibold text-slate-900">Diagnosis:</span>{' '}
                          {visit.diagnosis || 'Routine wellness exam'}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900">Treatment:</span>{' '}
                          {visit.treatment || 'None recorded'}
                        </div>
                        {visit.notes && (
                          <div className="text-xs text-slate-600">
                            <span className="font-semibold text-slate-800">Notes:</span> {visit.notes}
                          </div>
                        )}
                        {visit.documents && visit.documents.length > 0 && (
                          <div className="text-xs text-slate-600">
                            <span className="font-semibold text-slate-800">Attached Files:</span>{' '}
                            {visit.documents.join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Section 5: Weight Log & Health Milestones */}
          {sections.weightAndMilestones && (petWeights.length > 0 || petMilestones.length > 0) && (
            <section className="space-y-3 break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-300 pb-1.5">
                <h2 className="font-heading font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-slate-700" />
                  <span>Weight Log &amp; Clinical Milestones</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase">
                        <th className="py-2 px-3 font-bold">Date</th>
                        <th className="py-2 px-3 font-bold">Weight</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {petWeights.length > 0 ? (
                        petWeights.slice(0, 8).map((w) => (
                          <tr key={w.id}>
                            <td className="py-2 px-3 font-mono tabular-nums text-slate-600">
                              {w.date}
                            </td>
                            <td className="py-2 px-3 font-mono tabular-nums font-bold text-slate-900">
                              {w.weightKg} kg
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td className="py-2 px-3 text-slate-500">Current</td>
                          <td className="py-2 px-3 font-mono tabular-nums font-bold text-slate-900">
                            {pet.weight} kg
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase">
                        <th className="py-2 px-3 font-bold">Date</th>
                        <th className="py-2 px-3 font-bold">Milestone</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {petMilestones.length > 0 ? (
                        petMilestones.slice(0, 8).map((ms) => (
                          <tr key={ms.id}>
                            <td className="py-2 px-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                              {ms.date}
                            </td>
                            <td className="py-2 px-3 text-slate-800">
                              <div className="font-semibold">{ms.title}</div>
                              <div className="text-[11px] text-slate-500">{ms.status}</div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={2} className="py-3 px-3 text-slate-500 italic text-center">
                            No clinical milestones recorded.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* Printable Clinical Verification Footer */}
          <footer className="pt-5 mt-6 border-t border-slate-300 flex flex-col sm:flex-row sm:items-end justify-between gap-6 text-[11px] text-slate-500 break-inside-avoid">
            <p className="max-w-md leading-relaxed">
              This formatted report summarizes {pet.name}&apos;s vaccine passport and recorded medical history from PAWdiCURE. Retain stamped physical certificates when required for international travel or boarding.
            </p>
            <div className="min-w-[220px] border-t border-slate-400 pt-1.5 text-center text-slate-600 font-medium">
              Attending Veterinarian / Clinic Verification
            </div>
          </footer>
        </article>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
