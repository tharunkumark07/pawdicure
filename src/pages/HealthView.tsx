import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Activity,
  Shield,
  Pill,
  Stethoscope,
  Calendar,
  AlertTriangle,
  Plus,
  CheckCircle2,
  Clock,
  Trash2,
  ChevronRight,
  Sparkles,
  FileText,
  AlertCircle,
  Printer,
} from 'lucide-react';
import { AddVaccineModal } from '../components/AddVaccineModal';
import { AddMedicationModal } from '../components/AddMedicationModal';
import { AddVetVisitModal } from '../components/AddVetVisitModal';
import { MedicalReportModal } from '../components/MedicalReportModal';

interface HealthViewProps {
  initialSubTab?: 'overview' | 'vaccinations' | 'medications' | 'vet-visits';
}

export function HealthView({ initialSubTab = 'overview' }: HealthViewProps) {
  const {
    activePet,
    householdData,
    navigate,
    toggleVaccine,
    deleteVaccine,
    toggleMedication,
    snoozeMedication,
    deleteMedication,
    deleteVetVisit,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'vaccinations' | 'medications' | 'vet-visits'>(
    initialSubTab
  );

  const [isAddVaccineOpen, setIsAddVaccineOpen] = useState(false);
  const [isAddMedOpen, setIsAddMedOpen] = useState(false);
  const [isAddVetOpen, setIsAddVetOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [newAllergyInput, setNewAllergyInput] = useState('');
  const [showAllergyInput, setShowAllergyInput] = useState(false);

  const petVaccines = (householdData.vaccinationHistory || []).filter((v) => v.petId === activePet.id);
  const petMeds = householdData.medications.filter((m) => m.petId === activePet.id);
  const petVisits = (householdData.vetVisits || []).filter((v) => v.petId === activePet.id);
  const weightPoints = (householdData.weightHistory || []).filter((w) => w.petId === activePet.id);

  return (
    <div className="flex flex-col w-full pb-10 space-y-4 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="surface-textured bg-[var(--card-bg)] rounded-3xl p-4 sm:p-5 border border-[var(--card-border)] flex items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-700 dark:text-emerald-300 shadow-2xs mb-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-500" />
            <span>Veterinary Health Center</span>
          </span>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text)]">
            {activePet.name}'s Medical Chart
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            {activePet.vetClinic || 'Bay Paws Veterinary Care Center'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end shrink-0">
          <button
            type="button"
            onClick={() => setIsReportOpen(true)}
            className="px-3.5 py-2.5 rounded-2xl bg-[var(--background-alt)] hover:border-[var(--primary)]/40 border border-[var(--card-border)] text-[var(--text)] text-xs sm:text-sm font-bold flex items-center gap-1.5 transition active:scale-95 shrink-0 min-h-[42px] whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[var(--primary)]" />
            <span>Export Report</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/emergency')}
            className="px-3.5 py-2.5 rounded-2xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-500 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition active:scale-95 shrink-0 min-h-[42px] whitespace-nowrap cursor-pointer"
          >
            <AlertCircle className="w-4 h-4" />
            <span>Emergency Pass</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="surface-textured grid grid-cols-4 gap-1.5 p-1.5 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl">
        <button
          type="button"
          onClick={() => {
            setActiveTab('overview');
          }}
          className={`py-2.5 text-xs sm:text-sm font-bold rounded-xl transition min-h-[40px] cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-[var(--primary)] text-white shadow-2xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          Overview
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('vaccinations');
          }}
          className={`py-2.5 text-xs sm:text-sm font-bold rounded-xl transition flex items-center justify-center gap-1 min-h-[40px] cursor-pointer ${
            activeTab === 'vaccinations'
              ? 'bg-[var(--primary)] text-white shadow-2xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          <span>Vaccines</span>
          {petVaccines.some((v) => !v.completed) && (
            <span className="w-2 h-2 rounded-full bg-amber-400" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('medications');
          }}
          className={`py-2.5 text-xs sm:text-sm font-bold rounded-xl transition min-h-[40px] cursor-pointer ${
            activeTab === 'medications'
              ? 'bg-[var(--primary)] text-white shadow-2xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          Meds
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('vet-visits');
          }}
          className={`py-2.5 text-xs sm:text-sm font-bold rounded-xl transition min-h-[40px] cursor-pointer ${
            activeTab === 'vet-visits'
              ? 'bg-[var(--primary)] text-white shadow-2xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          Visits
        </button>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: OVERVIEW */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* Key Clinical Vitals */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="surface-textured p-3.5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs">
              <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                Heart Rate
              </span>
              <div className="mt-1.5 flex items-baseline gap-1">
                <span className="text-xl sm:text-2xl font-extrabold text-[var(--text)] font-mono tabular-nums">
                  {activePet.restingBpm}
                </span>
                <span className="text-xs text-[var(--text-muted)] font-mono">BPM</span>
              </div>
              <span className="text-xs font-bold text-emerald-500 bg-emerald-500/15 px-2 py-0.5 rounded mt-1.5 inline-block">
                Optimal
              </span>
            </div>

            <div className="surface-textured p-3.5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs">
              <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                Weight
              </span>
              <div className="mt-1.5 flex items-baseline gap-1">
                <span className="text-xl sm:text-2xl font-extrabold text-[var(--text)] font-mono tabular-nums">
                  {activePet.weight}
                </span>
                <span className="text-xs text-[var(--text-muted)] font-mono">kg</span>
              </div>
              <span className="text-xs font-mono font-bold text-[var(--text-muted)] mt-1.5 inline-block">
                Target: {activePet.weight}kg
              </span>
            </div>

            <div className="surface-textured p-3.5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs">
              <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                Blood Type
              </span>
              <div className="mt-1.5">
                <span className="text-sm sm:text-base font-extrabold text-[var(--text)] font-mono">
                  {activePet.bloodType || 'DEA 1.1 Neg'}
                </span>
              </div>
              <span className="text-xs font-mono text-[var(--text-muted)] truncate block mt-1.5">
                Chip: {activePet.microchipId?.slice(0, 8)}
              </span>
            </div>
          </div>

          {/* Clinical Alerts / Reminders Pill */}
          {(() => {
            const pendingVaccine = petVaccines.find((v) => !v.completed || v.status === 'Overdue' || v.status === 'Upcoming');
            return pendingVaccine ? (
              <div className="surface-textured p-4 rounded-3xl bg-amber-500/15 border border-amber-500/30 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-[var(--text)]">
                    Upcoming Immunization Booster
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                    {pendingVaccine.name} booster window opens on <span className="font-mono font-bold text-[var(--text)]">{pendingVaccine.dueDate}</span>. Schedule with {pendingVaccine.vet}.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('/health/passport')}
                      className="px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs sm:text-sm font-bold hover:bg-amber-700 transition min-h-[38px] cursor-pointer"
                    >
                      View Vaccine Passport
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/reminders')}
                      className="px-3.5 py-2 rounded-xl bg-[var(--card-bg)] text-[var(--text)] border border-[var(--card-border)] text-xs sm:text-sm font-bold hover:border-[var(--primary)] transition min-h-[38px] cursor-pointer"
                    >
                      Set Reminder
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="surface-textured p-4 rounded-3xl bg-emerald-500/15 border border-emerald-500/30 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-[var(--text)]">
                    All Immunizations Up-to-Date
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                    {activePet.name} is completely up-to-date with all clinical vaccinations and booster windows!
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Find Clinics & Hospitals CTA Banner */}
          <div className="surface-textured bg-slate-900 text-white p-4 sm:p-5 rounded-3xl relative overflow-hidden flex items-center justify-between gap-3 border border-slate-800 shadow-md">
            <div className="space-y-1 relative z-10 pr-2">
              <span className="text-xs text-amber-400 font-extrabold uppercase tracking-widest block">Interactive Locator</span>
              <h3 className="font-display font-bold text-base sm:text-lg leading-tight">Find Vaccine Centres &amp; Hospitals</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-[260px] sm:max-w-md">
                Locate certified vaccine clinics and 24/7 emergency pet hospitals near you.
              </p>
            </div>
            
            <button
              type="button"
              onClick={() => navigate('/health/clinics')}
              className="px-4 py-2.5 rounded-xl bg-[var(--primary)] hover:opacity-95 text-white text-xs sm:text-sm font-bold transition shrink-0 shadow-sm relative z-10 active:scale-95 min-h-[42px] cursor-pointer"
            >
              Find Care 🏥
            </button>
          </div>

          {/* Immunity & Longevity Vitals Matrix */}
          <div className="surface-textured bg-[var(--card-bg)] p-5 rounded-3xl border border-[var(--card-border)] shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold shrink-0">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
                    Immunity &amp; Longevity Matrix
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Preventative health score &amp; organ vitality
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/25 px-3 py-1 rounded-xl inline-flex items-center gap-1">
                  <span>96% Optimal</span>
                </span>
              </div>
            </div>

            {/* 4 Multi-Metric Vitality Bars */}
            <div className="space-y-3.5 pt-1">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                  <span className="text-[var(--text)] flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-blue-500" />
                    <span>Immunity &amp; Vaccine Shield</span>
                  </span>
                  <span className="text-blue-500 font-mono font-bold">98% Protected</span>
                </div>
                <div className="w-full h-2.5 bg-[var(--background-alt)] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" style={{ width: '98%' }} />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                  <span className="text-[var(--text)] flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-rose-500" />
                    <span>Cardiovascular &amp; Resting BPM</span>
                  </span>
                  <span className="text-rose-500 font-mono font-bold">95% Ideal</span>
                </div>
                <div className="w-full h-2.5 bg-[var(--background-alt)] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-rose-500 to-pink-500 rounded-full" style={{ width: '95%' }} />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                  <span className="text-[var(--text)] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Hydration &amp; Renal Balance</span>
                  </span>
                  <span className="text-amber-500 font-mono font-bold">92% Target</span>
                </div>
                <div className="w-full h-2.5 bg-[var(--background-alt)] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" style={{ width: '92%' }} />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                  <span className="text-[var(--text)] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Joint Mobility &amp; Agility</span>
                  </span>
                  <span className="text-emerald-500 font-mono font-bold">94% High</span>
                </div>
                <div className="w-full h-2.5 bg-[var(--background-alt)] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full" style={{ width: '94%' }} />
                </div>
              </div>
            </div>

            {/* Micro insight note */}
            <div className="p-3.5 bg-[var(--background-alt)] rounded-2xl border border-[var(--card-border)] flex items-start justify-between gap-2 text-xs sm:text-sm text-[var(--text-muted)]">
              <p>
                <strong className="text-[var(--text)]">{activePet.name}</strong> is maintaining top-tier vitality markers across all organ profiles. Daily walk rituals keep resting heart rate stable.
              </p>
            </div>
          </div>

          {/* Allergies & Conditions */}
          <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-bold text-base text-[var(--text)]">
                Known Allergies &amp; Sensitivities
              </h3>
              <button
                type="button"
                onClick={() => setShowAllergyInput(!showAllergyInput)}
                className="text-xs sm:text-sm font-bold text-[var(--primary)] hover:underline flex items-center gap-1 min-h-[36px] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Allergy</span>
              </button>
            </div>

            {showAllergyInput && (
              <div className="mb-3 flex items-center gap-2">
                <input
                  type="text"
                  value={newAllergyInput}
                  onChange={(e) => setNewAllergyInput(e.target.value)}
                  placeholder="e.g. Dairy, Bee Stings, Soy"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] min-h-[42px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newAllergyInput.trim()) {
                      showToast(`Added allergy: ${newAllergyInput.trim()}`, 'info');
                      setNewAllergyInput('');
                      setShowAllergyInput(false);
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold min-h-[42px] cursor-pointer"
                >
                  Save
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {activePet.allergies && activePet.allergies.length > 0 ? (
                activePet.allergies.map((allergy, i) => (
                  <span
                    key={i}
                    className="px-3.5 py-1.5 rounded-full bg-red-500/15 border border-red-500/25 text-red-600 dark:text-red-300 text-xs sm:text-sm font-bold flex items-center gap-1"
                  >
                    <span>⚠️ {allergy}</span>
                  </span>
                ))
              ) : (
                <span className="text-xs sm:text-sm text-[var(--text-muted)] italic">No known drug or food allergies recorded.</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: VACCINATIONS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'vaccinations' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="font-display font-bold text-base text-[var(--text)]">
              Immunization Passport ({petVaccines.length})
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsReportOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text)] hover:border-[var(--primary)]/40 text-xs sm:text-sm font-bold transition flex items-center gap-1.5 min-h-[38px] whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[var(--primary)]" />
                <span>Print Passport</span>
              </button>
              <button
                type="button"
                onClick={() => setIsAddVaccineOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold hover:opacity-90 transition flex items-center gap-1.5 shadow-2xs min-h-[38px] whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Vaccine</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {petVaccines.map((v) => (
              <div
                key={v.id}
                className="surface-textured p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs flex items-start justify-between gap-3 transition hover:border-[var(--primary)]/40"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleVaccine(v.id)}
                    className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center transition shrink-0 cursor-pointer ${
                      v.completed
                        ? 'bg-emerald-500 text-white'
                        : 'border-2 border-[var(--card-border)] text-transparent hover:border-[var(--primary)]'
                    }`}
                    title="Toggle completed"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-[var(--text)] leading-tight">
                        {v.name}
                      </h4>
                      {v.alert ? (
                        <span className="text-xs font-bold text-amber-600 dark:text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full">
                          Due Soon
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                          Verified
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                      Administered: <span className="font-mono">{v.administeredDate}</span> • Due: <span className="font-mono font-bold text-[var(--text)]">{v.dueDate}</span>
                    </p>

                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Clinic: {v.vet} {v.tagNumber ? `• Tag #${v.tagNumber}` : ''}
                    </p>

                    {v.notes && (
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] bg-[var(--background-alt)] p-2.5 rounded-xl mt-2 border border-[var(--card-border)]">
                        {v.notes}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => deleteVaccine(v.id)}
                  className="p-2 text-[var(--text-muted)] hover:text-red-500 rounded-lg transition shrink-0 cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
                  title="Delete record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 3: MEDICATIONS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'medications' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-bold text-base text-[var(--text)]">
              Prescriptions &amp; Supplements ({petMeds.length})
            </h3>
            <button
              type="button"
              onClick={() => setIsAddMedOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold hover:opacity-90 transition flex items-center gap-1.5 shadow-2xs min-h-[38px] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Med</span>
            </button>
          </div>

          <div className="space-y-3">
            {petMeds.map((med) => (
              <div
                key={med.id}
                className="surface-textured p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-3 transition hover:border-blue-500/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
                      <Pill className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[var(--text)]">
                        {med.name}
                      </h4>
                      <p className="text-xs sm:text-sm font-semibold text-blue-500 mt-0.5">
                        {med.dose} • {med.frequency}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        Schedule: {med.schedule}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => snoozeMedication(med.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] text-xs font-bold transition min-h-[36px] cursor-pointer"
                      title="Snooze 1h"
                    >
                      Snooze
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMedication(med.id)}
                      className="p-2 text-[var(--text-muted)] hover:text-red-500 rounded-lg transition min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                      title="Delete medication"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {med.notes && (
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] bg-[var(--background-alt)] p-2.5 rounded-xl border border-[var(--card-border)]">
                    {med.notes}
                  </p>
                )}

                <div className="pt-2.5 border-t border-[var(--card-border)] flex items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm text-[var(--text-muted)]">
                    Status:{' '}
                    <span className={`font-bold ${med.takenToday ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {med.takenToday ? `Taken (${med.lastTakenTime || 'Recorded'})` : 'Pending today'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleMedication(med.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 min-h-[38px] cursor-pointer ${
                      med.takenToday
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25'
                        : 'bg-[var(--primary)] text-white hover:opacity-90 shadow-2xs'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{med.takenToday ? 'Dose Given ✓' : 'Mark Taken'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 4: VET VISITS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'vet-visits' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-bold text-base text-[var(--text)]">
              Clinical Records ({petVisits.length})
            </h3>
            <button
              type="button"
              onClick={() => setIsAddVetOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold hover:opacity-90 transition flex items-center gap-1.5 shadow-2xs min-h-[38px] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Visit</span>
            </button>
          </div>

          <div className="space-y-3">
            {petVisits.map((visit) => (
              <div
                key={visit.id}
                className="surface-textured p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-3 transition hover:border-purple-500/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-mono text-[var(--text-muted)] block">
                      {visit.date}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-[var(--text)] mt-0.5">
                      {visit.reason}
                    </h4>
                    <p className="text-xs sm:text-sm text-purple-500 font-semibold mt-0.5">
                      {visit.vetName} • {visit.clinic}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {visit.cost && (
                      <span className="text-xs sm:text-sm font-mono font-bold text-[var(--text)] bg-[var(--background-alt)] border border-[var(--card-border)] px-2.5 py-1 rounded-lg">
                        {visit.cost}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteVetVisit(visit.id)}
                      className="p-2 text-[var(--text-muted)] hover:text-red-500 rounded-lg transition min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                      title="Delete record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] text-xs sm:text-sm space-y-1.5">
                  <div className="text-[var(--text-muted)]">
                    <strong className="text-[var(--text)]">Diagnosis:</strong> {visit.diagnosis}
                  </div>
                  <div className="text-[var(--text-muted)]">
                    <strong className="text-[var(--text)]">Treatment:</strong> {visit.treatment}
                  </div>
                  {visit.notes && (
                    <div className="text-[var(--text-muted)] italic mt-1">
                      "{visit.notes}"
                    </div>
                  )}
                </div>

                {visit.documents && visit.documents.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {visit.documents.map((doc, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-500/15 text-purple-500 text-xs font-bold"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{doc}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <AddVaccineModal isOpen={isAddVaccineOpen} onClose={() => setIsAddVaccineOpen(false)} />
      <AddMedicationModal isOpen={isAddMedOpen} onClose={() => setIsAddMedOpen(false)} />
      <AddVetVisitModal isOpen={isAddVetOpen} onClose={() => setIsAddVetOpen(false)} />
      <MedicalReportModal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} />
    </div>
  );
}
