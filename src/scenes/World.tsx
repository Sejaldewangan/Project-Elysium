"use client";

import Sky from "@/components/canvas/world/Sky";
import Stars from "@/components/canvas/world/Stars";
import Meteors from "@/components/canvas/world/Meteors";
import Aurora from "@/components/canvas/world/Aurora";
import CloudSea from "@/components/canvas/world/CloudSea";
import CityIslands from "@/components/canvas/world/CityIslands";
import AITower from "@/components/canvas/world/AITower";
import EnergyRivers from "@/components/canvas/world/EnergyRivers";
import SkyBridges from "@/components/canvas/world/SkyBridges";
import Drones from "@/components/canvas/world/Drones";
import HoloBillboards from "@/components/canvas/world/HoloBillboards";
import ProjectTowers from "@/components/canvas/world/ProjectTowers";
import ParticleField from "@/components/canvas/world/ParticleField";
import Satellite from "@/components/canvas/world/Satellite";
import CompanionPet from "@/components/canvas/world/CompanionPet";

/**
 * Elysium itself — every living system of the floating city,
 * composed in one place.
 */
export default function World() {
  return (
    <group>
      {/* Backdrop */}
      <Sky />
      <Stars />
      <Meteors />
      <Aurora />

      {/* The city */}
      <CityIslands />
      <AITower />
      <SkyBridges />
      <EnergyRivers />
      <HoloBillboards />
      <ProjectTowers />

      {/* Life */}
      <Drones />
      <Satellite />
      <CompanionPet />
      <CloudSea />
      <ParticleField />
    </group>
  );
}
