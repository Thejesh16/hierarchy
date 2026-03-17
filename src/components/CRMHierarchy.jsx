import { useState, useMemo, useEffect } from "react";
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Select, MenuItem, FormControl,
  RadioGroup, FormControlLabel, Radio, IconButton, Paper,
  Tabs, Tab, Alert, Divider, Snackbar, Chip, InputAdornment,
  Avatar, useMediaQuery,
} from "@mui/material";
import { ThemeProvider, CssBaseline, useTheme } from "@mui/material";
import { createTheme } from "@mui/material/styles";
import {
  FiUsers, FiX, FiRefreshCw, FiMail, FiHome, FiActivity,
  FiGitBranch, FiUserPlus, FiTrash2, FiSearch, FiCheck,
  FiArrowLeft, FiZoomIn, FiZoomOut, FiMaximize2,
} from "react-icons/fi";
import { RiOrganizationChart } from "react-icons/ri";
import { BsBuildingAdd } from "react-icons/bs";
import { MdAccountTree } from "react-icons/md";
import { Autocomplete } from "@mui/material";
import ReactFlow, {
  Background, useNodesState, useEdgesState,
  useReactFlow, ReactFlowProvider, Handle, Position,
} from "reactflow";
import "reactflow/dist/style.css";

// ─── PALETTE ──────────────────────────────────────────────────────────────────
const palette = {
  primary: {
    main: "#3B7395", 50: "#EDF4F8", 100: "#D6E6F0", 200: "#ADCDE1",
    300: "#84B3D2", 400: "#5B9AC3", 500: "#3B7395", 600: "#315F7A",
    700: "#264B5F", 800: "#1C3744", 900: "#122329", contrastText: "#ffffff",
  },
  secondary: { main: "#152433", 50: "#E3EDF3", 600: "#0b2031", contrastText: "#ffffff" },
  tertiary: { 50: "#F4F8FB" },
};
const deptColors = { Fishers: "#3B7395", HVAC: "#4F7F8E", IT: "#315F7A", Management: "#152433" };

const theme = createTheme({
  palette: {
    primary: palette.primary, secondary: palette.secondary,
    background: { default: "#F7FAFC", paper: "#FFFFFF" },
    text: { primary: "#1C1C1C", secondary: "#5A6B75" },
  },
  shape: { borderRadius: 12 },
  typography: { fontFamily: "'Poppins', sans-serif", button: { textTransform: "none", fontWeight: 600 } },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 10, padding: "8px 18px" } } },
    MuiCssBaseline: {
      styleOverrides: `*, *::before, *::after { box-sizing: border-box; }
        html, body, #root { width: 100%; max-width: 100%; margin: 0; padding: 0; overflow-x: hidden; }`,
    },
  },
});

