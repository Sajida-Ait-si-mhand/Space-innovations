
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// your solar system code continues below...

let scene, camera, renderer, controls;
let sun;
let planets = [];
let planetLabels = [];

init();
animate();


function init() {
  scene = new THREE.Scene();



  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 60, 140);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);
  renderer.domElement.classList.add('threejs-canvas');

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.1;

  const ambientLight = new THREE.AmbientLight(0x333333);
  scene.add(ambientLight);

  const pointLight = new THREE.PointLight(0xffffff, 1.5);
  pointLight.position.set(0, 0, 0);
  scene.add(pointLight);

  const sunGeometry = new THREE.SphereGeometry(10, 32, 32);
  const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 });
  sun = new THREE.Mesh(sunGeometry, sunMaterial);
  scene.add(sun);

  const planetData = [
    ["Mercury", 1.8, 15, 0x909090, 0.04],
    ["Venus", 3.5, 22, 0xEEDBA3, 0.015],
    ["Earth", 4, 30, 0x4682B4, 0.01],
    ["Mars", 2.3, 40, 0xB22222, 0.008],
    ["Jupiter", 8, 52, 0xD2B48C, 0.004],
    ["Saturn", 7, 65, 0xF5DEB3, 0.003],
    ["Uranus", 5.5, 78, 0xAFEEEE, 0.002],
    ["Neptune", 5.3, 90, 0x2F4FAD, 0.0015],
  ];

  planetData.forEach(([name, radius, distance, color, speed], i) => {
    const segments = 128;
    const orbitGeometry = new THREE.BufferGeometry();
    const orbitVertices = [];

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      orbitVertices.push(Math.cos(theta) * distance, 0, Math.sin(theta) * distance);
    }

    orbitGeometry.setAttribute('position', new THREE.Float32BufferAttribute(orbitVertices, 3));
    const orbitMaterial = new THREE.LineDashedMaterial({ color: 0xffffff, linewidth: 1, dashSize: 0.1, gapSize: 1 });
    const orbitLine = new THREE.Line(orbitGeometry, orbitMaterial);
    orbitLine.computeLineDistances();
    scene.add(orbitLine);

    const geometry = new THREE.SphereGeometry(radius, 64, 64);
    const material = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.4,
      metalness: 0.2,
      clearcoat: 0.3,
      clearcoatRoughness: 0.1,
      reflectivity: 0.5,
      sheen: 0.5
    });

    const planet = new THREE.Mesh(geometry, material);
    planet.userData = {
      name,
      distance,
      speed,
      angle: Math.random() * Math.PI * 2
    };

    // If Saturn, add an equator ring
    if (name === "Saturn") {
      const ringSegments = 128;
      const pxGap = 15;
      const fov = camera.fov * (Math.PI / 180);
      const dist = distance;
      const heightAtDist = 2 * Math.tan(fov / 2) * Math.abs(camera.position.z - dist);
      const worldPerPx = heightAtDist / renderer.domElement.height;
      const gapWorld = pxGap * worldPerPx;
      // Add multiple rings for a natural, shiny look
      const ringCount = 4;
      const ringColors = [
        0xffffff,
        0xfffbe6,
        0xe0e0ff,
        0xf0f8ff
      ];
      for (let r = 0; r < ringCount; r++) {
        const ringRadius = radius + gapWorld + r * gapWorld * 0.7;
        const ringGeometry = new THREE.BufferGeometry();
        const ringVertices = [];
        for (let j = 0; j <= ringSegments; j++) {
          const theta = (j / ringSegments) * Math.PI * 2;
          ringVertices.push(
            Math.cos(theta) * ringRadius,
            0,
            Math.sin(theta) * ringRadius
          );
        }
        ringGeometry.setAttribute('position', new THREE.Float32BufferAttribute(ringVertices, 3));
        // Make the innermost ring pure white and fully opaque for max shine
        const isInner = r === 0;
        const ringMaterial = new THREE.LineBasicMaterial({
          color: isInner ? 0xffffff : ringColors[r % ringColors.length],
          transparent: !isInner,
          opacity: isInner ? 1 : 0.35 + 0.15 * (ringCount - r) // inner = max shine
        });
        const equator = new THREE.Line(ringGeometry, ringMaterial);
        equator.position.copy(planet.position);
        planet.add(equator);
      }
    }

    scene.add(planet);
    planets.push(planet);

    const label = document.createElement('div');
    label.textContent = name;
    label.style.position = 'absolute';
    label.style.color = 'white';
    label.style.fontFamily = 'Arial, sans-serif';
    label.style.fontSize = '10px';
    label.style.pointerEvents = 'none';
    label.style.textShadow = '0 0 5px #000, 0 0 10px #000';
    label.style.transform = 'translateX(-40%)';
    document.body.appendChild(label);
    planetLabels.push(label);
  });

  window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);




  planets.forEach((planet, i) => {
    planet.userData.angle += planet.userData.speed;
    planet.position.x = Math.cos(planet.userData.angle) * planet.userData.distance;
    planet.position.z = Math.sin(planet.userData.angle) * planet.userData.distance;

    const vector = planet.position.clone();
    vector.y -= planet.geometry.parameters.radius + 2;
    vector.project(camera);
    const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-vector.y * 0.5 + 0.5) * window.innerHeight;
    planetLabels[i].style.left = `${x}px`;
    planetLabels[i].style.top = `${y}px`;
  });

  controls.update();
  renderer.render(scene, camera);
}
