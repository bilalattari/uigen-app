import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge } from "../ToolInvocationBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

// --- Label tests ---

test("extracts filename from /App.jsx path", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "1",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    state: "result",
    result: "Success",
  };

  render(<ToolInvocationBadge toolInvocation={toolInvocation} />);
  expect(screen.getByText("App.jsx")).toBeDefined();
});

test("extracts filename from nested path /components/Button.jsx", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "2",
    toolName: "str_replace_editor",
    args: { command: "str_replace", path: "/components/Button.jsx" },
    state: "result",
    result: "Success",
  };

  render(<ToolInvocationBadge toolInvocation={toolInvocation} />);
  expect(screen.getByText("Button.jsx")).toBeDefined();
});

test("shows OldName → NewName for rename command", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "3",
    toolName: "file_manager",
    args: {
      command: "rename",
      old_path: "/components/OldName.jsx",
      new_path: "/components/NewName.jsx",
    },
    state: "result",
    result: "Success",
  };

  render(<ToolInvocationBadge toolInvocation={toolInvocation} />);
  expect(screen.getByText("OldName.jsx → NewName.jsx")).toBeDefined();
});

test("falls back to toolName when no path in args", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "4",
    toolName: "str_replace_editor",
    args: {},
    state: "result",
    result: "Success",
  };

  render(<ToolInvocationBadge toolInvocation={toolInvocation} />);
  expect(screen.getByText("str_replace_editor")).toBeDefined();
});

// --- Spinner tests ---

test("shows spinner for state: call", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "5",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    state: "call",
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
});

test("shows spinner for state: partial-call", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "6",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    state: "partial-call",
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
});

test("does not show spinner for state: result", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "7",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    state: "result",
    result: "Success",
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  expect(container.querySelector(".animate-spin")).toBeNull();
});

// --- Dot color tests ---

test("shows emerald dot for create command", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "8",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    state: "result",
    result: "Success",
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
});

test("shows amber dot for str_replace command", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "9",
    toolName: "str_replace_editor",
    args: { command: "str_replace", path: "/App.jsx" },
    state: "result",
    result: "Success",
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  expect(container.querySelector(".bg-amber-500")).toBeDefined();
});

test("shows amber dot for insert command", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "10",
    toolName: "str_replace_editor",
    args: { command: "insert", path: "/App.jsx" },
    state: "result",
    result: "Success",
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  expect(container.querySelector(".bg-amber-500")).toBeDefined();
});

test("shows neutral dot for view command", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "11",
    toolName: "str_replace_editor",
    args: { command: "view", path: "/App.jsx" },
    state: "result",
    result: "file contents here",
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  expect(container.querySelector(".bg-neutral-400")).toBeDefined();
});

test("shows purple dot for rename command", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "12",
    toolName: "file_manager",
    args: {
      command: "rename",
      old_path: "/Old.jsx",
      new_path: "/New.jsx",
    },
    state: "result",
    result: "Success",
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  expect(container.querySelector(".bg-purple-500")).toBeDefined();
});

test("shows red dot for delete command", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "13",
    toolName: "file_manager",
    args: { command: "delete", path: "/App.jsx" },
    state: "result",
    result: "Success",
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  expect(container.querySelector(".bg-red-500")).toBeDefined();
});

// --- Error tests ---

test("shows red dot when result is an Error string", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "14",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    state: "result",
    result: "Error: file already exists",
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  expect(container.querySelector(".bg-red-500")).toBeDefined();
});

test("shows red dot when result is an object with error key", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "15",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    state: "result",
    result: { success: false, error: "something went wrong" },
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  expect(container.querySelector(".bg-red-500")).toBeDefined();
});

// --- Wrapper structure test ---

test("badge has correct wrapper classes", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "16",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    state: "result",
    result: "Success",
  };

  const { container } = render(
    <ToolInvocationBadge toolInvocation={toolInvocation} />
  );
  const wrapper = container.firstElementChild;
  expect(wrapper?.className).toContain("inline-flex");
  expect(wrapper?.className).toContain("font-mono");
  expect(wrapper?.className).toContain("border");
  expect(wrapper?.className).toContain("rounded-lg");
});
