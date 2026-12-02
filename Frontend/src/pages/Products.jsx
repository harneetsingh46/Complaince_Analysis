import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert, Box, Button, Card, CardContent, CardMedia, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, IconButton, MenuItem, Stack, TextField, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { createProduct, getCompanies, getProducts, errMsg } from "../ApiClient/api";
import { useAuth } from "../context/AuthContext";
import {
  PRODUCT_TYPES,
  RISK_CATEGORIES,
  formatProductType,
  formatRiskLevel,
  getStatusMeta,
} from "../utils/complianceLabels";

const emptyForm = {
  productName: "", productCode: "", description: "", productType: "", company: "",
  deviceClass: "", riskCategory: "", intendedUse: "", market: "",
};

const Products = () => {
  const { user } = useAuth();
  const canCreate = user?.role === "user"; // backend: isUser middleware
  const [products, setProducts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [approvals, setApprovals] = useState([]);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const reload = async () => {
    try {
      setPageError("");
      const [p, c] = await Promise.all([
        getProducts(),
        canCreate ? getCompanies() : Promise.resolve([]),
      ]);
      setProducts(p);
      setCompanies(c);
    } catch (e) {
      setPageError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [p, c] = await Promise.all([
          getProducts(),
          canCreate ? getCompanies() : Promise.resolve([]),
        ]);
        if (active) {
          setProducts(p);
          setCompanies(c);
        }
      } catch (e) {
        if (active) setPageError(errMsg(e));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [canCreate]);

  const handleOpen = () => {
    setFormError("");
    setOpen(true);
  };

  const handleClose = () => {
    setFormError("");
    setOpen(false);
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === "market") return;
        // Skip empty optional fields (especially enum riskCategory) so backend validation passes
        if (v !== "") fd.append(k, v);
      });
      // backend does JSON.parse() on these two fields, so they must be JSON strings
      fd.append("market", JSON.stringify(form.market.split(",").map((m) => m.trim()).filter(Boolean)));
      const cleanApprovals = approvals.filter((a) => a.authority || a.approvalNumber || a.approvalDate);
      fd.append("approvals", JSON.stringify(cleanApprovals));
      files.slice(0, 5).forEach((f) => fd.append("images", f));
      await createProduct(fd);
      setOpen(false);
      setForm(emptyForm);
      setApprovals([]);
      setFiles([]);
      await reload();
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const updateApproval = (i, k, v) =>
    setApprovals((a) => a.map((row, idx) => (idx === i ? { ...row, [k]: v } : row)));

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...selected].slice(0, 5));
    e.target.value = "";
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={1.5}
        mb={2.5}
      >
        <Typography variant="h5" fontWeight={600}>Products</Typography>
        {canCreate && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpen}
            disabled={!loading && companies.length === 0}
          >
            Add product
          </Button>
        )}
      </Stack>

      {pageError && <Alert severity="error" sx={{ mb: 2 }}>{pageError}</Alert>}
      {canCreate && !loading && companies.length === 0 && (
        <Alert
          severity="info"
          sx={{ mb: 2 }}
          action={
            <Button component={RouterLink} to="/organization" color="inherit" size="small">
              Add organization
            </Button>
          }
        >
          Create an organization first — every product belongs to one.
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : products.length === 0 ? (
        <Typography color="text.secondary">No products yet.</Typography>
      ) : (
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
          {products.map((p) => {
            const status = getStatusMeta(p.complaineStatus);
            const subtitle = [formatProductType(p.productType), p.productCode].filter(Boolean).join(" · ");

            return (
              <Card key={p._id} variant="outlined" sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
                {p.images?.[0]?.url && p.images[0].url.match(/\.(jpe?g|png|webp)(\?|$)/i) && (
                  <CardMedia
                    component="img"
                    image={p.images[0].url}
                    alt={p.productName}
                    sx={{ height: 160, objectFit: "cover" }}
                  />
                )}
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" fontWeight={600}>{p.productName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {subtitle}
                  </Typography>
                  <Stack direction="row" spacing={1} mt={1.5} flexWrap="wrap" useFlexGap>
                    <Chip size="small" label={status.label} color={status.color} />
                    {p.regulatory?.riskCategory && (
                      <Chip
                        size="small"
                        variant="outlined"
                        label={`Risk: ${formatRiskLevel(p.regulatory.riskCategory)}`}
                      />
                    )}
                    <Chip size="small" variant="outlined" label={`Score: ${p.complainceScore ?? 0}/100`} />
                  </Stack>
                  {p.description && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      mt={1.5}
                      sx={{
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {p.description}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
        <form onSubmit={submit}>
          <DialogTitle>Add product</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              {formError && <Alert severity="error">{formError}</Alert>}
              <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
                <TextField label="Product name" size="small" required value={form.productName} onChange={set("productName")} />
                <TextField label="Product code" size="small" value={form.productCode} onChange={set("productCode")} />
                <TextField select label="Organization" size="small" required value={form.company} onChange={set("company")}>
                  {companies.map((c) => <MenuItem key={c._id} value={c._id}>{c.dbaName}</MenuItem>)}
                </TextField>
                <TextField select label="Product type" size="small" required value={form.productType} onChange={set("productType")}>
                  {PRODUCT_TYPES.map((t) => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
                </TextField>
                <TextField label="Device class" size="small" value={form.deviceClass} onChange={set("deviceClass")} />
                <TextField select label="Risk category" size="small" value={form.riskCategory} onChange={set("riskCategory")}>
                  <MenuItem value="">None</MenuItem>
                  {RISK_CATEGORIES.map((r) => <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>)}
                </TextField>
              </Box>
              <TextField label="Description" size="small" multiline minRows={2} value={form.description} onChange={set("description")} />
              <TextField label="Intended use" size="small" value={form.intendedUse} onChange={set("intendedUse")} />
              <TextField label="Markets (comma separated)" size="small" placeholder="India, USA, EU" value={form.market} onChange={set("market")} />

              <Divider />
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="subtitle2">Approvals</Typography>
                <Button size="small" onClick={() => setApprovals((a) => [...a, { authority: "", approvalNumber: "", approvalDate: "" }])}>
                  Add approval
                </Button>
              </Stack>
              {approvals.map((a, i) => (
                <Box
                  key={i}
                  sx={{
                    display: "grid",
                    gap: 1.5,
                    alignItems: "center",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr auto" },
                  }}
                >
                  <TextField label="Authority" size="small" fullWidth value={a.authority} onChange={(e) => updateApproval(i, "authority", e.target.value)} />
                  <TextField label="Approval no." size="small" fullWidth value={a.approvalNumber} onChange={(e) => updateApproval(i, "approvalNumber", e.target.value)} />
                  <TextField
                    label="Approval date"
                    type="date"
                    size="small"
                    fullWidth
                    slotProps={{ inputLabel: { shrink: true } }}
                    value={a.approvalDate}
                    onChange={(e) => updateApproval(i, "approvalDate", e.target.value)}
                  />
                  <IconButton
                    aria-label="Remove approval"
                    onClick={() => setApprovals((x) => x.filter((_, idx) => idx !== i))}
                    sx={{ justifySelf: { xs: "end", sm: "center" } }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              ))}

              <Divider />
              <Box>
                <Button component="label" variant="outlined" size="small" disabled={files.length >= 5}>
                  Upload images / PDF ({files.length}/5)
                  <input hidden type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={handleFileChange} />
                </Button>
                {files.length > 0 && (
                  <Stack direction="row" spacing={1} mt={1} flexWrap="wrap" useFlexGap>
                    {files.map((file, idx) => (
                      <Chip
                        key={`${file.name}-${idx}`}
                        size="small"
                        label={file.name}
                        onDelete={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                      />
                    ))}
                  </Stack>
                )}
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>{saving ? "Saving..." : "Create"}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Products;
