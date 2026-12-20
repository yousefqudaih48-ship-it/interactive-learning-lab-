import{useEffect,useRef}from'react';import*as THREE from'three';
export default function Scene3D(){
 const host=useRef(null);
 useEffect(()=>{
  const el=host.current;if(!el)return;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(38,el.clientWidth/el.clientHeight,.1,100);camera.position.set(0,1.3,8);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(el.clientWidth,el.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;el.appendChild(renderer.domElement);
  scene.add(new THREE.AmbientLight(0xffffff,1.6));
  const light=new THREE.PointLight(0x8fe6d5,35,30);light.position.set(4,5,6);scene.add(light);
  const glow=new THREE.PointLight(0x9a8cff,20,24);glow.position.set(-5,-2,2);scene.add(glow);
  const group=new THREE.Group();scene.add(group);
  const atom=(color,r,p)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,48,48),new THREE.MeshStandardMaterial({color,roughness:.25,metalness:.08}));m.position.set(...p);group.add(m)};
  const bond=(a,b)=>{const s=new THREE.Vector3(...a),e=new THREE.Vector3(...b),d=new THREE.Vector3().subVectors(e,s);const m=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,d.length(),24),new THREE.MeshStandardMaterial({color:0xb8d2d1,metalness:.5,roughness:.25}));m.position.copy(s).add(e).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());group.add(m)};
  const o=[0,0,0],h1=[-1.05,.72,.12],h2=[1.05,.72,-.12];bond(o,h1);bond(o,h2);atom(0x54c9b5,.78,o);atom(0xf1f5f3,.39,h1);atom(0xf1f5f3,.39,h2);
  let down=false,px=0,py=0,rx=0,ry=0;
  const pd=e=>{down=true;px=e.clientX;py=e.clientY;el.setPointerCapture?.(e.pointerId)};
  const pm=e=>{if(!down)return;ry+=(e.clientX-px)*.008;rx+=(e.clientY-py)*.008;px=e.clientX;py=e.clientY};
  const pu=()=>down=false;
  el.addEventListener('pointerdown',pd);window.addEventListener('pointermove',pm);window.addEventListener('pointerup',pu);window.addEventListener('pointercancel',pu);
  const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)};
  const obs=new ResizeObserver(resize);obs.observe(el);
  let frame;const animate=()=>{frame=requestAnimationFrame(animate);if(!down)ry+=.0025;group.rotation.y=ry;group.rotation.x=rx+Math.sin(Date.now()*.0006)*.08;renderer.render(scene,camera)};animate();
  return()=>{cancelAnimationFrame(frame);obs.disconnect();el.removeEventListener('pointerdown',pd);window.removeEventListener('pointermove',pm);window.removeEventListener('pointerup',pu);window.removeEventListener('pointercancel',pu);renderer.dispose();renderer.domElement.remove();group.traverse(o=>{o.geometry?.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}})};
 },[]);
 return <div className="scene" ref={host} aria-label="نموذج ثلاثي الأبعاد لجزيء الماء"><span>اسحب لتدوير الجزيء</span></div>
}