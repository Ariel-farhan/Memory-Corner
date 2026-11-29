'use strict';

/* ============ KONFIGURASI ============ */
const PHOTOS_TOTAL = 8;      // jumlah foto yang diambil
const PHOTOS_TO_PICK = 4;    // jumlah foto yang dipilih untuk strip
const TEMPLATE_COUNT = 12;
const TEMPLATES = Array.from({ length: TEMPLATE_COUNT }, (_, i) => `templates/template${i + 1}.png`);
const STRIP_MARGIN = 80;
const GET_READY_MS = 1500;
const PREVIEW_MS = 2000;
// Perangkat sentuh (HP/tablet): kamera tampil utuh + bingkai panduan area foto
const USE_VIEWFINDER = window.matchMedia('(pointer: coarse)').matches;
const CAMERA_PAGES = ['camera']; // halaman yang menampilkan kamera fullscreen

/* ============ ELEMEN ============ */
const $ = (id) => document.getElementById(id);

const el = {
  video: $('camera'),
  stage: $('camera-stage'),
  viewfinder: $('viewfinder'),
  cameraPreview: $('cameraPreview'),
  countdownDisplay: $('countdownDisplay'),
  shotCounter: $('shotCounter'),
  flash: $('flash'),
  countdownSelect: $('countdownSelect'),
  mirrorCheckbox: $('mirrorCheckbox'),
  preview: $('preview'),
  templateOptions: $('templateOptions'),
  photoPreviewBox: $('photoPreviewBox'),
  photoPreviewImg: $('photoPreviewImg'),
  selectContainer: $('selectContainer'),
  stripCanvas: $('stripCanvas'),
};

/* ============ SUARA ============ */
const loadAudio = (file) => {
  const audio = new Audio(`sound/${file}`);
  audio.preload = 'auto';
  return audio;
};

const sounds = {
  getReady: loadAudio('get ready.mp3'),
  shutter: loadAudio('camera-250776.mp3'),
  numbers: {
    1: loadAudio('one.mp3'),
    2: loadAudio('two.mp3'),
    3: loadAudio('three.mp3'),
    4: loadAudio('four.mp3'),
    5: loadAudio('five.mp3'),
    6: loadAudio('six.mp3'),
    7: loadAudio('seven.mp3'),
  },
  chooseTemplate: loadAudio('silakan pilih templa.m4a'),
  takePhoto: loadAudio('ambil foto jika suda.m4a'),
  selectPhotos: loadAudio('pilih 4 foto yang ak.m4a'),
  thankYou: loadAudio('terima kasih sudah m.m4a'),
};

function play(audio) {
  if (!audio) return;
  audio.currentTime = 0;
  audio.play().catch(() => {}); // abaikan bila diblokir browser
}

/* ============ STATE ============ */
const state = {
  photos: [],
  selectedPhotos: [],
  template: null,
  mirror: false,
  sessionRunning: false,
  previewing: false,
};

/* ============ UTIL ============ */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Ukuran slot foto pada kanvas strip
function getSlotSize() {
  const { width, height } = el.stripCanvas;
  return {
    w: width - STRIP_MARGIN * 2,
    h: Math.floor((height - STRIP_MARGIN * (PHOTOS_TO_PICK + 1)) / PHOTOS_TO_PICK),
  };
}

// Area frame kamera (di-crop ke rasio slot) yang akan masuk ke strip
function getCaptureCrop(vw, vh) {
  const slot = getSlotSize();
  const aspect = slot.w / slot.h;
  if (vw / vh > aspect) {
    const sw = vh * aspect;
    return { sx: (vw - sw) / 2, sy: 0, sw, sh: vh };
  }
  const sh = vw / aspect;
  return { sx: 0, sy: (vh - sh) / 2, sw: vw, sh };
}

function showPage(name) {
  document.querySelectorAll('section[data-page]').forEach((page) => {
    page.classList.toggle('hidden', page.id !== `page-${name}`);
  });
  document.body.dataset.page = name;
  // kamera hanya tampil di halaman Ambil Foto sampai sesi foto selesai
  document.body.classList.toggle('camera-on', CAMERA_PAGES.includes(name));
}

function enterFullscreen() {
  if (document.fullscreenElement) return;
  document.documentElement.requestFullscreen?.().catch(() => {});
}

/* ============ KAMERA ============ */
const isPortrait = () => window.innerHeight > window.innerWidth;
let lastPortrait = isPortrait();

function cameraConstraints() {
  // Minta rasio 4:3 (rasio asli sensor kamera HP) supaya browser tidak
  // memotong sensor ke 9:16 / 16:9, yang bikin gambar terlihat ter-zoom.
  const portrait = isPortrait();
  return {
    video: {
      facingMode: 'user',
      width: { ideal: portrait ? 960 : 1280 },
      height: { ideal: portrait ? 1280 : 960 },
      aspectRatio: { ideal: portrait ? 3 / 4 : 4 / 3 },
      resizeMode: { ideal: 'none' }, // jangan crop/scale oleh browser
    },
    audio: false,
  };
}

