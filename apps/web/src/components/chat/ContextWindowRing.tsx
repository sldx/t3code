import type { ContextWindowSnapshot } from "@t3tools/client-runtime/state/context-window";
import { useGT } from "gt-react";
import { cn } from "~/lib/utils";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";
import { useContextWindowDisplay } from "./ThreadDetailsUsage";

// 1M-token windows degrade well before they fill, so the ring reads full at 600k there
// and warns from 300k; smaller windows warn at 80% and alert at 90%.
const ONE_MILLION_THRESHOLDS = { full: 600_000, warning: 300_000, error: 400_000 };

/** A small ring beside the model picker that fills as the thread's context window does. */
export function ContextWindowRing({ usage }: { readonly usage: ContextWindowSnapshot }) {
  const gt = useGT();
  const { used, ariaValue, tooltip } = useContextWindowDisplay(usage);
  const label = gt`Context window`;
  if (used === null || !usage.maxTokens) return null;
  const thresholds =
    usage.maxTokens >= 1_000_000
      ? ONE_MILLION_THRESHOLDS
      : { full: usage.maxTokens, warning: usage.maxTokens * 0.8, error: usage.maxTokens * 0.9 };
  const fill = Math.round(Math.min(100, (usage.usedTokens / thresholds.full) * 100));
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
            usage.usedTokens >= thresholds.error
              ? "text-error"
              : usage.usedTokens >= thresholds.warning
                ? "text-warning"
                : "text-muted-foreground",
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
