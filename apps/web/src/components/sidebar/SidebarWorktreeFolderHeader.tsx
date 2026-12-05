import type { EnvironmentThreadShell } from "@t3tools/client-runtime/state/models";
import { useGT } from "gt-react";
import { ChevronDownIcon, PencilIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "~/lib/utils";
import { Button } from "../ui/button";
import { SidebarFolderStatusDot } from "./SidebarProjectFolderHeader";
import { SidebarRenameInput } from "./SidebarThreadRow";

export function SidebarWorktreeFolderHeader({
  rowId,
  folderRow,
  label,
  collapsed,
  hiddenThreads,
  onToggle,
  onRename,
  onNewThread,
}: {
  rowId: string;
  folderRow: string;
  label: string;
  collapsed: boolean;
  hiddenThreads: readonly EnvironmentThreadShell[];
  onToggle: () => void;
  onRename: (name: string) => void;
  onNewThread: () => void;
}) {
  const gt = useGT();
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <li className="group/worktree relative h-8 min-w-0">
      {draft !== null ? (
        <div className="flex h-full items-center ps-9 pe-(--sidebar-row-content-inset)">
          <SidebarRenameInput
            title={draft}
            ariaLabel={gt`Name`}
            className="-mx-1"
            onTitleChange={setDraft}
            onCommit={() => {
              if (draft.trim() !== label) onRename(draft.trim());
              setDraft(null);
            }}
            onCancel={() => setDraft(null)}
          />
        </div>
      ) : (
        <>
          <button
            type="button"
            data-sidebar-row={rowId}
            data-sidebar-parent={folderRow}
            aria-expanded={!collapsed}
            onClick={onToggle}
            onKeyDown={(event) => {
              if (event.key === "F2") {
                event.preventDefault();
                setDraft(label);
              }
            }}
            className="flex h-full w-full cursor-pointer items-center gap-2 rounded-(--control-radius) ps-9 pe-(--sidebar-row-content-inset) text-left text-sm text-sidebar-muted-foreground outline-none hover:bg-sidebar-row-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <span className="min-w-0 flex-1 truncate">{label}</span>
            <SidebarFolderStatusDot hiddenThreads={hiddenThreads} />
            {hiddenThreads.length > 0 ? (
              <span className="shrink-0 text-xs tabular-nums group-hover/worktree:hidden group-focus-within/worktree:hidden">
                {hiddenThreads.length}
              </span>
            ) : null}
            <span className="hidden w-12 shrink-0 group-hover/worktree:block group-focus-within/worktree:block" />
            <ChevronDownIcon
              aria-hidden
              className={cn("size-3 shrink-0", collapsed && "-rotate-90")}
            />
          </button>
          <span className="pointer-events-none absolute inset-y-0 end-6 flex items-center gap-1 opacity-0 group-hover/worktree:pointer-events-auto group-hover/worktree:opacity-100 group-focus-within/worktree:pointer-events-auto group-focus-within/worktree:opacity-100">
            <Button
              type="button"
              data-sidebar-action-for={rowId}
              size="icon-xs"
              variant="ghost-muted"
              aria-label={gt`Rename`}
              onClick={() => setDraft(label)}
            >
              <PencilIcon aria-hidden />
            </Button>
            <Button
              type="button"
              data-sidebar-action-for={rowId}
              size="icon-xs"
              variant="ghost-muted"
              aria-label={gt`New thread in ${{ project: label }}`}
              onClick={onNewThread}
            >
              <PlusIcon aria-hidden />
            </Button>
          </span>
        </>
      )}
    </li>
  );
}