async function initCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    alert('Browser ini tidak mendukung kamera. Buka lewat http://localhost atau HTTPS.');
    return;
  }
  try {
    el.video.srcObject?.getTracks().forEach((track) => track.stop());
    lastPortrait = isPortrait();
    el.video.srcObject = await navigator.mediaDevices.getUserMedia(cameraConstraints());
  } catch (err) {
    console.error(err);
    alert('Kamera tidak bisa diakses. Pastikan izin kamera sudah diberikan.');
  }
}

// Bingkai panduan: menandai bagian frame kamera yang masuk ke foto strip
function updateViewfinder() {
  const vw = el.video.videoWidth;
  const vh = el.video.videoHeight;
  const W = el.stage.clientWidth;
  const H = el.stage.clientHeight;

  if (!USE_VIEWFINDER || state.previewing || !vw || !vh || !W || !H) {
    el.viewfinder.classList.add('hidden');
    return;
  }

  const scale = Math.min(W / vw, H / vh); // video ditampilkan utuh (contain)
  const crop = getCaptureCrop(vw, vh);
  const w = crop.sw * scale;
  const h = crop.sh * scale;

  Object.assign(el.viewfinder.style, {
    width: `${w}px`,
    height: `${h}px`,
    left: `${(W - w) / 2}px`,
    top: `${(H - h) / 2}px`,
  });
  el.viewfinder.classList.remove('hidden');
}

let resizeTimer;
function handleResize() {
  updateViewfinder();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    // HP diputar: minta ulang kamera dengan orientasi yang sesuai
    if (USE_VIEWFINDER && isPortrait() !== lastPortrait && !state.sessionRunning) {
      initCamera();
    }
  }, 500);
}

function applyMirror() {
  el.video.style.transform = state.mirror ? 'scaleX(-1)' : 'scaleX(1)';
}

function fireFlash() {
  el.flash.classList.remove('fire');
  void el.flash.offsetWidth; // restart animasi
  el.flash.classList.add('fire');
}

function capturePhoto() {
  const vw = el.video.videoWidth;
  const vh = el.video.videoHeight;
  // HP: simpan hanya area di dalam bingkai panduan. Desktop: frame penuh.
  const crop = USE_VIEWFINDER ? getCaptureCrop(vw, vh) : { sx: 0, sy: 0, sw: vw, sh: vh };

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(crop.sw);
  canvas.height = Math.round(crop.sh);
  const ctx = canvas.getContext('2d');
  if (state.mirror) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(el.video, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}

/* ============ COUNTDOWN ============ */
function showCountdownText(text) {
  const display = el.countdownDisplay;
  display.textContent = text;
  display.style.transform = 'translate(-50%, -50%) scale(1.3)';
  setTimeout(() => { display.style.transform = 'translate(-50%, -50%) scale(1)'; }, 200);
}

async function runCountdown(seconds, showGetReady) {
  if (showGetReady) {
    showCountdownText('Get Ready!');
    play(sounds.getReady);
    await delay(GET_READY_MS);
  }

  for (let n = seconds; n > 0; n--) {
    showCountdownText(n);
    play(sounds.numbers[n]);
    await delay(1000);
  }

  showCountdownText('CHEESE!');
  play(sounds.shutter);
  await delay(1000);

  el.countdownDisplay.textContent = '';
}

/* ============ SESI FOTO ============ */
async function startPhotoSession() {
  if (state.sessionRunning) return;
  if (!el.video.videoWidth) {
    alert('Kamera belum siap. Tunggu sebentar lalu coba lagi.');
    return;
  }

  state.sessionRunning = true;
  document.body.classList.add('session-active'); // sembunyikan semua menu
  state.photos = [];
  el.preview.innerHTML = '';

  const seconds = parseInt(el.countdownSelect.value, 10);

  for (let i = 0; i < PHOTOS_TOTAL; i++) {
    el.shotCounter.textContent = `Foto ${i + 1} / ${PHOTOS_TOTAL}`;
    el.shotCounter.classList.remove('hidden');

    await runCountdown(seconds, i === 0);

    const photo = capturePhoto();
    state.photos.push(photo);
    fireFlash();

    const thumb = document.createElement('img');
    thumb.src = photo;
    el.preview.appendChild(thumb);

    // preview singkat hasil jepretan sebelum lanjut ke foto berikutnya
    state.previewing = true;
    updateViewfinder();
    el.cameraPreview.src = photo;
    el.cameraPreview.classList.remove('hidden');
    await delay(PREVIEW_MS);
    el.cameraPreview.classList.add('hidden');
    state.previewing = false;
    updateViewfinder();
  }

  el.shotCounter.classList.add('hidden');
  document.body.classList.remove('session-active');
  state.sessionRunning = false;
  goToSelect(); // kamera hilang di sini
}

/* ============ TEMPLATE ============ */
function setActiveTemplateThumb(activeImg) {
  el.templateOptions.querySelectorAll('img').forEach((img) => {
    img.classList.toggle('active', img === activeImg);
  });
}

function renderTemplateOptions() {
  TEMPLATES.forEach((url) => {
    const img = document.createElement('img');
    img.src = url;
    img.alt = 'Template';
    img.addEventListener('click', () => {
      state.template = url;
      setActiveTemplateThumb(img);
    });
    el.templateOptions.appendChild(img);
  });
}

function selectNoTemplate() {
  state.template = null;
  setActiveTemplateThumb(null);
}

/* ============ PILIH FOTO ============ */
function renderSelectPage() {
  state.selectedPhotos = [];
  el.selectContainer.innerHTML = '';
  el.photoPreviewBox.classList.add('hidden');

  const items = []; // { src, img, badge }

  const refresh = () => {
    items.forEach(({ src, img, badge }) => {
      const order = state.selectedPhotos.indexOf(src);
      img.classList.toggle('selected', order !== -1);
      badge.classList.toggle('show', order !== -1);
      badge.textContent = order + 1;
    });
  };

  state.photos.forEach((src) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'photo-wrapper';

    const img = document.createElement('img');
    img.src = src;

    const badge = document.createElement('div');
    badge.className = 'photo-number';

    img.addEventListener('click', () => {
      el.photoPreviewImg.src = src;
      el.photoPreviewBox.classList.remove('hidden');

      const index = state.selectedPhotos.indexOf(src);
      if (index === -1) {
        if (state.selectedPhotos.length >= PHOTOS_TO_PICK) {
          alert(`Maksimal ${PHOTOS_TO_PICK} foto!`);
          return;
        }
        state.selectedPhotos.push(src);
      } else {
        state.selectedPhotos.splice(index, 1);
      }
      refresh();
    });

    wrapper.append(img, badge);
    el.selectContainer.appendChild(wrapper);
    items.push({ src, img, badge });
  });
}

