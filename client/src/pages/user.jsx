import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import {
  Avatar,
  Box,
  Button,
  Chip,
  FormControlLabel,
  IconButton,
  Pagination,
  Switch,
  Tooltip,
  Typography,
} from "@mui/material";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import LockResetRoundedIcon from "@mui/icons-material/LockResetRounded";
import AddButton from "../components/AddButton";
import DataTable from "../components/DataTable";
import OpenModel from "../components/OpenModel";
import TextInput from "../components/TextInput";
import { deleteData, getData, postData, postOneData } from "../api/apiRequest";
import { ToastError, ToastSuccess } from "../utils/toast";
import { toArray } from "../utils/toArray";

const getUserSchema = (isEdit) =>
  Yup.object({
    name: Yup.string().required("Name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    password: isEdit
      ? Yup.string().min(4, "Minimum 4 characters")
      : Yup.string()
          .min(4, "Minimum 4 characters")
          .required("Password is required"),
  });

const changePasswordSchema = Yup.object({
  password: Yup.string()
    .min(4, "Minimum 4 characters")
    .required("New password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Confirm password is required"),
});

export default function User() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [passwordUser, setPasswordUser] = useState(null);
  const [page, setPage] = useState(1);
  const limit = 5;

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await getData("users")).data,
  });

  const safeUsers = toArray(users);
  const totalPages = Math.ceil(safeUsers.length / limit) || 1;
  const currentPage = Math.min(page, totalPages);
  const paginatedUsers = safeUsers.slice(
    (currentPage - 1) * limit,
    currentPage * limit,
  );

  const saveMutation = useMutation({
    mutationFn: async (values) => {
      const payload = {
        name: values.name,
        email: values.email,
        Active: values.Active,
      };
      if (values.password?.trim()) {
        payload.password = values.password.trim();
      }

      if (editData?._id) {
        return (await postOneData("users", payload, editData._id)).data;
      }
      return (await postData("users/register", payload)).data;
    },
    onSuccess: (data) => {
      ToastSuccess(data.message || "User saved successfully");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setOpen(false);
      setEditData(null);
    },
    onError: (err) => {
      ToastError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Failed to save user",
      );
    },
  });

  const passwordMutation = useMutation({
    mutationFn: async ({ id, password }) => {
      return (await postOneData("users", { password }, id)).data;
    },
    onSuccess: () => {
      ToastSuccess("Password changed successfully");
      setPasswordUser(null);
    },
    onError: (err) => {
      ToastError(err?.response?.data?.message || "Failed to change password");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteData("users", id),
    onSuccess: () => {
      ToastSuccess("User deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (err) => {
      ToastError(err?.response?.data?.message || "Failed to delete user");
    },
  });

  const handleCancel = (formik) => {
    formik.resetForm();
    setEditData(null);
    setOpen(false);
  };

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      render: (val) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: "#eef2ff",
              color: "#4f46e5",
              fontSize: "0.8rem",
              fontWeight: 700,
            }}
          >
            {(val || "?")[0].toUpperCase()}
          </Avatar>
          <Typography variant="body2" fontWeight={600}>
            {val}
          </Typography>
        </Box>
      ),
    },
    { title: "Email", dataIndex: "email" },
    {
      title: "Status",
      dataIndex: "Active",
      render: (active) => (
        <Chip
          label={active ? "Active" : "Inactive"}
          size="small"
          sx={{
            bgcolor: active ? "#d1fae5" : "#f1f5f9",
            color: active ? "#047857" : "#475569",
            fontWeight: 700,
            fontSize: "0.75rem",
          }}
        />
      ),
    },
    {
      title: "Actions",
      render: (_, record) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <Tooltip title="Edit User">
            <IconButton
              size="small"
              color="primary"
              onClick={() => {
                setEditData(record);
                setOpen(true);
              }}
            >
              <EditRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Change Password">
            <IconButton
              size="small"
              color="warning"
              onClick={() => setPasswordUser(record)}
            >
              <LockResetRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete User">
            <IconButton
              size="small"
              color="error"
              onClick={() => {
                if (
                  window.confirm("Are you sure you want to delete this user?")
                ) {
                  deleteMutation.mutate(record._id);
                }
              }}
            >
              <DeleteOutlineRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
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
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4">Users</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Manage CRM team members and account access ({safeUsers.length} users)
          </Typography>
        </Box>
        <AddButton
          text="Add User"
          setOpen={() => {
            setEditData(null);
            setOpen(true);
          }}
        />
      </Box>

      <DataTable
        data={paginatedUsers}
        columns={columns}
        loading={isLoading}
        emptyText="No users found."
      />

      <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={(_, value) => setPage(value)}
          color="primary"
          shape="rounded"
        />
      </Box>

      <Formik
        enableReinitialize
        initialValues={{
          name: editData?.name || "",
          email: editData?.email || "",
          password: "",
          Active: editData?.Active ?? true,
        }}
        validationSchema={getUserSchema(Boolean(editData))}
        onSubmit={(values) => saveMutation.mutate(values)}
      >
        {(formik) => (
          <OpenModel
            open={open}
            setOpen={setOpen}
            title={editData ? "Edit User" : "Add User"}
            formik={formik}
            handleCancel={handleCancel}
          >
            <Form noValidate>
              <TextInput label="Name" name="name" required />
              <TextInput label="Email" name="email" type="email" required />
              <TextInput
                label={
                  editData
                    ? "New Password (leave blank to keep current)"
                    : "Password"
                }
                name="password"
                type="password"
                required={!editData}
              />

              <FormControlLabel
                sx={{ mt: 1 }}
                control={
                  <Switch
                    checked={formik.values.Active}
                    onChange={(e) =>
                      formik.setFieldValue("Active", e.target.checked)
                    }
                  />
                }
                label="Active"
              />

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 1.5,
                  mt: 3,
                }}
              >
                <Button onClick={() => handleCancel(formik)} color="inherit">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saveMutation.isPending}
                >
                  {saveMutation.isPending
                    ? "Saving..."
                    : editData
                      ? "Update"
                      : "Save"}
                </Button>
              </Box>
            </Form>
          </OpenModel>
        )}
      </Formik>

      <Formik
        enableReinitialize
        initialValues={{ password: "", confirmPassword: "" }}
        validationSchema={changePasswordSchema}
        onSubmit={(values, actions) => {
          passwordMutation.mutate(
            { id: passwordUser._id, password: values.password },
            { onSuccess: () => actions.resetForm() },
          );
        }}
      >
        {(formik) => (
          <OpenModel
            open={Boolean(passwordUser)}
            setOpen={() => setPasswordUser(null)}
            title={`Change Password - ${passwordUser?.name || ""}`}
            formik={formik}
            handleCancel={(f) => {
              f.resetForm();
              setPasswordUser(null);
            }}
          >
            <Form noValidate>
              <TextInput
                label="New Password"
                name="password"
                type="password"
                required
              />
              <TextInput
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                required
              />

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 1.5,
                  mt: 3,
                }}
              >
                <Button
                  onClick={() => {
                    formik.resetForm();
                    setPasswordUser(null);
                  }}
                  color="inherit"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={passwordMutation.isPending}
                >
                  {passwordMutation.isPending
                    ? "Updating..."
                    : "Update Password"}
                </Button>
              </Box>
            </Form>
          </OpenModel>
        )}
      </Formik>
    </Box>
  );
}
