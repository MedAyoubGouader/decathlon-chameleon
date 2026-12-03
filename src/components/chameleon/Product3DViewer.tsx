"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Play, Pause, RotateCcw, ZoomIn, ZoomOut, Move3d } from "lucide-react";
import type { ChameleonArchetype } from "@/types/product";

export interface Product3DViewerProps {
  archetype: ChameleonArchetype;
  swatchHex?: string;
  reducedMotion?: boolean;
}

// ============================================================================
// Procedural Studio PBR Textures (100% Offline, High-Res CanvasTexture)
// ============================================================================

function createCarbonWeaveTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#16191e";
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      const alt = ((x + y) / 8) % 2 === 0;
      const g = ctx.createLinearGradient(x, y, x + 8, y + 8);
      g.addColorStop(0, alt ? "#2a3038" : "#101318");
      g.addColorStop(0.5, alt ? "#1d2229" : "#242a32");
      g.addColorStop(1, alt ? "#111419" : "#171b21");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, 7, 7);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGravelTreadBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#222222";
  ctx.fillRect(0, 0, 256, 256);
  // Center diamond fast-rolling micro-knobs + aggressive gravel side lugs
  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = "#d8d8d8";
    // Side lugs
    ctx.fillRect(10, y + 2, 26, 10);
    ctx.fillRect(220, y + 8, 26, 10);
    // Intermediate lugs
    ctx.fillRect(58, y + 5, 22, 8);
    ctx.fillRect(176, y + 1, 22, 8);
    // Center fast tread blocks
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(112, y + 2, 32, 11);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 2);
  return tex;
}

function createBrakeRotorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);
  const cx = 128;
  const cy = 128;

  // Outer brushed steel braking track
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.arc(cx, cy, 86, 0, Math.PI * 2, true);
  ctx.fillStyle = "#cfd6df";
  ctx.fill();

  // Cooling vent slots on braking track
  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * 104, cy + Math.sin(a) * 104);
    ctx.rotate(a + 0.45);
    ctx.fillRect(-10, -2.5, 20, 5);
    ctx.restore();
  }
  ctx.globalCompositeOperation = "source-over";

  // 6 dark aluminum spider arms
  ctx.strokeStyle = "#2b323b";
  ctx.lineWidth = 10;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24);
    ctx.lineTo(cx + Math.cos(a + 0.35) * 90, cy + Math.sin(a + 0.35) * 90);
    ctx.stroke();
  }

  // CenterLock hub ring
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.fillStyle = "#181d24";
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFrameDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#dfd0be";
  ctx.fillRect(0, 0, 512, 128);
  // Subtle brushed aluminum grain
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  for (let y = 0; y < 128; y += 3) {
    ctx.fillRect(0, y, 512, 1);
  }
  ctx.fillStyle = "#1b2129";
  ctx.font = "800 30px Inter, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("VAN RYSEL", 256, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRipstopBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#b0b0b0";
  ctx.lineWidth = 1;
  for (let i = 0; i < 128; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 12);
  return tex;
}

function createKnitRibBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#666666";
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 6) {
    ctx.fillStyle = x % 12 === 0 ? "#d0d0d0" : "#888888";
    ctx.fillRect(x, 0, 3, 128);
  }
  for (let y = 0; y < 128; y += 6) {
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(0, y, 128, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 10);
  return tex;
}

