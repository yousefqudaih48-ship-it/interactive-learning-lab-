import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const ELEMENTS = {
  H: 0xf2f5f3,
  O: 0xe4574a,
  N: 0x3979c5,
  C: 0x35434a,
  S: 0xe2bd55
};

function formulaAtoms(formula) {
  const normalized = String(formula || '').replace(/[₀-₉]/g, d => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(d)));
  const atoms = [];
  for (const match of normalized.matchAll(/([A-Z][a-z]?)(\d*)/g)) {
    const count = Math.min(4, Math.max(1, Number(match[2] || 1)));
    for (let i = 0; i < count; i++) atoms.push(match[1]);
  }
  return atoms.length ? atoms : ['H'];
}

function makeMolecule(formula, materials) {
  const group = new THREE.Group();
  const atoms = formulaAtoms(formula);
  const positions = atoms.length === 1
    ? [[0, 0, 0]]
    : atoms.length === 2
      ? [[-.22, 0, 0], [.22, 0, 0]]
      : atoms.map((_, i) => {
          const angle = (i / atoms.length) * Math.PI * 2;
          return [Math.cos(angle) * .25, i === 0 ? .1 : -.08, Math.sin(angle) * .2];
        });

  atoms.forEach((element, i) => {
    const radius = element === 'H' ? .105 : .16;
    const atom = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 14), materials[element] || materials.C);
    atom.position.set(...positions[i]);
    atom.castShadow = true;
    group.add(atom);
    if (i > 0) {
      const start = new THREE.Vector3(...positions[0]);
      const end = new THREE.Vector3(...positions[i]);
      const direction = new THREE.Vector3().subVectors(end, start);
      const bond = new THREE.Mesh(
        new THREE.CylinderGeometry(.025, .025, direction.length(), 8),
        materials.bond
      );
      bond.position.copy(start).add(end).multiplyScalar(.5);
      bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
      group.add(bond);
    }
  });
  return group;
}

