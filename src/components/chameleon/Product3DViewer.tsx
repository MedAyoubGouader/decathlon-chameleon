"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Play, Pause, RotateCcw, ZoomIn, ZoomOut, Move3d } from "lucide-react";
import type { ChameleonArchetype } from "@/types/product";
import { cn } from "@/lib/cn";

export interface Product3DViewerProps {
  archetype: ChameleonArchetype;
  swatchHex?: string;
  reducedMotion?: boolean;
}

// Helper: creates a cylinder oriented cleanly from point A to point B
function createTubeBetween(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radiusTop: number,
  radiusBottom: number,
  material: THREE.Material
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, len, 18);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );
  return mesh;
}

function buildGravelBike3D(): THREE.Group {
  const bike = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xdecdbb, // Official Van Rysel GRVL AF Beige Crème
    metalness: 0.35,
    roughness: 0.32,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x181d23,
    metalness: 0.15,
    roughness: 0.45,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e22,
    metalness: 0.05,
    roughness: 0.88,
  });
  const tanWallMat = new THREE.MeshStandardMaterial({
    color: 0x8f6b47,
    metalness: 0.05,
    roughness: 0.78,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.88,
    roughness: 0.22,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x3643ba,
    metalness: 0.3,
    roughness: 0.35,
  });

  // Key 3D geometry joints (meters-like scale)
  const rearAxle = new THREE.Vector3(-0.98, 0.56, 0);
  const frontAxle = new THREE.Vector3(1.06, 0.56, 0);
  const bb = new THREE.Vector3(-0.18, 0.46, 0);
  const seatCluster = new THREE.Vector3(-0.4, 1.24, 0);
  const headBottom = new THREE.Vector3(0.76, 1.12, 0);
  const headTop = new THREE.Vector3(0.71, 1.36, 0);
  const forkCrown = new THREE.Vector3(0.78, 1.07, 0);
  const saddleBase = new THREE.Vector3(-0.48, 1.56, 0);
  const stemEnd = new THREE.Vector3(0.86, 1.44, 0);

  // Wheels (700x45C Hutchinson Touareg + 160mm disc rotors + 16 spokes)
  const buildWheel = (center: THREE.Vector3, isRear: boolean) => {
    const wg = new THREE.Group();
    wg.position.copy(center);

    // Outer gravel tire
    const tire = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.048, 18, 56),
      tireMat
    );
    wg.add(tire);

    // Inner tan sidewall ring accent
    const sidewall = new THREE.Mesh(
      new THREE.TorusGeometry(0.475, 0.018, 12, 56),
      tanWallMat
    );
    wg.add(sidewall);

    // Aluminum rim
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.455, 0.018, 12, 56),
      carbonMat
    );
    wg.add(rim);

    // Hub
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.14, 18),
      carbonMat
    );
    hub.rotation.x = Math.PI / 2;
    wg.add(hub);

    // 160mm Hydraulic Disc Rotor (left side z = -0.055)
    const rotor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.145, 0.008, 28),
      steelMat
    );
    rotor.rotation.x = Math.PI / 2;
    rotor.position.z = -0.055;
    wg.add(rotor);

    // Flat-mount caliper
    const caliper = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.045, 0.04),
      carbonMat
    );
    caliper.position.set(isRear ? 0.12 : -0.11, isRear ? 0.09 : 0.07, -0.055);
    wg.add(caliper);

    // 16 Spokes
    const spokeCount = 16;
    for (let i = 0; i < spokeCount; i++) {
      const ang = (i / spokeCount) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0035, 0.0035, 0.45, 6),
        steelMat
      );
      spoke.position.set(
        Math.cos(ang) * 0.225,
        Math.sin(ang) * 0.225,
        i % 2 === 0 ? 0.025 : -0.025
      );
      spoke.rotation.z = ang - Math.PI / 2;
      wg.add(spoke);
    }

    // 12-speed SRAM Apex cassette on rear right
    if (isRear) {
      for (let c = 0; c < 6; c++) {
        const cog = new THREE.Mesh(
          new THREE.CylinderGeometry(0.115 - c * 0.012, 0.115 - c * 0.012, 0.009, 24),
          c === 0 ? carbonMat : steelMat
        );
        cog.rotation.x = Math.PI / 2;
        cog.position.z = 0.04 + c * 0.01;
        wg.add(cog);
      }
    }

    return wg;
  };

  bike.add(buildWheel(rearAxle, true));
  bike.add(buildWheel(frontAxle, false));

  // Main Aluminum Frame Tubes (Beige Crème)
  bike.add(createTubeBetween(bb, headBottom, 0.036, 0.04, frameMat)); // Down tube
  bike.add(createTubeBetween(seatCluster, headTop, 0.027, 0.03, frameMat)); // Top tube
  bike.add(createTubeBetween(bb, seatCluster, 0.03, 0.032, frameMat)); // Seat tube
  bike.add(createTubeBetween(headBottom, headTop, 0.038, 0.036, frameMat)); // Head tube

  // Rear Triangle (Dual Chainstays & Seatstays)
  for (const side of [-1, 1]) {
    const axleSide = new THREE.Vector3(rearAxle.x, rearAxle.y, side * 0.075);
    const bbSide = new THREE.Vector3(bb.x, bb.y, side * 0.038);
    const seatSide = new THREE.Vector3(seatCluster.x, seatCluster.y - 0.04, side * 0.024);
    bike.add(createTubeBetween(bbSide, axleSide, 0.014, 0.02, frameMat));
    bike.add(createTubeBetween(seatSide, axleSide, 0.011, 0.014, frameMat));
  }

  // Carbon Fork Blades + 3 Bikepacking Eyelets per side
  for (const side of [-1, 1]) {
    const topBlade = new THREE.Vector3(forkCrown.x, forkCrown.y, side * 0.035);
    const botBlade = new THREE.Vector3(frontAxle.x, frontAxle.y, side * 0.065);
    bike.add(createTubeBetween(topBlade, botBlade, 0.024, 0.016, carbonMat));

    for (const t of [0.35, 0.5, 0.65]) {
      const boltPos = new THREE.Vector3().lerpVectors(topBlade, botBlade, t);
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.012, 10),
        accentMat
      );
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(boltPos.x, boltPos.y, boltPos.z + side * 0.018);
      bike.add(bolt);
    }
  }

  // SRAM Apex 1x12 Crankset (40T Chainring + Cranks + Chain)
  const chainring = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.155, 0.012, 32),
    carbonMat
  );
  chainring.rotation.x = Math.PI / 2;
  chainring.position.set(bb.x, bb.y, 0.065);
  bike.add(chainring);

  const crankR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.28, 0.018), carbonMat);
  crankR.position.set(bb.x + 0.04, bb.y - 0.11, 0.09);
  crankR.rotation.z = 0.3;
  bike.add(crankR);

  const crankL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.28, 0.018), carbonMat);
  crankL.position.set(bb.x - 0.04, bb.y + 0.11, -0.09);
  crankL.rotation.z = 0.3;
  bike.add(crankL);

  // Upper & lower chain lines
  bike.add(
    createTubeBetween(
      new THREE.Vector3(bb.x, bb.y + 0.14, 0.068),
      new THREE.Vector3(rearAxle.x, rearAxle.y + 0.09, 0.068),
      0.006,
      0.006,
      steelMat
    )
  );
  bike.add(
    createTubeBetween(
      new THREE.Vector3(bb.x, bb.y - 0.14, 0.068),
      new THREE.Vector3(rearAxle.x, rearAxle.y - 0.07, 0.068),
      0.006,
      0.006,
      steelMat
    )
  );

  // Seatpost & Sculpted Saddle
  bike.add(createTubeBetween(seatCluster, saddleBase, 0.018, 0.018, carbonMat));
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.042, 0.14), carbonMat);
  saddle.position.set(saddleBase.x - 0.01, saddleBase.y + 0.025, 0);
  bike.add(saddle);

  // Stem & Flared Gravel Drop Handlebar
  bike.add(createTubeBetween(headTop, stemEnd, 0.02, 0.022, carbonMat));
  const barCross = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.56, 16),
    carbonMat
  );
  barCross.rotation.x = Math.PI / 2;
  barCross.position.copy(stemEnd);
  bike.add(barCross);

  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(stemEnd.x, stemEnd.y, side * 0.27),
      new THREE.Vector3(stemEnd.x + 0.13, stemEnd.y - 0.02, side * 0.31),
      new THREE.Vector3(stemEnd.x + 0.14, stemEnd.y - 0.14, side * 0.34),
      new THREE.Vector3(stemEnd.x + 0.01, stemEnd.y - 0.17, side * 0.35),
    ]);
    const dropMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.017, 10, false),
      carbonMat
    );
    bike.add(dropMesh);

    // Brake/Shift Hood
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.036), carbonMat);
    hood.position.set(stemEnd.x + 0.14, stemEnd.y + 0.03, side * 0.3);
    hood.rotation.z = -0.25;
    bike.add(hood);
  }

  bike.position.y = -0.78;
  return bike;
}

