import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Typography,
} from "@mui/material";
import HubIcon from "@mui/icons-material/Hub";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { postData } from "../api/apiRequest";
import TextInput from "../components/TextInput";
import { ToastError, ToastSuccess } from "../utils/toast";

const validationSchema = Yup.object({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

export default function Login() {
  const navigate = useNavigate();

  const loginMutation = useMutation({
    mutationFn: async (credentials) => {
      const res = await postData("users/login", credentials);
      return res.data;
    },
    onSuccess: (data) => {
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("user", JSON.stringify(data.user));
      ToastSuccess(data.message || "Login successful");
      navigate("/dashboard");
    },
    onError: (error) => {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Login failed";
      ToastError(msg);
    },
  });

  const apiError =
    loginMutation.error?.response?.data?.message ||
    loginMutation.error?.response?.data?.error ||
    loginMutation.error?.message;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "radial-gradient(circle at 20% 20%, rgba(79, 70, 229, 0.25), transparent 40%), radial-gradient(circle at 80% 80%, rgba(14, 165, 233, 0.2), transparent 40%), linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)",
        p: 2.5,
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 420,
          borderRadius: 4,
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.45)",
          bgcolor: "#ffffff",
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              mb: 3,
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: 3,
                background: "linear-gradient(135deg, #4f46e5 0%, #0ea5e9 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                boxShadow: "0 10px 20px -5px rgba(79, 70, 229, 0.45)",
                mb: 2,
              }}
            >
              <HubIcon fontSize="medium" />
            </Box>
            <Typography variant="h5" fontWeight={800} color="text.primary">
              MINI CRM
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Sign in to manage your leads, companies &amp; tasks
            </Typography>
          </Box>

          {loginMutation.isError && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2.5 }}>
              {apiError}
            </Alert>
          )}

          <Formik
            initialValues={{ email: "", password: "" }}
            validationSchema={validationSchema}
            onSubmit={(values) => loginMutation.mutate(values)}
          >
            <Form noValidate>
              <TextInput
                label="Email"
                name="email"
                type="email"
                placeholder="name@company.com"
                required
              />

              <TextInput
                label="Password"
                name="password"
                type="password"
                placeholder="Enter your password"
                required
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                startIcon={
                  loginMutation.isPending ? null : <LockOutlinedIcon />
                }
                sx={{
                  mt: 3,
                  py: 1.35,
                  fontSize: "0.95rem",
                  boxShadow: "0 8px 20px -4px rgba(79, 70, 229, 0.4)",
                }}
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <CircularProgress size={22} color="inherit" />
                ) : (
                  "Login"
                )}
              </Button>
            </Form>
          </Formik>
        </CardContent>
      </Card>
    </Box>
  );
}
