// ============================================================
// script.js - L 7: JavaScript for the Browser
// Adds interactivity to the Lab 6 portfolio:
//   1) Theme toggle      2) Live character counter
//   3) Project/hobby filter    4) Debugging checkpoints
//
// Loaded with <script src="script.js" defer></script>, so this
// file always runs *after* the HTML has been fully parsed —
// no need to wrap anything in a DOMContentLoaded listener.
// ============================================================

// --- Part 2: select the elements we'll need ---------------------------
const themeBtn      = document.querySelector('#theme-toggle');
const themeLabel    = document.querySelector('#theme-toggle-label');
const msgInput      = document.querySelector('#message');
const counter       = document.querySelector('#char-counter');
const filterBtns    = document.querySelectorAll('.filter-btn');
const projectCards  = document.querySelectorAll('.project-card');

// const for elements that never change once selected.
// let for isDark — it WILL be reassigned every time the button is clicked.
let isDark = false;

// --- Part 3a: Theme toggle ---------------------------------------------
// A small function that flips the theme state and updates the DOM.
function toggleTheme() {
  isDark = !isDark;
  document.body.classList.toggle('dark-mode', isDark);
  themeLabel.textContent = isDark ? 'Light Mode' : 'Dark Mode';
}

themeBtn.addEventListener('click', () => {
  toggleTheme();
  console.log('Theme toggled:', isDark); // debug checkpoint
});

// --- Part 3b: Live character counter -----------------------------------
// Fires on every keystroke in the message textarea (the 'input' event).
msgInput.addEventListener('input', () => {
  const len = msgInput.value.length;
  counter.textContent = `${len}/1000`;
  console.log('Char count:', len); // debug checkpoint
});

// --- Part 3c: Project / hobby filter ------------------------------------
// Each filter button carries data-category; each hobby card carries a
// matching data-category. Clicking a button shows only matching cards.
filterBtns.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    // Part 4: deliberate breakpoint — pauses execution here while
    // DevTools is open. Inspect e.target and category in the Scope panel,
    // then step over to watch the filtering happen line by line.
    //
    // NOTE FOR SUBMISSION: the lab's grading rubric awards points for
    // having a debugger; statement, but the "before you submit" checklist
    // asks for none left active. Demonstrate it while DevTools is open
    // during testing, then comment out the line below before your final
    // submission and mention in your notes where/why you used it.
    //debugger;

    const category = e.target.dataset.category;
    console.log('Filtering by:', category); // debug checkpoint

    // Highlight whichever button is currently active
    filterBtns.forEach((b) => b.classList.remove('active'));
    e.target.classList.add('active');

    // Show/hide project cards depending on the chosen category
    projectCards.forEach((card) => {
      const show = category === 'all' || card.dataset.category === category;
      card.classList.toggle('d-none', !show);
    });
  });
});

// console.table() checkpoint — the fastest way to inspect an array of
// objects while debugging (per the lab's DevTools checklist).
console.table(
  Array.from(projectCards).map((card) => ({
    title: card.querySelector('.card-title')?.textContent.trim(),
    category: card.dataset.category,
  }))
);

// --- Bonus: Active nav highlight -----------------------------------------
// Not shown in the lecture's code samples, but listed in the lab's
// "Before You Submit — Interactivity & UX" checklist: "Active nav link
// updates correctly without a page reload." Uses IntersectionObserver to
// toggle an 'active' class on the nav-link matching whichever section is
// currently in view — no scroll-event math needed.
const navLinks = document.querySelectorAll('#main-nav .nav-link[href^="#"]');
const sections = Array.from(navLinks)
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && sections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
          console.log('Active section:', id); // debug checkpoint
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' } // triggers around the vertical middle of the viewport
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

// --- Startup checkpoint --------------------------------------------------
console.log('script.js loaded — theme toggle, character counter, project filter, and nav highlight are wired up.');

// ============================================================
// L8: JavaScript in the Browser — Continued
// Data-driven "My Projects" section: createElement/insertAdjacentHTML,
// setInterval, JSON.stringify/parse + localStorage.
// This is a separate section from the static Hobbies grid above —
// it does not touch projectCards/filterBtns, which stay Lecture 7's.
// ============================================================

const PROJECTS_KEY = 'portfolio-projects';

const defaultMyProjects = [
  { id: 1, title: 'Portfolio Site', description: 'This site — built with Bootstrap 5 and vanilla JS', category: 'web' },
  { id: 2, title: 'Weather App', description: 'Fetches a live forecast from a public API', category: 'app' },
  { id: 3, title: 'Logo Concepts', description: 'A set of logo explorations for a branding assignment', category: 'design' },
];

