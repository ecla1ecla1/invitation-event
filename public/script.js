// =======================
// === DATE EVENEMENT ====
// =======================
const eventDate = new Date("2026-08-30T09:00:00");


// =======================
// === FORMULAIRE ========
// =======================
const form = document.getElementById("form");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const button = form.querySelector("button");
  button.disabled = true;
  button.innerText = "Envoi...";

  const data = {
    nom: document.getElementById("nom").value.trim(),
    status: document.getElementById("status").value,
    personnes: document.getElementById("personnes").value,
    message: document.getElementById("message").value
  };

  try {
    const res = await fetch("/submit", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(data)
    });

    const result = await res.json();

    if (res.ok) {
      alert("Choix pris en compte");
      document.getElementById("nom").style.border = "none";

      form.style.opacity = "0.5";
      form.querySelectorAll("input, select, textarea, button")
        .forEach(el => el.disabled = true);

    } else {
      alert(result.error || "Erreur");

      if (result.error === "Nom non trouvé dans la liste") {
        document.getElementById("nom").style.border = "2px solid red";
      }

      button.disabled = false;
      button.innerText = "Valider";
    }

  } catch {
    alert("Erreur serveur");
    button.disabled = false;
    button.innerText = "Valider";
  }
});


// =======================
// === COMPTEUR 3D =======
// =======================
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, 900 / 300, 0.1, 1000);
camera.position.z = 10;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(900, 300);
renderer.physicallyCorrectLights = true;

document.getElementById("countdown3d").appendChild(renderer.domElement);


// 💡 LUMIÈRES
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const frontLight = new THREE.DirectionalLight(0xffffff, 1.2);
frontLight.position.set(0, 0, 5);
scene.add(frontLight);

const sideLight = new THREE.PointLight(0xffffff, 0.5);
sideLight.position.set(5, 5, 5);
scene.add(sideLight);

const edgeLight = new THREE.DirectionalLight(0xffffff, 1);
edgeLight.position.set(-5, 2, 5);
scene.add(edgeLight);


// 🌍 REFLETS (effet or)
const cubeLoader = new THREE.CubeTextureLoader();
const envMap = cubeLoader.load([
  "https://threejs.org/examples/textures/cube/Bridge2/posx.jpg",
  "https://threejs.org/examples/textures/cube/Bridge2/negx.jpg",
  "https://threejs.org/examples/textures/cube/Bridge2/posy.jpg",
  "https://threejs.org/examples/textures/cube/Bridge2/negy.jpg",
  "https://threejs.org/examples/textures/cube/Bridge2/posz.jpg",
  "https://threejs.org/examples/textures/cube/Bridge2/negz.jpg"
]);

scene.environment = envMap;


// 🔤 TEXTE 3D
const loader = new THREE.FontLoader();
let mesh = null;

loader.load(
  "https://threejs.org/examples/fonts/helvetiker_bold.typeface.json",
  function (font) {

    function createText(text) {
      if (mesh) scene.remove(mesh);

      const geometry = new THREE.TextGeometry(text, {
        font: font,
        size: 2.2,
        height: 0.6,
        curveSegments: 12
      });

      geometry.center();

      const material = new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 1,
        roughness: 0.18,
        envMap: envMap,
        envMapIntensity: 2
      });

      mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
    }

    function update3DCountdown() {
      const now = new Date();
      const diff = eventDate - now;

      if (diff <= 0) {
        createText("SOIRÉE !");
        return;
      }

      const d = Math.floor(diff / 1000 / 60 / 60 / 24);
      const h = Math.floor(diff / 1000 / 60 / 60) % 24;
      const m = Math.floor(diff / 1000 / 60) % 60;
      const s = Math.floor(diff / 1000) % 60;

      createText(`${d}j ${h}h ${m}m ${s}s`);
    }

    setInterval(update3DCountdown, 1000);
    update3DCountdown();

    function animate() {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    }

    animate();
  }
);