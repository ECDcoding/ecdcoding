import robots from "@/assets/project-bottle-robots.jpg.asset.json";
import bottleTruck from "@/assets/project-bottle-truck.jpg.asset.json";
import strawTrailer from "@/assets/project-straw-trailer.jpg.asset.json";
import LearnerProjects from "@/components/LearnerProjects";
import cartonTruck from "@/assets/project-carton-truck.jpg.asset.json";

const projects = [
  { src: cartonTruck.url, alt: "Truck and trailer made from juice and milk cartons with bottle-top wheels", title: "Carton Truck", w: 1480, h: 720, wide: true },
  { src: strawTrailer.url, alt: "Trailer built from drinking straws and cut plastic bottles", title: "Straw Trailer", w: 720, h: 1480, wide: false },
  { src: robots.url, alt: "Two robots made from plastic bottles and bottle tops, one lit with small lights", title: "Bottle Robots", w: 1480, h: 720, wide: true },
  { src: bottleTruck.url, alt: "Truck and trailer made from clear plastic bottles and drinking straws", title: "Plastic Bottle Truck", w: 1480, h: 720, wide: true },
];

/** Photos of learner-made projects, shown to encourage learners to build their own. */
const ProjectInspiration = () => (
  <section aria-labelledby="project-inspiration-heading" className="mt-16 pb-28">
    <h2 id="project-inspiration-heading" className="text-2xl font-bold text-yellow-400 text-center">
      Now build your own!
    </h2>
    <p className="mt-2 text-center text-white/80 max-w-2xl mx-auto">
      These projects were made from bottles, cartons, bottle tops and straws. Look around your home,
      collect what would be thrown away, and create your own and publish it here as part of your
      assignment.
    </p>
    <ul className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
      {projects.map((p) => (
        <li
          key={p.title}
          className={`overflow-hidden rounded-xl bg-[#252045] ${p.wide ? "sm:col-span-2" : "sm:row-span-3"}`}
        >
          <figure className="h-full flex flex-col">
            <img
              src={p.src}
              alt={p.alt}
              width={p.w}
              height={p.h}
              loading="lazy"
              className={`w-full object-cover ${p.wide ? "aspect-[2/1]" : "aspect-[1/2] sm:aspect-auto sm:flex-1 sm:min-h-0"}`}
            />
            <figcaption className="px-4 py-2 text-sm font-semibold text-white">{p.title}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
    <LearnerProjects />
  </section>
);

export default ProjectInspiration;
