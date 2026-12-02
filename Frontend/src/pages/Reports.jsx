import { useEffect, useState } from "react";
import {
  Alert, Box, Chip, CircularProgress, LinearProgress, Paper, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Typography,
} from "@mui/material";
import { getProducts, errMsg } from "../ApiClient/api";
import {
  RISK_COLORS,
  formatProductType,
  formatRiskLevel,
  getStatusMeta,
} from "../utils/complianceLabels";

const scoreColor = (score, status) => {
  if (status === "complaint" || score >= 80) return "success";
  if (status === "non_complaint" || (score > 0 && score < 50)) return "error";
  if (status === "under_review" || score >= 50) return "warning";
  return "primary";
};

// The backend has no report endpoint yet, so this summarizes /product/get-product.
// When you add one (e.g. GET /report/:productId), call it from here.
const Reports = () => {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getProducts()
      .then((list) => {
        if (active) setProducts(list);
      })
      .catch((e) => {
        if (active) setError(errMsg(e));
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) return <Alert severity="error" sx={{ m: 3 }}>{error}</Alert>;
  if (!products) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 280, p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="h5" fontWeight={600} mb={2.5}>Compliance report</Typography>
      {products.length === 0 ? (
        <Typography color="text.secondary">No products to report on yet.</Typography>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="medium">
            <TableHead>
              <TableRow sx={{ bgcolor: "action.hover" }}>
                <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Risk</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600, minWidth: 180 }}>Score</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((p) => {
                const status = getStatusMeta(p.complaineStatus);
                const risk = p.regulatory?.riskCategory;
                const score = Math.max(0, Math.min(p.complainceScore || 0, 100));

                return (
                  <TableRow key={p._id} hover>
                    <TableCell sx={{ fontWeight: 500 }}>{p.productName}</TableCell>
                    <TableCell>{formatProductType(p.productType)}</TableCell>
                    <TableCell>
                      {risk ? (
                        <Chip
                          size="small"
                          variant="outlined"
                          color={RISK_COLORS[risk] || "default"}
                          label={formatRiskLevel(risk)}
                        />
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={status.label} color={status.color} />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <LinearProgress
                          variant="determinate"
                          value={score}
                          color={scoreColor(score, p.complaineStatus)}
                          sx={{ flexGrow: 1, height: 6, borderRadius: 3 }}
                        />
                        <Typography variant="caption" sx={{ minWidth: 44, textAlign: "right" }}>
                          {score}/100
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default Reports;
