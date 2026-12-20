import{useEffect,useRef}from'react';import*as THREE from'three';
export default function BalanceScale3D({tilt=0,balanced=false}){
 const host=useRef(null),tiltRef=useRef(tilt);
 tiltRef.current=tilt;
 useEffect(()=>{
  const el=host.current;if(!el)return;
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(34,el.clientWidth/el.clientHeight,.1,100);camera.position.set(0,2.15,7.8);camera.lookAt(0,1.15,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(el.clientWidth,el.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;el.appendChild(renderer.domElement);
  scene.add(new THREE.AmbientLight(0xffffff,1.8));const key=new THREE.DirectionalLight(0x9ce8d4,3.2);key.position.set(-3,5,5);scene.add(key);const fill=new THREE.PointLight(0x8d83ff,18,18);fill.position.set(4,2,3);scene.add(fill);
  const mat=(color,metalness=.35,roughness=.3)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
  const gold=mat(0xd9b77b,.72,.24),mint=mat(0x78d2bc,.55,.25),dark=mat(0x29464a,.55,.3),panMat=mat(0xa6d9ca,.55,.28);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.08,.22,48),dark);base.position.y=.16;scene.add(base);
  const foot=new THREE.Mesh(new THREE.CylinderGeometry(.23,.34,.18,32),gold);foot.position.y=.34;scene.add(foot);
  const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.075,.11,1.65,24),gold);pillar.position.y=1.2;scene.add(pillar);
  const pivot=new THREE.Mesh(new THREE.SphereGeometry(.19,32,24),mint);pivot.position.y=2.12;scene.add(pivot);
  const beamGroup=new THREE.Group();beamGroup.position.set(0,2.12,0);scene.add(beamGroup);
  const beam=new THREE.Mesh(new THREE.BoxGeometry(4.35,.12,.18),gold);beamGroup.add(beam);
  const capGeo=new THREE.SphereGeometry(.13,24,20);
  for(const x of [-2.08,2.08]){const cap=new THREE.Mesh(capGeo,mint);cap.position.set(x,0,0);beamGroup.add(cap)}
  const makePan=x=>{
   const cable=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.95,12),mint);cable.position.set(x,-.53,0);beamGroup.add(cable);
   const panGroup=new THREE.Group();panGroup.position.set(x,-1.04,0);beamGroup.add(panGroup);
   const dish=new THREE.Mesh(new THREE.CylinderGeometry(.62,.52,.1,48,1,true),panMat);dish.position.y=-.02;panGroup.add(dish);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(.59,.035,10,48),gold);rim.rotation.x=Math.PI/2;rim.position.y=.03;panGroup.add(rim);
   const plate=new THREE.Mesh(new THREE.CylinderGeometry(.52,.52,.035,48),dark);plate.position.y=-.075;panGroup.add(plate);
  };
  makePan(-2.08);makePan(2.08);
  const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)};
  const obs=new ResizeObserver(resize);obs.observe(el);let frame;
  const animate=()=>{frame=requestAnimationFrame(animate);beamGroup.rotation.z+=(tiltRef.current-beamGroup.rotation.z)*.075;renderer.render(scene,camera)};animate();
  return()=>{cancelAnimationFrame(frame);obs.disconnect();renderer.dispose();renderer.domElement.remove();scene.traverse(o=>{o.geometry?.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}})};
 },[]);
 return <div className={'balance-3d '+(balanced?'is-balanced':'')} ref={host} aria-label="ميزان كيميائي ثلاثي الأبعاد"/>;
}