// Helper: creates a tapered cylinder cleanly oriented from point A to point B
function createTubeBetween(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radiusTop: number,
  radiusBottom: number,
  material: THREE.Material,
  radialSegments = 24
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(
    radiusTop,
    radiusBottom,
    len,
    radialSegments
  );
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ============================================================================
// 1. PHOTOREALISTIC VAN RYSEL GRAVEL AF (BEIGE CRÈME + CARBON FORK + SRAM 1x12)
// ============================================================================

function buildGravelBike3D(): THREE.Group {
  const bike = new THREE.Group();

  const carbonTex = createCarbonWeaveTexture();
  const treadBump = createGravelTreadBumpTexture();
  const rotorTex = createBrakeRotorTexture();
  const decalTex = createFrameDecalTexture();

  // Satin Clearcoat Aluminum Frame (Official Beige Crème)
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: 0xdfd0be,
    metalness: 0.28,
    roughness: 0.28,
    clearcoat: 0.65,
    clearcoatRoughness: 0.22,
  });

  const frameDecalMat = new THREE.MeshPhysicalMaterial({
    map: decalTex,
    metalness: 0.28,
    roughness: 0.28,
    clearcoat: 0.65,
    clearcoatRoughness: 0.22,
  });

  // Woven 3K Carbon Fiber (Fork, Seatpost, Cranks)
  const carbonMat = new THREE.MeshPhysicalMaterial({
    map: carbonTex,
    color: 0x22272f,
    metalness: 0.25,
    roughness: 0.35,
    clearcoat: 0.45,
    clearcoatRoughness: 0.3,
  });

  // Black Anodized CNC Alloy (Stem, Rim, Hubs, Calipers)
  const anodizedBlackMat = new THREE.MeshStandardMaterial({
    color: 0x16191f,
    metalness: 0.72,
    roughness: 0.34,
  });

  // Textured Gravel Rubber (Hutchinson Touareg 700x45C)
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1c1f24,
    bumpMap: treadBump,
    bumpScale: 0.018,
    roughness: 0.9,
    metalness: 0.04,
  });

  // Classic Tan Sidewall Rubber
  const tanWallMat = new THREE.MeshStandardMaterial({
    color: 0x9b7248,
    roughness: 0.82,
    metalness: 0.04,
  });

  // Matte Grip Bar Tape & Saddle Leather
  const tapeMat = new THREE.MeshStandardMaterial({
    color: 0x181a1e,
    roughness: 0.92,
    metalness: 0.02,
  });

  // Brushed Stainless Steel (Spokes, Chain, Cassette, Bolts)
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ea,
    metalness: 0.92,
    roughness: 0.2,
  });

  // CenterLock Vented Disc Rotor
  const rotorMat = new THREE.MeshStandardMaterial({
    map: rotorTex,
    transparent: true,
    alphaTest: 0.2,
    metalness: 0.88,
    roughness: 0.24,
    side: THREE.DoubleSide,
  });

  const boltAccentMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.9,
    roughness: 0.25,
  });

  // Authentic Van Rysel GRVL AF Sloping Gravel Geometry
  const rearAxle = new THREE.Vector3(-0.98, 0.54, 0);
  const frontAxle = new THREE.Vector3(1.06, 0.54, 0);
  const bb = new THREE.Vector3(-0.18, 0.43, 0);
  const seatCluster = new THREE.Vector3(-0.41, 1.17, 0);
  const headBottom = new THREE.Vector3(0.75, 1.07, 0);
  const headTop = new THREE.Vector3(0.69, 1.35, 0);
  const forkCrown = new THREE.Vector3(0.76, 1.03, 0);
  const saddleTop = new THREE.Vector3(-0.48, 1.49, 0);
  const stemBase = new THREE.Vector3(0.67, 1.4, 0);
  const stemEnd = new THREE.Vector3(0.84, 1.44, 0);

  // Build Detailed 700x45C Wheel with 28 Cross-Laced Spokes, Tan Sidewall, Vented 160mm Rotor
  const buildWheel = (center: THREE.Vector3, isRear: boolean) => {
    const wg = new THREE.Group();
    wg.position.copy(center);

    // Main knobbed gravel tire
    const tire = new THREE.Mesh(
      new THREE.TorusGeometry(0.495, 0.048, 24, 72),
      tireMat
    );
    tire.castShadow = true;
    wg.add(tire);

    // Tan sidewall accent rings (both faces)
    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(
        new THREE.TorusGeometry(0.468, 0.016, 14, 72),
        tanWallMat
      );
      wall.position.z = side * 0.022;
      wg.add(wall);
    }

    // Deep-section anodized aluminum gravel rim
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.442, 0.02, 16, 72),
      anodizedBlackMat
    );
    rim.castShadow = true;
    wg.add(rim);

    // Presta valve stem
    const valve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.06, 8),
      steelMat
    );
    valve.position.set(0, -0.4, 0);
    wg.add(valve);

    // CNC Hub Body + Twin Flanges + Thru-Axle End Caps
    const hubBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.12, 20),
      anodizedBlackMat
    );
    hubBody.rotation.x = Math.PI / 2;
    wg.add(hubBody);

    for (const zOff of [-0.042, 0.042]) {
      const flange = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.008, 24),
        anodizedBlackMat
      );
      flange.rotation.x = Math.PI / 2;
      flange.position.z = zOff;
      wg.add(flange);
    }

    // Vented 160mm Hydraulic Disc Rotor (left side z = -0.058)
    const rotor = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), rotorMat);
    rotor.position.z = -0.058;
    wg.add(rotor);

    // Flat-mount SRAM Apex Hydraulic Caliper
    const caliper = new THREE.Mesh(
      new THREE.BoxGeometry(0.072, 0.044, 0.046),
      anodizedBlackMat
    );
    caliper.position.set(isRear ? 0.1 : -0.105, isRear ? 0.09 : 0.065, -0.058);
    caliper.rotation.z = isRear ? -0.35 : 0.4;
    wg.add(caliper);

    // 24 Cross-Laced Tangential Steel Spokes
    const spokeCount = 24;
    for (let i = 0; i < spokeCount; i++) {
      const rimAng = (i / spokeCount) * Math.PI * 2;
      const side = i % 2 === 0 ? 1 : -1;
      const crossOffset = (i % 4 < 2 ? 1 : -1) * 0.42;
      const hubPt = new THREE.Vector3(
        Math.cos(rimAng + crossOffset) * 0.038,
        Math.sin(rimAng + crossOffset) * 0.038,
        side * 0.042
      );
      const rimPt = new THREE.Vector3(
        Math.cos(rimAng) * 0.435,
        Math.sin(rimAng) * 0.435,
        0
      );
      wg.add(createTubeBetween(hubPt, rimPt, 0.0024, 0.0024, steelMat, 6));
    }

    // 12-Speed SRAM Apex XPLR Cassette (11–44T stepped steel & black alloy cogs)
    if (isRear) {
      const cogRadii = [0.132, 0.115, 0.102, 0.09, 0.079, 0.069, 0.06, 0.052, 0.045, 0.039];
      cogRadii.forEach((rad, idx) => {
        const cog = new THREE.Mesh(
          new THREE.CylinderGeometry(rad, rad, 0.0055, 32),
          idx === 0 ? anodizedBlackMat : steelMat
        );
        cog.rotation.x = Math.PI / 2;
        cog.position.z = 0.038 + idx * 0.0052;
        wg.add(cog);
      });

      // SRAM Apex Rear Derailleur Body + Upper & Lower Jockey Pulleys
      const rdArm = createTubeBetween(
        new THREE.Vector3(0.01, -0.04, 0.072),
        new THREE.Vector3(0.07, -0.17, 0.076),
        0.012,
        0.009,
        anodizedBlackMat,
        12
      );
      wg.add(rdArm);
      for (const py of [-0.09, -0.17]) {
        const pulley = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.022, 0.012, 16),
          anodizedBlackMat
        );
        pulley.rotation.x = Math.PI / 2;
        pulley.position.set(py === -0.09 ? 0.03 : 0.07, py, 0.076);
        wg.add(pulley);
      }
    }

    return wg;
  };

  bike.add(buildWheel(rearAxle, true));
  bike.add(buildWheel(frontAxle, false));

  // Main Hydroformed Sloping Frame Tubes + Bottom Bracket Shell
  const downTube = createTubeBetween(bb, headBottom, 0.034, 0.042, frameDecalMat, 28);
  bike.add(downTube);
  bike.add(createTubeBetween(seatCluster, headTop, 0.024, 0.029, frameMat, 24));
  bike.add(createTubeBetween(bb, seatCluster, 0.028, 0.031, frameMat, 24));
  bike.add(createTubeBetween(headBottom, headTop, 0.038, 0.035, frameMat, 28));

  // Bottom bracket shell
  const bbShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.09, 24),
    frameMat
  );
  bbShell.rotation.x = Math.PI / 2;
  bbShell.position.copy(bb);
  bike.add(bbShell);

  // Smooth weld joint spheres at main junctions
  for (const pt of [seatCluster, headBottom, headTop]) {
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.033, 18, 14), frameMat);
    joint.position.copy(pt);
    bike.add(joint);
  }

  // Bottle cage mounting bosses on downtube & seattube
  for (const t of [0.36, 0.48]) {
    const pos = new THREE.Vector3().lerpVectors(bb, headBottom, t);
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 10), boltAccentMat);
    boss.position.set(pos.x - 0.02, pos.y + 0.035, 0);
    boss.rotation.z = 0.7;
    bike.add(boss);
  }

  // Dropped Gravel Rear Triangle (Chainstays + Dropped Seatstays)
  const droppedSeatJoint = new THREE.Vector3().lerpVectors(bb, seatCluster, 0.86);
  for (const side of [-1, 1]) {
    const axleSide = new THREE.Vector3(rearAxle.x, rearAxle.y, side * 0.072);
    const bbSide = new THREE.Vector3(bb.x, bb.y - 0.01, side * 0.04);
    const seatSide = new THREE.Vector3(droppedSeatJoint.x, droppedSeatJoint.y, side * 0.022);
    // Curved dropped chainstay
    const csCurve = new THREE.CatmullRomCurve3([
      bbSide,
      new THREE.Vector3((bbSide.x + axleSide.x) * 0.5, bbSide.y - 0.02, side * 0.068),
      axleSide,
    ]);
    const csMesh = new THREE.Mesh(new THREE.TubeGeometry(csCurve, 18, 0.016, 12, false), frameMat);
    csMesh.castShadow = true;
    bike.add(csMesh);

    bike.add(createTubeBetween(seatSide, axleSide, 0.01, 0.013, frameMat, 16));
  }

  // Sculpted Full-Carbon Gravel Fork with Curved Aero Blades + 3 Bikepacking Mounts
  const crownMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.038, 0.06, 20),
    carbonMat
  );
  crownMesh.position.copy(forkCrown);
  crownMesh.rotation.z = 0.24;
  bike.add(crownMesh);

  for (const side of [-1, 1]) {
    const topB = new THREE.Vector3(forkCrown.x, forkCrown.y - 0.01, side * 0.032);
    const midB = new THREE.Vector3(0.92, 0.79, side * 0.062);
    const botB = new THREE.Vector3(frontAxle.x, frontAxle.y, side * 0.064);
    const forkCurve = new THREE.CatmullRomCurve3([topB, midB, botB]);
    const blade = new THREE.Mesh(new THREE.TubeGeometry(forkCurve, 22, 0.021, 14, false), carbonMat);
    blade.castShadow = true;
    bike.add(blade);

    // 3 Bikepacking Cargo Cage Bolts per Blade
    for (const t of [0.34, 0.5, 0.66]) {
      const p = forkCurve.getPoint(t);
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 10), boltAccentMat);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(p.x, p.y, p.z + side * 0.019);
      bike.add(bolt);
    }
  }

  // SRAM Apex 1x12 Crankset (40T Direct-Mount Chainring + Sculpted Cranks + Pedals)
  const chainring = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.01, 40),
    anodizedBlackMat
  );
  chainring.rotation.x = Math.PI / 2;
  chainring.position.set(bb.x, bb.y, 0.064);
  bike.add(chainring);

  const ringSpider = new THREE.Mesh(
    new THREE.TorusGeometry(0.095, 0.015, 10, 24),
    steelMat
  );
  ringSpider.position.set(bb.x, bb.y, 0.07);
  bike.add(ringSpider);

  for (const side of [-1, 1]) {
    const crankEnd = new THREE.Vector3(
      bb.x + side * 0.07,
      bb.y - side * 0.24,
      side * 0.092
    );
    bike.add(
      createTubeBetween(
        new THREE.Vector3(bb.x, bb.y, side * 0.082),
        crankEnd,
        0.015,
        0.02,
        carbonMat,
        14
      )
    );
    // Flat gravel pedal
    const pedal = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.022, 0.095),
      anodizedBlackMat
    );
    pedal.position.set(crankEnd.x, crankEnd.y, crankEnd.z + side * 0.05);
    bike.add(pedal);
  }

  // Tensioned Chain (upper + lower run to derailleur)
  bike.add(
    createTubeBetween(
      new THREE.Vector3(bb.x, bb.y + 0.14, 0.068),
      new THREE.Vector3(rearAxle.x, rearAxle.y + 0.11, 0.068),
      0.005,
      0.005,
      steelMat,
      8
    )
  );
  bike.add(
    createTubeBetween(
      new THREE.Vector3(bb.x, bb.y - 0.14, 0.068),
      new THREE.Vector3(rearAxle.x + 0.07, rearAxle.y - 0.17, 0.074),
      0.005,
      0.005,
      steelMat,
      8
    )
  );

  // Carbon Seatpost + Clamp + Anatomically Sculpted Gravel Saddle + Twin Rails
  bike.add(createTubeBetween(seatCluster, saddleTop, 0.017, 0.017, carbonMat, 18));
  const seatClamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.026, 20),
    anodizedBlackMat
  );
  seatClamp.position.copy(seatCluster);
  seatClamp.rotation.z = 0.28;
  bike.add(seatClamp);

  // Extruded curved saddle profile
  const saddleShape = new THREE.Shape();
  saddleShape.moveTo(-0.18, 0.02);
  saddleShape.quadraticCurveTo(-0.08, 0.038, 0.02, 0.016);
  saddleShape.quadraticCurveTo(0.12, 0.006, 0.19, 0.008);
  saddleShape.quadraticCurveTo(0.14, -0.015, 0.0, -0.012);
  saddleShape.quadraticCurveTo(-0.12, -0.008, -0.18, 0.005);
  saddleShape.closePath();

  const saddleGeo = new THREE.ExtrudeGeometry(saddleShape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 4,
  });
  saddleGeo.translate(0, 0, -0.065);
  const saddleMesh = new THREE.Mesh(saddleGeo, tapeMat);
  saddleMesh.position.set(saddleTop.x + 0.01, saddleTop.y + 0.04, 0);
  saddleMesh.castShadow = true;
  bike.add(saddleMesh);

  for (const zRail of [-0.035, 0.035]) {
    bike.add(
      createTubeBetween(
        new THREE.Vector3(saddleTop.x - 0.1, saddleTop.y + 0.025, zRail),
        new THREE.Vector3(saddleTop.x + 0.09, saddleTop.y + 0.02, zRail),
        0.0045,
        0.0045,
        steelMat,
        8
      )
    );
  }

  // Headset Spacers + Stem + Flared Gravel Drop Bar + Ergonomic SRAM Hoods & Levers
  bike.add(createTubeBetween(headTop, stemBase, 0.024, 0.026, anodizedBlackMat, 20));
  bike.add(createTubeBetween(stemBase, stemEnd, 0.019, 0.021, anodizedBlackMat, 20));

  const barCross = new THREE.Mesh(
    new THREE.CylinderGeometry(0.017, 0.017, 0.54, 20),
    tapeMat
  );
  barCross.rotation.x = Math.PI / 2;
  barCross.position.copy(stemEnd);
  bike.add(barCross);

  for (const side of [-1, 1]) {
    const dropCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(stemEnd.x, stemEnd.y, side * 0.26),
      new THREE.Vector3(stemEnd.x + 0.12, stemEnd.y - 0.01, side * 0.3),
      new THREE.Vector3(stemEnd.x + 0.145, stemEnd.y - 0.13, side * 0.345),
      new THREE.Vector3(stemEnd.x + 0.01, stemEnd.y - 0.17, side * 0.365),
    ]);
    const dropBar = new THREE.Mesh(
      new THREE.TubeGeometry(dropCurve, 26, 0.0165, 12, false),
      tapeMat
    );
    dropBar.castShadow = true;
    bike.add(dropBar);

    // Ergonomic SRAM Apex Shift/Brake Hood + Curved Lever
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.105, 0.038), tapeMat);
    hood.position.set(stemEnd.x + 0.135, stemEnd.y + 0.03, side * 0.3);
    hood.rotation.z = -0.26;
    bike.add(hood);

    const lever = createTubeBetween(
      new THREE.Vector3(stemEnd.x + 0.165, stemEnd.y + 0.01, side * 0.3),
      new THREE.Vector3(stemEnd.x + 0.16, stemEnd.y - 0.12, side * 0.32),
      0.006,
      0.004,
      anodizedBlackMat,
      10
    );
    bike.add(lever);
  }

  bike.position.y = -0.78;
  return bike;
}

