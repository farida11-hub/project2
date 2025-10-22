import { renderLibrary, initLibraryEvents } from './library.js';
import { loadForEdit } from './author.js';
import { loadCapsuleForLearn } from './learn.js';
import { importCapsule } from './storage.js';

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

const views = {
  library: $('#view-library'),
  author: $('#view-author'),
  learn: $('#view-learn')
};

let activeView = 'library';

function showView(view) {
  if (!views[view]) return;
  Object.values(views).forEach(v => v.classList.add('d-none'));
  views[view].classList.remove('d-none');
  activeView = view;
  $$('a.nav-link').forEach(link => link.classList.toggle('active', link.dataset.view === view));
}

// **Navbar
$$('.nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    showView(link.dataset.view);
  });
});

//** */ Library
function handleLearn(id) {
  const capsule = JSON.parse(localStorage.getItem(`pc_capsule_${id}`));
  if (!capsule) return;
  loadCapsuleForLearn(capsule);
  showView('learn');
}

function handleEdit(id) {
  loadForEdit(id);
  showView('author');
}

initLibraryEvents(handleLearn, handleEdit);
renderLibrary();

// ** New Capsule
$('#newCapsule').addEventListener('click', () => {
  loadForEdit(null);
  showView('author');
});

//** */ Import JSON
const importBtn = $('#import-json');
const importInput = $('#importJSON');

importBtn.addEventListener('click', () => importInput.click());

importInput.addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    await importCapsule(file);
    renderLibrary();
    alert('Capsule imported successfully!');
  } catch (err) {
    console.error(err);
    alert('Import failed: ' + err.message);
  }
  e.target.value = '';
});

// * keyboard shortcuts
document.addEventListener('keydown', e => {
  if (activeView === 'learn') {
    if (e.code === 'Space') {
      e.preventDefault();
      $('.flashcard')?.classList.toggle('flipped');
    }
    const tabOrder = ['notes','flashcards','quiz'];
    let idx = tabOrder.indexOf($('.nav-link.active[data-tab]')?.dataset.tab || 'notes');
    if (e.key === '[') idx = (idx - 1 + 3) % 3;
    if (e.key === ']') idx = (idx + 1) % 3;
    if (e.key === '[' || e.key === ']') {
      $$('[data-tab]').forEach(t => t.classList.remove('active'));
      $(`[data-tab="${tabOrder[idx]}"]`)?.classList.add('active');
      $('#notesTab').classList.toggle('d-none', tabOrder[idx]!=='notes');
      $('#flashcardsTab').classList.toggle('d-none', tabOrder[idx]!=='flashcards');
      $('#quizTab').classList.toggle('d-none', tabOrder[idx]!=='quiz');
    }
  }
});

const backBtn = $('#backToLibrary');
backBtn.addEventListener('click', () => {
  showView('library');
});


// Default
showView('library');
