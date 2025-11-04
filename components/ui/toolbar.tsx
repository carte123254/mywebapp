"use client";

import { motion } from "framer-motion";
import {
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Underline,
  Strikethrough,
} from "lucide-react";
import React, { useState } from "react";

const ToolbarButton = ({
  label,
  icon: Icon,
  isActive,
  onClick,
  tooltip,
  showTooltip,
  hideTooltip,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive: boolean;
  onClick: () => void;
  tooltip: string | null;
  showTooltip: (label: string) => void;
  hideTooltip: () => void;
}) => (
  <div
    className="relative"
    onMouseEnter={() => showTooltip(label)}
    onMouseLeave={hideTooltip}
  >
    <button
      className={`h-6 w-6 flex items-center justify-center rounded-md transition-colors duration-200 ${
        isActive ? "bg-brand-red/10" : ""
      } hover:bg-brand-red/10 focus:outline-none`}
      aria-label={label}
      onClick={onClick}
      onMouseDown={(e) => e.preventDefault()} // Prevent editor from losing focus
    >
      <Icon className="h-4 w-4 text-text-primary dark:text-white" />
    </button>
    {tooltip === label && (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        className="text-nowrap font-medium absolute bottom-10 left-1/2 transform -translate-x-1/2 bg-dark-background text-white text-xs rounded-md px-2 py-1 shadow-lg z-10"
      >
        {label}
      </motion.div>
    )}
  </div>
);

interface EditorState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  textAlign: "left" | "center" | "right" | "justify";
}

interface ToolbarProps {
  editorState: EditorState;
  onCommand: (command: string, value?: string) => void;
}

const Toolbar = ({ editorState, onCommand }: ToolbarProps) => {
  const [tooltip, setTooltip] = useState<string | null>(null);

  const showTooltip = (label: string) => {
    setTooltip(label);
  };
  const hideTooltip = () => setTooltip(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 300, delay: 0.1 }}
      className="bg-card-white dark:bg-dark-card rounded-lg shadow-md border border-brand-red/10 inline-flex items-center gap-1 p-1 mb-2"
    >
      <ToolbarButton
        label="Bold"
        icon={Bold}
        isActive={editorState.bold}
        onClick={() => onCommand("bold")}
        tooltip={tooltip}
        showTooltip={showTooltip}
        hideTooltip={hideTooltip}
      />
      <ToolbarButton
        label="Italic"
        icon={Italic}
        isActive={editorState.italic}
        onClick={() => onCommand("italic")}
        tooltip={tooltip}
        showTooltip={showTooltip}
        hideTooltip={hideTooltip}
      />
      <ToolbarButton
        label="Underline"
        icon={Underline}
        isActive={editorState.underline}
        onClick={() => onCommand("underline")}
        tooltip={tooltip}
        showTooltip={showTooltip}
        hideTooltip={hideTooltip}
      />
      <ToolbarButton
        label="Strikethrough"
        icon={Strikethrough}
        isActive={editorState.strikethrough}
        onClick={() => onCommand("strikeThrough")}
        tooltip={tooltip}
        showTooltip={showTooltip}
        hideTooltip={hideTooltip}
      />

      <div className="w-px h-6 bg-gray-200 dark:bg-gray-600 mx-1"></div>
      
      <ToolbarButton
        label="Align Left"
        icon={AlignLeft}
        isActive={editorState.textAlign === "left"}
        onClick={() => onCommand("justifyLeft")}
        tooltip={tooltip}
        showTooltip={showTooltip}
        hideTooltip={hideTooltip}
      />
      <ToolbarButton
        label="Align Center"
        icon={AlignCenter}
        isActive={editorState.textAlign === "center"}
        onClick={() => onCommand("justifyCenter")}
        tooltip={tooltip}
        showTooltip={showTooltip}
        hideTooltip={hideTooltip}
      />
      <ToolbarButton
        label="Align Right"
        icon={AlignRight}
        isActive={editorState.textAlign === "right"}
        onClick={() => onCommand("justifyRight")}
        tooltip={tooltip}
        showTooltip={showTooltip}
        hideTooltip={hideTooltip}
      />
    </motion.div>
  );
};

export { Toolbar };
export type { EditorState };