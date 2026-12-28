import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Typography,
  Alert,
  CircularProgress,
} from "@mui/material";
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
    loginMutation.error?.message;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#f5f5f5",
        p: 2,
      }}
    >
      <Card sx={{ width: "100%", maxWidth: 400, boxShadow: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography
            variant="h5"
            fontWeight="bold"
            align="center"
            gutterBottom
          >
            MINI CRM
          </Typography>
          <Divider sx={{ mb: 3 }} />

          {loginMutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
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
                placeholder="Enter your email"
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
                sx={{ mt: 3 }}
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <CircularProgress size={24} color="inherit" />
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
