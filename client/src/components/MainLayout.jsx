import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import ManageAccountsRoundedIcon from "@mui/icons-material/ManageAccountsRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import HubIcon from "@mui/icons-material/Hub";
import { postData } from "../api/apiRequest";
import { ToastSuccess } from "../utils/toast";

const drawerWidth = 256;

const navItems = [
  { text: "Dashboard", path: "/dashboard", icon: <DashboardRoundedIcon /> },
  { text: "Leads", path: "/leads", icon: <PeopleAltRoundedIcon /> },
  { text: "Companies", path: "/companies", icon: <BusinessRoundedIcon /> },
  { text: "Tasks", path: "/tasks", icon: <TaskAltRoundedIcon /> },
  { text: "Users", path: "/user", icon: <ManageAccountsRoundedIcon /> },
];

export default function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const initials = (user?.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const currentNav = navItems.find((item) =>
    location.pathname.startsWith(item.path),
  );

  const logoutMutation = useMutation({
    mutationFn: async () => {
      return await postData("users/logout", {});
    },
    onSettled: () => {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      queryClient.clear();
      ToastSuccess("Logged out successfully");
      navigate("/login", { replace: true });
    },
  });

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#0f172a",
        color: "#e2e8f0",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 2.5,
          py: 2.25,
        }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 2.5,
            background: "linear-gradient(135deg, #4f46e5 0%, #0ea5e9 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            boxShadow: "0 6px 14px rgba(79, 70, 229, 0.35)",
          }}
        >
          <HubIcon fontSize="small" />
        </Box>
        <Box>
          <Typography
            variant="subtitle1"
            fontWeight={800}
            sx={{ color: "#ffffff", lineHeight: 1.15, letterSpacing: "0.02em" }}
          >
            MINI CRM
          </Typography>
          <Typography variant="caption" sx={{ color: "#94a3b8" }}>
            Sales Workspace
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: "rgba(148, 163, 184, 0.14)" }} />

      <List sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.75 }}>
              <ListItemButton
                selected={isActive}
                onClick={() => {
                  navigate(item.path);
                  setMobileOpen(false);
                }}
                sx={{
                  borderRadius: 2.5,
                  py: 1.15,
                  px: 1.75,
                  color: isActive ? "#ffffff" : "#94a3b8",
                  transition: "all 0.15s ease",
                  "&:hover": {
                    bgcolor: "rgba(255, 255, 255, 0.06)",
                    color: "#f8fafc",
                  },
                  "&.Mui-selected": {
                    background:
                      "linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)",
                    color: "#ffffff",
                    boxShadow: "0 6px 16px rgba(79, 70, 229, 0.32)",
                    "&:hover": {
                      background:
                        "linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)",
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 38,
                    color: isActive ? "#ffffff" : "#64748b",
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: "0.9rem",
                    fontWeight: isActive ? 700 : 500,
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Box sx={{ p: 2 }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2.5,
            bgcolor: "rgba(255, 255, 255, 0.04)",
            border: "1px solid rgba(148, 163, 184, 0.12)",
            display: "flex",
            alignItems: "center",
            gap: 1.25,
          }}
        >
          <Avatar
            sx={{
              width: 34,
              height: 34,
              bgcolor: "#4f46e5",
              fontSize: "0.8rem",
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="body2"
              fontWeight={600}
              noWrap
              sx={{ color: "#f8fafc" }}
            >
              {user?.name || "User"}
            </Typography>
            <Typography
              variant="caption"
              noWrap
              sx={{ color: "#94a3b8", display: "block" }}
            >
              {user?.email || "Signed in"}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f1f5f9" }}>
      <CssBaseline />

      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          borderBottom: "1px solid #e2e8f0",
          bgcolor: "rgba(255, 255, 255, 0.88)",
          backdropFilter: "blur(8px)",
        }}
      >
        <Toolbar sx={{ minHeight: 64, px: { xs: 2, sm: 3 } }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setMobileOpen(!mobileOpen)}
            sx={{ mr: 1.5, display: { sm: "none" } }}
          >
            <MenuIcon />
          </IconButton>

          <Typography
            variant="subtitle1"
            fontWeight={700}
            color="text.primary"
            sx={{ display: { xs: "none", sm: "block" } }}
          >
            {currentNav?.text || "Workspace"}
          </Typography>

          <Box sx={{ flexGrow: 1 }} />

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: 1.25,
                py: 0.5,
                borderRadius: 999,
                bgcolor: "#f8fafc",
                border: "1px solid #e2e8f0",
              }}
            >
              <Avatar
                sx={{
                  width: 26,
                  height: 26,
                  bgcolor: "#4f46e5",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                }}
              >
                {initials}
              </Avatar>
              <Typography
                variant="body2"
                fontWeight={600}
                color="text.primary"
                sx={{ pr: 0.5 }}
              >
                {user?.name || "User"}
              </Typography>
            </Box>

            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<LogoutRoundedIcon fontSize="small" />}
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              sx={{
                borderColor: "#fecaca",
                bgcolor: "#fef2f2",
                "&:hover": {
                  bgcolor: "#fee2e2",
                  borderColor: "#fca5a5",
                },
              }}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              border: "none",
            },
          }}
        >
          {drawerContent}
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              border: "none",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3.5 },
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          minWidth: 0,
        }}
      >
        <Toolbar sx={{ minHeight: 64 }} />
        <Box sx={{ maxWidth: 1280, mx: "auto" }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
