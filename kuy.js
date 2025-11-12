// kuy.js
// Auto-start Teachable Machine model, show webcam inside a centered box,
// and render prediction percentage bars for each class.

const URL = "https://teachablemachine.withgoogle.com/models/SyeoLy4Qc/"; // your model
let model, webcam, labelContainer, maxPredictions;

// Wait for DOM to be ready then init
window.addEventListener('DOMContentLoaded', () => {
  init();
});

async function init(){
  const loadingEl = document.getElementById('loading');
  try {
    loadingEl.textContent = 'Loading model… (this may take a few seconds)';
    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    loadingEl.textContent = 'Setting up camera…';
    // create webcam (match CSS box size)
    const flip = true; // mirror
    webcam = new tmImage.Webcam(300, 300, flip);
    await webcam.setup(); // request access
    await webcam.play();

    // Append canvas to wrapper
    const wrapper = document.getElementById('webcam-wrapper');
    wrapper.innerHTML = ''; // clear
    wrapper.appendChild(webcam.canvas);

    // Build label container with progress bars
    labelContainer = document.getElementById('label-container');
    labelContainer.innerHTML = '';
    for (let i = 0; i < maxPredictions; i++) {
      const row = document.createElement('div');
      row.className = 'pred-row';

      const title = document.createElement('div');
      title.className = 'pred-title';
      title.innerHTML = `<span class="class-name">Class ${i+1}</span><span class="class-percent">0%</span>`;

      const prog = document.createElement('div');
      prog.className = 'progress';
      const fill = document.createElement('div');
      fill.className = 'fill';
      prog.appendChild(fill);

      row.appendChild(title);
      row.appendChild(prog);
      labelContainer.appendChild(row);
    }

    // Hide loading
    loadingEl.textContent = '';

    // Start update loop
    window.requestAnimationFrame(loop);

  } catch (err) {
    loadingEl.textContent = 'Error loading model or camera — check console.';
    console.error(err);
  }
}

async function loop(){
  webcam.update(); // update frame
  await predict();
  window.requestAnimationFrame(loop);
}

async function predict(){
  // prediction can accept webcam.canvas
  const prediction = await model.predict(webcam.canvas);

  // For each class update bar and label
  const rows = labelContainer.querySelectorAll('.pred-row');
  for (let i = 0; i < prediction.length; i++){
    const p = prediction[i].probability; // 0..1
    const percent = Math.round(p * 100);
    const row = rows[i];
    if (!row) continue;

    // update title text
    const nameEl = row.querySelector('.class-name');
    const percEl = row.querySelector('.class-percent');
    nameEl.textContent = prediction[i].className;
    percEl.textContent = percent + '%';

    // update bar width
    const fill = row.querySelector('.fill');
    fill.style.width = percent + '%';
  }
}
