import AddOn from "./AddOn";

export default function CustomizeSection({
  id,
  uclAvailable,
  printAvailable,
  uclPrice,
  printPrice,
  uclPatch,
  printOn,
  printActive,
  onToggleUcl,
  onTogglePrint,
  customName,
  customNumber,
  setCustomName,
  setCustomNumber,
  quantity,
  error,
}: {
  id: string;
  uclAvailable: boolean;
  printAvailable: boolean;
  uclPrice: number;
  printPrice: number;
  uclPatch: boolean;
  printOn: boolean;
  printActive: boolean;
  onToggleUcl: () => void;
  onTogglePrint: () => void;
  customName: string;
  customNumber: string;
  setCustomName: (v: string) => void;
  setCustomNumber: (v: string) => void;
  quantity: number;
  error?: string;
}) {
  return (
    <div id={id} className="scroll-mt-24 space-y-2">
      <span className="block text-sm font-semibold">
        Customize{" "}
        <span className="font-normal text-muted-foreground">(optional)</span>
      </span>

      <div
        className={`grid gap-2 ${
          uclAvailable && printAvailable ? "grid-cols-2" : "grid-cols-1"
        }`}
      >
        {uclAvailable && (
          <AddOn
            title="UCL Patch"
            description="Champions League sleeve patch"
            price={uclPrice}
            checked={uclPatch}
            onToggle={onToggleUcl}
          />
        )}

        {printAvailable && (
          <AddOn
            title="Name & Number"
            description="Print on the back"
            price={printPrice}
            checked={printOn}
            onToggle={onTogglePrint}
          />
        )}
      </div>

      {printActive && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-3">
          <div className="grid grid-cols-[1fr_5.5rem] gap-3">
            <div>
              <label
                htmlFor={`${id}-name`}
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Name (max 12 letters)
              </label>
              <input
                id={`${id}-name`}
                value={customName}
                maxLength={12}
                autoComplete="off"
                placeholder="MESSI"
                onChange={(e) =>
                  setCustomName(
                    e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z .'-]/g, "")
                      .slice(0, 12),
                  )
                }
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-base uppercase tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:text-sm"
              />
            </div>
            <div>
              <label
                htmlFor={`${id}-number`}
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Number
              </label>
              <input
                id={`${id}-number`}
                value={customNumber}
                inputMode="numeric"
                maxLength={2}
                autoComplete="off"
                placeholder="10"
                onChange={(e) =>
                  setCustomNumber(e.target.value.replace(/\D/g, "").slice(0, 2))
                }
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:text-sm"
              />
            </div>
          </div>

          {quantity > 1 && (
            <p className="mt-2 text-xs text-muted-foreground">
              The same name and number will be printed on all {quantity}{" "}
              jerseys.
            </p>
          )}

          {error && (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>
      )}

      {printActive && (
        <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm font-medium text-amber-900">
          Name &amp; Number print needs a 40% advance payment. We will
          contact you after you place the order.
        </p>
      )}
    </div>
  );
}