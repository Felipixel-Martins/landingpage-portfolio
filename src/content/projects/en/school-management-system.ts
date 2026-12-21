import cover from "../../../assets/images/projects/school-management-system.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "School Management System",
  theme: "dark",
  tags: ["react", "tailwind", "node", "express", "mongodb"],
  live: "https://alive-edu.up.railway.app",
  description: "<b>Frontend Lead · Client project</b><br/><br/>Full-stack system for Alive Educational Complex, Accra, built by a 7-person team for DCIT 208. Separate admin, teacher and parent portals handle enrollment, attendance, grades, fees, invoices and announcements. Access rules are enforced by the server, and 168 automated tests run in CI.<br/><br/><b>Built with:</b> React, Tailwind CSS, Context API, Node.js, Express, MongoDB, JWT, Jest, GitHub Actions.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "School Management System", caption: "Frontend Lead · Client project" } },
  ],
} as const satisfies ProjectContent;