const avatarColors = ["#0078D4","#107C10","#D83B01","#8764B8","#038387","#C239B3","#3B7395","#264B5F"];
function getAvatarColor(name) {
  let h = 0;
  for (const c of name) h = (h << 5) - h + c.charCodeAt(0);
  return avatarColors[Math.abs(h) % avatarColors.length];
}
function getInitials(name) {
  return name.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_EMPLOYEES = [
  { id:"e1",  name:"Dinesh",        role:"Managing Director",       dept:"Management", email:"dinesh@iceberg.com"     },
  { id:"e2",  name:"Rajesh Kumar",  role:"Chief Operating Officer", dept:"Management", email:"rajesh@iceberg.com"     },
  { id:"e3",  name:"Arjun Selvam",  role:"Fishers Head",            dept:"Fishers",    email:"arjun@iceberg.com"      },
  { id:"e4",  name:"Bala Murugan",  role:"Fishers Dept Head",       dept:"Fishers",    email:"bala@iceberg.com"       },
  { id:"e5",  name:"Chandru Raj",   role:"Tech Lead",               dept:"Fishers",    email:"chandru@iceberg.com"    },
  { id:"e6",  name:"Divya Lakshmi", role:"Field Associate",         dept:"Fishers",    email:"divya@iceberg.com"      },
  { id:"e7",  name:"Ezhil Maran",   role:"Field Associate",         dept:"Fishers",    email:"ezhil@iceberg.com"      },
  { id:"e8",  name:"Fathima Begum", role:"Field Associate",         dept:"Fishers",    email:"fathima@iceberg.com"    },
  { id:"e9",  name:"Gopal Krishnan",role:"Field Associate",         dept:"Fishers",    email:"gopal@iceberg.com"      },
  { id:"e10", name:"Harish Babu",   role:"HVAC Head",               dept:"HVAC",       email:"harish@iceberg.com"     },
  { id:"e11", name:"Indira Devi",   role:"HVAC Dept Head",          dept:"HVAC",       email:"indira@iceberg.com"     },
  { id:"e12", name:"Jagan Mohan",   role:"Tech Lead",               dept:"HVAC",       email:"jagan@iceberg.com"      },
  { id:"e13", name:"Kavitha Nair",  role:"HVAC Technician",         dept:"HVAC",       email:"kavitha@iceberg.com"    },
  { id:"e14", name:"Lenin Raj",     role:"HVAC Technician",         dept:"HVAC",       email:"lenin@iceberg.com"      },
  { id:"e15", name:"Mythili Devi",  role:"HVAC Technician",         dept:"HVAC",       email:"mythili@iceberg.com"    },
  { id:"e16", name:"Naveen Kumar",  role:"HVAC Technician",         dept:"HVAC",       email:"naveen@iceberg.com"     },
  { id:"e17", name:"Shek",          role:"IT Head",                 dept:"IT",         email:"shek@iceberg.com"       },
  { id:"e18", name:"Kishore",       role:"IT Lead",                 dept:"IT",         email:"kishore@iceberg.com"    },
  { id:"e19", name:"Ameer",         role:"Senior Developer",        dept:"IT",         email:"ameer@iceberg.com"      },
  { id:"e20", name:"Abit",          role:"Senior Developer",        dept:"IT",         email:"abit@iceberg.com"       },
  { id:"e21", name:"Karna",         role:"Senior Developer",        dept:"IT",         email:"karna@iceberg.com"      },
  { id:"e22", name:"Gayathri",      role:"Senior Developer",        dept:"IT",         email:"gayathri@iceberg.com"   },
  { id:"e23", name:"Nancy",         role:"Senior Developer",        dept:"IT",         email:"nancy@iceberg.com"      },
  { id:"e24", name:"Prakesh",       role:"Senior Developer",        dept:"IT",         email:"prakesh@iceberg.com"    },
  { id:"e25", name:"Geethika",      role:"Senior Developer",        dept:"IT",         email:"geethika@iceberg.com"   },
  { id:"e26", name:"Thejesh",       role:"Developer",               dept:"IT",         email:"thejesh@iceberg.com"    },
  { id:"e27", name:"Periyasami",    role:"Developer",               dept:"IT",         email:"periyasami@iceberg.com" },
  { id:"e28", name:"Lokesh",        role:"Developer",               dept:"IT",         email:"lokesh@iceberg.com"     },
  { id:"e29", name:"Sudhershan",    role:"Developer",               dept:"IT",         email:"sudhershan@iceberg.com" },
  { id:"e30", name:"Loshini",       role:"Developer",               dept:"IT",         email:"loshini@iceberg.com"    },
  { id:"e31", name:"Ashwini",       role:"Developer",               dept:"IT",         email:"ashwini@iceberg.com"    },
];

const COMPANY_ROOT = { id:"__company__", name:"Iceberg", role:"Parent Company", email:"info@iceberg.com", isCompany:true };

// ─────────────────────────────────────────────────────────────────────────────
// LAYOUT ENGINE  —  Reingold–Tilford style, top-down tree layout
//
// RULES:
//  1. Every child occupies a horizontal SLOT = its full subtree width.
//  2. Siblings are placed LEFT→RIGHT, each in their own slot, with H_GAP between.
//  3. Parent card is centered over the combined span of ALL its children slots.
//  4. Y advances by the ACTUAL tallest subtree height in the row (no fixed step).
//  5. NO grid rows in the layout engine — every child is at the SAME Y level
//     under its parent. Grid rows are ONLY a visual concept (nodes can be close
//     horizontally), but layout never stacks siblings on the same X lane.
//
// This is a standard "tidy tree" algorithm. It guarantees:
//   • No node overlaps any other node.
//   • No edge crosses another edge (within the same subtree).
//   • Lines from parent to child go straight down, never sharing an X with
//     an unrelated subtree.
// ─────────────────────────────────────────────────────────────────────────────

const NW   = 210;   // node card width
const NH   = 60;    // node card height
const HGAP = 40;    // horizontal gap between sibling subtree slots
const VGAP = 80;    // vertical gap between parent bottom and children top

/**
 * Compute the minimum width the subtree rooted at `id` needs.
 * = sum of all children's subtree widths + gaps between them.
 * (leaf = NW)
 */
function calcWidth(id, co, wCache) {
  if (wCache[id] !== undefined) return wCache[id];
  const kids = co[id] || [];
  if (!kids.length) return (wCache[id] = NW);
  const total = kids.reduce((s, c) => s + calcWidth(c, co, wCache), 0)
                + (kids.length - 1) * HGAP;
  return (wCache[id] = Math.max(total, NW));
}

/**
 * Place every node in the subtree rooted at `id`.
 * slotX = left edge of the horizontal slot allocated to this subtree
 * slotW = width of that slot (= calcWidth result for this node)
 * y     = top Y for this node's card
 *
 * The card is centered in its slot: cardX = slotX + (slotW - NW) / 2
 * Children are placed left→right, each in their own slot.
 */
function place(id, co, wCache, pos, slotX, slotW, y) {
  // Center the card inside its allocated slot
  pos[id] = { x: slotX + (slotW - NW) / 2, y };

  const kids = co[id] || [];
  if (!kids.length) return;

  // Total width of the children block
  const childBlockW = kids.reduce((s, c) => s + wCache[c], 0)
                      + (kids.length - 1) * HGAP;

  // Center children block under this node's slot
  let cx = slotX + (slotW - childBlockW) / 2;
  const cy = y + NH + VGAP;

  for (const kid of kids) {
    const kw = wCache[kid];
    place(kid, co, wCache, pos, cx, kw, cy);
    cx += kw + HGAP;
  }
}

function buildFlowElements(employees, relations, onViewClick) {
  // Build parent→children map
  const co = { [COMPANY_ROOT.id]: [] };
  employees.forEach((e) => { co[e.id] = []; });
  employees.forEach((e) => {
    const pid = relations[e.id] || COMPANY_ROOT.id;
    if (co[pid] !== undefined) co[pid].push(e.id);
    else co[COMPANY_ROOT.id].push(e.id);
  });

  // Measure all subtree widths (bottom-up)
  const wCache = {};
  calcWidth(COMPANY_ROOT.id, co, wCache);

  // Place all nodes (top-down)
  const pos = {};
  place(COMPANY_ROOT.id, co, wCache, pos, 0, wCache[COMPANY_ROOT.id], 0);

  const allNodes = [
    {
      id: COMPANY_ROOT.id, type: "personCard",
      position: pos[COMPANY_ROOT.id] || { x: 0, y: 0 },
      data: { node: COMPANY_ROOT, onViewClick: null },
    },
    ...employees.map((e) => ({
      id: e.id, type: "personCard",
      position: pos[e.id] || { x: 0, y: 0 },
      data: { node: e, onViewClick },
    })),
  ];

  const allEdges = employees.map((e) => ({
    id: `edge-${e.id}`,
    source: relations[e.id] || COMPANY_ROOT.id,
    target: e.id,
    type: "smoothstep",
    style: { stroke: palette.primary[300], strokeWidth: 1.5 },
  }));

  return { nodes: allNodes, edges: allEdges };
}

// ─── CUSTOM PERSON CARD NODE ──────────────────────────────────────────────────
function PersonCardNode({ data }) {
  const { node, onViewClick } = data;
  return (
    <>
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Box
        onClick={() => { if (onViewClick && !node.isCompany) onViewClick(node); }}
        sx={{
          width: NW, cursor: onViewClick && !node.isCompany ? "pointer" : "default",
          background: "#fff", border: "1px solid #E5E5E5", borderRadius: "8px",
          px: 1.8, py: 1.1, boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
          display: "flex", alignItems: "center", gap: 1.2,
          "&:hover": onViewClick && !node.isCompany
            ? { borderColor: palette.primary[300], boxShadow: "0 2px 8px rgba(59,115,149,0.18)" } : {},
          transition: "all 0.15s",
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 600, fontSize: 12, fontFamily: "'Poppins',sans-serif", color: "#2F2F2F", lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {node.name}
          </Typography>
          <Typography sx={{ fontSize: 9.5, color: "#6B7280", fontFamily: "'Poppins',sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {node.role}
          </Typography>
        </Box>
        <Box sx={{ width: 30, height: 30, borderRadius: "50%", background: node.isCompany ? palette.secondary.main : getAvatarColor(node.name), display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#fff", fontSize: 10, flexShrink: 0 }}>
          {node.isCompany ? <FiHome size={11} /> : getInitials(node.name)}
        </Box>
      </Box>
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </>
  );
}

const nodeTypes = { personCard: PersonCardNode };

// ─── STATIC PERSON CARD (view page / dialogs) ─────────────────────────────────
function PersonCard({ node, onViewClick, highlight = false }) {
  return (
    <Box
      onClick={() => { if (onViewClick && !node.isCompany) onViewClick(node); }}
      sx={{
        width: { xs: 155, sm: 200 },
        cursor: onViewClick && !node.isCompany ? "pointer" : "default",
        background: highlight ? palette.secondary.main : "#fff",
        border: highlight ? `2px solid ${palette.secondary.main}` : "1px solid #E5E5E5",
        borderRadius: "8px", px: { xs: 1.2, sm: 1.8 }, py: 1.1,
        boxShadow: highlight ? "0 4px 16px rgba(21,36,51,0.22)" : "0 1px 4px rgba(0,0,0,0.07)",
        display: "flex", alignItems: "center", gap: 1.2,
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <Typography sx={{ fontWeight: 600, fontSize: { xs: 11, sm: 12 }, fontFamily: "'Poppins',sans-serif", color: highlight ? "#fff" : "#2F2F2F", lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {node.name}
        </Typography>
        <Typography sx={{ fontSize: { xs: 9, sm: 9.5 }, color: highlight ? "rgba(255,255,255,0.7)" : "#6B7280", fontFamily: "'Poppins',sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {node.role}
        </Typography>
      </Box>
      <Box sx={{ width: { xs: 26, sm: 30 }, height: { xs: 26, sm: 30 }, borderRadius: "50%", background: highlight ? "rgba(255,255,255,0.2)" : node.isCompany ? palette.secondary.main : getAvatarColor(node.name), display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#fff", fontSize: { xs: 9, sm: 10 }, flexShrink: 0 }}>
        {node.isCompany ? <FiHome size={11} /> : getInitials(node.name)}
      </Box>
    </Box>
  );
}

// ─── ORG CHART ─────────────────────────────────────────────────────────────────
function OrgChartInner({ employees, relations, onViewClick }) {
  const { fitView, zoomIn: rfZoomIn, zoomOut: rfZoomOut } = useReactFlow();
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("sm"));

  const init = useMemo(() => buildFlowElements([], {}, null), []);
  const [nodes, setNodes, onNodesChange] = useNodesState(init.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(init.edges);

  useEffect(() => {
    const { nodes: ln, edges: le } = buildFlowElements(employees, relations, onViewClick);
    setNodes(ln);
    setEdges(le);
    setTimeout(() => fitView({ padding: 0.18, duration: 400 }), 80);
  }, [employees, relations]);

  return (
    <Box sx={{ width: "100%", display: "flex", flexDirection: "column" }}>
      {/* Toolbar */}
      <Box sx={{ px: { xs: 1.5, sm: 2.5 }, py: 1.5, borderBottom: "1px solid rgba(0,0,0,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <RiOrganizationChart size={16} color={palette.primary.main} />
          <Typography sx={{ fontWeight: 700, fontFamily: "'Poppins',sans-serif", fontSize: { xs: 12, sm: 13 }, color: palette.secondary.main }}>Organizational Chart</Typography>
          <Typography sx={{ color: "#5A6B75", fontFamily: "'Poppins',sans-serif", fontSize: 11, ml: 1 }}>{employees.length} employee{employees.length !== 1 ? "s" : ""}</Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          {[
            { icon: <FiZoomOut size={13} />,  fn: () => rfZoomOut({ duration: 200 }),              title: "Zoom out"   },
            { icon: <FiZoomIn  size={13} />,  fn: () => rfZoomIn({ duration: 200 }),               title: "Zoom in"    },
            { icon: <FiMaximize2 size={12}/>, fn: () => fitView({ padding: 0.18, duration: 400 }), title: "Fit view"   },
            { icon: <FiRefreshCw size={12}/>, fn: () => fitView({ padding: 0.18, duration: 400 }), title: "Reset view" },
          ].map(({ icon, fn, title }, i) => (
            <IconButton key={i} size="small" onClick={fn} title={title}
              sx={{ width: 30, height: 30, border: "1px solid rgba(0,0,0,0.1)", borderRadius: "6px", bgcolor: "#fff", "&:hover": { bgcolor: palette.primary[50] } }}>
              {icon}
            </IconButton>
          ))}
        </Box>
      </Box>

      {/* Canvas */}
      <Box sx={{ width: "100%", height: { xs: 400, sm: 540 }, background: palette.tertiary[50] }}>
        {employees.length === 0 ? (
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 1 }}>
            <RiOrganizationChart size={48} color={palette.primary[200]} />
            <Typography sx={{ fontFamily: "'Poppins',sans-serif", fontSize: { xs: 13, sm: 15 }, fontWeight: 600, color: palette.primary[300] }}>No employees yet</Typography>
            <Typography sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 12, color: "#A19F9D" }}>Use "Assign Reporting" to build the chart</Typography>
          </Box>
        ) : (
          <ReactFlow
            nodes={nodes} edges={edges}
            onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            fitView fitViewOptions={{ padding: 0.18 }}
            minZoom={0.05} maxZoom={2.5}
            nodesDraggable nodesConnectable={false} elementsSelectable
            proOptions={{ hideAttribution: true }}
          >
            <Background color={palette.primary[200]} gap={20} size={1} style={{ opacity: 0.3 }} />
          </ReactFlow>
        )}
      </Box>

      <Box sx={{ px: { xs: 1.5, sm: 2.5 }, py: 1, borderTop: "1px solid rgba(0,0,0,0.05)", bgcolor: "#FAFAFA" }}>
        <Typography sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 10.5, color: "#A0ADB5" }}>
          {isMobile ? "💡 Pinch to zoom · Drag to pan" : <span>💡 Scroll to zoom · Drag canvas to pan · Drag nodes to reposition</span>}
        </Typography>
      </Box>
    </Box>
  );
}

function OrgChartView({ employees, relations, onViewClick }) {
  return (
    <ReactFlowProvider>
      <OrgChartInner employees={employees} relations={relations} onViewClick={onViewClick} />
    </ReactFlowProvider>
  );
}

// ─── VIEW PAGE ────────────────────────────────────────────────────────────────
function chunk(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

export function OrgViewPage({ node, employees, relations, onBack }) {
  const empMap = Object.fromEntries(employees.map((e) => [e.id, e]));
  const ancestors = [];
  let cur = relations[node.id] || null;
  while (cur) { const f = empMap[cur]; if (f) ancestors.unshift(f); cur = relations[cur] || null; }
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("sm"));
  const children = employees.filter((e) => relations[e.id] === node.id);
  const childRows = chunk(children, isMobile ? 1 : 3);
  const deptColor = deptColors[node.dept] || palette.primary.main;
  const ancestorChain = [COMPANY_ROOT, ...ancestors];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#F7FAFC", p: { xs: 2, sm: 3 }, fontFamily: "'Poppins',sans-serif" }}>
      <Button startIcon={<FiArrowLeft size={14} />} onClick={onBack}
        sx={{ mb: 3, fontFamily: "'Poppins',sans-serif", color: palette.secondary.main, fontWeight: 600, fontSize: 13, px: 0, minWidth: 0 }}>
        Back to Org Chart
      </Button>
      <Paper elevation={0} sx={{ border: "1px solid rgba(0,0,0,0.07)", borderRadius: "16px", p: { xs: 2, sm: 3 }, mb: 3, bgcolor: "#fff", display: "flex", alignItems: { xs: "flex-start", sm: "center" }, flexDirection: { xs: "column", sm: "row" }, gap: 2.5 }}>
        <Box sx={{ width: { xs: 44, sm: 56 }, height: { xs: 44, sm: 56 }, borderRadius: "50%", background: getAvatarColor(node.name), display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#fff", fontSize: { xs: 15, sm: 18 }, flexShrink: 0 }}>
          {getInitials(node.name)}
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontWeight: 700, fontSize: { xs: 17, sm: 20 }, fontFamily: "'Poppins',sans-serif", color: palette.secondary.main }}>{node.name}</Typography>
          <Typography sx={{ fontSize: 13, color: "#0078D4", fontFamily: "'Poppins',sans-serif" }}>{node.role}{node.dept ? ` · ${node.dept}` : ""}</Typography>
          {node.email && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, mt: 0.3 }}>
              <FiMail size={11} color="#605E5C" />
              <Typography sx={{ fontSize: 11, color: "#605E5C", fontFamily: "'Poppins',sans-serif" }}>{node.email}</Typography>
            </Box>
          )}
        </Box>
        <Box sx={{ px: 2, py: 0.8, borderRadius: "8px", background: deptColor + "18", border: `1px solid ${deptColor}40` }}>
          <Typography sx={{ fontSize: 12, fontWeight: 600, color: deptColor, fontFamily: "'Poppins',sans-serif" }}>{node.dept || "No Dept"}</Typography>
        </Box>
      </Paper>
      <Paper elevation={0} sx={{ border: "1px solid rgba(0,0,0,0.07)", borderRadius: "16px", p: { xs: 2, sm: 4 }, bgcolor: "#fff" }}>
        <Typography sx={{ fontWeight: 700, fontFamily: "'Poppins',sans-serif", fontSize: 11, color: "#5A6B75", textTransform: "uppercase", letterSpacing: 0.8, mb: 3 }}>Reporting Hierarchy</Typography>
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          {ancestorChain.map((anc) => (
            <Box key={anc.id} sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <PersonCard node={anc} />
              <Box sx={{ width: 2, height: 28, bgcolor: palette.primary[200] }} />
            </Box>
          ))}
          <PersonCard node={node} highlight />
          {children.length > 0 ? (
            <>
              <Box sx={{ width: 2, height: 28, bgcolor: palette.primary[200] }} />
              <Typography sx={{ fontSize: 11, color: "#5A6B75", fontFamily: "'Poppins',sans-serif", mb: 1.5 }}>{children.length} direct report{children.length !== 1 ? "s" : ""}</Typography>
              {childRows.map((row, ri) => (
                <Box key={ri} sx={{ display: "flex", gap: { xs: 1, sm: 2 }, justifyContent: "center", mb: ri < childRows.length - 1 ? 1.5 : 0, flexWrap: "wrap" }}>
                  {row.map((child) => <PersonCard key={child.id} node={child} />)}
                </Box>
              ))}
            </>
          ) : (
            <>
              <Box sx={{ width: 2, height: 28, bgcolor: palette.primary[200] }} />
              <Typography sx={{ fontSize: 11, color: "#A19F9D", fontFamily: "'Poppins',sans-serif" }}>No direct reports</Typography>
            </>
          )}
        </Box>
      </Paper>
    </Box>
  );
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function wouldCreateCycle(empId, mgrId, relations) {
  if (empId === mgrId) return true;
  let cur = mgrId;
  const visited = new Set();
  while (cur) { if (visited.has(cur)) break; visited.add(cur); if (cur === empId) return true; cur = relations[cur] || null; }
  return false;
}

// ─── ASSIGN DIALOG ────────────────────────────────────────────────────────────
function AssignReportingDialog({ open, onClose, employees, relations, onAssign }) {
  const [managerId, setManagerId] = useState("__company__");
  const [selectedEmpIds, setSelectedEmpIds] = useState([]);
  const [searchQ, setSearchQ] = useState("");
  const reset = () => { setManagerId("__company__"); setSelectedEmpIds([]); setSearchQ(""); };
  const managerOptions = [{ id: "__company__", name: "Iceberg", role: "Parent Company", dept: null }, ...employees];
  const toggleEmp = (id) => setSelectedEmpIds((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);
  const filteredEmps = MOCK_EMPLOYEES.filter((e) => {
    if (e.id === managerId) return false;
    if (managerId !== "__company__" && employees.find((x) => x.id === e.id) && wouldCreateCycle(e.id, managerId, relations)) return false;
    const q = searchQ.toLowerCase();
    return !q || e.name.toLowerCase().includes(q) || e.role.toLowerCase().includes(q) || (e.dept || "").toLowerCase().includes(q);
  });

  return (
    <Dialog open={open} onClose={() => { reset(); onClose(); }} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "16px", mx: { xs: 1, sm: 3 } } }}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1, fontFamily: "'Poppins',sans-serif", fontWeight: 700, color: palette.secondary.main }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><FiUserPlus size={20} color={palette.primary.main} /> Assign Reporting</Box>
        <IconButton size="small" onClick={() => { reset(); onClose(); }}><FiX size={18} /></IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2.5, pb: 1 }}>
        <Typography sx={{ fontWeight: 700, fontFamily: "'Poppins',sans-serif", fontSize: 11, color: "#5A6B75", textTransform: "uppercase", letterSpacing: 0.8, mb: 1 }}>Step 1 — Select Manager</Typography>
        <Autocomplete size="small" options={managerOptions}
          value={managerOptions.find((m) => m.id === managerId) || null}
          onChange={(_, v) => { setManagerId(v ? v.id : "__company__"); setSelectedEmpIds([]); }}
          getOptionLabel={(o) => `${o.name} — ${o.role}${o.dept ? ` · ${o.dept}` : ""}`}
          renderInput={(params) => <TextField {...params} placeholder="Search manager..." sx={{ mb: 2.5, "& .MuiOutlinedInput-root": { borderRadius: "8px", fontFamily: "'Poppins',sans-serif", fontSize: 13 } }} />}
          renderOption={(props, option) => (
            <Box component="li" {...props} sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
              <Box sx={{ width: 26, height: 26, borderRadius: "50%", background: option.id === "__company__" ? palette.secondary.main : getAvatarColor(option.name), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: "#fff" }}>
                {option.id === "__company__" ? <FiHome size={10} /> : getInitials(option.name)}
              </Box>
              <Box>
                <Typography sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 13, fontWeight: 600 }}>{option.name}</Typography>
                <Typography sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 10, color: "#5A6B75" }}>{option.role}{option.dept ? ` · ${option.dept}` : ""}</Typography>
              </Box>
            </Box>
          )}
        />
        <Divider sx={{ mb: 2 }} />
        <Typography sx={{ fontWeight: 700, fontFamily: "'Poppins',sans-serif", fontSize: 11, color: "#5A6B75", textTransform: "uppercase", letterSpacing: 0.8, mb: 1 }}>Step 2 — Select Employees (multiple)</Typography>
        {selectedEmpIds.length > 0 && (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mb: 1.5, p: 1.2, bgcolor: palette.primary[50], borderRadius: "8px", border: `1px solid ${palette.primary[100]}` }}>
            {selectedEmpIds.map((id) => {
              const emp = MOCK_EMPLOYEES.find((e) => e.id === id);
              if (!emp) return null;
              return <Chip key={id} label={emp.name} size="small" onDelete={() => toggleEmp(id)}
                avatar={<Avatar sx={{ bgcolor: getAvatarColor(emp.name), fontSize: 9, fontWeight: 700, width: 20, height: 20 }}>{getInitials(emp.name)}</Avatar>}
                sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 11, height: 26, bgcolor: "#fff", border: `1px solid ${palette.primary[200]}`, "& .MuiChip-deleteIcon": { fontSize: 14, color: "#5A6B75" } }} />;
            })}
          </Box>
        )}
        <TextField fullWidth size="small" placeholder="Search by name, role, or department…" value={searchQ} onChange={(e) => setSearchQ(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><FiSearch size={14} color="#5A6B75" /></InputAdornment>, sx: { borderRadius: "8px", fontFamily: "'Poppins',sans-serif", fontSize: 13 } }}
          sx={{ mb: 1 }} />
        <Box sx={{ maxHeight: { xs: 200, sm: 260 }, overflowY: "auto", border: "1px solid rgba(0,0,0,0.08)", borderRadius: "8px" }}>
          {filteredEmps.length === 0 ? (
            <Box sx={{ py: 3, textAlign: "center" }}><Typography sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 12, color: "#5A6B75" }}>No employees found</Typography></Box>
          ) : filteredEmps.map((emp, idx) => {
            const isSel = selectedEmpIds.includes(emp.id);
            return (
              <Box key={emp.id} onClick={() => toggleEmp(emp.id)}
                sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 1.5, py: 1, cursor: "pointer", borderBottom: idx < filteredEmps.length - 1 ? "1px solid rgba(0,0,0,0.05)" : "none", bgcolor: isSel ? palette.primary[50] : "transparent", "&:hover": { bgcolor: isSel ? palette.primary[100] : "#F5F5F5" } }}>
                <Box sx={{ width: 32, height: 32, borderRadius: "50%", background: getAvatarColor(emp.name), display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#fff", fontSize: 11, flexShrink: 0 }}>{getInitials(emp.name)}</Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600, fontFamily: "'Poppins',sans-serif", fontSize: 13, color: "#2F2F2F", lineHeight: 1.2 }}>{emp.name}</Typography>
                  <Typography sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 10.5, color: "#5A6B75" }}>{emp.role}{emp.dept ? ` · ${emp.dept}` : ""}</Typography>
                </Box>
                <Box sx={{ width: 20, height: 20, borderRadius: "50%", border: isSel ? "none" : "2px solid #D0D0D0", bgcolor: isSel ? palette.primary.main : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all .12s" }}>
                  {isSel && <FiCheck size={11} color="#fff" />}
                </Box>
              </Box>
            );
          })}
        </Box>
        <Typography sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 11, color: "#5A6B75", mt: 1 }}>{selectedEmpIds.length} employee{selectedEmpIds.length !== 1 ? "s" : ""} selected</Typography>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1 }}>
        <Button variant="outlined" onClick={() => { reset(); onClose(); }} sx={{ borderRadius: "8px", fontFamily: "'Poppins',sans-serif", color: "#5A6B75", borderColor: "#ccc" }}>Cancel</Button>
        <Button variant="contained" disabled={!selectedEmpIds.length}
          onClick={() => { if (!selectedEmpIds.length) return; onAssign(selectedEmpIds, managerId === "__company__" ? null : managerId); reset(); onClose(); }}
          startIcon={<FiUserPlus size={14} />}
          sx={{ borderRadius: "8px", fontFamily: "'Poppins',sans-serif", bgcolor: palette.secondary.main, "&:hover": { bgcolor: palette.secondary[600] } }}>
          Assign {selectedEmpIds.length > 0 ? `(${selectedEmpIds.length})` : ""}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── REASSIGN DIALOG ──────────────────────────────────────────────────────────
