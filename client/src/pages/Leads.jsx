import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import {
  Avatar,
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
import { toArray } from "../utils/toArray";

const leadSchema = Yup.object({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  phone: Yup.string(),
  status: Yup.string().required("Status is required"),
});

const statusStyles = {
  New: { bgcolor: "#e0f2fe", color: "#0369a1" },
  Contacted: { bgcolor: "#fef3c7", color: "#b45309" },
  Lost: { bgcolor: "#fee2e2", color: "#b91c1c" },
};

const Leads = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const { data, isLoading } = useQuery({
    queryKey: ["leads", page, search, status],
    queryFn: async () => {
      const params = new URLSearchParams({
        page,
        limit: 5,
        search,
        status,
      }).toString();
      const res = await getData(`leads?${params}`);
      return res.data;
    },
  });

  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await getData("users")).data,
  });

  const { data: companies = [] } = useQuery({
    queryKey: ["companies"],
    queryFn: async () => (await getData("companies")).data,
  });

  const saveMutation = useMutation({
    mutationFn: async (values) => {
      if (editData?._id) {
        return (await postOneData("leads", values, editData._id)).data;
      }
      return (await postData("leads", values)).data;
    },
    onSuccess: (resData) => {
      ToastSuccess(
        resData.message ||
          (editData ? "Lead updated successfully" : "Lead added successfully"),
      );
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["leads-all"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setOpen(false);
      setEditData(null);
    },
    onError: (err) => {
      ToastError(err?.response?.data?.message || "Failed to save lead");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteData("leads", id),
    onSuccess: () => {
      ToastSuccess("Lead deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["leads-all"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err) => {
      ToastError(err?.response?.data?.message || "Failed to delete lead");
    },
  });

  const handleCancel = (formik) => {
    formik.resetForm();
    setEditData(null);
    setOpen(false);
  };

  const leadsPayload = data?.data && !Array.isArray(data.data) ? data.data : data;
  const leads = toArray(leadsPayload, "leads");
  const totalPages = leadsPayload?.totalPages || 1;
  const totalCount = leadsPayload?.total ?? leads.length;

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
    { title: "Phone", dataIndex: "phone" },
    {
      title: "Status",
      dataIndex: "status",
      render: (val) => (
        <Chip
          label={val}
          size="small"
          sx={{
            ...(statusStyles[val] || {}),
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
      title: "Company",
      render: (_, record) => record.company?.name || "-",
    },
    {
      title: "Actions",
      render: (_, record) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <Tooltip title="Edit Lead">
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
          <Tooltip title="Delete Lead">
            <IconButton
              size="small"
              color="error"
              onClick={() => {
                if (
                  window.confirm("Are you sure you want to delete this lead?")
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

  const statusOptions = [
    { label: "New", value: "New" },
    { label: "Contacted", value: "Contacted" },
    { label: "Lost", value: "Lost" },
  ];
  const userOptions = toArray(users).map((u) => ({
    label: u.name,
    value: u._id,
  }));
  const companyOptions = toArray(companies).map((c) => ({
    label: c.name,
    value: c._id,
  }));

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
          <Typography variant="h4">Leads</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Track, filter, and manage your sales leads ({totalCount} total)
          </Typography>
        </Box>
        <AddButton
          text="Add Lead"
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
          placeholder="Search by name, email, or phone..."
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
          sx={{ minWidth: { xs: "100%", sm: 280 }, flexGrow: 1, maxWidth: 380 }}
        />
        <TextField
          select
          label="Status"
          size="small"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 170 }}
        >
          {["All", "New", "Contacted", "Lost"].map((st) => (
            <MenuItem key={st} value={st}>
              {st}
            </MenuItem>
          ))}
        </TextField>
      </Paper>

      <DataTable
        data={leads}
        columns={columns}
        loading={isLoading}
        emptyText="No leads match your current filters."
      />

      <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
        <Pagination
          count={totalPages}
          page={page}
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
          phone: editData?.phone || "",
          status: editData?.status || "New",
          assignedTo: editData?.assignedTo?._id || "",
          company: editData?.company?._id || "",
        }}
        validationSchema={leadSchema}
        onSubmit={(values) => saveMutation.mutate(values)}
      >
        {(formik) => (
          <OpenModel
            open={open}
            setOpen={setOpen}
            title={editData ? "Edit Lead" : "Add Lead"}
            formik={formik}
            handleCancel={handleCancel}
          >
            <Form noValidate>
              <TextInput label="Name" name="name" required />
              <TextInput label="Email" name="email" type="email" required />
              <TextInput label="Phone" name="phone" />
              <SelectInput
                text="Status"
                name="status"
                options={statusOptions}
                required
              />
              <SearchSelect
                text="Assigned To"
                name="assignedTo"
                options={userOptions}
                placeholder="Search & Select User"
              />
              <SearchSelect
                text="Company"
                name="company"
                options={companyOptions}
                placeholder="Search & Select Company"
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
    </Box>
  );
};

export default Leads;
