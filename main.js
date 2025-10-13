import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Define Variables for Window size  - for rescaling
const w = window.innerWidth;
const h = window.innerHeight;

// Create Scene
const scene = new THREE.Scene();

// Create and position Camera
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
camera.position.z = 7;

// Create a Canvas to render on
const canvas =  document.getElementById( 'three-canvas' );

// Create and setup Renderer
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  canvas,
  alpha: true,
});
//renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setSize(w, h);

// Create Controls - Not sure yet how this works
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.03;

//Create Variable for the window.scrollY
let scrollPosY = 0;

// Create a Group with Stuff and add it to the scene
const stuffGroup = new THREE.Group();
scene.add(stuffGroup);


// Create a GLTFLoader and define the Model to import
const loader = new GLTFLoader().setPath('public/Models/');
let mixer;
loader.load('Pot de Miel_Animation_ActionMerged_2.glb', (gltf) => {
console.log('loading model');

  // Load the GLTF Model into the Mesh Variable including its children
  const mesh = gltf.scene;

  mesh.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  // Position and scale Mesh 
  mesh.position.set(0, -1.4, 0);
  mesh.scale.setScalar(14, 14, 14);
  
  // Add Mesh to the Stuff Group  
  stuffGroup.add(mesh);
  
  // Create AnimationMixer
  mixer = new THREE.AnimationMixer(mesh);
    const clips = gltf.animations;
    // FOR PLAYING A SPECIGIC ACTION
    const clip = THREE.AnimationClip.findByName(clips, 'WingflappingALL');
    const clip2 = THREE.AnimationClip.findByName(clips, 'LidAction');
    const clip3 = THREE.AnimationClip.findByName(clips, 'TurningPot');
    const action = mixer.clipAction(clip);
    const action2 = mixer.clipAction(clip2);
    const action3 = mixer.clipAction(clip3);
      
    action.play();
    //action2.play();
    action3.play();   

    // FOR PLAYING ALL THE ACTIONS AT ONCE
    //clips.forEach(function(clip) {
    //  const action = mixer.clipAction(clip);
    //  action.play();
    //});

  // PROGRESS CONTAINER
  //  document.getElementById('progress-container').style.display = 'none';
  //}, (xhr) => {
  //  console.log(`loading ${xhr.loaded / xhr.total * 100}%`);
  //}, (error) => {
  //  console.error(error);
});


// Create a Hemilight and add it to the Scene
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 4);
scene.add(hemiLight);


// Create a Clock in which the Animation runs
const clock = new THREE.Clock();
// Define the animate Funtion
function animate() {
  //requestAnimationFrame(animate);
  if(mixer)
        mixer.update(clock.getDelta());
      
  stuffGroup.rotation.y = -scrollPosY;
  if(scrollPosY <= 2){
    stuffGroup.position.x = +scrollPosY * 2;
    stuffGroup.rotation.x = 0.2;
  }
  if(scrollPosY >= 2.5 && scrollPosY <= 6){
    stuffGroup.position.x = 8 - scrollPosY * 2;
    stuffGroup.rotation.x = 0.2;
  }
  if(scrollPosY >= 8 && scrollPosY <= 12){
    stuffGroup.position.x = - 20.9 + scrollPosY * 2;
    stuffGroup.rotation.x = 0.2;
  }
  if(scrollPosY >= 18 && scrollPosY <= 20){
    stuffGroup.rotation.x = 0;
  }
  renderer.render(scene, camera);
  controls.update();
}
// Run the Animate Function
renderer.setAnimationLoop(animate);
//animate();

// save to file
function saveImage() {
  renderer.render(scene, camera);
  let imgData = renderer.domElement.toDataURL("image/png", 1.0);
  const link = document.createElement("a");
  link.setAttribute("href", imgData);
  link.setAttribute("target", "_blank");
  link.setAttribute("download", "canvas.png");
  link.click();
}
window.addEventListener("keydown", (e) => {
  if (e.key === "s") {
    saveImage();
  }
});

//Adapt scroll to window size
function handleScroll() {
  scrollPosY = (window.scrollY / window.innerHeight) * 3;
}
window.addEventListener("scroll", handleScroll);

function handleWindowResize () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', handleWindowResize, false);
