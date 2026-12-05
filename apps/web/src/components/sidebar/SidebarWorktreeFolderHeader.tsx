import { useAtomValue } from "@effect/atom-react";
import type { EnvironmentThreadShell } from "@t3tools/client-runtime/state/models";
import { AuthSettingsWriteScope } from "@t3tools/contracts/auth";
import type { EnvironmentId } from "@t3tools/contracts/baseSchemas";
import { useGT } from "gt-react";
import { ChevronDownIcon, FolderGit2Icon, PencilIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { useUpdateEnvironmentSettings } from "~/hooks/useSettings";
import { cn } from "~/lib/utils";
import { serverEnvironment } from "~/state/server";
import { useEnvironmentScope } from "~/state/session";
import { Button } from "../ui/button";
import { SidebarFolderStatusDot } from "./SidebarProjectFolderHeader";
import { SidebarRenameInput } from "./SidebarThreadRow";

export function SidebarWorktreeFolderHeader({
  rowId,
  folderRow,
  environmentId,
  worktreePath,
  branch,
  collapsed,
  hiddenThreads,
  onToggle,
  onNewThread,
}: {
  rowId: string;
  folderRow: string;
  environmentId: EnvironmentId;
  worktreePath: string;
  branch: string;
  collapsed: boolean;
  hiddenThreads: readonly EnvironmentThreadShell[];
  onToggle: () => void;
  onNewThread: () => void;
}) {
  const gt = useGT();
  const customName = useAtomValue(
    serverEnvironment.settingsValueAtom(environmentId),
    (settings) => settings?.sidebarWorktreeNames[worktreePath],
  );
  const label = customName ?? branch;
  const canRename = useEnvironmentScope(environmentId, AuthSettingsWriteScope);
  const updateSettings = useUpdateEnvironmentSettings(environmentId);
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <li className="group/worktree relative mt-1.5 h-8 min-w-0">
      {draft !== null ? (
        <div className="flex h-full items-center ps-9 pe-(--sidebar-row-content-inset)">
          <SidebarRenameInput
            title={draft}
            ariaLabel={gt`Name`}
            className="-mx-1"
            onTitleChange={setDraft}
            onCommit={() => {
              const name = draft.trim();
              if (canRename && name !== label && (name || customName !== undefined)) {
                updateSettings({ sidebarWorktreeNames: { [worktreePath]: name || null } });
              }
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
              if (event.key === "F2" && canRename) {
                event.preventDefault();
                setDraft(label);
              }
            }}
            className="flex h-full w-full cursor-pointer items-center gap-2 rounded-(--control-radius) ps-9 pe-(--sidebar-row-content-inset) text-left text-xs font-medium text-sidebar-foreground/80 outline-none hover:bg-sidebar-row-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <FolderGit2Icon
              aria-hidden
              className="size-3.5 shrink-0 text-sidebar-muted-foreground"
            />
            <span className="min-w-0 flex-1 truncate">{label}</span>
            <SidebarFolderStatusDot hiddenThreads={hiddenThreads} />
            {hiddenThreads.length > 0 ? (
              <span className="shrink-0 tabular-nums text-sidebar-muted-foreground group-hover/worktree:hidden group-focus-within/worktree:hidden">
                {hiddenThreads.length}
              </span>
            ) : null}
            <span className="hidden w-12 shrink-0 group-hover/worktree:block group-focus-within/worktree:block" />
            <ChevronDownIcon
              aria-hidden
              className={cn(
                "size-3 shrink-0 text-sidebar-muted-foreground",
                collapsed && "-rotate-90",
              )}
            />
          </button>
          <span className="pointer-events-none absolute inset-y-0 end-6 flex items-center gap-1 opacity-0 group-hover/worktree:pointer-events-auto group-hover/worktree:opacity-100 group-focus-within/worktree:pointer-events-auto group-focus-within/worktree:opacity-100">
            {canRename ? (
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
            ) : null}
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