function buildQuechuaTent3D(): THREE.Group {
  const tent = new THREE.Group();

  const whiteFlyMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9, // Fresh&Black Glacier White outer shell
    roughness: 0.55,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const tealSkirtMat = new THREE.MeshStandardMaterial({
    color: 0x1e5e6e, // Authentic Quechua Bleu Canard skirt
    roughness: 0.65,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const blackChamberMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f14, // 99% Darkness interior
    roughness: 0.9,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    metalness: 0.4,
    roughness: 0.35,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x02be8a,
    metalness: 0.2,
    roughness: 0.4,
  });
  const matPadMat = new THREE.MeshStandardMaterial({
    color: 0x3643ba,
    roughness: 0.75,
  });

  // Groundsheet (5000mm Schmerber)
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.06, 1.55),
    poleMat
  );
  floor.position.y = 0.03;
  tent.add(floor);

  // Inner 99% Black Fresh&Black Chamber
  const innerDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.92, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.49),
    blackChamberMat
  );
  innerDome.scale.set(1.06, 0.98, 0.8);
  innerDome.position.y = 0.06;
  tent.add(innerDome);

  // Two sleeping pads peeking inside doorway
  for (const zOff of [-0.28, 0.28]) {
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.05, 0.46),
      matPadMat
    );
    pad.position.set(0, 0.09, zOff);
    tent.add(pad);
  }

  // Outer Fresh&Black Glacier White Shell (open front doorway sector)
  const outerWhite = new THREE.Mesh(
    new THREE.SphereGeometry(1.02, 36, 20, 0.48, Math.PI * 2 - 0.96, 0, Math.PI * 0.36),
    whiteFlyMat
  );
  outerWhite.scale.set(1.06, 1.04, 0.82);
  outerWhite.position.y = 0.05;
  tent.add(outerWhite);

  // Lower Bleu Canard Waterproof Skirt Band
  const outerTeal = new THREE.Mesh(
    new THREE.SphereGeometry(
      1.028,
      36,
      14,
      0.48,
      Math.PI * 2 - 0.96,
      Math.PI * 0.34,
      Math.PI * 0.16
    ),
    tealSkirtMat
  );
  outerTeal.scale.set(1.06, 1.04, 0.82);
  outerTeal.position.y = 0.05;
  tent.add(outerTeal);

  // Crossed Fiberglass Easy Arches + Central Easy Hub
  for (const rotY of [Math.PI * 0.24, -Math.PI * 0.24]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI;
      pts.push(new THREE.Vector3(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0));
    }
    const archCurve = new THREE.CatmullRomCurve3(pts);
    const arch = new THREE.Mesh(
      new THREE.TubeGeometry(archCurve, 28, 0.02, 8, false),
      poleMat
    );
    arch.rotation.y = rotY;
    arch.scale.set(1, 0.98, 0.84);
    tent.add(arch);
  }

  // Top Central Easy Push-Button Hub
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.07, 20), poleMat);
  hub.position.y = 1.11;
  tent.add(hub);
  const hubBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.085, 16), accentMat);
  hubBtn.position.y = 1.12;
  tent.add(hubBtn);

  // Tensioned Guy Lines + Corner Stakes
  const guyMat = new THREE.MeshStandardMaterial({ color: 0x3643ba, roughness: 0.4 });
  const corners: Array<[number, number]> = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];
  for (const [sx, sz] of corners) {
    const topAnchor = new THREE.Vector3(sx * 0.72, 0.72, sz * 0.56);
    const stakePos = new THREE.Vector3(sx * 1.38, 0.02, sz * 1.02);
    tent.add(createTubeBetween(topAnchor, stakePos, 0.007, 0.007, guyMat));
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.01, 0.12, 8), accentMat);
    stake.position.set(stakePos.x, 0.05, stakePos.z);
    tent.add(stake);
  }

  tent.position.y = -0.5;
  tent.rotation.y = -0.65;
  return tent;
}