function ReassignDialog({ open, onClose, employees, relations, onReassign, onRemove }) {
  const [empId, setEmpId] = useState("");
  const [newMgrId, setNewMgrId] = useState("__company__");
  const reset = () => { setEmpId(""); setNewMgrId("__company__"); };
  const managerOptions = [
    { id: "__company__", label: "Iceberg (Parent Company) — top level" },
    ...employees.map((e) => ({ id: e.id, label: `${e.name} — ${e.role}${e.dept ? ` (${e.dept})` : ""}` })),
  ];
  return (
    <Dialog open={open} onClose={() => { reset(); onClose(); }} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "16px", mx: { xs: 1, sm: 3 } } }}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1, fontFamily: "'Poppins',sans-serif", fontWeight: 700, color: palette.secondary.main }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><FiGitBranch size={20} color={palette.primary.main} /> Reassign Reporting Manager</Box>
        <IconButton size="small" onClick={() => { reset(); onClose(); }}><FiX size={18} /></IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2.5 }}>
        <Alert severity="info" icon={false} sx={{ mb: 2.5, borderRadius: "8px", "& .MuiAlert-message": { fontFamily: "'Poppins',sans-serif", fontSize: 12 } }}>
          Change an existing employee's reporting manager. Circular references are prevented automatically.
        </Alert>
        <Box sx={{ mb: 2.5 }}>
          <Typography sx={{ fontWeight: 600, fontFamily: "'Poppins',sans-serif", fontSize: 13, mb: 0.8, color: palette.secondary.main }}>Employee</Typography>
          <FormControl fullWidth size="small">
            <Select value={empId} onChange={(e) => setEmpId(e.target.value)} displayEmpty sx={{ borderRadius: "8px", fontFamily: "'Poppins',sans-serif", fontSize: 13 }}>
              <MenuItem value="" sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 13, color: "#5A6B75" }}>Select employee...</MenuItem>
              {employees.map((e) => <MenuItem key={e.id} value={e.id} sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 13 }}>{e.name} — {e.role}{e.dept ? ` (${e.dept})` : ""}</MenuItem>)}
            </Select>
          </FormControl>
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 600, fontFamily: "'Poppins',sans-serif", fontSize: 13, mb: 0.8, color: palette.secondary.main }}>New Reporting Manager</Typography>
          <FormControl fullWidth size="small">
            <Select value={newMgrId} onChange={(e) => setNewMgrId(e.target.value)} sx={{ borderRadius: "8px", fontFamily: "'Poppins',sans-serif", fontSize: 13 }}>
              {managerOptions.filter((m) => m.id !== empId).map((m) => <MenuItem key={m.id} value={m.id} sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 13 }}>{m.label}</MenuItem>)}
            </Select>
          </FormControl>
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexWrap: { xs: "wrap", sm: "nowrap" } }}>
        <Button variant="outlined" color="error" disabled={!empId} onClick={() => { if (!empId) return; onRemove(empId); reset(); onClose(); }}
          startIcon={<FiTrash2 size={13} />} sx={{ borderRadius: "8px", fontFamily: "'Poppins',sans-serif", mr: { xs: 0, sm: "auto" }, width: { xs: "100%", sm: "auto" } }}>Remove Employee</Button>
        <Button variant="outlined" onClick={() => { reset(); onClose(); }} sx={{ borderRadius: "8px", fontFamily: "'Poppins',sans-serif", color: "#5A6B75", borderColor: "#ccc", width: { xs: "100%", sm: "auto" } }}>Cancel</Button>
        <Button variant="contained" disabled={!empId}
          onClick={() => { if (!empId || empId === newMgrId || wouldCreateCycle(empId, newMgrId, relations)) return; onReassign(empId, newMgrId === "__company__" ? null : newMgrId); reset(); onClose(); }}
          startIcon={<FiGitBranch size={14} />} sx={{ borderRadius: "8px", fontFamily: "'Poppins',sans-serif", bgcolor: palette.secondary.main, "&:hover": { bgcolor: palette.secondary[600] }, width: { xs: "100%", sm: "auto" } }}>Reassign</Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── CREATE DEPARTMENT DIALOG ─────────────────────────────────────────────────
