"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import MainHeader from "@/components/layout/MainHeader";
import { ArrowRight, Building2, ChartNoAxesCombined, Megaphone, Package, TrendingUp, Users } from "lucide-react";

const modules = [
  { id: "reports", name: "Reports", description: "View business insights and performance reports.", icon: ChartNoAxesCombined },
  { id: "sales", name: "Sales", description: "Manage leads, quotations and customer orders.", icon: TrendingUp },
  { id: "marketing", name: "Marketing", description: "Run campaigns and track performance.", icon: Megaphone },
  { id: "products", name: "Products", description: "Manage product catalogue, materials and pricing.", icon: Package },
  { id: "branches", name: "Branches", description: "Manage company branches and operations.", icon: Building2 },
  { id: "team", name: "Team", description: "Manage staff, roles and access permissions.", icon: Users },
  { id: "claude-ai", name: "Connect Claude AI", description: "Connect Claude AI for intelligent business assistance.", image: "/claude-ai.jpg" },
  { id: "chatgpt", name: "Connect ChatGPT", description: "Connect ChatGPT for intelligent business assistance.", image: "/ChatGPT-Logo.svg.webp" },
  { id: "own-ai-model", name: "Connect Own AI Model", description: "Connect your own AI model to the dashboard.", image: "/ai model.png" },
];

export default function ModulesPage() {
  const router = useRouter();

  return (
    <main className="launcher-page">
      <div className="launcher-light launcher-light-one" />
      <div className="launcher-light launcher-light-two" />
      <MainHeader />

      <section className="launcher-content">
        <div className="launcher-grid">
          {modules.map((item, index) => {
            const Icon = item.icon as NonNullable<typeof item.icon>;
            const canOpen = item.id === "sales" || item.id === "reports";
            return <motion.button key={item.id} onClick={() => { if (canOpen) router.push(`/modules/${item.id}`); }} initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: index * 0.08 }} whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }} className="launcher-card">
              <div className="launcher-card-icon">{"image" in item ? <img src={item.image} alt="" className="launcher-card-image" /> : <Icon size={31} strokeWidth={2} />}</div>
              <div className="launcher-card-content"><h3>{item.name}</h3><p>{item.description}</p></div>
              <div className="launcher-card-arrow"><ArrowRight size={20} /></div>
            </motion.button>;
          })}
        </div>
      </section>
    </main>
  );
}
