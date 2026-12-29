import {
  Box,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";

const DataTable = ({
  data = [],
  columns = [],
  loading = false,
  emptyText = "No records found.",
}) => {
  const safeData = Array.isArray(data) ? data : [];
  const safeColumns = Array.isArray(columns) ? columns : [];
  return (
    <TableContainer
      component={Paper}
      sx={{
        boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
        border: "1px solid #e2e8f0",
        borderRadius: 3.5,
        overflowX: "auto",
        bgcolor: "#ffffff",
      }}
    >
      {loading ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            py: 7,
            gap: 1.5,
          }}
        >
          <CircularProgress size={32} />
          <Typography variant="body2" color="text.secondary">
            Loading records...
          </Typography>
        </Box>
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              {safeColumns.map((col, idx) => (
                <TableCell key={col.dataIndex || col.title || idx}>
                  {col.title}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {safeData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={safeColumns.length}
                  align="center"
                  sx={{ py: 6, borderBottom: 0 }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 1,
                      color: "text.secondary",
                    }}
                  >
                    <InboxOutlinedIcon
                      sx={{ fontSize: 36, color: "#cbd5e1" }}
                    />
                    <Typography variant="body2" fontWeight={500}>
                      {emptyText}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              safeData.map((record, rowIdx) => (
                <TableRow
                  key={record._id || rowIdx}
                  hover
                  sx={{
                    transition: "background-color 0.15s ease",
                    "&:last-child td": { borderBottom: 0 },
                    "&:hover": { bgcolor: "#f8fafc" },
                  }}
                >
                  {safeColumns.map((col, colIdx) => (
                    <TableCell key={col.dataIndex || col.title || colIdx}>
                      {col.render
                        ? col.render(record[col.dataIndex], record)
                        : (record[col.dataIndex] ?? "-")}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
    </TableContainer>
  );
};

export default DataTable;