function CreateDepartmentDialog({ open, onClose, onAdd }) {
  const [deptName, setDeptName] = useState("");
  const [status, setStatus] = useState("active");
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "16px", mx: { xs: 1, sm: 3 } } }}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1, fontFamily: "'Poppins',sans-serif", fontWeight: 700, color: palette.secondary.main }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><BsBuildingAdd size={20} color={palette.primary.main} /> Create Department</Box>
        <IconButton size="small" onClick={onClose}><FiX size={18} /></IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2.5 }}>
        <Typography sx={{ fontWeight: 600, fontFamily: "'Poppins',sans-serif", fontSize: 13, mb: 0.8, color: palette.secondary.main }}>Department Name <span style={{ color: "red" }}>*</span></Typography>
        <TextField fullWidth size="small" placeholder="e.g., Sales Department" value={deptName} onChange={(e) => setDeptName(e.target.value)}
          InputProps={{ sx: { borderRadius: "8px", fontFamily: "'Poppins',sans-serif", fontSize: 13 } }} sx={{ mb: 2.5 }} />
        <RadioGroup row value={status} onChange={(e) => setStatus(e.target.value)}>
          <FormControlLabel value="active" control={<Radio size="small" sx={{ color: palette.primary.main, "&.Mui-checked": { color: palette.primary.main } }} />} label={<Typography sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 13 }}>Active</Typography>} />
          <FormControlLabel value="inactive" control={<Radio size="small" />} label={<Typography sx={{ fontFamily: "'Poppins',sans-serif", fontSize: 13 }}>Inactive</Typography>} />
        </RadioGroup>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1 }}>
        <Button variant="outlined" onClick={onClose} sx={{ borderRadius: "8px", fontFamily: "'Poppins',sans-serif", color: "#5A6B75", borderColor: "#ccc" }}>Cancel</Button>
        <Button variant="contained" onClick={() => { if (!deptName.trim()) return; onAdd(deptName.trim()); setDeptName(""); onClose(); }}
          startIcon={<BsBuildingAdd size={14} />} sx={{ borderRadius: "8px", fontFamily: "'Poppins',sans-serif", bgcolor: palette.secondary.main, "&:hover": { bgcolor: palette.secondary[600] } }}>Create Department</Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub }) {
  return (
    <Paper elevation={0} sx={{ flex: "1 1 120px", p: { xs: 1.8, sm: 2.5 }, border: "1px solid rgba(0,0,0,0.07)", borderRadius: "12px", bgcolor: "#fff" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>{icon}<Typography sx={{ fontFamily: "'Poppins',sans-serif", fontSize: { xs: 10, sm: 11 }, color: "#5A6B75" }}>{label}</Typography></Box>
      <Typography sx={{ fontWeight: 700, fontSize: { xs: 22, sm: 28 }, fontFamily: "'Poppins',sans-serif", color: palette.secondary.main, lineHeight: 1.1 }}>{value}</Typography>
      <Typography sx={{ color: "#5A6B75", fontFamily: "'Poppins',sans-serif", fontSize: { xs: 10, sm: 11 } }}>{sub}</Typography>
    </Paper>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function CRMHierarchy() {
  const [tab, setTab] = useState(0);
  const [assignOpen, setAssignOpen] = useState(false);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [deptOpen, setDeptOpen] = useState(false);
  const [snack, setSnack] = useState("");
  const [viewNode, setViewNode] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [relations, setRelations] = useState({});
  const [departments, setDepartments] = useState(["Management", "Fishers", "HVAC", "IT"]);

  const handleAssign = (empIds, managerId) => {
    setEmployees((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const toAdd = empIds.filter((id) => !existingIds.has(id)).map((id) => MOCK_EMPLOYEES.find((e) => e.id === id)).filter(Boolean);
      return [...prev, ...toAdd];
    });
    setRelations((prev) => { const next = { ...prev }; empIds.forEach((id) => { next[id] = managerId; }); return next; });
    const names = empIds.map((id) => MOCK_EMPLOYEES.find((e) => e.id === id)?.name).filter(Boolean);
    setSnack(`${names.length} employee${names.length > 1 ? "s" : ""} assigned`);
  };

  const handleReassign = (empId, newMgrId) => {
    setRelations((prev) => ({ ...prev, [empId]: newMgrId }));
    setSnack(`${employees.find((e) => e.id === empId)?.name}'s reporting updated`);
  };

  const handleRemove = (empId) => {
    const emp = employees.find((e) => e.id === empId);
    const mgrId = relations[empId] || null;
    setEmployees((prev) => prev.filter((e) => e.id !== empId));
    setRelations((prev) => { const next = { ...prev }; delete next[empId]; Object.keys(next).forEach((k) => { if (next[k] === empId) next[k] = mgrId; }); return next; });
    setSnack(`${emp?.name} removed`);
  };

  const deptStats = departments.map((d) => ({ name: d, count: employees.filter((e) => e.dept === d).length }));

  if (viewNode) {
    return (
      <ThemeProvider theme={theme}><CssBaseline />
        <OrgViewPage node={viewNode} employees={employees} relations={relations} onBack={() => setViewNode(null)} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}><CssBaseline />
      <Box sx={{ minHeight: "100vh", width: "100%", boxSizing: "border-box", bgcolor: "#F7FAFC", p: { xs: 1.5, sm: 2, md: 3 }, fontFamily: "'Poppins',sans-serif" }}>

        {/* Header */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3, flexWrap: "wrap", gap: { xs: 1.5 }, width: "100%" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: { xs: 32, sm: 38 }, height: { xs: 32, sm: 38 }, borderRadius: "10px", bgcolor: palette.secondary.main, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <MdAccountTree size={20} color="#fff" />
            </Box>
            <Typography sx={{ fontWeight: 700, fontSize: { xs: 15, sm: 20, md: 22 }, fontFamily: "'Poppins',sans-serif", color: palette.secondary.main }}>Organization Hierarchy</Typography>
          </Box>
          <Box sx={{ display: "flex", gap: { xs: 1, md: 1.5 }, flexWrap: "nowrap" }}>
            <Button variant="contained" startIcon={<FiUserPlus size={13} />} onClick={() => setAssignOpen(true)}
              sx={{ bgcolor: palette.secondary.main, "&:hover": { bgcolor: palette.secondary[600] }, fontFamily: "'Poppins',sans-serif", fontSize: { xs: 11, sm: 12, md: 13 }, px: { xs: 1.2, sm: 1.8, md: 2 }, py: { xs: 0.7, sm: 1 }, boxShadow: "0 4px 12px rgba(21,36,51,0.3)", whiteSpace: "nowrap", minWidth: 0 }}>
              <Box component="span" sx={{ display: { xs: "none", md: "inline" } }}>Assign Reporting</Box>
              <Box component="span" sx={{ display: { xs: "inline", md: "none" } }}>Assign</Box>
            </Button>
            <Button variant="outlined" startIcon={<FiGitBranch size={13} />} onClick={() => setReassignOpen(true)} disabled={!employees.length}
              sx={{ borderColor: palette.secondary.main, color: palette.secondary.main, "&:hover": { bgcolor: palette.primary[50] }, fontFamily: "'Poppins',sans-serif", fontSize: { xs: 11, sm: 12, md: 13 }, px: { xs: 1.2, sm: 1.8, md: 2 }, py: { xs: 0.7, sm: 1 }, whiteSpace: "nowrap", minWidth: 0 }}>
              <Box component="span" sx={{ display: { xs: "none", md: "inline" } }}>Reassign / Remove</Box>
              <Box component="span" sx={{ display: { xs: "inline", md: "none" } }}>Reassign</Box>
            </Button>
            <Button variant="outlined" startIcon={<BsBuildingAdd size={13} />} onClick={() => setDeptOpen(true)}
              sx={{ borderColor: palette.primary.main, color: palette.primary.main, "&:hover": { bgcolor: palette.primary[50] }, fontFamily: "'Poppins',sans-serif", fontSize: { xs: 11, sm: 12, md: 13 }, px: { xs: 1.2, sm: 1.8, md: 2 }, py: { xs: 0.7, sm: 1 }, whiteSpace: "nowrap", minWidth: 0 }}>
              <Box component="span" sx={{ display: { xs: "none", md: "inline" } }}>Add Department</Box>
              <Box component="span" sx={{ display: { xs: "inline", md: "none" } }}>Add Dept</Box>
            </Button>
          </Box>
        </Box>

        {/* Stats */}
        <Box sx={{ display: "flex", gap: { xs: 1, sm: 2 }, mb: 3, flexWrap: "wrap" }}>
          <StatCard icon={<FiHome size={14} />}     label="Departments" value={departments.length} sub="Total departments" />
          <StatCard icon={<FiUsers size={14} />}    label="Employees"   value={employees.length}   sub={`${employees.length} active`} />
          <StatCard icon={<FiActivity size={14} />} label="Active"      value={employees.length}   sub={`of ${employees.length} total`} />
          <StatCard icon={<FiRefreshCw size={14} />}label="Workflows"   value={0}                  sub="of 0 total" />
        </Box>

        {/* Tabs */}
        <Paper elevation={0} sx={{ border: "1px solid rgba(0,0,0,0.07)", borderRadius: "12px", mb: 2.5, bgcolor: "#fff", overflow: "hidden" }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile
            sx={{ px: { xs: 0.5, sm: 2 }, "& .MuiTab-root": { fontFamily: "'Poppins',sans-serif", fontSize: { xs: 11, sm: 13 }, fontWeight: 500, textTransform: "none", minHeight: { xs: 44, sm: 48 }, minWidth: { xs: 90, sm: 120 } }, "& .Mui-selected": { color: `${palette.primary.main} !important`, fontWeight: 700 }, "& .MuiTabs-indicator": { bgcolor: palette.primary.main } }}>
            <Tab icon={<RiOrganizationChart size={15} />} iconPosition="start" label="Org Chart" />
            <Tab icon={<FiHome size={15} />}              iconPosition="start" label="Departments" />
            <Tab icon={<FiActivity size={15} />}          iconPosition="start" label="Workflows" />
          </Tabs>
        </Paper>

        {tab === 0 && (
          <Paper elevation={0} sx={{ border: "1px solid rgba(0,0,0,0.07)", borderRadius: "12px", bgcolor: "#fff", overflow: "hidden" }}>
            <OrgChartView employees={employees} relations={relations} onViewClick={(node) => setViewNode(node)} />
          </Paper>
        )}

        {tab === 1 && (
          <Paper elevation={0} sx={{ border: "1px solid rgba(0,0,0,0.07)", borderRadius: "12px", bgcolor: "#fff", p: { xs: 2, sm: 4 } }}>
            {!departments.length ? (
              <Box sx={{ textAlign: "center", py: 4 }}><Typography sx={{ fontFamily: "'Poppins',sans-serif", color: "#5A6B75" }}>No departments yet.</Typography></Box>
            ) : (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                {deptStats.map((d) => (
                  <Paper key={d.name} elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, flex: "1 1 160px", border: "1px solid rgba(0,0,0,0.08)", borderRadius: "12px", borderLeft: `4px solid ${deptColors[d.name] || palette.primary.main}` }}>
                    <Typography sx={{ fontWeight: 700, fontFamily: "'Poppins',sans-serif", color: palette.secondary.main }}>{d.name}</Typography>
                    <Typography sx={{ color: "#5A6B75", fontFamily: "'Poppins',sans-serif", fontSize: 12, mt: 0.5 }}>{d.count} member{d.count !== 1 ? "s" : ""}</Typography>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 1 }}>
                      {employees.filter((e) => e.dept === d.name).map((e) => (
                        <Chip key={e.id} label={e.name} size="small" sx={{ fontSize: 10, fontFamily: "'Poppins',sans-serif", height: 20, bgcolor: palette.primary[50], color: palette.primary[700] }} />
                      ))}
                    </Box>
                  </Paper>
                ))}
              </Box>
            )}
          </Paper>
        )}

        {tab === 2 && (
          <Paper elevation={0} sx={{ border: "1px solid rgba(0,0,0,0.07)", borderRadius: "12px", bgcolor: "#fff", p: { xs: 4, sm: 6 }, textAlign: "center" }}>
            <FiActivity size={40} color={palette.primary[300]} />
            <Typography sx={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: { xs: 15, sm: 18 }, color: palette.secondary.main, mt: 2 }}>No Approval Workflows</Typography>
            <Typography sx={{ color: "#5A6B75", fontFamily: "'Poppins',sans-serif", mt: 1 }}>Approval workflows will appear here once configured.</Typography>
          </Paper>
        )}
      </Box>

      <AssignReportingDialog open={assignOpen} onClose={() => setAssignOpen(false)} employees={employees} relations={relations} onAssign={handleAssign} />
      <ReassignDialog open={reassignOpen} onClose={() => setReassignOpen(false)} employees={employees} relations={relations} onReassign={handleReassign} onRemove={handleRemove} />
      <CreateDepartmentDialog open={deptOpen} onClose={() => setDeptOpen(false)} onAdd={(name) => { setDepartments((p) => [...p, name]); setSnack(`Department "${name}" created`); }} />
      <Snackbar open={!!snack} autoHideDuration={3000} onClose={() => setSnack("")} message={snack} anchorOrigin={{ vertical: "bottom", horizontal: "center" }} />
    </ThemeProvider>
  );
}