// ===== QUIZ.JS =====

// Ambil elemen DOM
const qImg = document.getElementById('question-img');
const qText = document.getElementById('question-text');
const qChoices = document.getElementById('choices');
const qProgress = document.getElementById('progress');
const qTimer = document.getElementById('timer'); // hanya ada di profesional.html, bisa null
const backBtn = document.getElementById('backBtn'); // tombol kembali (pastikan ada di HTML)

// Variabel kuis
let questions = [], current = 0, score = 0, timer = null, timeLeft = 10;

// Deteksi halaman untuk menentukan mode
const page = window.location.pathname.split('/').pop().toLowerCase();

// Pastikan variabel soal ada (supaya tidak error kalau questions.js belum termuat)
if (typeof questionsAmatir === 'undefined') window.questionsAmatir = [];
if (typeof questionsProfesional === 'undefined') window.questionsProfesional = [];

if (page === 'amatir.html') {
  questions = shuffle([...questionsAmatir]).slice(0, 15); // 15 soal Amatir
} else if (page === 'profesional.html') {
  questions = shuffle([...questionsProfesional]).slice(0, 20); // 20 soal Profesional
} else {
  questions = []; // quiz.html atau lainnya
}

// Fungsi shuffle array
function shuffle(arr) {
  return arr.slice().sort(() => Math.random() - 0.5);
}

// Starfield animation menggunakan canvas yang sudah ada di HTML dengan id="starfield"
function startStarfieldAnimation(starCount = 200) {
  const canvas = document.getElementById('starfield');
  if (!canvas) {
    console.warn('Canvas #starfield tidak ditemukan!');
    return;
  }

  const ctx = canvas.getContext('2d');

  // Pastikan canvas memenuhi layar dan posisinya fixed di belakang
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.zIndex = '-1';
  canvas.style.pointerEvents = 'none';

  // Sesuaikan ukuran internal canvas
  let width = window.innerWidth;
  let height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;

  window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  });

  // Inisialisasi bintang
  let stars = [];
  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.5 + 0.5,
      speed: Math.random() * 0.05 + 0.01,
      opacity: Math.random()
    });
  }

  // Animasi loop
  function animate() {
    ctx.clearRect(0, 0, width, height);
    stars.forEach(star => {
      star.x -= star.speed;
      if (star.x < 0) star.x = width;

      star.opacity += (Math.random() - 0.5) * 0.05;
      star.opacity = Math.min(1, Math.max(0.2, star.opacity));

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${star.opacity})`;
      ctx.fill();
    });
    requestAnimationFrame(animate);
  }

  animate();
}

// Panggil fungsi setelah halaman siap
window.addEventListener('load', () => {
  startStarfieldAnimation(300);
});


// Fungsi untuk menampilkan soal
function loadQuestion() {
  if (!questions || questions.length === 0) {
    console.warn('Tidak ada soal yang dimuat.');
    qText.textContent = 'Soal belum tersedia. Pastikan questions.js sudah dimuat.';
    return;
  }

  const q = questions[current];
  qChoices.innerHTML = '';  // kosongkan pilihan jawaban
  qText.innerHTML = '';
  qImg.style.display = 'none';
  qImg.style.filter = 'none';

  // Render soal
  if (q.type === 'image') {
    qImg.src = q.img;
    qImg.style.display = 'block';
    if (q.blur) qImg.style.filter = 'blur(5px)';
    qText.textContent = q.text || '';
  } else if (q.type === 'fact') {
    qImg.style.display = 'none';
    qText.innerHTML = `<ul>${q.facts.map(f => `<li>${f}</li>`).join('')}</ul>`;
  } else if (q.type === 'text') {
    qText.textContent = q.text;
  }

  // Buat tombol pilihan jawaban
  q.choices.forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = c;
    btn.onclick = () => checkAnswer(btn, c);
    qChoices.appendChild(btn);
  });

  qProgress.textContent = `Soal ${current + 1} / ${questions.length}`;

  // Timer khusus profesional
  if (page === 'profesional.html' && qTimer) {
    startTimer();
  } else if (qTimer) {
    qTimer.textContent = ''; // kosongkan kalau ada tapi bukan profesional
  }

  // Pastikan tombol kembali tidak hilang dan aktif
  if (backBtn) {
    backBtn.style.display = 'inline-block';
    backBtn.disabled = false;
  }
}

// Cek jawaban
function checkAnswer(btn, choice) {
  const q = questions[current];
  const buttons = document.querySelectorAll('.choice-btn');

  // Disable semua tombol pilihan tapi jangan disable tombol kembali
  buttons.forEach(b => {
    if (b !== backBtn) {
      b.disabled = true;
    }
  });

  if (choice === q.answer) {
    score++;
    if (btn && btn.style) btn.style.background = '#0f0';
  } else {
    if (btn && btn.style) btn.style.background = '#f00';
    const correct = [...buttons].find(b => b.textContent === q.answer);
    if (correct && correct.style) correct.style.background = '#0f0';
    qText.innerHTML += `<br><span style="color:#0f0">Jawaban benar: ${q.answer}</span>`;
  }

  if (q.blur) qImg.style.filter = 'none';

  clearInterval(timer);
  setTimeout(nextQuestion, 2000);
}

// Soal berikutnya
function nextQuestion() {
  current++;
  if (current < questions.length) {
    loadQuestion();
  } else {
    endQuiz();
  }
}

// Selesai kuis
function endQuiz() {
  qImg.style.display = 'none';
  qText.innerHTML = `Selesai! Skor Anda: ${score} / ${questions.length}`;
  qChoices.innerHTML = ''; // kosongkan pilihan jawaban saat selesai

  // Pastikan tombol kembali muncul dan aktif
  if (backBtn) {
    backBtn.style.display = 'inline-block';
    backBtn.disabled = false;
  }

  qProgress.textContent = '';
  if (qTimer) qTimer.textContent = '';
}

// Timer untuk profesional
function startTimer() {
  timeLeft = 10;
  if (!qTimer) return;
  qTimer.textContent = `⏳ ${timeLeft}s`;
  clearInterval(timer);

  timer = setInterval(() => {
    timeLeft--;
    qTimer.textContent = `⏳ ${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      // Paksa jawaban salah tanpa error
      checkAnswer({ style: {} }, '');
    }
  }, 1000);
}

// Event handler tombol kembali (jika perlu)
if (backBtn) {
  backBtn.onclick = () => {
    location.href = 'quiz.html';
  };
}

// Mulai kuis jika ada soal
if (questions.length > 0) loadQuestion();