// ============================================================================
// 2. REALISTIC QUECHUA 2 SECONDS EASY FRESH&BLACK 2P DOME TENT
// ============================================================================

function buildQuechuaTent3D(): THREE.Group {
  const tent = new THREE.Group();
  const ripstopBump = createRipstopBumpTexture();

  const whiteFlyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f7fa,
    bumpMap: ripstopBump,
    bumpScale: 0.008,
    roughness: 0.5,
    metalness: 0.04,
    clearcoat: 0.15,
    side: THREE.DoubleSide,
  });
  const tealSkirtMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d5f70,
    bumpMap: ripstopBump,
    bumpScale: 0.01,
    roughness: 0.55,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const blackChamberMat = new THREE.MeshStandardMaterial({
    color: 0x090c11,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0x1d232b,
    metalness: 0.45,
    roughness: 0.35,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x02be8a,
    metalness: 0.25,
    roughness: 0.35,
  });
  const matPadMat = new THREE.MeshStandardMaterial({
    color: 0x3643ba,
    roughness: 0.8,
  });
  const pillowMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.85,
  });

  // Groundsheet bathtub (5000mm Schmerber)
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(2.08, 0.08, 1.56),
    poleMat
  );
  floor.position.y = 0.04;
  floor.receiveShadow = true;
  floor.castShadow = true;
  tent.add(floor);

  // Inner 99% Black Fresh&Black Chamber
  const innerDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.94, 40, 22, 0, Math.PI * 2, 0, Math.PI * 0.49),
    blackChamberMat
  );
  innerDome.scale.set(1.06, 0.98, 0.8);
  innerDome.position.y = 0.07;
  tent.add(innerDome);

  // Two sleeping mattresses + pillows inside
  for (const zOff of [-0.29, 0.29]) {
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.06, 0.48),
      matPadMat
    );
    pad.position.set(-0.04, 0.1, zOff);
    tent.add(pad);

    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.08, 0.36),
      pillowMat
    );
    pillow.position.set(-0.62, 0.14, zOff);
    tent.add(pillow);
  }

  // Outer Fresh&Black Glacier White Flysheet with open front vestibule
  const outerWhite = new THREE.Mesh(
    new THREE.SphereGeometry(
      1.03,
      48,
      24,
      0.52,
      Math.PI * 2 - 1.04,
      0,
      Math.PI * 0.35
    ),
    whiteFlyMat
  );
  outerWhite.scale.set(1.06, 1.04, 0.82);
  outerWhite.position.y = 0.06;
  outerWhite.castShadow = true;
  outerWhite.receiveShadow = true;
  tent.add(outerWhite);

  // Lower Bleu Canard Waterproof Skirt Band
  const outerTeal = new THREE.Mesh(
    new THREE.SphereGeometry(
      1.038,
      48,
      16,
      0.52,
      Math.PI * 2 - 1.04,
      Math.PI * 0.33,
      Math.PI * 0.17
    ),
    tealSkirtMat
  );
  outerTeal.scale.set(1.06, 1.04, 0.82);
  outerTeal.position.y = 0.06;
  outerTeal.castShadow = true;
  tent.add(outerTeal);

  // Crossed Fiberglass Easy Arches
  for (const rotY of [Math.PI * 0.24, -Math.PI * 0.24]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      pts.push(new THREE.Vector3(Math.cos(a) * 1.13, Math.sin(a) * 1.12, 0));
    }
    const archCurve = new THREE.CatmullRomCurve3(pts);
    const arch = new THREE.Mesh(
      new THREE.TubeGeometry(archCurve, 32, 0.02, 10, false),
      poleMat
    );
    arch.rotation.y = rotY;
    arch.scale.set(1, 0.99, 0.84);
    arch.castShadow = true;
    tent.add(arch);
  }

  // Top Central Easy Push-Button Hub + Pull Cord Tabs
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.135, 0.075, 24),
    poleMat
  );
  hub.position.y = 1.12;
  tent.add(hub);
  const hubBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.09, 20),
    accentMat
  );
  hubBtn.position.y = 1.13;
  tent.add(hubBtn);

  // Guy Lines + Stakes
  const guyMat = new THREE.MeshStandardMaterial({ color: 0x3643ba, roughness: 0.4 });
  for (const [sx, sz] of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ] as const) {
    const topAnchor = new THREE.Vector3(sx * 0.72, 0.74, sz * 0.56);
    const stakePos = new THREE.Vector3(sx * 1.38, 0.02, sz * 1.02);
    tent.add(createTubeBetween(topAnchor, stakePos, 0.006, 0.006, guyMat, 8));
    const stake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.009, 0.13, 10),
      accentMat
    );
    stake.position.set(stakePos.x, 0.05, stakePos.z);
    tent.add(stake);
  }

  tent.position.y = -0.5;
  tent.rotation.y = -0.65;
  return tent;
}

