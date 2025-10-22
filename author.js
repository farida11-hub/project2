import { saveCapsule, loadCapsule } from './storage.js';
let quiz = [];
let flashcards = [];

let books = [];
let videos = [];
let editingId = null;
let currentCapsule = { books: [], videos: [] };


// Render Books
function renderBooks() {
  const container = document.querySelector('#booksContainer');
  container.innerHTML = '';
  (currentCapsule.books || []).forEach((b, i) => {
    const div = document.createElement('div');
    div.className = 'd-flex justify-content-between align-items-center mb-1';
    div.innerHTML = `
      <span>${b.title}</span>
      <button class="btn btn-sm btn-warning">Remove</button>
    `;
    div.querySelector('button').onclick = () => {
      currentCapsule.books.splice(i, 1);
      renderBooks();
    };
    container.appendChild(div);
  });
}

// Render Videos
function renderVideos() {
  const container = document.querySelector('#videosContainer');
  container.innerHTML = '';
  (currentCapsule.videos || []).forEach((v, i) => {
    const div = document.createElement('div');
    div.className = 'd-flex justify-content-between align-items-center mb-1';
    div.innerHTML = `
      <span>${v.url}</span>
      <button class="btn btn-sm btn-warning">Remove</button>
    `;
    div.querySelector('button').onclick = () => {
      currentCapsule.videos.splice(i, 1);
      renderVideos();
    };
    container.appendChild(div);
  });
}

// Render Flashcards
function renderFlashcards(container, addBtn) {
  container.querySelectorAll('.flashcard-row').forEach(e => e.remove());
  flashcards.forEach((f, i) => {
    const div = document.createElement('div');
    div.className = 'd-flex gap-2 mb-2 flashcard-row';

    const front = document.createElement('input');
    front.type = 'text';
    front.placeholder = 'Front';
    front.value = f.front;
    front.className = 'form-control';
    front.oninput = e => f.front = e.target.value;

    const back = document.createElement('input');
    back.type = 'text';
    back.placeholder = 'Back';
    back.value = f.back;
    back.className = 'form-control';
    back.oninput = e => f.back = e.target.value;

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-warning btn-sm';
    del.textContent = 'Remove';
    del.onclick = () => {
      flashcards.splice(i, 1);
      renderFlashcards(container, addBtn);
    };

    div.append(front, back, del);
    container.appendChild(div);
  });
}


// Render Quiz 
function renderQuiz(container, addBtn) {
  container.querySelectorAll('.quiz-row').forEach(e => e.remove());
  quiz.forEach((q, i) => {
    const div = document.createElement('div');
    div.className = 'border p-2 mb-2 quiz-row';

    const qInput = document.createElement('input');
    qInput.type = 'text';
    qInput.placeholder = 'Question';
    qInput.value = q.question || '';
    qInput.className = 'form-control mb-1';
    qInput.oninput = e => q.question = e.target.value;
    div.appendChild(qInput);

    q.choices = q.choices || ['', '', '', ''];
    for (let j = 0; j < 4; j++) {
      const c = document.createElement('input');
      c.type = 'text';
      c.placeholder = `Choice ${j + 1}`;
      c.value = q.choices[j] || '';
      c.className = 'form-control mb-1';
      c.oninput = e => q.choices[j] = e.target.value;
      div.appendChild(c);
    }

    const correct = document.createElement('select');
    correct.className = 'form-select mb-1';
    for (let j = 0; j < 4; j++) {
      const opt = document.createElement('option');
      opt.value = j;
      opt.textContent = `Correct: Choice ${j + 1}`;
      if (j === q.correctIndex) opt.selected = true;
      correct.appendChild(opt);
    }
    correct.onchange = e => q.correctIndex = parseInt(e.target.value);
    div.appendChild(correct);

    const expl = document.createElement('input');
    expl.type = 'text';
    expl.placeholder = 'Explanation';
    expl.value = q.explanation || '';
    expl.className = 'form-control mb-1';
    expl.oninput = e => q.explanation = e.target.value;
    div.appendChild(expl);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-warning btn-sm';
    del.textContent = 'Remove';
    del.onclick = () => {
      quiz.splice(i, 1);
      renderQuiz(container, addBtn);
    };
    div.appendChild(del);

    container.appendChild(div);
  });
}


