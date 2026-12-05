"use client";

import { useState, useMemo, useRef } from "react";
import * as THREE from "three";
import { Float, Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { PROJECTS_DATA, Project } from "@/config/projects";
import { useModalStore } from "@/core/useModalStore";
import { useNavigationStore } from "@/core/useNavigationStore";
import { soundFX } from "@/hooks/useSoundFX";

function ProjectCard({ project, position }: { project: Project; position: [number, number, number] }) {
  const [hovered, setHovered] = useState(false);
  const openProjectModal = useModalStore((state) => state.openProjectModal);

  const borderGeometry = useMemo(() => {
    return new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.3, 1.4));
  }, []);

  const handleClick = (e?: { stopPropagation?: () => void }) => {
    e?.stopPropagation?.();
    soundFX.playClick();
    openProjectModal(project);
  };

  const handleHoverIn = (e?: { stopPropagation?: () => void }) => {
    e?.stopPropagation?.();
    document.body.style.cursor = "pointer";
    setHovered(true);
    soundFX.playHover();
  };

  const handleHoverOut = () => {
    document.body.style.cursor = "auto";
    setHovered(false);
  };

  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.4}>
        <mesh
          onClick={handleClick}
          onPointerOver={handleHoverIn}
          onPointerOut={handleHoverOut}
          scale={hovered ? 1.05 : 1}
        >
          <planeGeometry args={[2.3, 1.4]} />
          <meshPhysicalMaterial
            color={hovered ? "#0369a1" : "#021c38"}
            transparent
            opacity={0.72}
            roughness={0.2}
            metalness={0.1}
            transmission={0.35}
            thickness={0.8}
          />
        </mesh>

        <lineSegments geometry={borderGeometry}>
          <lineBasicMaterial color={hovered ? "#00ffff" : "#0ea5e9"} linewidth={2} />
        </lineSegments>

        <Html
          transform
          distanceFactor={2.6}
          position={[0, 0, 0.03]}
          style={{ pointerEvents: "none" }}
        >
          <div
            onClick={() => handleClick()}
            onMouseEnter={() => handleHoverIn()}
            onMouseLeave={handleHoverOut}
            style={{ pointerEvents: "auto" }}
            className="w-[310px] h-[188px] p-4 flex flex-col justify-between select-none cursor-pointer font-mono text-left"
          >
            <div>
              <div className="text-[11px] font-semibold tracking-wider text-sky-400 uppercase mb-1">
                {project.category}
              </div>
              <h3 className="text-[16px] font-bold text-white leading-snug mb-1.5">
                {project.title}
              </h3>
              <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-3">
                {project.shortDesc}
              </p>
            </div>

            <div
              className={`text-[11px] font-semibold tracking-wide ${
                hovered ? "text-sky-300" : "text-cyan-400"
              }`}
            >
              {hovered ? ">> INITIALIZE DOSSIER (CLICK) <<" : "STATUS: READY"}
            </div>
          </div>
        </Html>
      </Float>
    </group>
  );
}

export default function ProjectsConsole() {
  const currentView = useNavigationStore((state) => state.currentView);
  const projectPage = useNavigationStore((state) => state.projectPage);
  const groupRef = useRef<THREE.Group>(null);

  const currentProjects = useMemo(() => {
    const start = projectPage * 2;
    return PROJECTS_DATA.slice(start, start + 2);
  }, [projectPage]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetY = currentView === "projects" ? -0.45 : -8.5;
    groupRef.current.position.y = THREE.MathUtils.damp(
      groupRef.current.position.y,
      targetY,
      3.5,
      delta
    );
  });

  return (
    <group ref={groupRef} position={[0, -8.5, 0]}>
      {currentProjects.map((proj, idx) => {
        const xOffset = idx === 0 ? -1.8 : 1.8;
        return <ProjectCard key={proj.id} project={proj} position={[xOffset, 0, 0.5]} />;
      })}
    </group>
  );
}