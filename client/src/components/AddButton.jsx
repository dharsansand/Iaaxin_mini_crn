import { Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { Link } from "react-router-dom";

const AddButton = ({ text, setOpen, onClick, btnLink, loading, ...props }) => {
  const handleClick = () => {
    if (onClick) return onClick();
    if (setOpen) return setOpen(true);
  };

  const btn = (
    <Button
      variant="contained"
      startIcon={<AddIcon />}
      onClick={handleClick}
      disabled={loading}
      sx={{
        px: 2.25,
        py: 1,
        fontWeight: 600,
        boxShadow: "0 4px 12px rgba(79, 70, 229, 0.25)",
        "&:hover": {
          boxShadow: "0 6px 16px rgba(79, 70, 229, 0.35)",
        },
      }}
      {...props}
    >
      {text}
    </Button>
  );

  return btnLink ? (
    <Link to={btnLink} style={{ textDecoration: "none" }}>
      {btn}
    </Link>
  ) : (
    btn
  );
};

export default AddButton;
