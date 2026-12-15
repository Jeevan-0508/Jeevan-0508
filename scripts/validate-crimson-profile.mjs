import fs from "node:fs";
const readme = fs.readFileSync("README.md", "utf8");
const required = [
  "## SYSTEM INITIALISATION","## IDENTITY","## SYSTEM PERFORMANCE",
  "## ENGINEERING SYSTEMS","## ARCHITECTURE","## CREATIVE ENGINEERING",
  "## TECHNICAL CAPABILITIES","## CONNECT"
];
for (const heading of required) if (!readme.includes(heading)) throw new Error("Missing heading: "+heading);
const heroRefs = (readme.match(/assets\/profile-hero[^)"\s]*/g) || []).length;
if (heroRefs !== 3 || (readme.match(/<picture>/g) || []).length !== 1) throw new Error("Expected one picture with two sources and one fallback; found "+heroRefs);
for (const forbidden of ["profile-card-dark.svg","profile-card-light.svg","profile-hero.svg","#18243a","#8b5cf6"]) {
  if (readme.includes(forbidden)) throw new Error("Rejected legacy design token: "+forbidden);
}
for (const path of [
  "assets/profile-hero-crimson.svg","assets/profile-hero-crimson-light.svg",
  "assets/projects-ascii/agent-factory.svg","assets/projects-ascii/agent-receipt.svg",
  "assets/projects-ascii/policy-audit.svg","assets/projects-ascii/risk-swarm.svg",
  "assets/projects-ascii/ai-governance-control-room.svg","assets/projects-ascii/codex-forge.svg",
  "assets/projects-ascii/bridge-de.svg","assets/projects-ascii/living-worlds.svg"
]) if (!fs.existsSync(path)) throw new Error("Missing asset: "+path);
console.log("crimson profile validation passed");
