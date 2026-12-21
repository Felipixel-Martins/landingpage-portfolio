import cover from "../../../assets/images/projects/smart-service-optimizer.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "Smart Service Optimizer",
  theme: "dark",
  tags: ["java", "postgresql", "docker"],
  live: "https://github.com/eliyevu/DSA-GroupProject",
  source: "https://github.com/eliyevu/DSA-GroupProject",
  description: "<b>Group project</b><br/><br/>Simulates campus service operations with hand-built data structures: Dijkstra, BFS/DFS, heaps, hash tables and greedy scheduling over a PostgreSQL dataset, with performance benchmarks.<br/><br/><b>Built with:</b> Java, Gradle, PostgreSQL, JDBC, Docker.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "Smart Service Optimizer", caption: "Group project" } },
  ],
} as const satisfies ProjectContent;