// ============================================================================
// 3. REALISTIC KNITTED COTTON RS 100 ATHLETIC SOCKS PAIR
// ============================================================================

function buildAthleticSocks3D(swatchHex?: string): THREE.Group {
  const pair = new THREE.Group();
  const knitBump = createKnitRibBumpTexture();

  const mainColor = new THREE.Color(swatchHex || "#F5F5F7");
  const luma = mainColor.r * 0.299 + mainColor.g * 0.587 + mainColor.b * 0.114;
  const reinforceColor =
    luma > 0.72 ? new THREE.Color("#D4D9E2") : new THREE.Color("#2D3440");

  const cottonMat = new THREE.MeshStandardMaterial({
    color: mainColor,
    bumpMap: knitBump,
    bumpScale: 0.015,
    roughness: 0.9,
    metalness: 0.02,
  });
  const reinforceMat = new THREE.MeshStandardMaterial({
    color: reinforceColor,
    bumpMap: knitBump,
    bumpScale: 0.02,
    roughness: 0.94,
    metalness: 0.02,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0x3643ba,
    bumpMap: knitBump,
    bumpScale: 0.01,
    roughness: 0.75,
  });

  const createSingleSock = (offsetX: number, rotY: number) => {
    const s = new THREE.Group();

    // Sculpted anatomical Lathe profile for mid-calf leg cuff
    const legPoints = [
      new THREE.Vector2(0.18, 0.2),
      new THREE.Vector2(0.195, 0.45),
      new THREE.Vector2(0.22, 0.8),
      new THREE.Vector2(0.235, 1.12),
      new THREE.Vector2(0.228, 1.2),
    ];
    const leg = new THREE.Mesh(new THREE.LatheGeometry(legPoints, 32), cottonMat);
    leg.castShadow = true;
    s.add(leg);

    // Top elastic cobalt rib band
    const topBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.238, 0.236, 0.08, 32),
      stripeMat
    );
    topBand.position.y = 1.13;
    s.add(topBand);

    // Arch compression band
    const archBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.205, 0.205, 0.16, 28),
      reinforceMat
    );
    archBand.rotation.z = Math.PI / 2;
    archBand.position.set(0.32, 0.16, 0);
    s.add(archBand);

    // Reinforced Heel Cup
    const heel = new THREE.Mesh(new THREE.SphereGeometry(0.225, 28, 20), reinforceMat);
    heel.position.set(-0.04, 0.16, 0);
    heel.castShadow = true;
    s.add(heel);

    // Plush Terry Footbed
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.19, 0.7, 28),
      cottonMat
    );
    foot.rotation.z = Math.PI / 2;
    foot.position.set(0.32, 0.16, 0);
    foot.castShadow = true;
    s.add(foot);

    // Reinforced Toe Box
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), reinforceMat);
    toe.scale.set(1.18, 0.88, 0.96);
    toe.position.set(0.68, 0.15, 0);
    toe.castShadow = true;
    s.add(toe);

    s.position.set(offsetX, -0.52, 0);
    s.rotation.y = rotY;
    return s;
  };

  pair.add(createSingleSock(-0.42, 0.22));
  pair.add(createSingleSock(0.38, -0.28));
  return pair;
}