// --- Load/save helpers -------------------------------------------------
function loadMyProjects() {
  try {
    const saved = localStorage.getItem(PROJECTS_KEY);
    return saved ? JSON.parse(saved) : defaultMyProjects;
  } catch (err) {
    // JSON.parse throws on corrupted data — never let that crash the page
    console.warn('Could not parse saved projects, falling back to defaults:', err);
    return defaultMyProjects;
  }
}

function saveMyProjects(list) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(list));
}

let myProjects = loadMyProjects();
let activeProjectFilter = 'all';

// Escape text before it goes into insertAdjacentHTML — never trust raw input
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// --- Element references --------------------------------------------------
const projectGrid       = document.querySelector('#project-grid');
const projectEmpty      = document.querySelector('#project-empty');
const projectFilterBar  = document.querySelector('#project-filter-bar');
const addProjectForm    = document.querySelector('#add-project-form');
const projectTitleInput = document.querySelector('#project-title');
const projectDescInput  = document.querySelector('#project-desc');
const projectDescCount  = document.querySelector('#project-desc-counter');
const projectCatInput   = document.querySelector('#project-category');

// --- Render the filter bar from whatever categories currently exist -----
function renderProjectFilterBar() {
  const categories = ['all', ...new Set(myProjects.map((p) => p.category))];
  projectFilterBar.innerHTML = ''; // rebuilt from data every time

  categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm btn-outline-primary filter-btn' + (cat === activeProjectFilter ? ' active' : '');
    btn.dataset.category = cat;
    btn.textContent = cat === 'all' ? 'All' : cat;
    btn.addEventListener('click', () => {
      activeProjectFilter = cat;
      renderProjectFilterBar();
      renderMyProjects();
      console.log('Filtering projects by:', cat); // debug checkpoint
    });
    projectFilterBar.append(btn);
  });
}

// --- Render the project grid from the data array ------------------------
function renderMyProjects() {
  projectGrid.innerHTML = ''; // clear before re-render, page always matches data

  const visible = activeProjectFilter === 'all'
    ? myProjects
    : myProjects.filter((p) => p.category === activeProjectFilter);

  projectEmpty.hidden = visible.length > 0;

  visible.forEach((p) => {
    const col = document.createElement('div');
    col.className = 'col';
    col.insertAdjacentHTML('beforeend', `
      <div class="card h-100">
        <div class="card-body d-flex flex-column">
          <span class="badge bg-primary-subtle text-primary-emphasis align-self-start mb-2">${escapeHTML(p.category)}</span>
          <h5 class="card-title">${escapeHTML(p.title)}</h5>
          <p class="card-text flex-grow-1">${escapeHTML(p.description)}</p>
        </div>
      </div>
    `);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn-sm btn-outline-danger m-3 mt-0';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => {
      myProjects = myProjects.filter((item) => item.id !== p.id);
      saveMyProjects(myProjects);
      renderProjectFilterBar();
      renderMyProjects();
      console.log('Removed project', p.id); // debug checkpoint
    });

    col.querySelector('.card-body').append(removeBtn);
    projectGrid.append(col);
  });

  console.log('Rendered', visible.length, 'project(s)'); // debug checkpoint
}

// --- Live character counter for the project description field ----------
projectDescInput.addEventListener('input', () => {
  projectDescCount.textContent = `${projectDescInput.value.length}/140`;
});

// --- Add-project form: push a new object, save, re-render ---------------
addProjectForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const newProject = {
    id: Date.now(),
    title: projectTitleInput.value.trim(),
    description: projectDescInput.value.trim(),
    category: projectCatInput.value.trim().toLowerCase() || 'misc',
  };

  myProjects.push(newProject);
  saveMyProjects(myProjects);
  renderProjectFilterBar();
  renderMyProjects();
  addProjectForm.reset();
  projectDescCount.textContent = '0/140';

  console.log('Added project:', newProject); // debug checkpoint
});

// --- Live "last updated" clock — a single interval ------------------------
const lastUpdatedEl = document.querySelector('#last-updated');
const clockId = setInterval(() => {
  lastUpdatedEl.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
}, 1000);
window.addEventListener('beforeunload', () => clearInterval(clockId));

// --- Initial render --------------------------------------------------------
renderProjectFilterBar();
renderMyProjects();
