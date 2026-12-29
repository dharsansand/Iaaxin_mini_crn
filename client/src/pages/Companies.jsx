import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import AddButton from "../components/AddButton";
import DataTable from "../components/DataTable";
import OpenModel from "../components/OpenModel";
import TextInput from "../components/TextInput";
import {
  deleteData,
  getData,
  getOneData,
  postData,
  postOneData,
} from "../api/apiRequest";
import { ToastError, ToastSuccess } from "../utils/toast";
import { toArray } from "../utils/toArray";

const companySchema = Yup.object({
  name: Yup.string().required("Company Name is required"),
  industry: Yup.string().required("Industry is required"),
  location: Yup.string().required("Location is required"),
});

const Companies = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [viewId, setViewId] = useState(null);

  const [search, setSearch] = useState("");
  const [industryFilter, setIndustryFilter] = useState("All");
  const [locationFilter, setLocationFilter] = useState("All");
  const [page, setPage] = useState(1);
  const limit = 5;

  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["companies"],
    queryFn: async () => {
      const res = await getData("companies");
      return res.data;
    },
  });

  const { data: viewData, isLoading: viewLoading } = useQuery({
    queryKey: ["company", viewId],
    queryFn: async () => {
      const res = await getOneData("companies", viewId);
      return res.data;
    },
    enabled: Boolean(viewId),
  });

  const saveMutation = useMutation({
    mutationFn: async (values) => {
      if (editData?._id) {
        const res = await postOneData("companies", values, editData._id);
        return res.data;
      }
      const res = await postData("companies", values);
      return res.data;
    },
    onSuccess: (data) => {
      ToastSuccess(data.message || "Saved successfully");
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      setOpen(false);
      setEditData(null);
    },
    onError: (err) => {
      ToastError(err?.response?.data?.message || "Failed to save company");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteData("companies", id),
    onSuccess: () => {
      ToastSuccess("Company deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
    onError: (err) => {
      ToastError(err?.response?.data?.message || "Delete failed");
    },
  });

  const handleCancel = (formik) => {
    formik.resetForm();
    setEditData(null);
    setOpen(false);
  };

  const safeCompanies = toArray(companies);

  const industries = [
    "All",
    ...new Set(safeCompanies.map((c) => c.industry).filter(Boolean)),
  ];
  const locations = [
    "All",
    ...new Set(safeCompanies.map((c) => c.location).filter(Boolean)),
  ];

  const filteredCompanies = safeCompanies.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name?.toLowerCase().includes(q) ||
      c.industry?.toLowerCase().includes(q) ||
      c.location?.toLowerCase().includes(q);

    const matchesIndustry =
      industryFilter === "All" || c.industry === industryFilter;
    const matchesLocation =
      locationFilter === "All" || c.location === locationFilter;

    return matchesSearch && matchesIndustry && matchesLocation;
  });

  const totalPages = Math.ceil(filteredCompanies.length / limit) || 1;
  const paginatedCompanies = filteredCompanies.slice(
    (page - 1) * limit,
    page * limit,
  );

  const columns = [
    {
      title: "Company Name",
      dataIndex: "name",
      render: (val, record) => (
        <Button
          variant="text"
          onClick={() => setViewId(record._id)}
          sx={{
            p: 0,
            fontWeight: 700,
            color: "primary.main",
            justifyContent: "flex-start",
            "&:hover": { bgcolor: "transparent", textDecoration: "underline" },
          }}
        >
          {val}
        </Button>
      ),
    },
    {
      title: "Industry",
      dataIndex: "industry",
      render: (val) => (
        <Chip
          label={val || "-"}
          size="small"
          sx={{ bgcolor: "#f1f5f9", color: "#334155", fontWeight: 600 }}
        />
      ),
    },
    { title: "Location", dataIndex: "location" },
    {
      title: "Actions",
      render: (_, record) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <Tooltip title="View Company Details">
            <IconButton
              size="small"
              color="info"
              onClick={() => setViewId(record._id)}
            >
              <VisibilityRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit Company">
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
          <Tooltip title="Delete Company">
            <IconButton
              size="small"
              color="error"
              onClick={() => {
                if (window.confirm("Delete this company?")) {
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

  const leadColumns = [
    { title: "Name", dataIndex: "name" },
    { title: "Email", dataIndex: "email" },
    { title: "Phone", dataIndex: "phone" },
    {
      title: "Status",
      dataIndex: "status",
      render: (status) => (
        <Chip
          label={status}
          size="small"
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      ),
    },
    {
      title: "Assigned To",
      render: (_, record) => record.assignedTo?.name || "-",
    },
  ];

  const companyInfo = viewData?.data?.company || viewData?.company;
  const associatedLeads = toArray(viewData, "leads");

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
          <Typography variant="h4">Companies</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Manage client organizations and view associated leads (
            {filteredCompanies.length} shown)
          </Typography>
        </Box>
        <AddButton
          text="Add Company"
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
          placeholder="Search name, industry, location..."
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
          label="Industry"
          size="small"
          value={industryFilter}
          onChange={(e) => {
            setIndustryFilter(e.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 165 }}
        >
          {industries.map((ind) => (
            <MenuItem key={ind} value={ind}>
              {ind}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Location"
          size="small"
          value={locationFilter}
          onChange={(e) => {
            setLocationFilter(e.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 165 }}
        >
          {locations.map((loc) => (
            <MenuItem key={loc} value={loc}>
              {loc}
            </MenuItem>
          ))}
        </TextField>
      </Paper>

      <DataTable
        data={paginatedCompanies}
        columns={columns}
        loading={isLoading}
        emptyText="No companies found."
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
          industry: editData?.industry || "",
          location: editData?.location || "",
        }}
        validationSchema={companySchema}
        onSubmit={(values) => saveMutation.mutate(values)}
      >
        {(formik) => (
          <OpenModel
            open={open}
            setOpen={setOpen}
            title={editData ? "Edit Company" : "Add Company"}
            formik={formik}
            handleCancel={handleCancel}
          >
            <Form noValidate>
              <TextInput label="Company Name" name="name" required />
              <TextInput label="Industry" name="industry" required />
              <TextInput label="Location" name="location" required />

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

      <OpenModel
        open={Boolean(viewId)}
        setOpen={() => setViewId(null)}
        title={companyInfo?.name || "Company Details"}
        handleCancel={() => setViewId(null)}
        maxWidth="md"
      >
        {viewLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1.5,
                p: 2,
                borderRadius: 3,
                bgcolor: "#f8fafc",
                border: "1px solid #e2e8f0",
              }}
            >
              <Chip
                icon={<BusinessRoundedIcon fontSize="small" />}
                label={`Industry: ${companyInfo?.industry || "-"}`}
                sx={{ bgcolor: "#ffffff", border: "1px solid #e2e8f0" }}
              />
              <Chip
                icon={<LocationOnRoundedIcon fontSize="small" />}
                label={`Location: ${companyInfo?.location || "-"}`}
                sx={{ bgcolor: "#ffffff", border: "1px solid #e2e8f0" }}
              />
              <Chip
                label={`${associatedLeads.length} Associated Leads`}
                color="primary"
                variant="outlined"
              />
            </Box>

            <Divider sx={{ my: 2.5 }} />

            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
              Associated Leads
            </Typography>
            <DataTable
              data={associatedLeads}
              columns={leadColumns}
              emptyText="No leads associated with this company yet."
            />

            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2.5 }}>
              <Button onClick={() => setViewId(null)} variant="outlined">
                Close
              </Button>
            </Box>
          </Box>
        )}
      </OpenModel>
    </Box>
  );
};

export default Companies;
