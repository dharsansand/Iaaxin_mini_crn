import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import {
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AddButton from "../components/AddButton";
import DataTable from "../components/DataTable";
import OpenModel from "../components/OpenModel";
import TextInput from "../components/TextInput";
import SelectInput from "../components/SelectInput";
import SearchSelect from "../components/SearchSelect";
import { deleteData, getData, postData, postOneData } from "../api/apiRequest";
import { ToastError, ToastSuccess } from "../utils/toast";

const taskSchema = Yup.object({
  title: Yup.string().required("Title is required"),
  dueDate: Yup.string().required("Due Date is required"),
  assignedTo: Yup.string().required("Assigned user is required"),
  status: Yup.string().required("Status is required"),
});

const Tasks = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const limit = 5;

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUserId = currentUser?.id || currentUser?._id;

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => (await getData("tasks")).data,
  });

  const { data: leadsList = [] } = useQuery({
    queryKey: ["leads-all"],
    queryFn: async () => {
      const res = await getData("leads?limit=1000");
      return res.data?.leads || [];
    },
  });

  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await getData("users")).data,
  });

  const saveMutation = useMutation({
    mutationFn: async (values) => {
      if (editData?._id) {
        return (await postOneData("tasks", values, editData._id)).data;
      }
      return (await postData("tasks", values)).data;
    },
    onSuccess: (data) => {
      ToastSuccess(data.message || "Task saved successfully");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setOpen(false);
      setEditData(null);
    },
    onError: (err) => {
      ToastError(err?.response?.data?.message || "Failed to save task");
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      return (await postOneData("tasks", { status }, id)).data;
    },
    onSuccess: (data) => {
      ToastSuccess(data.message || "Task status updated");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err) => {
      ToastError(
        err?.response?.data?.message || "Only assigned user can update status",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteData("tasks", id),
    onSuccess: () => {
      ToastSuccess("Task deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err) => {
      ToastError(err?.response?.data?.message || "Failed to delete task");
    },
  });

  const handleCancel = (formik) => {
    formik.resetForm();
    setEditData(null);
    setOpen(false);
  };

  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const filteredTasks = safeTasks.filter((t) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.title?.toLowerCase().includes(q) ||
      t.lead?.name?.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "All" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredTasks.length / limit) || 1;
  const currentPage = Math.min(page, totalPages);
  const paginatedTasks = filteredTasks.slice(
    (currentPage - 1) * limit,
    currentPage * limit,
  );

  const columns = [
    {
      title: "Title",
      dataIndex: "title",
      render: (val) => (
        <Typography variant="body2" fontWeight={600}>
          {val}
        </Typography>
      ),
    },
    {
      title: "Lead",
      render: (_, record) => record.lead?.name || "-",
    },
    {
      title: "Due Date",
      dataIndex: "dueDate",
      render: (date) =>
        date
          ? new Date(date).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (status) => (
        <Chip
          label={status}
          size="small"
          sx={{
            bgcolor: status === "Done" ? "#d1fae5" : "#fef3c7",
            color: status === "Done" ? "#047857" : "#b45309",
            fontWeight: 700,
            fontSize: "0.75rem",
          }}
        />
      ),
    },
    {
      title: "Assigned To",
      render: (_, record) => record.assignedTo?.name || "-",
    },
    {
      title: "Actions",
      render: (_, record) => {
        const isAssignedUser = record.assignedTo?._id === currentUserId;
        const nextStatus = record.status === "Pending" ? "Done" : "Pending";

        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Tooltip
              title={
                isAssignedUser
                  ? `Mark as ${nextStatus}`
                  : "Only assigned user can update task status"
              }
            >
              <span>
                <Button
                  size="small"
                  variant={record.status === "Done" ? "outlined" : "contained"}
                  color={record.status === "Done" ? "inherit" : "success"}
                  startIcon={<CheckCircleRoundedIcon fontSize="small" />}
                  disabled={!isAssignedUser || statusMutation.isPending}
                  onClick={() =>
                    statusMutation.mutate({
                      id: record._id,
                      status: nextStatus,
                    })
                  }
                  sx={{ py: 0.45, px: 1.25, fontSize: "0.78rem" }}
                >
                  {record.status === "Done" ? "Undo" : "Done"}
                </Button>
              </span>
            </Tooltip>

            <Tooltip title="Edit Task">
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

            <Tooltip title="Delete Task">
              <IconButton
                size="small"
                color="error"
                onClick={() => {
                  if (
                    window.confirm("Are you sure you want to delete this task?")
                  ) {
                    deleteMutation.mutate(record._id);
                  }
                }}
              >
                <DeleteOutlineRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      },
    },
  ];

  const leadOptions = (Array.isArray(leadsList) ? leadsList : []).map((l) => ({
    label: l.name,
    value: l._id,
  }));
  const userOptions = (Array.isArray(users) ? users : []).map((u) => ({
    label: u.name,
    value: u._id,
  }));
  const statusOptions = [
    { label: "Pending", value: "Pending" },
    { label: "Done", value: "Done" },
  ];

  const canEditStatus = !editData || editData.assignedTo?._id === currentUserId;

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
          <Typography variant="h4">Tasks</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Assign follow-ups to team members. Only assigned users can update
            task status.
          </Typography>
        </Box>
        <AddButton
          text="Add Task"
          setOpen={() => {
            setEditData(null);
            setOpen(true);
          }}
        />
      </Box>

      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2.5,
          borderRadius: 3.5,
          border: "1px solid #e2e8f0",
          display: "flex",
          gap: 2,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <TextField
          placeholder="Search task title or lead..."
          size="small"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            },
          }}
          sx={{ minWidth: { xs: "100%", sm: 260 }, flexGrow: 1, maxWidth: 360 }}
        />
        <TextField
          select
          label="Status"
          size="small"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 170 }}
        >
          {["All", "Pending", "Done"].map((st) => (
            <MenuItem key={st} value={st}>
              {st}
            </MenuItem>
          ))}
        </TextField>
      </Paper>

      <DataTable
        data={paginatedTasks}
        columns={columns}
        loading={isLoading}
        emptyText="No tasks found."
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
          title: editData?.title || "",
          lead: editData?.lead?._id || "",
          assignedTo: editData?.assignedTo?._id || currentUserId || "",
          dueDate: editData?.dueDate
            ? new Date(editData.dueDate).toISOString().split("T")[0]
            : "",
          status: editData?.status || "Pending",
        }}
        validationSchema={taskSchema}
        onSubmit={(values) => saveMutation.mutate(values)}
      >
        {(formik) => (
          <OpenModel
            open={open}
            setOpen={setOpen}
            title={editData ? "Edit Task" : "Add Task"}
            formik={formik}
            handleCancel={handleCancel}
          >
            <Form noValidate>
              <TextInput label="Title" name="title" required />

              <SearchSelect
                text="Lead"
                name="lead"
                options={leadOptions}
                placeholder="Search & Select Lead"
              />

              <SearchSelect
                text="Assigned To"
                name="assignedTo"
                options={userOptions}
                placeholder="Search & Select User"
                required
              />

              <TextInput
                label="Due Date"
                name="dueDate"
                type="date"
                required
                slotProps={{ inputLabel: { shrink: true } }}
              />

              {editData && (
                <SelectInput
                  text="Status"
                  name="status"
                  options={statusOptions}
                  required
                  disabled={!canEditStatus}
                  helperTextOverride={
                    !canEditStatus
                      ? "Only the assigned user can update task status"
                      : undefined
                  }
                />
              )}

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
    </Box>
  );
};

export default Tasks;
