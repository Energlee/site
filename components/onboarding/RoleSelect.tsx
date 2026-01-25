"use client";

import { motion } from "motion/react";
import type { OnboardingRole } from "./types";

const roles: Array<{
  id: OnboardingRole;
  title: string;
  description: string;
}> = [
  {
    id: "community",
    title: "Community Member",
    description: "Bring local perspectives to clean energy planning.",
  },
  {
    id: "organization",
    title: "Community Organization",
    description: "Represent HOAs, councils, and community groups.",
  },
  {
    id: "developer",
    title: "Energy Developer",
    description: "Share your projects and connect with communities.",
  },
];

type RoleSelectProps = {
  selected: OnboardingRole | null;
  onSelect: (role: OnboardingRole) => void;
};

export default function RoleSelect({ selected, onSelect }: RoleSelectProps) {
  return (
    <div className="role-grid mt-2">
      {roles.map((role) => (
        <motion.button
          key={role.id}
          type="button"
          className={`role-card ${selected === role.id ? "active" : ""}`}
          onClick={() => onSelect(role.id)}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.98 }}
        >
          <h3>{role.title}</h3>
          <p>{role.description}</p>
        </motion.button>
      ))}
    </div>
  );
}