export default function BalanceScale3D({ tilt = 0, balanced = false, leftItems = [], rightItems = [] }) {
  const host = useRef(null);
  const tiltRef = useRef(tilt);
  const leftItemsRef = useRef(leftItems);
  const rightItemsRef = useRef(rightItems);
  const contentsRef = useRef({ left: null, right: null });

  tiltRef.current = tilt;
  leftItemsRef.current = leftItems;
  rightItemsRef.current = rightItems;

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0b2028, 11, 25);

    const camera = new THREE.PerspectiveCamera(42, 1, .1, 60);
    camera.position.set(4.8, 3.35, 7.3);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.35, 0);
    controls.enableDamping = true;
    controls.dampingFactor = .06;
    controls.enablePan = false;
    controls.minDistance = 5;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * .56;
    controls.minPolarAngle = Math.PI * .2;
    controls.autoRotate = false;
    controls.autoRotateSpeed = .65;
    renderer.domElement.addEventListener('pointerdown', () => { controls.autoRotate = false; }, { once: true });

    scene.add(new THREE.HemisphereLight(0xc8e8f1, 0x20332d, 1.05));
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(4, 7, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.PointLight(0xd9a24d, 14, 18);
    rim.position.set(-4, 3, -3);
    scene.add(rim);
    const fill = new THREE.PointLight(0x45bda9, 10, 18);
    fill.position.set(4, 2, -3);
    scene.add(fill);

    const material = (color, metalness = .45, roughness = .3) =>
      new THREE.MeshStandardMaterial({ color, metalness, roughness });
    const materials = {
      H: material(ELEMENTS.H, .12, .25),
      O: material(ELEMENTS.O, .18, .28),
      N: material(ELEMENTS.N, .2, .28),
      C: material(ELEMENTS.C, .35, .3),
      S: material(ELEMENTS.S, .45, .3),
      bond: material(0xb8c9c5, .6, .28),
      brass: material(0xc9973f, .82, .25),
      dark: material(0x263940, .65, .32),
      pan: material(0xb58a43, .7, .28)
    };

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.38, .26, 48), materials.dark);
    base.position.y = .13;
    base.castShadow = base.receiveShadow = true;
    scene.add(base);

    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, .045, 10, 56), materials.brass);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = .28;
    scene.add(baseRing);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(.09, .15, 2.35, 20), materials.brass);
    pillar.position.y = 1.48;
    pillar.castShadow = true;
    scene.add(pillar);

    const pivotCap = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 18), materials.brass);
    pivotCap.position.y = 2.68;
    pivotCap.castShadow = true;
    scene.add(pivotCap);

    const beamPivot = new THREE.Group();
    beamPivot.position.y = 2.62;
    scene.add(beamPivot);

    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.35, .11, .17), materials.brass);
    beam.castShadow = true;
    beamPivot.add(beam);

    [-2.58, 2.58].forEach(x => {
      const tip = new THREE.Mesh(new THREE.SphereGeometry(.105, 18, 14), materials.brass);
      tip.position.set(x, 0, 0);
      beamPivot.add(tip);
    });

    function makePan(sideX) {
      const group = new THREE.Group();
      group.position.set(sideX, 0, 0);
      const rodLength = .96;
      [-.38, 0, .38].forEach((offset, i) => {
        const top = new THREE.Vector3(offset, -.02, i === 1 ? .25 : -.2);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, rodLength, 8), materials.dark);
        rod.position.set(offset / 2, -rodLength / 2, top.z / 2);
        rod.rotation.z = Math.atan2(offset, rodLength);
        rod.rotation.x = -Math.atan2(top.z, rodLength);
        group.add(rod);
      });

      const dish = new THREE.Mesh(new THREE.CylinderGeometry(.72, .52, .14, 40), materials.pan);
      dish.position.y = -rodLength - .04;
      dish.castShadow = dish.receiveShadow = true;
      group.add(dish);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(.68, .035, 10, 48), materials.brass);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -rodLength + .035;
      group.add(rim);

      const content = new THREE.Group();
      content.position.y = -rodLength + .23;
      group.add(content);
      beamPivot.add(group);
      return { group, content };
    }

    const leftPan = makePan(-2.58);
    const rightPan = makePan(2.58);
    contentsRef.current = { left: leftPan.content, right: rightPan.content };

    function fillPan(target, items) {
      while (target.children.length) {
        const child = target.children.pop();
        target.remove(child);
        child.traverse(object => {
          if (object.geometry) object.geometry.dispose();
          if (object.material && !Array.isArray(object.material)) object.material.dispose();
        });
      }
      const visibleItems = (items || []).slice(0, 4);
      visibleItems.forEach((formula, index) => {
        const molecule = makeMolecule(formula, materials);
        const angle = (index / Math.max(visibleItems.length, 1)) * Math.PI * 2;
        const spread = visibleItems.length > 1 ? .36 : 0;
        molecule.position.set(Math.cos(angle) * spread, -.04 + (index % 2) * .08, Math.sin(angle) * spread);
        molecule.rotation.y = angle + .5;
        molecule.scale.setScalar(.001);
        molecule.userData.targetScale = visibleItems.length > 3 ? .72 : .9;
        target.add(molecule);
      });
    }

    fillPan(leftPan.content, leftItemsRef.current);
    fillPan(rightPan.content, rightItemsRef.current);

    const resize = () => {
      const width = Math.max(1, el.clientWidth);
      const height = Math.max(1, el.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    const clock = new THREE.Clock();
    let frame;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();
      const targetTilt = Math.max(-0.42, Math.min(0.42, Number(tiltRef.current) || 0));
      beamPivot.rotation.z += (targetTilt - beamPivot.rotation.z) * .09;
      [leftPan, rightPan].forEach(pan => {
        pan.group.rotation.z = -beamPivot.rotation.z;
        pan.content.children.forEach(molecule => {
          const current = molecule.scale.x;
          const target = molecule.userData.targetScale || .9;
          const next = current + (target - current) * .075;
          molecule.scale.setScalar(next);
        });
      });
      pivotCap.rotation.y = time * .35;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      scene.traverse(object => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach(m => m.dispose());
          else object.material.dispose();
        }
      });
      contentsRef.current = { left: null, right: null };
    };
  }, []);

  useEffect(() => {
    const { left, right } = contentsRef.current;
    if (!left || !right) return;
    const rebuild = (target, items) => {
      while (target.children.length) {
        const child = target.children.pop();
        target.remove(child);
        child.traverse(object => {
          if (object.geometry) object.geometry.dispose();
          if (object.material && !Array.isArray(object.material)) object.material.dispose();
        });
      }
      const materials = {
        H: new THREE.MeshStandardMaterial({ color: ELEMENTS.H }),
        O: new THREE.MeshStandardMaterial({ color: ELEMENTS.O }),
        N: new THREE.MeshStandardMaterial({ color: ELEMENTS.N }),
        C: new THREE.MeshStandardMaterial({ color: ELEMENTS.C }),
        S: new THREE.MeshStandardMaterial({ color: ELEMENTS.S }),
        bond: new THREE.MeshStandardMaterial({ color: 0xb8c9c5, metalness: .5 })
      };
      (items || []).slice(0, 4).forEach((formula, index, list) => {
        const molecule = makeMolecule(formula, materials);
        const angle = (index / Math.max(list.length, 1)) * Math.PI * 2;
        const spread = list.length > 1 ? .36 : 0;
        molecule.position.set(Math.cos(angle) * spread, -.04 + (index % 2) * .08, Math.sin(angle) * spread);
        molecule.rotation.y = angle + .5;
        molecule.scale.setScalar(.001);
        molecule.userData.targetScale = list.length > 3 ? .72 : .9;
        target.add(molecule);
      });
    };
    rebuild(left, leftItems);
    rebuild(right, rightItems);
  }, [leftItems, rightItems]);

  return <div className={'balance-3d ' + (balanced ? 'is-balanced' : '')} ref={host} aria-label="ميزان كيميائي ثلاثي الأبعاد قابل للتدوير" />;
}
