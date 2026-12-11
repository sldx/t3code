import type { ContextWindowSnapshot } from "@t3tools/client-runtime/state/context-window";
import { useGT } from "gt-react";
import { cn } from "~/lib/utils";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";
import { useContextWindowDisplay } from "./ThreadDetailsUsage";

// 1M-token windows degrade well before they fill, so the ring reads full at 600k there.
const ONE_MILLION = 1_000_000;
const RING_FULL_FOR_ONE_MILLION = 600_000;

/** A small ring beside the model picker that fills as the thread's context window does. */
export function ContextWindowRing({ usage }: { readonly usage: ContextWindowSnapshot }) {
  const gt = useGT();
  const { used, ariaValue, tooltip } = useContextWindowDisplay(usage);
  const label = gt`Context window`;
  if (used === null || !usage.maxTokens) return null;
  const fullAt = usage.maxTokens >= ONE_MILLION ? RING_FULL_FOR_ONE_MILLION : usage.maxTokens;
  const fill = Math.round(Math.min(100, (usage.usedTokens / fullAt) * 100));
  return (
    <Tooltip>
      <TooltipTrigger
        delay={2}
        render={
          <div
            tabIndex={0}
            aria-label={gt`${{ label }}: ${{ value: ariaValue }}`}
            className="flex size-7 shrink-0 items-center justify-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          />
        }
      >
        <svg
          viewBox="0 0 16 16"
          className={cn(
            "size-4 -rotate-90",
            fill >= 90 ? "text-error" : fill >= 80 ? "text-warning" : "text-muted-foreground",
          )}
          aria-hidden
        >
          <circle
            cx="8"
            cy="8"
            r="6"
            fill="none"
            strokeWidth="2"
            className="stroke-current opacity-25"
          />
          {fill > 0 ? (
            <circle
              cx="8"
              cy="8"
              r="6"
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${fill} 100`}
              className="stroke-current"
            />
          ) : null}
        </svg>
      </TooltipTrigger>
      <TooltipPopup side="top">
        <div className="flex flex-col gap-0.5">{tooltip}</div>
      </TooltipPopup>
    </Tooltip>
  );
}
