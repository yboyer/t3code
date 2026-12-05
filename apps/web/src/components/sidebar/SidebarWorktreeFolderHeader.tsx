import { useAtomValue } from "@effect/atom-react";
import type { EnvironmentThreadShell } from "@t3tools/client-runtime/state/models";
import type { EnvironmentId } from "@t3tools/contracts";
import { msg, useGT } from "gt-react";
import { ChevronDownIcon, PencilIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { persistClientSettingsUpdate, useClientSettings } from "~/hooks/useSettings";
import { m } from "~/i18n/messages";
import { cn } from "~/lib/utils";
import { serverEnvironment } from "~/state/server";
import { textDirection } from "~/textDirection";
import { Button } from "../ui/button";
import { toastManager } from "../ui/toast";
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
  const key = JSON.stringify([environmentId, worktreePath]);
  const localName = useClientSettings((settings) => settings.sidebarWorktreeNameOverrides[key]);
  const serverName = useAtomValue(
    serverEnvironment.settingsValueAtom(environmentId),
    (settings) => settings?.sidebarWorktreeNames[worktreePath],
  );
  // A local reset hides an existing server name and restores the branch label.
  const customName = localName === undefined ? serverName : localName;
  const label = customName ?? branch;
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
              if (name !== label && (name || customName != null)) {
                void persistClientSettingsUpdate((current) => ({
                  ...current,
                  sidebarWorktreeNameOverrides: {
                    ...current.sidebarWorktreeNameOverrides,
                    [key]: name || null,
                  },
                })).catch(() => {
                  toastManager.add({ type: "error", title: m(msg("Setting not saved")) });
                });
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
              if (event.key === "F2") {
                event.preventDefault();
                setDraft(label);
              }
            }}
            className="flex h-full w-full cursor-pointer items-center gap-2 rounded-(--control-radius) ps-4 pe-(--sidebar-row-content-inset) text-left text-sm font-medium text-sidebar-foreground/75 outline-none hover:bg-sidebar-row-hover hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <ChevronDownIcon
              aria-hidden
              className={cn("size-3 shrink-0 text-icon-muted", collapsed && "-rotate-90")}
            />
            <span className="min-w-0 flex-1 truncate" dir={textDirection(label)}>
              {label}
            </span>
            <SidebarFolderStatusDot hiddenThreads={hiddenThreads} />
            {hiddenThreads.length > 0 ? (
              <span className="shrink-0 text-xs tabular-nums text-sidebar-muted-foreground group-hover/worktree:hidden group-focus-within/worktree:hidden">
                {hiddenThreads.length}
              </span>
            ) : null}
            <span className="hidden w-12 shrink-0 group-hover/worktree:block group-focus-within/worktree:block" />
          </button>
          <span className="pointer-events-none absolute inset-y-0 end-(--sidebar-row-content-inset) flex items-center gap-1 opacity-0 group-hover/worktree:pointer-events-auto group-hover/worktree:opacity-100 group-focus-within/worktree:pointer-events-auto group-focus-within/worktree:opacity-100">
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