// Load Capsule
export function loadForEdit(id) {
  const titleInput = document.querySelector('#title');
  const subjectInput = document.querySelector('#subject');
  const levelInput = document.querySelector('#level');
  const descriptionInput = document.querySelector('#description');
  const notesInput = document.querySelector('#notes');
  const flashcardsContainer = document.querySelector('#flashcards');
  const quizContainer = document.querySelector('#quiz');
  const addFlashcardBtn = document.querySelector('#addFlashcard');
  const addQuizBtn = document.querySelector('#addQuestion');

  if (!id) {
    editingId = null;
    titleInput.value = '';
    subjectInput.value = '';
    levelInput.value = 'Beginner';
    descriptionInput.value = '';
    notesInput.value = '';
    flashcards = [];
    quiz = [];
    currentCapsule = { books: [], videos: [] };
    renderFlashcards(flashcardsContainer, addFlashcardBtn);
    renderQuiz(quizContainer, addQuizBtn);
    renderBooks();
    renderVideos();
    return;
  }

  const c = loadCapsule(id);
  if (!c) return;
  editingId = c.id;
  titleInput.value = c.title;
  subjectInput.value = c.subject;
  levelInput.value = c.level;
  descriptionInput.value = c.description;
  notesInput.value = (c.notes || []).join('\n');
  flashcards = c.flashcards || [];
  quiz = c.quiz || [];
  currentCapsule = { books: c.books || [], videos: c.videos || [] };
  renderFlashcards(flashcardsContainer, addFlashcardBtn);
  renderQuiz(quizContainer, addQuizBtn);
  renderBooks();
  renderVideos();
}
// DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  const titleInput = document.querySelector('#title');
  const subjectInput = document.querySelector('#subject');
  const levelInput = document.querySelector('#level');
  const descriptionInput = document.querySelector('#description');
  const notesInput = document.querySelector('#notes');
  const flashcardsContainer = document.querySelector('#flashcards');
  const quizContainer = document.querySelector('#quiz');
  const addFlashcardBtn = document.querySelector('#addFlashcard');
  const addQuizBtn = document.querySelector('#addQuestion');
  const form = document.querySelector('#authorForm');

  const bookFileInput = document.querySelector('#bookFile');
  const addBookBtn = document.querySelector('#addBook');
  const videoLinkInput = document.querySelector('#videoLink');
  const addVideoBtn = document.querySelector('#addVideo');

  

  // Add new quiz question
  addQuizBtn.onclick = () => {
    quiz.push({ question: '', choices: ['', '', '', ''], correctIndex: 0, explanation: '' });
    renderQuiz(quizContainer, addQuizBtn);
  };
// Add new flashcard
  addFlashcardBtn.onclick = () => {
    flashcards.push({ front: '', back: '' });
    renderFlashcards(flashcardsContainer, addFlashcardBtn);
  };
  
  // Add video
  addVideoBtn.onclick = () => {
    const link = videoLinkInput.value.trim();
    if (!link) return alert('Please enter a YouTube link.');
    currentCapsule.videos.push({ title: 'Video', description: '', url: link });
    renderVideos();
    videoLinkInput.value = '';
  };

// Add new book
const bookUpload = document.getElementById('bookUpload');
const fileNameSpan = document.getElementById('fileName');

bookUpload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if(file) {
    fileNameSpan.textContent = file.name;
    fileNameSpan.style.display = 'inline';
  } else {
    fileNameSpan.style.display = 'none';
  }
});



  // Save capsule
  form.onsubmit = e => {
    e.preventDefault();
    if (!titleInput.value.trim()) return alert('Title is required');

    const c = {
      id: editingId || crypto.randomUUID(),
      title: titleInput.value,
      subject: subjectInput.value,
      level: levelInput.value,
      description: descriptionInput.value,
      notes: notesInput.value.split('\n').filter(n => n.trim()),
      flashcards,
      quiz,
      books: currentCapsule.books,
      videos: currentCapsule.videos
    };

    saveCapsule(c);
    editingId = c.id;
    alert('Capsule saved!');
  };
});
