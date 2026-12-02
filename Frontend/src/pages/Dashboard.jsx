import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert, Box, Card, CardActionArea, CardContent, CircularProgress, Stack, Typography,
} from "@mui/material";
import CorporateFareIcon from "@mui/icons-material/CorporateFare";
import GavelIcon from "@mui/icons-material/Gavel";
import CategoryIcon from "@mui/icons-material/Category";
import AssessmentIcon from "@mui/icons-material/Assessment";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import { getCompanies, getFrameworks, getProducts, errMsg } from "../ApiClient/api";
import { useAuth } from "../context/AuthContext";

const Stat = ({ label, value, icon, color = "text.primary", to }) => {
  const content = (
    <CardContent>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Box sx={{ color, display: "flex" }}>{icon}</Box>
      </Stack>
      <Typography variant="h4" fontWeight={600} sx={{ color }}>
        {value}
      </Typography>
    </CardContent>
  );

  return (
    <Card variant="outlined" sx={{ height: "100%" }}>
      {to ? (
        <CardActionArea component={RouterLink} to={to} sx={{ height: "100%" }}>
          {content}
        </CardActionArea>
      ) : (
        content
      )}
    </Card>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [products, companies, frameworks] = await Promise.all([
          getProducts(),
          isAdmin ? Promise.resolve([]) : getCompanies(),
          isAdmin ? getFrameworks() : Promise.resolve([]),
        ]);
        if (active) setData({ products, companies, frameworks });
      } catch (e) {
        if (active) setError(errMsg(e));
      }
    })();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  if (error) return <Alert severity="error" sx={{ m: 3 }}>{error}</Alert>;
  if (!data) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 280, p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  const { products, companies, frameworks } = data;
  const count = (s) => products.filter((p) => (p.complaineStatus || "draft") === s).length;
  const avg = products.length
    ? Math.round(products.reduce((sum, p) => sum + (p.complainceScore || 0), 0) / products.length)
    : 0;

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="h5" fontWeight={600} mb={2.5}>
        Welcome, {user?.username}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
        }}
      >
        {isAdmin ? (
          <Stat
            label="Frameworks"
            value={frameworks.length}
            icon={<GavelIcon fontSize="small" />}
            color="primary.main"
            to="/frameworks"
          />
        ) : (
          <Stat
            label="Organizations"
            value={companies.length}
            icon={<CorporateFareIcon fontSize="small" />}
            color="primary.main"
            to="/organization"
          />
        )}
        <Stat
          label="Products"
          value={products.length}
          icon={<CategoryIcon fontSize="small" />}
          color="primary.main"
          to="/products"
        />
        <Stat
          label="Avg. compliance score"
          value={`${avg}/100`}
          icon={<AssessmentIcon fontSize="small" />}
          to="/reports"
        />
        <Stat
          label="Compliant"
          value={count("complaint")}
          icon={<CheckCircleOutlinedIcon fontSize="small" />}
          color="success.main"
          to="/reports"
        />
        <Stat
          label="Non-compliant"
          value={count("non_complaint")}
          icon={<ErrorOutlinedIcon fontSize="small" />}
          color="error.main"
          to="/reports"
        />
        <Stat
          label="Under review / draft"
          value={count("under_review") + count("draft")}
          icon={<HourglassEmptyIcon fontSize="small" />}
          color="warning.main"
          to="/reports"
        />
      </Box>
    </Box>
  );
};

export default Dashboard;
