/* ============================================================
   山岚 · 3D 魔幻粒子场景  —  Three.js
   ============================================================ */
(function () {
  "use strict";

  const container = document.getElementById("hero-canvas");
  if (!container) return;

  // 场景 / 相机 / 渲染器
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    container.offsetWidth / container.offsetHeight,
    0.1,
    100
  );
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(container.offsetWidth, container.offsetHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // 配色 —— 魔幻蓝紫粉
  const palette = [
    new THREE.Color(0x4a6cf7),
    new THREE.Color(0x7c4dff),
    new THREE.Color(0xc86bfa),
    new THREE.Color(0xff6b9d),
    new THREE.Color(0x4fc3f7),
  ];

  // ---------- 粒子系统 ----------
  const PARTICLE_COUNT = 900;
  const posArray = new Float32Array(PARTICLE_COUNT * 3);
  const colorArray = new Float32Array(PARTICLE_COUNT * 3);
  const sizeArray = new Float32Array(PARTICLE_COUNT);
  const velocityArray = new Float32Array(PARTICLE_COUNT * 3);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    // 球形分布 + 随机偏移
    const r = 3 + Math.random() * 4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    posArray[i3] = r * Math.sin(phi) * Math.cos(theta);
    posArray[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    posArray[i3 + 2] = r * Math.cos(phi);

    // 颜色
    const col = palette[Math.floor(Math.random() * palette.length)];
    colorArray[i3] = col.r;
    colorArray[i3 + 1] = col.g;
    colorArray[i3 + 2] = col.b;

    // 大小
    sizeArray[i] = Math.random() * 0.04 + 0.01;

    // 速度
    velocityArray[i3] = (Math.random() - 0.5) * 0.002;
    velocityArray[i3 + 1] = (Math.random() - 0.5) * 0.002;
    velocityArray[i3 + 2] = (Math.random() - 0.5) * 0.002;
  }

  const particlesGeo = new THREE.BufferGeometry();
  particlesGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
  particlesGeo.setAttribute("color", new THREE.BufferAttribute(colorArray, 3));
  particlesGeo.setAttribute("size", new THREE.BufferAttribute(sizeArray, 1));

  // Shader 材质 —— 发光圆点
  const particlesMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
    },
    vertexShader: `
      attribute float size;
      attribute vec3 color;
      varying vec3 vColor;
      uniform float uTime;
      uniform float uPixelRatio;
      void main() {
        vColor = color;
        vec3 pos = position;
        float breathe = sin(uTime * 1.5 + pos.x * 2.0) * 0.08;
        pos += normalize(pos) * breathe;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = size * uPixelRatio * (200.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = 1.0 - smoothstep(0.0, 0.5, d);
        glow = pow(glow, 1.4);
        gl_FragColor = vec4(vColor, glow * 0.9);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const particleSystem = new THREE.Points(particlesGeo, particlesMat);
  scene.add(particleSystem);

  // ---------- 星座连线 ----------
  const lineGeo = new THREE.BufferGeometry();
  const linePositions = new Float32Array(PARTICLE_COUNT * 6); // 每条线 2 个点
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x7c4dff,
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lines);

  // ---------- 中心发光球体（魔法核心） ----------
  const coreGeo = new THREE.SphereGeometry(0.25, 32, 32);
  const coreMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor1: { value: new THREE.Color(0x4a6cf7) },
      uColor2: { value: new THREE.Color(0xc86bfa) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor1;
      uniform vec3 uColor2;
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        float fresnel = pow(1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
        float pulse = sin(uTime * 2.0) * 0.5 + 0.5;
        vec3 color = mix(uColor1, uColor2, vUv.y + pulse * 0.3);
        float alpha = fresnel * 0.6 + 0.15;
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreSphere = new THREE.Mesh(coreGeo, coreMat);
  scene.add(coreSphere);

  // ---------- 外围光环 ----------
  const ringGeo = new THREE.RingGeometry(0.8, 0.82, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x4fc3f7,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  ring1.rotation.x = Math.PI / 2;
  scene.add(ring1);

  const ringGeo2 = new THREE.RingGeometry(1.1, 1.12, 64);
  const ringMat2 = new THREE.MeshBasicMaterial({
    color: 0xc86bfa,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.x = Math.PI / 2.3;
  ring2.rotation.y = 0.3;
  scene.add(ring2);

  // ---------- 鼠标交互 ----------
  let mouseX = 0,
    mouseY = 0;
  let targetRotX = 0,
    targetRotY = 0;

  document.addEventListener("mousemove", function (e) {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ---------- 相机 ----------
  camera.position.z = 5;

  // ---------- 动画循环 ----------
  const clock = new THREE.Clock();

  function updateLines() {
    const positions = particlesGeo.attributes.position.array;
    const linePos = lines.geometry.attributes.position.array;
    let lineIdx = 0;
    const maxDist = 1.2;

    for (let i = 0; i < PARTICLE_COUNT && lineIdx < linePos.length - 6; i++) {
      const i3 = i * 3;
      for (let j = i + 1; j < PARTICLE_COUNT && lineIdx < linePos.length - 6; j++) {
        const j3 = j * 3;
        const dx = positions[i3] - positions[j3];
        const dy = positions[i3 + 1] - positions[j3 + 1];
        const dz = positions[i3 + 2] - positions[j3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist < maxDist) {
          linePos[lineIdx++] = positions[i3];
          linePos[lineIdx++] = positions[i3 + 1];
          linePos[lineIdx++] = positions[i3 + 2];
          linePos[lineIdx++] = positions[j3];
          linePos[lineIdx++] = positions[j3 + 1];
          linePos[lineIdx++] = positions[j3 + 2];
        }
      }
    }

    // 清空剩余
    for (let i = lineIdx; i < linePos.length; i++) linePos[i] = 0;
    lines.geometry.attributes.position.needsUpdate = true;
  }

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    // 粒子缓慢旋转 + 鼠标影响
    targetRotY += (mouseX * 0.3 - targetRotY) * 0.04;
    targetRotX += (mouseY * 0.2 - targetRotX) * 0.04;

    particleSystem.rotation.y = elapsed * 0.08 + targetRotY;
    particleSystem.rotation.x = targetRotX * 0.5;

    // 粒子自主漂移
    const positions = particlesGeo.attributes.position.array;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      positions[i3] += velocityArray[i3] + Math.sin(elapsed * 0.5 + i) * 0.0003;
      positions[i3 + 1] += velocityArray[i3 + 1] + Math.cos(elapsed * 0.3 + i) * 0.0003;
      positions[i3 + 2] += velocityArray[i3 + 2];

      // 边界约束（软约束）
      const dist = Math.sqrt(
        positions[i3] ** 2 + positions[i3 + 1] ** 2 + positions[i3 + 2] ** 2
      );
      if (dist > 7) {
        positions[i3] *= 0.995;
        positions[i3 + 1] *= 0.995;
        positions[i3 + 2] *= 0.995;
      }
    }
    particlesGeo.attributes.position.needsUpdate = true;

    // 连线更新（每 3 帧一次优化性能）
    if (Math.floor(elapsed * 60) % 3 === 0) updateLines();

    // 核心球体
    coreSphere.rotation.y = elapsed * 0.5;
    coreSphere.rotation.x = Math.sin(elapsed * 0.3) * 0.2;
    coreMat.uniforms.uTime.value = elapsed;

    // 光环
    ring1.rotation.z = elapsed * 0.15;
    ring1.rotation.x = Math.PI / 2 + Math.sin(elapsed * 0.2) * 0.1;
    ring2.rotation.z = -elapsed * 0.1;
    ring2.rotation.x = Math.PI / 2.3 + Math.cos(elapsed * 0.15) * 0.1;

    // 相机轻微摆动
    camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.03;
    camera.position.y += (-mouseY * 0.3 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);

    particlesMat.uniforms.uTime.value = elapsed;
    renderer.render(scene, camera);
  }

  animate();

  // ---------- 响应式 ----------
  window.addEventListener("resize", function () {
    const w = container.offsetWidth;
    const h = container.offsetHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    particlesMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  });

  // ---------- 滚动视差 ----------
  window.addEventListener("scroll", function () {
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const heroH = container.offsetHeight;
    if (scrollY < heroH) {
      const progress = scrollY / heroH;
      camera.position.z = 5 + progress * 2;
      particleSystem.rotation.z = progress * 0.3;
      coreSphere.scale.setScalar(1 - progress * 0.3);
      ring1.scale.setScalar(1 + progress * 0.5);
      ring2.scale.setScalar(1 + progress * 0.3);
    }
  });
})();
