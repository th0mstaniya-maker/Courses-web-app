const COURSES_URL = './courses.json';

let courses = [];
let filtered = [];
let state = { page: 1, perPage: 4, sort: 'default', search: '', category: 'all' };

const coursesList = document.getElementById('coursesList');
const pagination = document.getElementById('pagination');
const perPageSelect = document.getElementById('perPage');
const sortSelect = document.getElementById('sortSelect');
const searchInput = document.getElementById('search');
const categoryFilter = document.getElementById('categoryFilter');
const courseSelect = document.getElementById('courseSelect');
const yearSpan = document.getElementById('year');

const signupForm = document.getElementById('signupForm');
const signupMessage = document.getElementById('signupMessage');

function parsePrice(priceStr){
  return Number(priceStr.replace(/[^0-9.]/g, ''));
}

async function loadCourses(){
  try{
    const res = await fetch(COURSES_URL);
    courses = await res.json();
    initFilters();
    applyAll();
  } catch(e){
    coursesList.innerHTML = `<p>Error loading courses.json</p>`;
  }
}

function initFilters(){
  const categories = [...new Set(courses.map(c=>c.category))];
  categories.forEach(cat=>{
    let op=document.createElement('option');
    op.value=cat; op.textContent=cat;
    categoryFilter.appendChild(op);
  });

  courses.forEach(c=>{
    let op=document.createElement('option');
    op.value=c.courseId;
    op.textContent=`${c.title} — ${c.instructor}`;
    courseSelect.appendChild(op);
  });
}

function applyAll(){
  filtered = courses.filter(c=>{
    const q=state.search.toLowerCase();
    return (!q || (c.title+c.instructor).toLowerCase().includes(q)) &&
           (state.category==="all" || c.category===state.category);
  });

  switch(state.sort){
    case "rating-desc": filtered.sort((a,b)=>b.rating-a.rating); break;
    case "rating-asc": filtered.sort((a,b)=>a.rating-b.rating); break;
    case "price-asc": filtered.sort((a,b)=>parsePrice(a.price)-parsePrice(b.price)); break;
    case "price-desc": filtered.sort((a,b)=>parsePrice(b.price)-parsePrice(a.price)); break;
    case "enrolled-desc": filtered.sort((a,b)=>b.enrolled-a.enrolled); break;
  }
  state.page=1;
  render();
}

function render(){
  const start = (state.page-1)*state.perPage;
  const items = filtered.slice(start,start+state.perPage);

  coursesList.innerHTML = items.map(c=>`
    <article class="course-card">
      <h3>${c.title}</h3>
      <div class="meta">${c.instructor} • ${c.duration} • <span class="badge">${c.category}</span></div>
      <p class="meta">Rating: ${c.rating} • Price: ${c.price} • Enrolled: ${c.enrolled}</p>
    </article>
  `).join('');

  renderPagination();
}

function renderPagination(){
  const pages = Math.ceil(filtered.length/state.perPage);
  let html = '';
  for(let i=1;i<=pages;i++){
    html += `<button onclick="setPage(${i})" ${i===state.page?'style="font-weight:bold"':''}>${i}</button>`;
  }
  pagination.innerHTML = html;
}

function setPage(p){
  state.page=p; render();
}

searchInput.oninput = e => { state.search=e.target.value; applyAll(); }
categoryFilter.onchange = e => { state.category=e.target.value; applyAll(); }
sortSelect.onchange = e => { state.sort=e.target.value; applyAll(); }
perPageSelect.onchange = e => { state.perPage=+e.target.value; render(); }

signupForm.onsubmit = e =>{
  e.preventDefault();

  let name = document.getElementById("name").value.trim();
  let email = document.getElementById("email").value.trim();
  let pass = document.getElementById("password").value;
  let conf = document.getElementById("confirm").value;
  let selectedCourse = courseSelect.value;

  if(name.length<3) return alert("Name too short");
  if(!email.includes("@")) return alert("Invalid email");
  if(pass.length<6) return alert("Password too short");
  if(pass!==conf) return alert("Passwords do not match");
  if(!selectedCourse) return alert("Select a course");

  signupMessage.textContent="Successfully Registered!";
  signupForm.reset();
}

yearSpan.textContent = new Date().getFullYear();
loadCourses();
