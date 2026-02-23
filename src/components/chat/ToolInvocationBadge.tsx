"use client";

import type { ToolInvocation } from "ai";
import { Loader2 } from "lucide-react";

function getFileLabel(toolInvocation: ToolInvocation): string {
  const args = toolInvocation.args as Record<string, unknown>;

  if (toolInvocation.toolName === "file_manager" && args.command === "rename") {
    const oldPath = typeof args.old_path === "string" ? args.old_path : "";
    const newPath = typeof args.new_path === "string" ? args.new_path : "";
    const oldName = oldPath.split("/").filter(Boolean).at(-1) ?? oldPath;
    const newName = newPath.split("/").filter(Boolean).at(-1) ?? newPath;
    if (oldName && newName) {
      return `${oldName} → ${newName}`;
    }
  }

  if (typeof args.path === "string" && args.path.length > 0) {
    return args.path.split("/").filter(Boolean).at(-1) ?? args.path;
  }

  return toolInvocation.toolName;
}

function getStatusIndicator(toolInvocation: ToolInvocation): React.ReactNode {
  if (toolInvocation.state !== "result") {
    return <Loader2 className="w-3 h-3 animate-spin text-blue-600" />;
  }

  const raw = toolInvocation.result;
  let resultStr: string;
  if (raw !== null && typeof raw === "object" && "error" in raw) {
    resultStr = `Error: ${(raw as Record<string, unknown>).error}`;
  } else {
    resultStr = String(raw ?? "");
  }

  if (resultStr.startsWith("Error:")) {
    return <div className="w-2 h-2 rounded-full bg-red-500" />;
  }

  const args = toolInvocation.args as Record<string, unknown>;
  const command = typeof args.command === "string" ? args.command : "";

  let dotColor = "bg-emerald-500";

  if (toolInvocation.toolName === "str_replace_editor") {
    if (command === "create") {
      dotColor = "bg-emerald-500";
    } else if (command === "str_replace" || command === "insert") {
      dotColor = "bg-amber-500";
    } else if (command === "view") {
      dotColor = "bg-neutral-400";
    }
  } else if (toolInvocation.toolName === "file_manager") {
    if (command === "delete") {
      dotColor = "bg-red-500";
    } else if (command === "rename") {
      dotColor = "bg-purple-500";
    }
  }

  return <div className={`w-2 h-2 rounded-full ${dotColor}`} />;
}

export function ToolInvocationBadge({
  toolInvocation,
}: {
  toolInvocation: ToolInvocation;
}) {
  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {getStatusIndicator(toolInvocation)}
      <span className="text-neutral-700">{getFileLabel(toolInvocation)}</span>
    </div>
  );
}