/* ============ HASIL STRIP ============ */
// Gambar foto memenuhi slot (di-crop proporsional, tidak gepeng)
function drawCover(ctx, img, x, y, w, h) {
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

async function renderFinalStrip() {
  const canvas = el.stripCanvas;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const { w: slotW, h: slotH } = getSlotSize();

  const images = await Promise.all(state.selectedPhotos.map(loadImage));
  images.forEach((img, i) => {
    const y = STRIP_MARGIN + i * (slotH + STRIP_MARGIN);
    drawCover(ctx, img, STRIP_MARGIN, y, slotW, slotH);
  });

  if (state.template) {
    const template = await loadImage(state.template);
    ctx.drawImage(template, 0, 0, canvas.width, canvas.height);
  }
}

function timestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function downloadStrip() {
  el.stripCanvas.toBlob((blob) => {
    if (!blob) {
      alert('Gagal membuat gambar. Silakan coba lagi.');
      return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `photostrip-${timestamp()}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showPage('thankyou');
    play(sounds.thankYou);
  }, 'image/png');
}

/* ============ NAVIGASI ============ */
function goToTemplate() {
  showPage('template');
  play(sounds.chooseTemplate);
}

function goToCamera() {
  showPage('camera');
  el.video.play().catch(() => {}); // pastikan video jalan setelah tampil
  updateViewfinder();
  play(sounds.takePhoto);
}

function goToSelect() {
  showPage('select');
  play(sounds.selectPhotos);
  renderSelectPage();
}

function goToResult() {
  if (state.selectedPhotos.length !== PHOTOS_TO_PICK) {
    alert(`Pilih tepat ${PHOTOS_TO_PICK} foto!`);
    return;
  }
  showPage('result');
  renderFinalStrip();
}

function restart() {
  state.photos = [];
  state.selectedPhotos = [];
  el.preview.innerHTML = '';
  selectNoTemplate();
  showPage('welcome');
}

/* ============ INIT ============ */
$('startAppBtn').addEventListener('click', () => {
  enterFullscreen();
  goToTemplate();
});
$('noTemplateBtn').addEventListener('click', selectNoTemplate);
$('toCameraBtn').addEventListener('click', goToCamera);
$('startBtn').addEventListener('click', startPhotoSession);
$('toResultBtn').addEventListener('click', goToResult);
$('downloadBtn').addEventListener('click', downloadStrip);
$('restartBtn').addEventListener('click', restart);

el.mirrorCheckbox.addEventListener('change', (e) => {
  state.mirror = e.target.checked;
  applyMirror();
});

el.video.addEventListener('loadedmetadata', updateViewfinder);
el.video.addEventListener('resize', updateViewfinder);
window.addEventListener('resize', handleResize);

renderTemplateOptions();
initCamera();