// ============================================================================
// MAIN STUDIO 3D 360° VIEWER COMPONENT
// ============================================================================

export function Product3DViewer({
  archetype,
  swatchHex,
  reducedMotion = false,
}: Product3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(!reducedMotion);
  const [angleDeg, setAngleDeg] = useState<number>(38);
  const [webglError, setWebglError] = useState<boolean>(false);

  const orbitRef = useRef({
    yaw: 0.66,
    pitch: 0.2,
    distance:
      archetype === "pro-tech-bike"
        ? 3.4
        : archetype === "outdoor-basecamp"
          ? 3.3
          : 2.85,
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
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 560, container.clientHeight || 420);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Real Studio Softbox HDRI Environment Reflections (makes metal, clearcoat & carbon look real!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 560) / (container.clientHeight || 420),
      0.1,
      50
    );

    // Real Shadow-Casting Key Light + Rim + Fill
    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.9);
    keyLight.position.set(3.5, 6.5, 4.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const d = 2.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6373f5, 1.1);
    rimLight.position.set(-4.5, 3.2, -3.8);
    scene.add(rimLight);

    const fillLight = new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.75);
    scene.add(fillLight);

    // Studio Turntable Pedestal Receiving Real Contact Shadows
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.62, 1.7, 0.045, 64),
      new THREE.MeshStandardMaterial({
        color: archetype === "essential-textile" ? 0xe5e9f0 : 0x18232f,
        metalness: 0.35,
        roughness: 0.45,
        transparent: true,
        opacity: 0.85,
      })
    );
    pedestal.position.y = -0.82;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.68, 0.011, 12, 84),
      new THREE.MeshBasicMaterial({
        color: archetype === "outdoor-basecamp" ? 0x02be8a : 0x5261e0,
        transparent: true,
        opacity: 0.72,
      })
    );
    orbitRing.rotation.x = Math.PI / 2;
    orbitRing.position.y = -0.795;
    scene.add(orbitRing);

    const modelGroup =
      archetype === "pro-tech-bike"
        ? buildGravelBike3D()
        : archetype === "outdoor-basecamp"
          ? buildQuechuaTent3D()
          : buildAthleticSocks3D(swatchHex);

    scene.add(modelGroup);

    orbitRef.current.distance =
      archetype === "pro-tech-bike"
        ? 3.4
        : archetype === "outdoor-basecamp"
          ? 3.3
          : 2.85;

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
        o.yaw += 0.0075;
      }

      const r = o.distance;
      camera.position.x = r * Math.sin(o.yaw) * Math.cos(o.pitch);
      camera.position.y = r * Math.sin(o.pitch) + 0.05;
      camera.position.z = r * Math.cos(o.yaw) * Math.cos(o.pitch);
      camera.lookAt(0, -0.06, 0);

      renderer.render(scene, camera);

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
      envTex.dispose();
      pmrem.dispose();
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
    o.pitch = Math.max(-0.3, Math.min(0.95, o.pitch + dy * 0.008));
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
      1.85,
      Math.min(5.0, orbitRef.current.distance + delta)
    );
  };

  const handleResetView = () => {
    orbitRef.current.yaw = 0.66;
    orbitRef.current.pitch = 0.2;
    orbitRef.current.distance =
      archetype === "pro-tech-bike"
        ? 3.4
        : archetype === "outdoor-basecamp"
          ? 3.3
          : 2.85;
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
      <div ref={mountRef} className="h-full w-full" />

      {/* Top-Left 3D Studio Presets */}
      <div className="absolute top-13 left-3 z-20 flex flex-wrap items-center gap-1.5">
        <div className="pointer-events-none inline-flex items-center gap-1.5 rounded-full bg-[#001018]/80 px-2.5 py-1 text-[10px] font-bold text-[#FFCD4E] backdrop-blur-md">
          <Move3d className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Studio 3D • Glissez à 360°</span>
        </div>
        {archetype === "pro-tech-bike" && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="hidden items-center gap-1 sm:flex"
          >
            {[
              { label: "Profil", yaw: 0, pitch: 0.1, dist: 3.35 },
              { label: "3/4 Avant", yaw: 0.68, pitch: 0.22, dist: 3.25 },
              { label: "Transmission", yaw: 0.22, pitch: 0.02, dist: 2.25 },
              { label: "Poste", yaw: 2.35, pitch: 0.45, dist: 2.45 },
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
              onClick={() => handleZoom(-0.4)}
              aria-label="Zoomer le modèle 3D"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 cursor-pointer"
            >
              <ZoomIn className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(0.4)}
              aria-label="Dézoomer le modèle 3D"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 cursor-pointer"
            >
              <ZoomOut className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Réinitialiser la caméra 3D"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 cursor-pointer"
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
