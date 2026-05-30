import { notFound } from "next/navigation";
import GroWise from "../../components/layout/GroWise";

const sections = new Set([
  "dashboard",
  "insights",
  "transactions",
  "budgets",
  "savings",
  "recurring",
  "categories",
  "notifications",
]);

export default async function SectionPage({ params }) {
  const { section } = await params;
  if (!sections.has(section)) notFound();
  return <GroWise initialTab={section} />;
}