function buildAthleticSocks3D(swatchHex?: string): THREE.Group {
  const pair = new THREE.Group();

  const mainColor = new THREE.Color(swatchHex || "#F5F5F7");
  const isVeryLight =
    mainColor.r * 0.299 + mainColor.g * 0.587 + mainColor.b * 0.114 > 0.75;
  const reinforceColor = isVeryLight
    ? new THREE.Color("#D4D8E1")
    : new THREE.Color("#2D3440");

  const cottonMat = new THREE.MeshStandardMaterial({
    color: mainColor,
    roughness: 0.88,
    metalness: 0.02,
  });
  const reinforceMat = new THREE.MeshStandardMaterial({
    color: reinforceColor,
    roughness: 0.92,
    metalness: 0.02,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0x3643ba,
    roughness: 0.65,
  });

  const createSingleSock = (offsetX: number, rotY: number) => {
    const s = new THREE.Group();

    // Mid-calf ribbed leg shaft
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.21, 1.05, 28),
      cottonMat
    );
    leg.position.y = 0.68;
    s.add(leg);

    // Top Decathlon Cobalt subtle rib accent band
    const topBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.246, 0.244, 0.09, 28),
      stripeMat
    );
    topBand.position.y = 1.12;
    s.add(topBand);

    // Reinforced Heel Cup
    const heel = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 24, 18),
      reinforceMat
    );
    heel.position.set(-0.04, 0.16, 0);
    s.add(heel);

    // Contoured Foot / Terry Footbed
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.215, 0.2, 0.72, 24),
      cottonMat
    );
    foot.rotation.z = Math.PI / 2;
    foot.position.set(0.32, 0.16, 0);
    s.add(foot);

    // Reinforced Toe Box
    const toe = new THREE.Mesh(
      new THREE.SphereGeometry(0.205, 24, 18),
      reinforceMat
    );
    toe.scale.set(1.15, 0.92, 0.96);
    toe.position.set(0.68, 0.15, 0);
    s.add(toe);

    s.position.set(offsetX, -0.52, 0);
    s.rotation.y = rotY;
    return s;
  };

  pair.add(createSingleSock(-0.42, 0.22));
  pair.add(createSingleSock(0.38, -0.28));
  return pair;
}

