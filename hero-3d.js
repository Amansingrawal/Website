// ==========================================================================
// KIRDAAR — Real-Time Interactive 3D WebGL Celestial Earth, Orbits & Silk Stage
// Three.js WebGL SphereGeometry + 4K NASA Textures + GSAP ScrollTrigger + Mouse 3D
// ==========================================================================
(function () {
  const earthStage = document.getElementById('heroEarthStage');
  const mount = document.getElementById('hero3dStage');
  const heroSection = document.querySelector('.hero-editorial');
  const siteHeader = document.getElementById('siteHeader');
  const heroLockup = document.getElementById('heroLockup');

  if (!earthStage || !mount || typeof THREE === 'undefined') {
    if (earthStage) earthStage.classList.add('hero-3d-fallback');
    return;
  }

  function supportsWebGL() {
    try {
      const testCanvas = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (testCanvas.getContext('webgl2') ||
          testCanvas.getContext('webgl') ||
          testCanvas.getContext('experimental-webgl'))
      );
    } catch (e) {
      return false;
    }
  }

  if (!supportsWebGL()) {
    earthStage.classList.add('hero-3d-fallback');
    return;
  }

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmallScreen = window.innerWidth < 768;

  // ---------------------------------------------------------------------------
  // 1. Renderer & Scene Setup (High-DPI Capped for GPU Efficiency)
  // ---------------------------------------------------------------------------
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.5 : 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const fovDeg = 34;
  const camera = new THREE.PerspectiveCamera(fovDeg, 1, 0.1, 140);
  camera.position.set(0, 0, 9.0);
  camera.lookAt(0, 0, 0);

  // Key overhead/top-left emerald-gold rim light + warm front-right accent
  const sunDirection = new THREE.Vector3(-0.22, 0.72, 0.66).normalize();

  // ---------------------------------------------------------------------------
  // 2. Load Zero-CORS 4K Earth, Normal, Specular, Clouds & Night City Lights
  // ---------------------------------------------------------------------------
  const texData = window.KIRDAAR_EARTH_TEXTURES || {};
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy() || 4, isSmallScreen ? 4 : 8);

  function loadDataTexture(src, isColor) {
    const texture = new THREE.Texture();
    texture.anisotropy = maxAniso;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    if (isColor) texture.encoding = THREE.sRGBEncoding;
    if (!src) return texture;

    const img = new Image();
    img.onload = function () {
      texture.image = img;
      texture.needsUpdate = true;
    };
    img.src = src;
    return texture;
  }

  const dayTex = loadDataTexture(texData.day || 'assets/earth_4k.jpg', true);
  const normalTex = loadDataTexture(texData.normal || 'assets/earth_normal_2048.jpg', false);
  const specularTex = loadDataTexture(texData.specular || 'assets/earth_specular_2048.jpg', false);
  const cloudsTex = loadDataTexture(texData.clouds || 'assets/clouds_4k.png', true);
  const lightsTex = loadDataTexture(texData.lights || 'assets/earth_lights_2048.png', true);

  // ---------------------------------------------------------------------------
  // 3. Full-Hero Silk Aurora Waves, Vertical Studio Beam & Horizon Spot Flare
  // ---------------------------------------------------------------------------
  const backdropGeo = new THREE.PlaneGeometry(1, 1, 1, 1);
  const backdropMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0.0 },
      uAspect: { value: 1.6 },
      uResolution: { value: new THREE.Vector2(1440, 900) },
      uGlobeCenterV: { value: 0.60 },
      uHorizonV: { value: 0.34 },
      uPedestalSpan: { value: 0.22 },
      uPointer: { value: new THREE.Vector2(0, 0) }
    },
    vertexShader: `
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uAspect;
      uniform vec2 uResolution;
      uniform float uGlobeCenterV;
      uniform float uHorizonV;
      uniform float uPedestalSpan;
      uniform vec2 uPointer;

      // Composites a sculpted translucent silk dune fold with sunlit brass crest edge
      vec3 composeSilkFold(
        vec3 bg,
        vec2 uv,
        float curveY,
        float rimFade,
        float bodyDepth,
        float shadeStrength,
        vec3 edgeTint,
        vec3 bodyTint
      ) {
        float dist = uv.y - curveY;
        float belowMask = smoothstep(0.008, -0.004, dist);

        // Front fold gently darkens/occludes underlying silk layers for real 3D fabric depth
        vec3 occludedBg = mix(bg, vec3(0.004, 0.024, 0.018), belowMask * shadeStrength);

        // Subsurface translucent emerald glow hugging directly beneath the fold ridge
        float bodyGlow = exp(-max(0.0, -dist) * bodyDepth) * belowMask;
        vec3 folded = occludedBg + bodyTint * bodyGlow;

        // Sharp upper specular champagne-gold crest highlight
        float rimCore = exp(-pow(abs(dist) / 0.0014, 1.5)) * rimFade;
        float rimBloom = exp(-abs(dist) / 0.011) * 0.22 * rimFade;
        return folded + edgeTint * (rimCore * 0.92 + rimBloom);
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
        float x = uv.x;
        float y = uv.y;

        // 1. Deep Obsidian Forest canvas backdrop (#022019 -> #01140F corners)
        float rad = length(vec2((x - 0.5) * uAspect, (y - 0.45)));
        vec3 col = mix(vec3(0.009, 0.056, 0.042), vec3(0.003, 0.024, 0.018), smoothstep(0.15, 1.15, rad));

        // Ambient emerald radial aura behind globe responding smoothly to pointer
        vec2 gPos = vec2(0.5 + uPointer.x * 0.045, uGlobeCenterV - uPointer.y * 0.03);
        vec2 gd = vec2((x - gPos.x) * uAspect, y - gPos.y);
        col += vec3(0.016, 0.115, 0.085) * exp(-dot(gd, gd) * 4.2);

        // Soft vertical jade studio spotlight descending top-center behind header onto globe top
        float dxBeam = (x - 0.5 - uPointer.x * 0.025) * uAspect;
        float beamProfile = exp(-dxBeam * dxBeam * 44.0);
        float beamVert = smoothstep(uGlobeCenterV + 0.04, 1.0, y);
        col += vec3(0.075, 0.26, 0.19) * beamProfile * beamVert * 0.72;

        // Interactive cursor micro-sheen over ambient space
        vec2 mPos = vec2(0.5 + uPointer.x * 0.35, 0.5 - uPointer.y * 0.35);
        vec2 md = vec2((x - mPos.x) * uAspect, y - mPos.y);
        col += vec3(0.03, 0.10, 0.07) * exp(-dot(md, md) * 6.5) * 0.35;

        // 2. Sculpted Multi-Layered Emerald Silk Waves (Back-to-Front Layering)
        float px = clamp(x + uPointer.x * 0.018, 0.0, 1.0);
        float swayA = sin(px * 3.6 - uTime * 0.24) * 0.008;
        float swayB = cos(px * 3.2 + uTime * 0.20) * 0.007;

        // Fold 0: Giant soft outer right-wing atmospheric curtain rising behind right orbit
        float fold0Y = 0.65 * smoothstep(0.52, 1.02, px) + 0.02 * sin(px * 4.0) - 0.02;
        col = composeSilkFold(
          col, uv, fold0Y,
          smoothstep(0.54, 0.96, x) * 0.22,
          3.4, 0.45,
          vec3(0.22, 0.45, 0.35),
          vec3(0.022, 0.115, 0.085) * smoothstep(0.50, 0.98, x)
        );

        // Fold 1: Back-left steep diagonal silk ribbon (from left y=0.38 toward x=0.38 bottom)
        float fold1Y = 0.38 * pow(max(0.0, 1.0 - smoothstep(-0.04, 0.42, px)), 1.05) + swayA - 0.01;
        col = composeSilkFold(
          col, uv, fold1Y,
          smoothstep(0.42, 0.04, x) * 0.68,
          6.5, 0.72,
          vec3(0.84, 0.73, 0.48),
          vec3(0.042, 0.185, 0.135) * smoothstep(0.45, 0.0, x)
        );

        // Subtle center dampening on portrait viewports so mobile text sits over velvety emerald
        float centerCrestMute = mix(smoothstep(0.06, 0.38, abs(x - 0.5)), 1.0, smoothstep(0.65, 1.15, uAspect));

        // Fold 2: Back-right diagonal hill curving upward (from x=0.45 bottom to right y=0.39)
        float fold2Y = 0.40 * smoothstep(0.44, 1.02, px) + 0.015 * sin(px * 5.2 + 0.3) + swayB - 0.015;
        col = composeSilkFold(
          col, uv, fold2Y,
          smoothstep(0.46, 0.96, x) * 0.56 * centerCrestMute,
          6.2, 0.70,
          vec3(0.55, 0.72, 0.58),
          vec3(0.036, 0.175, 0.125) * smoothstep(0.42, 0.98, x)
        );

        // Fold 3: Front-left convex silk wave crossing ahead of Fold 1 beneath bottom center
        float fold3Y = 0.285 * pow(max(0.0, 1.0 - smoothstep(-0.04, 0.56, px)), 1.12) - 0.014 * sin(px * 6.0) - swayB - 0.01;
        float fold3Crest = smoothstep(0.52, 0.06, x) * smoothstep(0.0, 0.10, x + 0.05) * 0.85 * mix(0.42, 1.0, centerCrestMute);
        col = composeSilkFold(
          col, uv, fold3Y,
          fold3Crest,
          5.8, 0.86,
          vec3(0.92, 0.80, 0.54),
          vec3(0.048, 0.205, 0.148) * smoothstep(0.55, 0.0, x)
        );

        // Fold 4: Foreground-right iconic arched silk hill with bright champagne crest around x=0.88
        float rightArch = smoothstep(0.43, 0.89, px) * (1.0 - 0.085 * smoothstep(0.87, 1.02, px));
        float fold4Y = 0.235 * rightArch + 0.010 * sin(px * 7.0) + swayA - 0.008;
        float fold4Crest = smoothstep(0.46, 0.86, x) * 0.96 * mix(0.42, 1.0, centerCrestMute);
        col = composeSilkFold(
          col, uv, fold4Y,
          fold4Crest,
          5.4, 0.90,
          vec3(0.96, 0.86, 0.62),
          vec3(0.055, 0.225, 0.160) * smoothstep(0.44, 0.96, x)
        );

        // 3. Concentrated Warm Light Burst Horizon Pedestal Directly Underneath Globe
        float hDy = y - uHorizonV;
        float hDx = (x - 0.5) / max(0.10, uPedestalSpan);
        float spotCenter = exp(-hDx * hDx * 9.5) * exp(-hDy * hDy * 5200.0);
        float thinBeam = exp(-hDx * hDx * 1.9) * exp(-hDy * hDy * 54000.0);
        float warmAura = exp(-hDx * hDx * 2.4) * exp(-hDy * hDy * 850.0);

        col += vec3(0.12, 0.24, 0.18) * warmAura * 0.45;
        col += vec3(0.92, 0.79, 0.52) * spotCenter * 0.95;
        col += vec3(1.0, 0.97, 0.90) * (thinBeam * 0.92 + spotCenter * 0.65);

        // 4. Discrete Clean Outer-Space Star Pinpoints matching reference corners
        vec2 starCoords[6];
        starCoords[0] = vec2(0.195, 0.685);
        starCoords[1] = vec2(0.172, 0.530);
        starCoords[2] = vec2(0.245, 0.485);
        starCoords[3] = vec2(0.785, 0.565);
        starCoords[4] = vec2(0.840, 0.665);
        starCoords[5] = vec2(0.818, 0.435);

        for (int s = 0; s < 6; s++) {
          vec2 sd = vec2((x - starCoords[s].x) * uAspect, y - starCoords[s].y);
          float r2 = dot(sd, sd);
          float core = exp(-r2 * 185000.0);
          float halo = exp(-r2 * 24000.0) * 0.24;
          float twinkle = 0.80 + 0.20 * sin(uTime * 0.9 + float(s) * 2.3);
          col += vec3(0.99, 0.93, 0.76) * (core + halo) * twinkle;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthWrite: false,
    depthTest: false
  });
  const backdropPlane = new THREE.Mesh(backdropGeo, backdropMat);
  backdropPlane.position.set(0, 0, -5.0);
  backdropPlane.renderOrder = -10;
  scene.add(backdropPlane);

  // ---------------------------------------------------------------------------
  // 4. Floating 3D Night-Emerald Earth with Blazing Gold City Lights
  // ---------------------------------------------------------------------------
  const segW = isSmallScreen ? 64 : 96;
  const segH = isSmallScreen ? 48 : 64;
  const earthRadius = 1.0;

  const planetGroup = new THREE.Group();
  planetGroup.rotation.set(0.0, 0.0, -0.02);
  scene.add(planetGroup);

  // Pitch Earth North (+21 deg N) so India sits dead-center on load
  const earthTiltGroup = new THREE.Group();
  earthTiltGroup.rotation.x = 0.36;
  planetGroup.add(earthTiltGroup);

  const globeGeo = new THREE.SphereGeometry(earthRadius, segW, segH);
  const earthSurfaceMat = new THREE.ShaderMaterial({
    uniforms: {
      uDayMap: { value: dayTex },
      uNormalMap: { value: normalTex },
      uSpecularMap: { value: specularTex },
      uCloudsMap: { value: cloudsTex },
      uNightMap: { value: lightsTex },
      uSunDir: { value: sunDirection.clone() },
      uCloudOffset: { value: 0.0 }
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform sampler2D uDayMap;
      uniform sampler2D uNormalMap;
      uniform sampler2D uSpecularMap;
      uniform sampler2D uCloudsMap;
      uniform sampler2D uNightMap;
      uniform vec3 uSunDir;
      uniform float uCloudOffset;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      vec3 perturbNormal(vec3 p, vec3 n, vec2 uv) {
        vec3 mapN = texture2D(uNormalMap, uv).xyz * 2.0 - 1.0;
        mapN.xy *= 0.92;
        vec3 dp1 = dFdx(p);
        vec3 dp2 = dFdy(p);
        vec2 duv1 = dFdx(uv);
        vec2 duv2 = dFdy(uv);
        vec3 dp2perp = cross(dp2, n);
        vec3 dp1perp = cross(n, dp1);
        vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
        vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
        float invmax = inversesqrt(max(dot(T, T), dot(B, B)));
        mat3 tbn = mat3(T * invmax, B * invmax, n);
        return normalize(tbn * mapN);
      }

      void main() {
        vec3 sun = normalize(uSunDir);
        vec3 geomN = normalize(vWorldNormal);
        vec3 bumpedN = perturbNormal(vWorldPos, geomN, vUv);
        vec3 viewDir = normalize(cameraPosition - vWorldPos);

        vec3 dayColor = texture2D(uDayMap, vUv).rgb;
        vec3 nightSample = texture2D(uNightMap, vUv).rgb;
        float oceanMask = texture2D(uSpecularMap, vUv).r;

        // Live cloud shadow modulation
        vec2 shadowUv = vec2(vUv.x + uCloudOffset - 0.002, vUv.y - 0.002);
        float cloudShadow = 1.0 - smoothstep(0.22, 0.90, texture2D(uCloudsMap, shadowUv).a) * 0.25;

        float sunAngle = dot(geomN, sun);
        float bumpShade = clamp(dot(bumpedN, sun) * 0.5 + 0.5, 0.0, 1.0);
        float viewGrazing = 1.0 - max(dot(geomN, viewDir), 0.0);

        // Deep Obsidian Forest (#021913) glossy oceans vs dark jade relief landmasses
        float lum = dot(dayColor, vec3(0.299, 0.587, 0.114));
        vec3 oceanAlbedo = mix(vec3(0.003, 0.025, 0.019), vec3(0.012, 0.072, 0.055), smoothstep(-0.4, 0.65, sunAngle));
        vec3 landAlbedo = mix(vec3(0.016, 0.068, 0.050), vec3(0.088, 0.185, 0.132), clamp(lum * 1.4, 0.0, 1.0));
        landAlbedo += vec3(0.18, 0.28, 0.22) * smoothstep(0.42, 0.88, lum) * 0.38;

        vec3 surfaceAlbedo = mix(landAlbedo, oceanAlbedo, smoothstep(0.20, 0.65, oceanMask));

        // Subtle studio hemisphere illumination keeping night-globe contrast dramatic
        float studioKey = smoothstep(-0.45, 0.72, sunAngle);
        vec3 litSurface = surfaceAlbedo * mix(0.28, 1.15, studioKey) * mix(0.80, 1.22, bumpShade) * cloudShadow;

        // Crisp specular reflection on Atlantic ocean basin toward top highlight
        vec3 halfVec = normalize(sun + viewDir);
        float spec = pow(max(dot(bumpedN, halfVec), 0.0), 28.0) * smoothstep(0.45, 0.9, oceanMask);
        litSurface += vec3(0.22, 0.44, 0.36) * spec * 0.32;

        // Blazing warm gold & amber metropolitan night-lights (Atlantic/Europe/Americas/Nile)
        float lightLum = dot(nightSample, vec3(0.299, 0.587, 0.114));
        float crispDots = pow(max(lightLum - 0.04, 0.0) * 2.35, 0.92);
        vec3 goldCities = mix(vec3(0.92, 0.68, 0.30), vec3(1.0, 0.89, 0.60), clamp(crispDots * 0.9, 0.0, 1.0));
        vec3 cityGlow = goldCities * crispDots * 3.85;

        // Thin razor-crisp photographic atmospheric edge (no thick cartoon green border)
        float rimSharp = pow(viewGrazing, 3.8);
        float rimWarmAngle = smoothstep(-0.25, 0.75, geomN.x - geomN.y * 0.45);
        float rimCoolTop = smoothstep(-0.20, 0.75, geomN.y - geomN.x * 0.25);
        vec3 rimColor = mix(vec3(0.32, 0.62, 0.48), vec3(0.92, 0.82, 0.56), rimWarmAngle * 0.75);
        vec3 rimContribution = rimColor * rimSharp * mix(0.48, 1.18, max(rimCoolTop, rimWarmAngle * 0.75));

        vec3 finalColor = litSurface + cityGlow + rimContribution;
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `
  });

  const earthMesh = new THREE.Mesh(globeGeo, earthSurfaceMat);
  // Center India (~78°E) prominently in the middle on load
  earthMesh.rotation.y = -Math.PI - 0.16;
  earthTiltGroup.add(earthMesh);

  // Subtle Wispy Cloud Layer
  const cloudsGeo = new THREE.SphereGeometry(earthRadius * 1.007, segW, segH);
  const cloudsMat = new THREE.ShaderMaterial({
    uniforms: {
      uCloudsMap: { value: cloudsTex },
      uSunDir: { value: sunDirection.clone() }
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform sampler2D uCloudsMap;
      uniform vec3 uSunDir;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        float density = texture2D(uCloudsMap, vUv).a;
        float sunDot = dot(vWorldNormal, normalize(uSunDir));
        float grazing = 1.0 - max(dot(vWorldNormal, vViewDir), 0.0);
        float dayLight = smoothstep(-0.35, 0.60, sunDot);
        vec3 cloudColor = mix(vec3(0.08, 0.22, 0.17), vec3(0.84, 0.90, 0.85), dayLight);
        float alpha = smoothstep(0.24, 0.92, density) * mix(0.10, 0.30, max(dayLight, grazing * 0.28));
        gl_FragColor = vec4(cloudColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false
  });
  const cloudsMesh = new THREE.Mesh(cloudsGeo, cloudsMat);
  cloudsMesh.rotation.y = -1.05;
  earthTiltGroup.add(cloudsMesh);

  // Subtle Soft Thin Atmospheric Shell (tight 1.018R, warm edge without green neon ring)
  const outerHaloGeo = new THREE.SphereGeometry(earthRadius * 1.018, segW, segH);
  const outerHaloMat = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        float d = max(dot(-vWorldNormal, vViewDir), 0.0);
        float glow = pow(clamp(d / 0.24, 0.0, 1.0), 3.0);
        float warmSide = smoothstep(-0.3, 0.65, vWorldNormal.x - vWorldNormal.y * 0.35);
        vec3 col = mix(vec3(0.28, 0.56, 0.45), vec3(0.92, 0.80, 0.52), warmSide * 0.65);
        gl_FragColor = vec4(col, glow * 0.28);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  planetGroup.add(new THREE.Mesh(outerHaloGeo, outerHaloMat));

  // ---------------------------------------------------------------------------
  // 5. Real 3D Wide Sweeping Orbital Ring, Hairlines & Luminous Gold Dust Spray
  // ---------------------------------------------------------------------------
  const orbitSystem = new THREE.Group();
  planetGroup.add(orbitSystem);

  function createIlluminatedOrbitMat(phasePeak, arcSpread, baseAlpha, peakIntensity, isHalo) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uPeak: { value: phasePeak },
        uSpread: { value: arcSpread },
        uBaseAlpha: { value: baseAlpha },
        uPeakIntensity: { value: peakIntensity }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uPeak;
        uniform float uSpread;
        uniform float uBaseAlpha;
        uniform float uPeakIntensity;
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;

        void main() {
          float angle = vUv.x * 6.2831853;
          float diff = atan(sin(angle - (uPeak + uTime * 0.03)), cos(angle - (uPeak + uTime * 0.03)));
          float arcGlow = exp(-pow(diff / uSpread, 2.0));

          vec3 vDir = normalize(cameraPosition - vWorldPos);
          float facing = abs(dot(normalize(vWorldNormal), vDir));
          float crossFalloff = ${isHalo ? 'pow(facing, 2.4)' : 'pow(facing, 0.85)'};

          vec3 dimBrass = vec3(0.60, 0.49, 0.30);
          vec3 warmGold = vec3(0.96, 0.80, 0.48);
          vec3 ivoryHot = vec3(1.0, 0.96, 0.85);

          vec3 col = mix(dimBrass, warmGold, clamp(arcGlow * 1.35, 0.0, 1.0));
          col = mix(col, ivoryHot, pow(arcGlow, 2.0));

          float alpha = (uBaseAlpha + arcGlow * uPeakIntensity) * crossFalloff;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
  }

  // Primary Sweeping Golden Orbital Arc (wide 1.84R, angled diagonally 8 o'clock -> 2 o'clock)
  const mainOrbitTiltZ = new THREE.Group();
  mainOrbitTiltZ.rotation.z = 0.41;
  orbitSystem.add(mainOrbitTiltZ);

  const mainOrbitHolder = new THREE.Group();
  mainOrbitHolder.rotation.x = 0.34;
  mainOrbitTiltZ.add(mainOrbitHolder);

  // Peak u=0.82 illuminates sweeping front-right belt & left-front wing warmly while back fades thin
  const primaryCoreMat = createIlluminatedOrbitMat(0.82, 0.95, 0.14, 2.15, false);
  const primaryCoreGeo = new THREE.TorusGeometry(1.84, 0.0125, 16, 200);
  primaryCoreGeo.rotateX(Math.PI / 2);
  mainOrbitHolder.add(new THREE.Mesh(primaryCoreGeo, primaryCoreMat));

  const primaryHaloMat = createIlluminatedOrbitMat(0.82, 0.88, 0.03, 0.85, true);
  const primaryHaloGeo = new THREE.TorusGeometry(1.84, 0.068, 16, 200);
  primaryHaloGeo.rotateX(Math.PI / 2);
  mainOrbitHolder.add(new THREE.Mesh(primaryHaloGeo, primaryHaloMat));

  // Two Delicate Thin Brass Elliptical Orbit Hairlines
  function addHairlineOrbit(radius, tiltX, tiltY, tiltZ, opacity) {
    const geo = new THREE.TorusGeometry(radius, 0.0022, 8, 180);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xC6A86E,
      transparent: true,
      opacity: opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.order = 'ZYX';
    mesh.rotation.set(tiltX, tiltY, tiltZ);
    orbitSystem.add(mesh);
  }

  // Wide aligned outer brass ellipse + opposing counter-tilted thin ellipse
  addHairlineOrbit(2.04, 0.36, -0.04, 0.30, 0.30);
  addHairlineOrbit(1.92, 0.44, 0.10, -0.46, 0.25);

  // Fine Champagne-Gold Stardust Spray Trailing Wing Tips of Main Orbit
  const dustCount = isSmallScreen ? 180 : 280;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustSeeds = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    // Cluster delicately near outer left (-X) and upper-right (+X) sweeping wings
    const wingPick = (i % 2 === 0) ? 0.05 : Math.PI;
    const spreadAng = (Math.sin(i * 19.3) * 0.72);
    const ang = wingPick + spreadAng;
    const rSpread = 1.84 + Math.cos(i * 7.1) * 0.18 * Math.sin(i * 3.1);
    const ySpread = Math.sin(i * 13.7) * 0.11;
    dustPositions[i * 3] = Math.cos(ang) * rSpread;
    dustPositions[i * 3 + 1] = ySpread;
    dustPositions[i * 3 + 2] = Math.sin(ang) * rSpread;
    dustSeeds[i] = 0.25 + 0.75 * Math.abs(Math.sin(i * 5.9));
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeeds, 1));

  const dustMat = new THREE.ShaderMaterial({
    uniforms: {
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uTime: { value: 0.0 }
    },
    vertexShader: `
      attribute float aSeed;
      varying float vSeed;
      uniform float uPixelRatio;
      void main() {
        vSeed = aSeed;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = (4.2 * aSeed + 1.4) * uPixelRatio * (7.5 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying float vSeed;
      uniform float uTime;
      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float dist = length(c);
        if (dist > 0.5) discard;
        float glow = pow(1.0 - dist * 2.0, 2.5);
        float pulse = 0.62 + 0.38 * sin(uTime * 1.5 + vSeed * 9.0);
        gl_FragColor = vec4(vec3(0.99, 0.87, 0.58), glow * pulse * 0.88);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const orbitDust = new THREE.Points(dustGeo, dustMat);
  mainOrbitHolder.add(orbitDust);

  // ---------------------------------------------------------------------------
  // 6. Responsive Viewport Layout Solver (Cleanly Fits Globe + Wide 2.04R Rings)
  // ---------------------------------------------------------------------------
  let baseCamZ = 9.0;
  let basePlanetY = 0.60;

  function syncStageAndFraming() {
    const heroRect = heroSection ? heroSection.getBoundingClientRect() : mount.getBoundingClientRect();
    const w = Math.max(heroRect.width, 280);
    const h = Math.max(heroRect.height, 480);
    const aspect = w / h;

    camera.aspect = aspect;
    const fovRad = THREE.MathUtils.degToRad(fovDeg);
    const tanHalfFov = Math.tan(fovRad * 0.5);

    const headerRect = siteHeader ? siteHeader.getBoundingClientRect() : null;
    const lockupRect = heroLockup ? heroLockup.getBoundingClientRect() : null;

    const topGapPx = (headerRect ? headerRect.bottom - heroRect.top : 80) + (w < 640 ? 8 : 14);
    const lockupTopPx = lockupRect ? lockupRect.top - heroRect.top : h * 0.65;
    const horizonPx = Math.max(topGapPx + 170, lockupTopPx - 12);
    const orbitBayH = Math.max(165, horizonPx - topGapPx);

    // Ensure wide 2.04R rings fit cleanly inside mobile & desktop widths without clipping
    const maxRingHorizPx = w * 0.46;
    const radiusFromWidth = maxRingHorizPx / 2.02;
    const radiusFromHeight = orbitBayH * 0.415;
    const targetRadiusPx = Math.max(72, Math.min(radiusFromWidth, radiusFromHeight));

    const visibleHeightAtZ0 = (earthRadius * h) / targetRadiusPx;
    baseCamZ = visibleHeightAtZ0 / (2.0 * tanHalfFov);

    const globeCenterPx = topGapPx + orbitBayH * 0.48;
    basePlanetY = (0.5 - globeCenterPx / h) * visibleHeightAtZ0;

    // Cover frustum behind hero cleanly
    const distToBackdrop = baseCamZ - backdropPlane.position.z;
    const hBg = 2.0 * distToBackdrop * tanHalfFov * 1.15;
    backdropPlane.scale.set(hBg * aspect, hBg, 1);

    backdropMat.uniforms.uAspect.value = aspect;
    backdropMat.uniforms.uGlobeCenterV.value = 1.0 - globeCenterPx / h;
    backdropMat.uniforms.uHorizonV.value = 1.0 - horizonPx / h;
    backdropMat.uniforms.uPedestalSpan.value = Math.max(0.18, (targetRadiusPx * 1.55) / w);

    camera.position.z = baseCamZ;
    planetGroup.position.y = basePlanetY;
    camera.updateProjectionMatrix();

    const dpr = Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    backdropMat.uniforms.uResolution.value.set(w * dpr, h * dpr);
    renderer.setSize(w, h, false);
  }

  syncStageAndFraming();
  window.addEventListener('resize', syncStageAndFraming);

  // ---------------------------------------------------------------------------
  // 7. GSAP Entrance Choreography & ScrollTrigger Camera Depth Flight
  // ---------------------------------------------------------------------------
  const animState = {
    globeScale: prefersReducedMotion ? 1.0 : 0.93,
    riseY: prefersReducedMotion ? 0 : -0.14,
    scrollProgress: 0
  };

  if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
    gsap.from('.hero-anim', {
      y: 14,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    gsap.to(animState, {
      globeScale: 1.0,
      riseY: 0,
      duration: 1.35,
      ease: 'power3.out'
    });

    if (typeof ScrollTrigger !== 'undefined' && heroSection) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.to(animState, {
        scrollProgress: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 8. Click-and-Drag / Hold-Scroll 360° Rotation Locked in Center
  //    Globe stays stuck in the middle; no hover effect before clicking.
  // ---------------------------------------------------------------------------
  const dragState = {
    active: false,
    lastX: 0,
    lastY: 0
  };

  if (heroSection && !prefersReducedMotion) {
    heroSection.style.cursor = 'grab';

    heroSection.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button, input, select, textarea')) return;
      dragState.active = true;
      dragState.lastX = e.clientX;
      dragState.lastY = e.clientY;
      heroSection.style.cursor = 'grabbing';
      try {
        heroSection.setPointerCapture(e.pointerId);
      } catch (err) {}
    });

    heroSection.addEventListener('pointermove', (e) => {
      if (!dragState.active) return;
      const dx = e.clientX - dragState.lastX;
      const dy = e.clientY - dragState.lastY;
      dragState.lastX = e.clientX;
      dragState.lastY = e.clientY;

      // Full 360-degree 3D rotation in place (Earth stays locked in center)
      earthMesh.rotation.y += dx * 0.0085;
      cloudsMesh.rotation.y += dx * 0.0085;
      earthTiltGroup.rotation.x += dy * 0.0085;
    });

    // While holding click, scrolling also rotates the Earth in place
    heroSection.addEventListener(
      'wheel',
      (e) => {
        if (!dragState.active) return;
        e.preventDefault();
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        earthMesh.rotation.y += delta * 0.0045;
        cloudsMesh.rotation.y += delta * 0.0045;
      },
      { passive: false }
    );

    function endDrag(e) {
      if (!dragState.active) return;
      dragState.active = false;
      heroSection.style.cursor = 'grab';
      try {
        heroSection.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }

    heroSection.addEventListener('pointerup', endDrag);
    heroSection.addEventListener('pointercancel', endDrag);
  }

  // ---------------------------------------------------------------------------
  // 9. GPU-Efficient Render Loop (Paused When Hero Scrolled Off-Screen)
  // ---------------------------------------------------------------------------
  const clock = new THREE.Clock();
  let totalTime = 0;
  let animId = null;

  function renderFrame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    totalTime += dt;

    if (!prefersReducedMotion) {
      const spin = dt * 0.015;
      earthMesh.rotation.y += spin;
      cloudsMesh.rotation.y += spin * 1.45;
      orbitDust.rotation.y += dt * 0.022;

      earthSurfaceMat.uniforms.uCloudOffset.value =
        (cloudsMesh.rotation.y - earthMesh.rotation.y) / (Math.PI * 2);

      backdropMat.uniforms.uTime.value = totalTime;
      primaryCoreMat.uniforms.uTime.value = totalTime;
      primaryHaloMat.uniforms.uTime.value = totalTime;
      dustMat.uniforms.uTime.value = totalTime;

      orbitSystem.rotation.z = Math.sin(totalTime * 0.25) * 0.016;
    }

    const s = animState.globeScale;
    planetGroup.scale.setScalar(s);
    planetGroup.position.x = 0;
    planetGroup.position.y = basePlanetY + animState.riseY + animState.scrollProgress * 0.35;

    camera.position.z = baseCamZ - animState.scrollProgress * 1.4;
    camera.position.x = 0;
    camera.position.y = -animState.scrollProgress * 0.25;
    camera.lookAt(0, -animState.scrollProgress * 0.15, 0);

    const distBg = camera.position.z - backdropPlane.position.z;
    const hBg = 2.0 * distBg * Math.tan(THREE.MathUtils.degToRad(fovDeg * 0.5)) * 1.15;
    backdropPlane.position.x = camera.position.x;
    backdropPlane.position.y = camera.position.y;
    backdropPlane.scale.set(hBg * camera.aspect, hBg, 1);

    renderer.render(scene, camera);

    if (!prefersReducedMotion) {
      animId = window.requestAnimationFrame(renderFrame);
    }
  }

  let isHeroVisible = true;
  if ('IntersectionObserver' in window && heroSection) {
    const observer = new IntersectionObserver(
      (entries) => {
        const nowVisible = entries[0] && entries[0].isIntersecting;
        if (nowVisible && !isHeroVisible) {
          isHeroVisible = true;
          clock.getDelta();
          if (!animId && !prefersReducedMotion) animId = window.requestAnimationFrame(renderFrame);
        } else if (!nowVisible && isHeroVisible) {
          isHeroVisible = false;
          if (animId) {
            window.cancelAnimationFrame(animId);
            animId = null;
          }
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(heroSection);
  }

  renderFrame();
})();
