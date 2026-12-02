
const steps = ['Parse', 'Confirm', 'Propose'];

export default function EvidenceSteps({
  current,
}: {
  current: number;
}) {
  return (
    <div className="mb-8 flex items-center">
      {steps.map((step, index) => {
        const active = current === index + 1;
        const completed = current > index + 1;

        return (
          <div key={step} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                  active || completed
                    ? 'bg-emerald-900 text-white'
                    : 'border border-border bg-background text-muted-foreground'
                }`}
              >
                {completed ? '✓' : index + 1}
              </div>

              <span className={`text-xs ${
                active ? 'font-semibold text-emerald-900' : 'text-muted-foreground'
              }`}>
                {step}
              </span>
            </div>

            {index !== steps.length - 1 && (
              <div className={`mx-3 mb-5 h-px flex-1 ${
                completed ? 'bg-emerald-800' : 'bg-border'
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
