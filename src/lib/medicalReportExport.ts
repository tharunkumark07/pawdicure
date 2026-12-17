import {
  Pet,
  VaccineRecord,
  MedicationRecord,
  VetVisit,
  WeightRecord,
  HealthMilestone,
  UserProfile,
} from '../types';

export interface MedicalReportSections {
  vaccines: boolean;
  medications: boolean;
  vetVisits: boolean;
  allergiesAndVitals: boolean;
  weightAndMilestones: boolean;
}

export interface MedicalReportPayload {
  pet: Pet;
  owner?: UserProfile | null;
  vaccines: VaccineRecord[];
  medications: MedicationRecord[];
  vetVisits: VetVisit[];
  weightHistory: WeightRecord[];
  milestones: HealthMilestone[];
  generatedAt?: Date;
  sections?: MedicalReportSections;
}

export const DEFAULT_REPORT_SECTIONS: MedicalReportSections = {
  vaccines: true,
  medications: true,
  vetVisits: true,
  allergiesAndVitals: true,
  weightAndMilestones: true,
};

function escapeHtml(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateReportDocumentId(pet: Pet): string {
  const cleanId = (pet.id || 'PET').replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase() || 'PET';
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `PAW-${cleanId}-${datePart}`;
}

export function buildPrintableMedicalReportHtml(payload: MedicalReportPayload): string {
  const {
    pet,
    owner,
    vaccines,
    medications,
    vetVisits,
    weightHistory,
    milestones,
    generatedAt = new Date(),
    sections = DEFAULT_REPORT_SECTIONS,
  } = payload;

  const docId = generateReportDocumentId(pet);
  const formattedTimestamp = generatedAt.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const sortedVaccines = [...vaccines].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? -1 : 1;
    return (b.administeredDate || b.dueDate || '').localeCompare(a.administeredDate || a.dueDate || '');
  });

  const sortedVisits = [...vetVisits].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const sortedWeights = [...weightHistory].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const ownerName =
    owner?.preferredName || owner?.displayName || owner?.name || pet.emergencyContact || 'Registered Caregiver';
  const ownerContact = owner?.phone || pet.emergencyPhone || owner?.email || 'Not recorded';

  const completedVaccineCount = vaccines.filter((v) => v.completed).length;
  const dueVaccineCount = vaccines.filter((v) => !v.completed).length;

  const vaccineRowsHtml =
    sortedVaccines.length > 0
      ? sortedVaccines
          .map((v) => {
            const statusLabel = v.completed
              ? v.verificationLevel || 'Administered'
              : v.status || (v.isPrediction ? 'Predicted' : 'Due');
            const badgeClass = v.completed
              ? 'badge-ok'
              : v.status === 'Overdue' || v.alert
              ? 'badge-warn'
              : 'badge-muted';
            return `
              <tr>
                <td>
                  <strong>${escapeHtml(v.name)}</strong>
                  <div class="sub">${escapeHtml(v.category || 'Core')} Vaccine${v.manufacturer ? ` · ${escapeHtml(v.manufacturer)}` : ''}</div>
                </td>
                <td><span class="badge ${badgeClass}">${escapeHtml(statusLabel)}</span></td>
                <td class="mono">${escapeHtml(v.administeredDate || '—')}</td>
                <td class="mono">${escapeHtml(v.dueDate || '—')}</td>
                <td>
                  <div>${escapeHtml(v.vet || pet.vetClinic || 'Not specified')}</div>
                  ${v.batchNumber || v.tagNumber ? `<div class="sub mono">${v.batchNumber ? `Lot: ${escapeHtml(v.batchNumber)}` : ''}${v.batchNumber && v.tagNumber ? ' · ' : ''}${v.tagNumber ? `Tag: #${escapeHtml(v.tagNumber)}` : ''}</div>` : ''}
                </td>
              </tr>
              ${v.notes ? `<tr class="note-row"><td colspan="5">Clinical Note: ${escapeHtml(v.notes)}</td></tr>` : ''}
            `;
          })
          .join('')
      : `<tr><td colspan="5" class="empty">No vaccination records documented for ${escapeHtml(pet.name)}.</td></tr>`;

  const medRowsHtml =
    medications.length > 0
      ? medications
          .map(
            (m) => `
            <tr>
              <td>
                <strong>${escapeHtml(m.name)}</strong>
                ${m.notes ? `<div class="sub">${escapeHtml(m.notes)}</div>` : ''}
              </td>
              <td class="mono">${escapeHtml(m.dose)}</td>
              <td>${escapeHtml(m.frequency)} · ${escapeHtml(m.schedule)}</td>
              <td>${m.takenToday ? `Given (${escapeHtml(m.lastTakenTime || 'Today')})` : 'Scheduled'}</td>
            </tr>
          `
          )
          .join('')
      : `<tr><td colspan="4" class="empty">No active medications or supplements recorded.</td></tr>`;

  const visitCardsHtml =
    sortedVisits.length > 0
      ? sortedVisits
          .map(
            (visit) => `
            <div class="visit-card">
              <div class="visit-head">
                <div>
                  <div class="visit-title">${escapeHtml(visit.reason)}</div>
                  <div class="sub">${escapeHtml(visit.vetName)} · ${escapeHtml(visit.clinic)}</div>
                </div>
                <div class="visit-meta">
                  <span class="mono">${escapeHtml(visit.date)}</span>
                  ${visit.cost ? `<span class="cost mono">${escapeHtml(visit.cost)}</span>` : ''}
                </div>
              </div>
              <div class="visit-body">
                <div><strong>Diagnosis:</strong> ${escapeHtml(visit.diagnosis || 'Routine exam')}</div>
                <div><strong>Treatment:</strong> ${escapeHtml(visit.treatment || 'None recorded')}</div>
                ${visit.notes ? `<div class="sub" style="margin-top:4px;">Notes: ${escapeHtml(visit.notes)}</div>` : ''}
                ${visit.documents && visit.documents.length > 0 ? `<div class="sub" style="margin-top:4px;">Attached Docs: ${visit.documents.map(escapeHtml).join(', ')}</div>` : ''}
              </div>
            </div>
          `
          )
          .join('')
      : `<div class="empty-box">No veterinary clinic visits logged yet.</div>`;

  const weightRowsHtml =
    sortedWeights.length > 0
      ? sortedWeights
          .slice(0, 12)
          .map(
            (w) => `
            <tr>
              <td class="mono">${escapeHtml(w.date)}</td>
              <td class="mono"><strong>${escapeHtml(w.weightKg)} kg</strong></td>
            </tr>
          `
          )
          .join('')
      : `<tr><td colspan="2" class="empty">Current recorded weight: ${escapeHtml(pet.weight)} kg</td></tr>`;

  const milestoneRowsHtml =
    milestones.length > 0
      ? milestones
          .map(
            (ms) => `
            <tr>
              <td class="mono">${escapeHtml(ms.date)}</td>
              <td><strong>${escapeHtml(ms.title)}</strong><div class="sub">${escapeHtml(ms.desc)}</div></td>
              <td>${escapeHtml(ms.status)}</td>
            </tr>
          `
          )
          .join('')
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(pet.name)} - Vaccine Passport &amp; Medical History Report</title>
  <style>
    @page { size: letter; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      background: #f8fafc;
      margin: 0;
      padding: 24px;
      line-height: 1.45;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 28px 32px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 16px;
      margin-bottom: 18px;
      gap: 16px;
    }
    .brand {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #047857;
      margin-bottom: 4px;
    }
    h1 {
      margin: 0;
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #0f172a;
    }
    .doc-meta {
      text-align: right;
      font-size: 11px;
      color: #475569;
    }
    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-variant-numeric: tabular-nums;
    }
    .profile-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px 16px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 14px 16px;
      margin-bottom: 20px;
    }
    .field-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #64748b;
      margin-bottom: 2px;
    }
    .field-value {
      font-size: 13px;
      font-weight: 600;
      color: #0f172a;
      word-break: break-word;
    }
    .section {
      margin-top: 20px;
      break-inside: avoid;
    }
    .section-title {
      font-size: 14px;
      font-weight: 800;
      color: #0f172a;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 6px;
      margin-bottom: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .section-summary {
      font-size: 11px;
      font-weight: 600;
      color: #475569;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    thead { display: table-header-group; }
    th {
      text-align: left;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #475569;
      background: #f1f5f9;
      padding: 8px 10px;
      border-bottom: 1px solid #cbd5e1;
    }
    td {
      padding: 9px 10px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: top;
    }
    .note-row td {
      background: #fafafa;
      font-size: 11px;
      color: #475569;
      padding-top: 5px;
      padding-bottom: 7px;
    }
    .sub {
      font-size: 11px;
      color: #64748b;
      margin-top: 2px;
    }
    .badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 4px;
      font-size: 10px;
      font-weight: 700;
      border: 1px solid transparent;
    }
    .badge-ok { background: #ecfdf5; color: #065f46; border-color: #a7f3d0; }
    .badge-warn { background: #fffbeb; color: #92400e; border-color: #fde68a; }
    .badge-muted { background: #f1f5f9; color: #334155; border-color: #cbd5e1; }
    .visit-card {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 10px;
      break-inside: avoid;
    }
    .visit-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 8px;
      margin-bottom: 8px;
    }
    .visit-title { font-size: 13px; font-weight: 700; color: #0f172a; }
    .visit-meta { text-align: right; font-size: 11px; color: #475569; white-space: nowrap; }
    .visit-meta .cost { display: block; font-weight: 700; color: #0f172a; margin-top: 2px; }
    .visit-body { font-size: 12px; color: #334155; }
    .two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }
    .alert-box {
      border: 1px solid #fecaca;
      background: #fef2f2;
      color: #7f1d1d;
      border-radius: 8px;
      padding: 10px 14px;
      font-size: 12px;
    }
    .ok-box {
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      color: #334155;
      border-radius: 8px;
      padding: 10px 14px;
      font-size: 12px;
    }
    .empty, .empty-box {
      text-align: center;
      color: #64748b;
      font-style: italic;
      padding: 14px;
      font-size: 12px;
    }
    .footer {
      margin-top: 26px;
      padding-top: 14px;
      border-top: 1px solid #cbd5e1;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 20px;
      font-size: 10px;
      color: #64748b;
      break-inside: avoid;
    }
    .sig-line {
      min-width: 220px;
      border-top: 1px solid #94a3b8;
      padding-top: 4px;
      text-align: center;
      font-size: 10px;
      color: #475569;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .sheet { border: none; border-radius: 0; padding: 0; max-width: none; }
    }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="header">
      <div>
        <div class="brand">PAWdiCURE · Official Companion Clinical Summary</div>
        <h1>Vaccine Passport &amp; Medical History Report</h1>
        <div class="sub">Prepared for ${escapeHtml(pet.name)} (${escapeHtml(pet.species)} · ${escapeHtml(pet.breed)})</div>
      </div>
      <div class="doc-meta">
        <div><strong>Document ID:</strong> <span class="mono">${escapeHtml(docId)}</span></div>
        <div><strong>Generated:</strong> ${escapeHtml(formattedTimestamp)}</div>
        <div><strong>Primary Clinic:</strong> ${escapeHtml(pet.vetClinic || 'Not specified')}</div>
      </div>
    </header>

    <section class="profile-grid">
      <div>
        <div class="field-label">Companion Name</div>
        <div class="field-value">${escapeHtml(pet.name)}</div>
      </div>
      <div>
        <div class="field-label">Species &amp; Breed</div>
        <div class="field-value">${escapeHtml(pet.species)} · ${escapeHtml(pet.breed)}</div>
      </div>
      <div>
        <div class="field-label">Age / Gender</div>
        <div class="field-value">${escapeHtml(pet.age)} · ${escapeHtml(pet.gender)}${pet.dateOfBirth ? ` (DOB: ${escapeHtml(pet.dateOfBirth)})` : ''}</div>
      </div>
      <div>
        <div class="field-label">ISO Microchip ID</div>
        <div class="field-value mono">${escapeHtml(pet.microchipId || 'Not registered')}</div>
      </div>
      <div>
        <div class="field-label">Current Weight</div>
        <div class="field-value mono">${escapeHtml(pet.weight)} kg</div>
      </div>
      <div>
        <div class="field-label">Blood Type / Resting BPM</div>
        <div class="field-value mono">${escapeHtml(pet.bloodType || 'Not recorded')} · ${escapeHtml(pet.restingBpm || '—')} bpm</div>
      </div>
      <div>
        <div class="field-label">Owner / Caregiver</div>
        <div class="field-value">${escapeHtml(ownerName)}</div>
      </div>
      <div>
        <div class="field-label">Emergency Contact</div>
        <div class="field-value mono">${escapeHtml(ownerContact)}</div>
      </div>
    </section>

    ${
      sections.allergiesAndVitals
        ? `
    <section class="section">
      <div class="section-title">
        <span>Allergies, Sensitivities &amp; Clinical Conditions</span>
        <span class="section-summary">Health Status: ${escapeHtml(pet.healthStatus || 'Active')}</span>
      </div>
      <div class="two-col">
        <div class="${pet.allergies && pet.allergies.length > 0 ? 'alert-box' : 'ok-box'}">
          <strong>Known Allergies:</strong>
          ${pet.allergies && pet.allergies.length > 0 ? pet.allergies.map(escapeHtml).join(', ') : 'No known drug or food allergies recorded.'}
        </div>
        <div class="ok-box">
          <strong>Medical Conditions:</strong>
          ${pet.medicalConditions && pet.medicalConditions.length > 0 ? pet.medicalConditions.map(escapeHtml).join(', ') : 'No chronic medical conditions recorded.'}
        </div>
      </div>
    </section>`
        : ''
    }

    ${
      sections.vaccines
        ? `
    <section class="section">
      <div class="section-title">
        <span>Immunization &amp; Vaccine Passport</span>
        <span class="section-summary mono">${completedVaccineCount} Completed · ${dueVaccineCount} Due / Predicted</span>
      </div>
      <table>
        <thead>
          <tr>
            <th>Vaccine</th>
            <th>Status</th>
            <th>Administered</th>
            <th>Valid Until / Due</th>
            <th>Clinic &amp; Lot / Tag</th>
          </tr>
        </thead>
        <tbody>${vaccineRowsHtml}</tbody>
      </table>
    </section>`
        : ''
    }

    ${
      sections.medications
        ? `
    <section class="section">
      <div class="section-title">
        <span>Active Medications &amp; Preventive Supplements</span>
        <span class="section-summary mono">${medications.length} Record(s)</span>
      </div>
      <table>
        <thead>
          <tr>
            <th>Medication / Supplement</th>
            <th>Dosage</th>
            <th>Schedule</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>${medRowsHtml}</tbody>
      </table>
    </section>`
        : ''
    }

    ${
      sections.vetVisits
        ? `
    <section class="section">
      <div class="section-title">
        <span>Veterinary Visits &amp; Treatment History</span>
        <span class="section-summary mono">${sortedVisits.length} Visit(s)</span>
      </div>
      ${visitCardsHtml}
    </section>`
        : ''
    }

    ${
      sections.weightAndMilestones && (sortedWeights.length > 0 || milestones.length > 0)
        ? `
    <section class="section">
      <div class="section-title">
        <span>Weight Log &amp; Clinical Milestones</span>
      </div>
      <div class="two-col">
        <table>
          <thead><tr><th>Date</th><th>Weight</th></tr></thead>
          <tbody>${weightRowsHtml}</tbody>
        </table>
        ${
          milestoneRowsHtml
            ? `<table><thead><tr><th>Date</th><th>Milestone</th><th>Status</th></tr></thead><tbody>${milestoneRowsHtml}</tbody></table>`
            : `<div class="ok-box">No additional clinical milestones recorded.</div>`
        }
      </div>
    </section>`
        : ''
    }

    <footer class="footer">
      <div>
        This formatted clinical summary was compiled from the companion's PAWdiCURE health records.
        Verify physical clinic stamps and batch stickers when required for international travel or boarding.
      </div>
      <div class="sig-line">Attending Veterinarian / Clinic Verification</div>
    </footer>
  </main>
</body>
</html>`;
}

export function downloadPrintableMedicalReportHtml(payload: MedicalReportPayload): string {
  const html = buildPrintableMedicalReportHtml(payload);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safePetName = (payload.pet.name || 'pet')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'pet';
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `${safePetName}-vaccine-passport-medical-report-${dateStamp}.html`;

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