export function Product3DViewer({
  archetype,
  swatchHex,
  reducedMotion = false,
}: Product3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(!reducedMotion);
  const [angleDeg, setAngleDeg] = useState<number>(35);
  const [webglError, setWebglError] = useState<boolean>(false);

  // Shared mutable orbit state for 60fps animation loop without React re-renders
  const orbitRef = useRef({
    yaw: 0.6,
    pitch: 0.22,
    distance: archetype === "pro-tech-bike" ? 3.55 : archetype === "outdoor-basecamp" ? 3.35 : 2.9,
    autoRotate: !reducedMotion,
    dragging: false,
    lastX: 0,
    lastY: 0,
    pointerId: -1,
  });

  useEffect(() => {
    orbitRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setSize(container.clientWidth || 560, container.clientHeight || 420);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38,
      (container.clientWidth || 560) / (container.clientHeight || 420),
      0.1,
      50
    );

    // Studio 3-Point Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x5261e0, 1.25);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x02be8a, 0.55);
    fillLight.position.set(0, -2, 4);
    scene.add(fillLight);

    // Circular Studio Turntable Pedestal + Orbital Ring
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.62, 0.04, 48),
      new THREE.MeshStandardMaterial({
        color: archetype === "essential-textile" ? 0xe2e8f0 : 0x1a2633,
        metalness: 0.3,
        roughness: 0.6,
        transparent: true,
        opacity: 0.72,
      })
    );
    pedestal.position.y = -0.82;
    scene.add(pedestal);

    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.012, 10, 72),
      new THREE.MeshBasicMaterial({
        color: archetype === "outdoor-basecamp" ? 0x02be8a : 0x3643ba,
        transparent: true,
        opacity: 0.65,
      })
    );
    orbitRing.rotation.x = Math.PI / 2;
    orbitRing.position.y = -0.8;
    scene.add(orbitRing);

    // Build Selected 3D Product Model
    const modelGroup =
      archetype === "pro-tech-bike"
        ? buildGravelBike3D()
        : archetype === "outdoor-basecamp"
          ? buildQuechuaTent3D()
          : buildAthleticSocks3D(swatchHex);

    scene.add(modelGroup);

    // Reset default distance per archetype
    orbitRef.current.distance =
      archetype === "pro-tech-bike"
        ? 3.55
        : archetype === "outdoor-basecamp"
          ? 3.35
          : 2.9;

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let rafId = 0;
    let frameCounter = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const o = orbitRef.current;
      if (o.autoRotate && !o.dragging) {
        o.yaw += 0.0085;
      }

      const r = o.distance;
      camera.position.x = r * Math.sin(o.yaw) * Math.cos(o.pitch);
      camera.position.y = r * Math.sin(o.pitch) + 0.05;
      camera.position.z = r * Math.cos(o.yaw) * Math.cos(o.pitch);
      camera.lookAt(0, -0.05, 0);

      renderer.render(scene, camera);

      // Update React degree indicator gently (~10 fps) without thrashing
      frameCounter++;
      if (frameCounter % 6 === 0) {
        const deg = Math.round((((o.yaw * 180) / Math.PI) % 360 + 360) % 360);
        setAngleDeg(deg);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [archetype, swatchHex]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, input")) return;
    orbitRef.current.dragging = true;
    orbitRef.current.autoRotate = false;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    orbitRef.current.pointerId = e.pointerId;
    setAutoRotate(false);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const o = orbitRef.current;
    if (!o.dragging) return;
    const dx = e.clientX - o.lastX;
    const dy = e.clientY - o.lastY;
    o.lastX = e.clientX;
    o.lastY = e.clientY;
    o.yaw -= dx * 0.011;
    o.pitch = Math.max(-0.35, Math.min(0.95, o.pitch + dy * 0.008));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const o = orbitRef.current;
    if (!o.dragging) return;
    o.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(o.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleZoom = (delta: number) => {
    orbitRef.current.distance = Math.max(
      1.9,
      Math.min(5.2, orbitRef.current.distance + delta)
    );
  };

  const handleResetView = () => {
    orbitRef.current.yaw = 0.6;
    orbitRef.current.pitch = 0.22;
    orbitRef.current.distance =
      archetype === "pro-tech-bike"
        ? 3.55
        : archetype === "outdoor-basecamp"
          ? 3.35
          : 2.9;
    setAutoRotate(!reducedMotion);
  };

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs text-slate-300">
        Vue 3D WebGL indisponible sur cet appareil — utilisez les angles en bas.
      </div>
    );
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative h-full w-full cursor-grab touch-none active:cursor-grabbing"
    >
      {/* WebGL 3D Canvas Mount */}
      <div ref={mountRef} className="h-full w-full" />

      {/* Top-Left Subtle 3D Hint + Bike Camera Presets */}
      <div className="absolute top-13 left-3 z-20 flex flex-wrap items-center gap-1.5">
        <div className="pointer-events-none inline-flex items-center gap-1.5 rounded-full bg-[#001018]/80 px-2.5 py-1 text-[10px] font-bold text-[#FFCD4E] backdrop-blur-md">
          <Move3d className="h-3.5 w-3.5" aria-hidden="true" />
          <span>3D 360° • Glissez pour pivoter</span>
        </div>
        {archetype === "pro-tech-bike" && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="hidden items-center gap-1 sm:flex"
          >
            {[
              { label: "Profil", yaw: 0, pitch: 0.12, dist: 3.45 },
              { label: "3/4 Avant", yaw: 0.72, pitch: 0.24, dist: 3.35 },
              { label: "Transmission", yaw: 0.18, pitch: -0.02, dist: 2.35 },
              { label: "Poste", yaw: 2.35, pitch: 0.48, dist: 2.55 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setAutoRotate(false);
                  orbitRef.current.yaw = preset.yaw;
                  orbitRef.current.pitch = preset.pitch;
                  orbitRef.current.distance = preset.dist;
                  setAngleDeg(
                    Math.round((((preset.yaw * 180) / Math.PI) % 360 + 360) % 360)
                  );
                }}
                className="rounded-full border border-white/15 bg-[#001018]/75 px-2.5 py-1 text-[10px] font-bold text-white/90 backdrop-blur-md transition-colors hover:border-[#3643BA] hover:bg-[#3643BA] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Interactive 360° Control Bar */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute right-3 bottom-14 left-3 z-30 flex justify-center sm:bottom-16"
      >
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/15 bg-[#001018]/90 px-3 py-1.5 text-xs font-bold text-white shadow-xl backdrop-blur-md">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="inline-flex h-6 items-center gap-1 rounded-full bg-[#3643BA] px-2.5 text-[10px] font-extrabold text-white transition-colors hover:bg-[#5261E0] cursor-pointer"
          >
            {autoRotate ? (
              <>
                <Pause className="h-3 w-3" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" />
                <span>Auto 360°</span>
              </>
            )}
          </button>

          <input
            type="range"
            min={0}
            max={359}
            value={angleDeg}
            onChange={(e) => {
              const deg = Number(e.target.value);
              setAutoRotate(false);
              orbitRef.current.yaw = (deg * Math.PI) / 180;
              setAngleDeg(deg);
            }}
            aria-label="Rotation 3D de 0 à 360 degrés"
            className="h-1.5 w-24 cursor-ew-resize accent-[#FFCD4E] sm:w-32"
          />

          <span className="min-w-[34px] text-right font-mono text-[11px] font-extrabold text-[#FFCD4E] tabular-nums">
            {angleDeg}°
          </span>

          <div className="flex items-center gap-1 border-l border-white/15 pl-1.5">
            <button
              type="button"
              onClick={() => handleZoom(-0.45)}
              aria-label="Zoomer le modèle 3D"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 cursor-pointer"
            >
              <ZoomIn className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(0.45)}
              aria-label="Dézoomer le modèle 3D"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 cursor-pointer"
            >
              <ZoomOut className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Réinitialiser la caméra 3D"
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 cursor-pointer"
              )}
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Product3DViewer;
