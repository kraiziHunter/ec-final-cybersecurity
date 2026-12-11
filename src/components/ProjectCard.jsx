export default function ProjectCard({ project }) {
  return (
    <article className="card-elevated flex flex-col justify-between rounded-xl p-5 transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-xs font-semibold text-[#0F766E]">
            {project.category}
          </span>
          <span className="font-mono text-xs text-[#4B5563]">{project.year}</span>
        </div>

        <h3 className="mt-3 font-display text-lg font-bold text-[#111827]">
          {project.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{project.summary}</p>
      </div>

      <div className="mt-4 border-t border-[#E2E6EC] pt-3">
        <div className="text-xs font-medium text-[#1E3A5F]">{project.author}</div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-md bg-[#EDF1F5] px-2 py-0.5 font-mono text-[11px] text-[#4B5563]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
