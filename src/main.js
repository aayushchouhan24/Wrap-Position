import './styles.css'
import vertexShader from './shaders/vertex.glsl'
import fragmentShader from './shaders/fragment.glsl'
import * as THREE from 'three'

import ModifiedMesh from './ModifiedMesh.js'

const scene = new THREE.Scene()

const camera = new THREE.OrthographicCamera(0, innerWidth, 0, -innerHeight, 1, 1000)
camera.position.z = 1
scene.add(camera)

let targetShowRatio = 0

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.querySelector('#canvas-container').appendChild(renderer.domElement)

const video = document.createElement('video')
video.src = '/videos/v.mp4'
video.crossOrigin = 'anonymous'
video.loop = true
video.muted = true
video.play()

const videoTexture = new THREE.VideoTexture(video)

const small = document.querySelector(".small")
const big = document.querySelector(".big")

const smallMesh = new ModifiedMesh({ elem: small })

const bigMesh = new ModifiedMesh({
  elem: big,
  segments: [32, 32],
  uniforms: {
    uTexture: { value: videoTexture },
    uColor: { value: new THREE.Color(1716219) },
    uProgress: { value: 0 },
    uTextureAspect: { value: 1 },
    uElemPosFrom: smallMesh.material.uniforms.uElemPos,
    uElemSizeFrom: smallMesh.material.uniforms.uElemSize,
    uOffsetStrength: { value: .1 },
    uTwistStrength: { value: -1 },
    uRadius: { value: 20 }
  },
  vertexShader,
  fragmentShader,
  depthTest: false,
  depthWrite: false,
  side: 2
})

video.addEventListener('loadeddata', () => (bigMesh.material.uniforms.uTextureAspect.value = video.videoWidth / video.videoHeight))

scene.add(bigMesh)

resize()

function animate() {
  bigMesh.update()
  smallMesh.update()

  bigMesh.syncDom()
  smallMesh.syncDom()

  bigMesh.material.uniforms.uProgress.value += (targetShowRatio - bigMesh.material.uniforms.uProgress.value) * 0.1
  requestAnimationFrame(animate)
  renderer.render(scene, camera)
}

addEventListener('wheel', (e) => {
  targetShowRatio += e.deltaY / 1000
})

window.addEventListener('resize', resize)

function resize() {
  bigMesh.syncDom()
  smallMesh.syncDom()

  camera.left = 0
  camera.right = innerWidth
  camera.top = 0
  camera.bottom = -innerHeight

  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}

animate()
