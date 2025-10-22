import { getCapsulesIndex, loadCapsule, deleteCapsule, exportCapsule } from './storage.js';
const $ = s => document.querySelector(s);
const capsuleListEl = $('#capsuleList');

export function renderLibrary() {
  const index = getCapsulesIndex();
  capsuleListEl.innerHTML = '';

  if (!index.length) {
    capsuleListEl.innerHTML = `
      <div class="col-12 text-center text-muted py-5">
        <h5 class="fw-light"> No capsules yet</h5>
        <p class="small"> Click <span class="text-success fw-bold"> Add New Capsule</span> to create your first one.</p>
      </div>
    `;
    return;
  }

  index.forEach(item => {
    const capsule = loadCapsule(item.id);
    const col = document.createElement('div');
    col.className = 'col-sm-6 col-md-4 col-lg-3 mb-4';

    col.innerHTML = `
      <div class="card shadow-sm h-100 rounded-4 hover-card" style="background-color: #0C3B2E;; color: #FFBA00;">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title fw-bold mb-1">${item.title}</h5>
          <p class="card-subtitle small mb-2">${item.subject || 'General'} | ${item.level}</p>
          <p class="small mb-3">${capsule.description ? capsule.description.slice(0, 60) + '…' : 'No description available.'}</p>
          <small class="mt-auto mb-3">🕒 Updated: ${new Date(item.updatedAt).toLocaleString()}</small>

          <div class="d-flex flex-wrap gap-2 mt-auto">
            <button class="btn btn-success btn-sm flex-fill learn-btn" data-id="${item.id}">🎓 Learn</button>
            <button class="btn btn-primary btn-sm flex-fill edit-btn" data-id="${item.id}"> Edit</button>
            <button class="btn btn-outline-info btn-sm flex-fill export-btn" data-id="${item.id}"> Export</button>
            <button class="btn btn-outline-danger btn-sm flex-fill delete-btn" data-id="${item.id}">🗑 Delete</button>
          </div>
        </div>
      </div>
    `;

    capsuleListEl.appendChild(col);
  });
}

export function initLibraryEvents(onLearn, onEdit) {
  capsuleListEl.addEventListener('click', e => {
    const btn = e.target;
    const id = btn.dataset.id;
    if (!id) return;

    if (btn.classList.contains('learn-btn')) onLearn(id);
    if (btn.classList.contains('edit-btn')) onEdit(id);
    if (btn.classList.contains('export-btn')) exportCapsule(loadCapsule(id));

    if (btn.classList.contains('delete-btn')) {
      if (confirm('Delete this capsule?')) {
        deleteCapsule(id);
        renderLibrary();
      }
    }
  });
}
