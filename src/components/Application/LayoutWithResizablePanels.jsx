import React, { useState, useRef } from "react";
import "./resizer.css"; // include CSS below

export default function LayoutWithResizablePanels({
  ApplicationPanel,
  ComponentPanel,
}) {
  const [appWidth, setAppWidth] = useState(200); // default width
  const [collapsed, setCollapsed] = useState(false);
  const isDragging = useRef(false);

  const onMouseDown = () => {
    isDragging.current = true;
    document.body.style.cursor = "col-resize";
  };

  const onMouseUp = () => {
    isDragging.current = false;
    document.body.style.cursor = "default";
  };

  const onMouseMove = (e) => {
    if (!isDragging.current || collapsed) return;

    const newWidth = e.clientX;

    // Apply min and max limits
    if (newWidth >= 50 && newWidth <= 250) {
      setAppWidth(newWidth);
    }
  };

  React.useEffect(() => {
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  return (
    <div style={{ display: "flex", width: "100%", height: "100%" }}>
      {/* LEFT PANEL — APPLICATION PANEL */}
      <div
        style={{
          width: collapsed ? 50 : appWidth,
          transition: "width 0.15s ease",
          borderRight: "1px solid #e8e8e8",
          position: "relative",
          background: "#fff",
          overflow: "hidden",
        }}
      >
        {/* HEADER WITH COLLAPSE BUTTON */}
        <div
          style={{
            height: 35,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 10px",
            borderBottom: "1px solid #f0f0f0",
            background: "#fafafa",
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <span>Applications</span>

          {/* Collapse Button */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              fontSize: 14,
              padding: 4,
            }}
          >
            {collapsed ? "▶" : "◀"}
          </button>
        </div>

        {/* Render actual ApplicationPanel */}
        <ApplicationPanel collapsed={collapsed} />
      </div>

      {/* DRAG HANDLE */}
      {!collapsed && (
        <div
          className="resizer-handle"
          onMouseDown={onMouseDown}
        />
      )}

      {/* RIGHT PANEL — COMPONENT PANEL */}
      <div style={{ flex: 1, height: "100%" }}>
        <ComponentPanel />
      </div>
    </div>
  );
}
