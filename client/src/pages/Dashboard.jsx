import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Skeleton,
  Typography,
} from "@mui/material";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import TodayRoundedIcon from "@mui/icons-material/TodayRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { getData } from "../api/apiRequest";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await getData("dashboard");
      return res.data;
    },
    retry: false,
  });

  const dashboard = data?.data ?? data;

  const stats = [
    {
      title: "Total Leads",
      subtitle: "Active pipeline records",
      value: dashboard?.totalLeads ?? 0,
      icon: <PeopleAltRoundedIcon sx={{ fontSize: 28 }} />,
      color: "#4f46e5",
      bg: "#eef2ff",
      path: "/leads",
    },
    {
      title: "Qualified Leads",
      subtitle: "Leads marked as Contacted",
      value: dashboard?.qualifiedLeads ?? 0,
      icon: <VerifiedRoundedIcon sx={{ fontSize: 28 }} />,
      color: "#0ea5e9",
      bg: "#e0f2fe",
      path: "/leads",
    },
    {
      title: "Tasks Due Today",
      subtitle: "Scheduled for today",
      value: dashboard?.tasksDueToday ?? 0,
      icon: <TodayRoundedIcon sx={{ fontSize: 28 }} />,
      color: "#f59e0b",
      bg: "#fef3c7",
      path: "/tasks",
    },
    {
      title: "Completed Tasks",
      subtitle: "Tasks marked as Done",
      value: dashboard?.completedTasks ?? 0,
      icon: <TaskAltRoundedIcon sx={{ fontSize: 28 }} />,
      color: "#10b981",
      bg: "#d1fae5",
      path: "/tasks",
    },
  ];

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          mb: 3.5,
        }}
      >
        <Box>
          <Typography variant="h4">Dashboard</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Welcome back{user?.name ? `, ${user.name}` : ""}. Here is your CRM
            overview.
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => navigate("/tasks")}
            sx={{ bgcolor: "#ffffff", borderColor: "#cbd5e1" }}
          >
            View Tasks
          </Button>
          <Button variant="contained" onClick={() => navigate("/leads")}>
            Manage Leads
          </Button>
        </Box>
      </Box>

      {isError && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }}>
          {error?.response?.data?.message || "Failed to load dashboard data"}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 2.5,
        }}
      >
        {isLoading
          ? Array.from({ length: 4 }).map((_, idx) => (
              <Card key={idx}>
                <CardContent sx={{ p: 3 }}>
                  <Skeleton variant="text" width="45%" height={24} />
                  <Skeleton variant="text" width="25%" height={48} />
                  <Skeleton variant="text" width="60%" height={20} />
                </CardContent>
              </Card>
            ))
          : stats.map((item) => (
              <Card
                key={item.title}
                sx={{
                  transition:
                    "transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 12px 24px -8px rgba(15, 23, 42, 0.12)",
                    borderColor: item.color,
                  },
                }}
              >
                <CardActionArea
                  onClick={() => navigate(item.path)}
                  sx={{ height: "100%" }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: 2,
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body2"
                          fontWeight={600}
                          color="text.secondary"
                        >
                          {item.title}
                        </Typography>
                        <Typography
                          variant="h3"
                          fontWeight={800}
                          sx={{ mt: 1, mb: 0.75, color: "text.primary" }}
                        >
                          {item.value}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          {item.subtitle}
                          <ArrowForwardRoundedIcon sx={{ fontSize: 13 }} />
                        </Typography>
                      </Box>

                      <Box
                        sx={{
                          width: 54,
                          height: 54,
                          borderRadius: 3,
                          bgcolor: item.bg,
                          color: item.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {item.icon}
                      </Box>
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
      </Box>
    </Box>
  );
}
